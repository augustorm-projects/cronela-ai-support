import type { Env } from "./types.ts";

export const SESSION_COOKIE_NAME = "cronela_session";
const DEFAULT_SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 horas
const MAX_RATE_BUCKETS = 500;

interface SessionPayload {
  iat: number;
  exp: number;
  v: 1;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(input: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(input)) {
    return null;
  }
  const padded = input.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (input.length % 4)) % 4);
  try {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function sha256(value: string): Promise<Uint8Array> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return new Uint8Array(digest);
}

export function isAuthConfigured(env: Env): boolean {
  const key = env.APP_ACCESS_KEY?.trim();
  return Boolean(key && key.length > 0);
}

export function getSessionTtlSeconds(env: Env): number {
  const parsed = Number.parseInt(env.APP_SESSION_TTL_SECONDS ?? "", 10);
  if (Number.isFinite(parsed) && parsed >= 300 && parsed <= 86400 * 7) {
    return parsed;
  }
  return DEFAULT_SESSION_TTL_SECONDS;
}

export async function verifyAccessKey(
  providedKey: string,
  expectedKey: string
): Promise<boolean> {
  if (!providedKey || !expectedKey) return false;
  const [providedHash, expectedHash] = await Promise.all([
    sha256(providedKey),
    sha256(expectedKey),
  ]);
  return constantTimeEqual(providedHash, expectedHash);
}

async function getSigningKey(env: Env): Promise<CryptoKey> {
  const explicitSecret = env.APP_SESSION_SECRET?.trim();
  const rawMaterial = explicitSecret
    ? await sha256(`cronela-explicit-session:v1:${explicitSecret}`)
    : await sha256(`cronela-derived-session:v1:${env.APP_ACCESS_KEY?.trim() ?? ""}`);

  return crypto.subtle.importKey(
    "raw",
    rawMaterial,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
}

async function signPayload(payloadB64: string, env: Env): Promise<Uint8Array> {
  const key = await getSigningKey(env);
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(payloadB64));
  return new Uint8Array(sig);
}

export async function createSessionToken(
  env: Env,
  nowMs: number = Date.now()
): Promise<string> {
  const nowSec = Math.floor(nowMs / 1000);
  const ttlSec = getSessionTtlSeconds(env);
  const payload: SessionPayload = {
    iat: nowSec,
    exp: nowSec + ttlSec,
    v: 1,
  };
  const payloadB64 = bytesToBase64Url(encoder.encode(JSON.stringify(payload)));
  const signature = await signPayload(payloadB64, env);
  return `${payloadB64}.${bytesToBase64Url(signature)}`;
}

export async function verifySessionToken(
  token: string,
  env: Env,
  nowMs: number = Date.now()
): Promise<boolean> {
  if (!isAuthConfigured(env)) return false;
  if (!token || typeof token !== "string") return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [payloadB64, sigB64] = parts;
  const sigBytes = base64UrlToBytes(sigB64);
  const payloadBytes = base64UrlToBytes(payloadB64);
  if (!sigBytes || !payloadBytes) return false;

  const expectedSig = await signPayload(payloadB64, env);
  if (!constantTimeEqual(sigBytes, expectedSig)) return false;

  try {
    const parsed = JSON.parse(decoder.decode(payloadBytes)) as Partial<SessionPayload>;
    const nowSec = Math.floor(nowMs / 1000);
    return (
      parsed.v === 1 &&
      typeof parsed.exp === "number" &&
      typeof parsed.iat === "number" &&
      parsed.exp > nowSec &&
      parsed.iat <= nowSec + 60
    );
  } catch {
    return false;
  }
}

export function extractSessionCookie(request: Request): string | null {
  const cookieHeader = request.headers.get("Cookie");
  if (!cookieHeader) return null;

  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const name = part.slice(0, idx).trim();
    if (name === SESSION_COOKIE_NAME) {
      return part.slice(idx + 1).trim();
    }
  }
  return null;
}

export async function isRequestAuthenticated(
  request: Request,
  env: Env,
  nowMs: number = Date.now()
): Promise<boolean> {
  const token = extractSessionCookie(request);
  if (!token) return false;
  return verifySessionToken(token, env, nowMs);
}

export function buildSessionCookieHeader(
  token: string,
  requestUrl: URL,
  maxAgeSeconds: number
): string {
  const secureFlag = requestUrl.protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE_NAME}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAgeSeconds}${secureFlag}`;
}

export function buildClearSessionCookieHeader(requestUrl: URL): string {
  const secureFlag = requestUrl.protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${secureFlag}`;
}

export function isValidCsrfOrigin(request: Request, requestUrl: URL): boolean {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  return origin === requestUrl.origin;
}

// Best-effort per-isolate sliding window rate limiter (free-plan friendly, zero KV/DO cost)
const rateWindows = new Map<string, number[]>();

export function checkRateLimit(
  bucket: string,
  clientKey: string,
  maxRequests: number,
  windowMs: number,
  nowMs: number = Date.now()
): { allowed: boolean; retryAfterSeconds: number } {
  const key = `${bucket}:${clientKey}`;
  const cutoff = nowMs - windowMs;
  const existing = rateWindows.get(key) ?? [];
  const active = existing.filter((ts) => ts > cutoff);

  if (active.length >= maxRequests) {
    const oldest = active[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - nowMs) / 1000));
    rateWindows.set(key, active);
    return { allowed: false, retryAfterSeconds };
  }

  active.push(nowMs);
  rateWindows.set(key, active);

  // Prevent unbounded growth in long-lived isolates
  if (rateWindows.size > MAX_RATE_BUCKETS) {
    for (const [k, timestamps] of rateWindows.entries()) {
      if (timestamps.every((ts) => ts <= cutoff)) {
        rateWindows.delete(k);
      }
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function resetRateLimits(): void {
  rateWindows.clear();
}

export function getClientIdentifier(request: Request): string {
  return (
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "local"
  );
}
