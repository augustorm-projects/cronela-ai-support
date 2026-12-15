import {
  buildClearSessionCookieHeader,
  buildSessionCookieHeader,
  checkRateLimit,
  createSessionToken,
  getClientIdentifier,
  getSessionTtlSeconds,
  isAuthConfigured,
  isRequestAuthenticated,
  isValidCsrfOrigin,
  verifyAccessKey,
} from "./auth.ts";
import {
  CHAT_MAX_MESSAGES,
  CHAT_MAX_MESSAGE_CHARS,
  CHAT_MAX_TOTAL_CHARS,
  ConfigurationError,
  DEFAULT_OMNIROUTER_BASE_URL,
  DEFAULT_OMNIROUTER_MODEL,
  UpstreamApiError,
  analisarTicket,
  consultarChat,
  redatarCredencial,
} from "./engine.ts";
import { KNOWLEDGE_DOCUMENTS, TICKETS } from "./generated/dataBundle.ts";
import { ValidationError } from "./outputParser.ts";
import type { ChatMessage, Env, Ticket } from "./types.ts";

const TICKET_MAP = new Map<string, Ticket>(TICKETS.map((t) => [t.id, t]));

const SECURITY_HEADERS: Record<string, string> = {
  "Cache-Control": "no-store, private",
  Pragma: "no-cache",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow",
};

function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

function isAiConfigured(env: Env): boolean {
  const key = env.OMNIROUTER_API_KEY?.trim();
  return Boolean(key && key.length > 0 && key !== "YOUR_API_KEY_HERE");
}

async function parseJsonBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const contentType = request.headers.get("Content-Type") ?? "";
    if (!contentType.toLowerCase().includes("application/json")) {
      return null;
    }
    const body: unknown = await request.json();
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return null;
    }
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

export interface WorkerRuntimeOptions {
  fetchImpl?: typeof fetch;
  sleepImpl?: (ms: number) => Promise<void>;
  retryDelayMs?: number;
}

export function createWorkerHandler(runtimeOptions: WorkerRuntimeOptions = {}) {
  return {
    async fetch(request: Request, env: Env): Promise<Response> {
      const url = new URL(request.url);
      const { pathname } = url;

      if (!pathname.startsWith("/api/")) {
        if (env.ASSETS) {
          return env.ASSETS.fetch(request);
        }
        return jsonResponse({ error: "not_found" }, 404);
      }

      // Public health endpoint (no sensitive info)
      if (pathname === "/api/health" && request.method === "GET") {
        return jsonResponse({ ok: true, service: "cronela-cloudflare" });
      }

      // Session status check (safe to call before login; never returns tickets/docs/secrets)
      if (pathname === "/api/auth/session" && request.method === "GET") {
        const authConfigured = isAuthConfigured(env);
        const authenticated = authConfigured
          ? await isRequestAuthenticated(request, env)
          : false;

        return jsonResponse({
          authenticated,
          authConfigured,
          aiConfigured: isAiConfigured(env),
        });
      }

      // Login endpoint
      if (pathname === "/api/auth/login" && request.method === "POST") {
        if (!isValidCsrfOrigin(request, url)) {
          return jsonResponse({ error: "forbidden_origin" }, 403);
        }

        if (!isAuthConfigured(env)) {
          return jsonResponse(
            {
              error: "auth_not_configured",
              message:
                "El control de acceso no está configurado en el servidor (falta APP_ACCESS_KEY).",
            },
            503
          );
        }

        const clientIp = getClientIdentifier(request);
        const rate = checkRateLimit("login", clientIp, 10, 5 * 60 * 1000);
        if (!rate.allowed) {
          return jsonResponse(
            {
              error: "rate_limited",
              message: "Demasiados intentos. Intentá nuevamente en unos minutos.",
            },
            429,
            { "Retry-After": String(rate.retryAfterSeconds) }
          );
        }

        const body = await parseJsonBody(request);
        const accessKey = typeof body?.accessKey === "string" ? body.accessKey.trim() : "";

        const valid = await verifyAccessKey(accessKey, env.APP_ACCESS_KEY!.trim());
        if (!valid) {
          return jsonResponse(
            {
              error: "invalid_credentials",
              message: "Clave de acceso incorrecta.",
            },
            401
          );
        }

        const token = await createSessionToken(env);
        const cookieHeader = buildSessionCookieHeader(
          token,
          url,
          getSessionTtlSeconds(env)
        );

        return jsonResponse(
          {
            authenticated: true,
            aiConfigured: isAiConfigured(env),
          },
          200,
          { "Set-Cookie": cookieHeader }
        );
      }

      // Logout endpoint
      if (pathname === "/api/auth/logout" && request.method === "POST") {
        if (!isValidCsrfOrigin(request, url)) {
          return jsonResponse({ error: "forbidden_origin" }, 403);
        }

        return jsonResponse(
          { authenticated: false },
          200,
          { "Set-Cookie": buildClearSessionCookieHeader(url) }
        );
      }

      // --- PROTECTED API ROUTES (fail-closed) ---
      if (!isAuthConfigured(env)) {
        return jsonResponse(
          {
            error: "auth_not_configured",
            message:
              "Acceso bloqueado hasta configurar APP_ACCESS_KEY como secret en Cloudflare.",
          },
          503
        );
      }

      const authenticated = await isRequestAuthenticated(request, env);
      if (!authenticated) {
        return jsonResponse(
          {
            error: "unauthorized",
            message: "Autenticación requerida.",
          },
          401
        );
      }

      // Bootstrap data: 40 tickets (without customer email) + 15 KB documents
      if (pathname === "/api/bootstrap" && request.method === "GET") {
        return jsonResponse({
          tickets: TICKETS,
          documentos: KNOWLEDGE_DOCUMENTS,
          modelo: env.OMNIROUTER_MODEL?.trim() || DEFAULT_OMNIROUTER_MODEL,
          aiConfigured: isAiConfigured(env),
          chatLimits: {
            maxMessages: CHAT_MAX_MESSAGES,
            maxMessageChars: CHAT_MAX_MESSAGE_CHARS,
            maxTotalChars: CHAT_MAX_TOTAL_CHARS,
          },
        });
      }

      // Chat endpoint (reproduces pages/chat.py + engine.py consultar_chat)
      if (pathname === "/api/chat" && request.method === "POST") {
        if (!isValidCsrfOrigin(request, url)) {
          return jsonResponse({ error: "forbidden_origin" }, 403);
        }

        const clientIp = getClientIdentifier(request);
        const rate = checkRateLimit("chat", clientIp, 15, 60 * 1000);
        if (!rate.allowed) {
          return jsonResponse(
            {
              error: "rate_limited",
              message:
                "Límite de mensajes por minuto alcanzado. Esperá unos segundos.",
            },
            429,
            { "Retry-After": String(rate.retryAfterSeconds) }
          );
        }

        const body = await parseJsonBody(request);
        if (!body || !Array.isArray(body.messages)) {
          return jsonResponse(
            {
              error: "invalid_request",
              message: "Campo 'messages' obligatorio y debe ser una lista.",
            },
            400
          );
        }

        if (body.messages.length === 0) {
          return jsonResponse(
            {
              error: "invalid_request",
              message: "Debe enviarse al menos un mensaje.",
            },
            400
          );
        }

        if (body.messages.length > CHAT_MAX_MESSAGES) {
          return jsonResponse(
            {
              error: "chat_limit_exceeded",
              message: `Se alcanzó el límite de ${CHAT_MAX_MESSAGES} mensajes por conversación. Iniciá una nueva conversación para continuar.`,
            },
            400
          );
        }

        const validMessages: ChatMessage[] = [];
        let totalChars = 0;

        for (const item of body.messages) {
          if (typeof item !== "object" || item === null || Array.isArray(item)) {
            return jsonResponse(
              {
                error: "invalid_request",
                message: "Formato de mensaje inválido.",
              },
              400
            );
          }

          const record = item as Record<string, unknown>;
          const role = record.role;
          const content = record.content;

          if (role !== "user" && role !== "assistant") {
            return jsonResponse(
              {
                error: "invalid_request",
                message: "Rol de mensaje no permitido.",
              },
              400
            );
          }

          if (typeof content !== "string" || !content.trim()) {
            return jsonResponse(
              {
                error: "invalid_request",
                message: "El contenido del mensaje no puede estar vacío.",
              },
              400
            );
          }

          const trimmed = content.trim();
          if (trimmed.length > CHAT_MAX_MESSAGE_CHARS) {
            return jsonResponse(
              {
                error: "message_too_long",
                message: `Cada mensaje puede tener como máximo ${CHAT_MAX_MESSAGE_CHARS} caracteres.`,
              },
              400
            );
          }

          totalChars += trimmed.length;
          if (totalChars > CHAT_MAX_TOTAL_CHARS) {
            return jsonResponse(
              {
                error: "chat_limit_exceeded",
                message:
                  "La conversación superó el límite de texto permitido. Iniciá una nueva conversación para continuar.",
              },
              400
            );
          }

          validMessages.push({ role, content: trimmed });
        }

        if (validMessages[validMessages.length - 1]?.role !== "user") {
          return jsonResponse(
            {
              error: "invalid_request",
              message: "El último mensaje debe corresponder al usuario.",
            },
            400
          );
        }

        let ticket: Ticket | null = null;
        if (body.ticketId !== undefined && body.ticketId !== null && body.ticketId !== "") {
          if (typeof body.ticketId !== "string") {
            return jsonResponse(
              {
                error: "invalid_request",
                message: "Campo 'ticketId' inválido.",
              },
              400
            );
          }

          const found = TICKET_MAP.get(body.ticketId.trim());
          if (!found) {
            return jsonResponse(
              { error: "ticket_not_found", message: "Ticket de referencia no encontrado." },
              404
            );
          }
          ticket = found;
        }

        if (!isAiConfigured(env)) {
          return jsonResponse(
            {
              error: "ai_not_configured",
              message:
                "La clave OMNIROUTER_API_KEY aún no fue configurada en el backend.",
              technicalType: "ConfigurationError",
            },
            503
          );
        }

        try {
          const resultado = await consultarChat(
            validMessages,
            KNOWLEDGE_DOCUMENTS,
            {
              apiKey: env.OMNIROUTER_API_KEY!,
              baseUrl: env.OMNIROUTER_BASE_URL || DEFAULT_OMNIROUTER_BASE_URL,
              model: env.OMNIROUTER_MODEL || DEFAULT_OMNIROUTER_MODEL,
              fetchImpl: runtimeOptions.fetchImpl,
              sleepImpl: runtimeOptions.sleepImpl,
              retryDelayMs: runtimeOptions.retryDelayMs,
            },
            ticket
          );

          return jsonResponse(resultado, 200);
        } catch (error) {
          const technicalType =
            error instanceof Error ? error.name : "UnexpectedError";

          if (error instanceof ConfigurationError) {
            return jsonResponse(
              {
                error: "ai_not_configured",
                message:
                  "La clave OMNIROUTER_API_KEY aún no fue configurada en el backend.",
                technicalType,
              },
              503
            );
          }

          if (error instanceof ValidationError) {
            return jsonResponse(
              {
                error: "validation_failed",
                message:
                  "No pude procesar esta consulta. Revisá la configuración de la API o intentá nuevamente.",
                technicalType,
              },
              502
            );
          }

          if (error instanceof UpstreamApiError) {
            console.error(
              "Omnirouter chat error:",
              redatarCredencial(error.message, env.OMNIROUTER_API_KEY)
            );
            return jsonResponse(
              {
                error: "upstream_error",
                message:
                  "No pude procesar esta consulta. Revisá la configuración de la API o intentá nuevamente.",
                technicalType,
                statusCode: error.statusCode,
              },
              502
            );
          }

          console.error(
            "Unexpected chat error:",
            redatarCredencial(
              error instanceof Error ? error.message : String(error),
              env.OMNIROUTER_API_KEY
            )
          );
          return jsonResponse(
            {
              error: "internal_error",
              message:
                "No pude procesar esta consulta. Revisá la configuración de la API o intentá nuevamente.",
              technicalType,
            },
            500
          );
        }
      }

      // Analyze ticket via Omnirouter (server-side lookup prevents arbitrary LLM proxy abuse)
      if (pathname === "/api/analyze" && request.method === "POST") {
        if (!isValidCsrfOrigin(request, url)) {
          return jsonResponse({ error: "forbidden_origin" }, 403);
        }

        const clientIp = getClientIdentifier(request);
        const rate = checkRateLimit("analyze", clientIp, 20, 60 * 1000);
        if (!rate.allowed) {
          return jsonResponse(
            {
              error: "rate_limited",
              message: "Límite de consultas por minuto alcanzado. Esperá unos segundos.",
            },
            429,
            { "Retry-After": String(rate.retryAfterSeconds) }
          );
        }

        const body = await parseJsonBody(request);
        const ticketId = typeof body?.ticketId === "string" ? body.ticketId.trim() : "";
        if (!ticketId) {
          return jsonResponse(
            { error: "invalid_request", message: "Campo 'ticketId' obligatorio." },
            400
          );
        }

        const ticket = TICKET_MAP.get(ticketId);
        if (!ticket) {
          return jsonResponse(
            { error: "ticket_not_found", message: "Ticket no encontrado." },
            404
          );
        }

        if (!isAiConfigured(env)) {
          return jsonResponse(
            {
              error: "ai_not_configured",
              message:
                "La clave OMNIROUTER_API_KEY aún no fue configurada en el backend.",
              technicalType: "ConfigurationError",
            },
            503
          );
        }

        try {
          const resultado = await analisarTicket(ticket, KNOWLEDGE_DOCUMENTS, {
            apiKey: env.OMNIROUTER_API_KEY!,
            baseUrl: env.OMNIROUTER_BASE_URL || DEFAULT_OMNIROUTER_BASE_URL,
            model: env.OMNIROUTER_MODEL || DEFAULT_OMNIROUTER_MODEL,
            fetchImpl: runtimeOptions.fetchImpl,
            sleepImpl: runtimeOptions.sleepImpl,
            retryDelayMs: runtimeOptions.retryDelayMs,
          });

          return jsonResponse(resultado, 200);
        } catch (error) {
          const technicalType =
            error instanceof Error ? error.name : "UnexpectedError";

          if (error instanceof ConfigurationError) {
            return jsonResponse(
              {
                error: "ai_not_configured",
                message:
                  "La clave OMNIROUTER_API_KEY aún no fue configurada en el backend.",
                technicalType,
              },
              503
            );
          }

          if (error instanceof ValidationError) {
            return jsonResponse(
              {
                error: "validation_failed",
                message:
                  "No fue posible analizar el ticket. Revisalo manualmente o intentá nuevamente.",
                technicalType,
              },
              502
            );
          }

          if (error instanceof UpstreamApiError) {
            console.error(
              "Omnirouter error:",
              redatarCredencial(error.message, env.OMNIROUTER_API_KEY)
            );
            return jsonResponse(
              {
                error: "upstream_error",
                message:
                  "No fue posible analizar el ticket. Revisalo manualmente o intentá nuevamente.",
                technicalType,
                statusCode: error.statusCode,
              },
              502
            );
          }

          console.error(
            "Unexpected analyze error:",
            redatarCredencial(
              error instanceof Error ? error.message : String(error),
              env.OMNIROUTER_API_KEY
            )
          );
          return jsonResponse(
            {
              error: "internal_error",
              message:
                "No fue posible analizar el ticket. Revisalo manualmente o intentá nuevamente.",
              technicalType,
            },
            500
          );
        }
      }

      return jsonResponse({ error: "not_found" }, 404);
    },
  };
}

export default createWorkerHandler();
