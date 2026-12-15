import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";

import { resetRateLimits } from "../src/auth.ts";
import { createWorkerHandler } from "../src/index.ts";
import type { Env } from "../src/types.ts";

const BASE_ENV: Env = {
  APP_ACCESS_KEY: "Montagne-Test-Access-Key-2026!",
  OMNIROUTER_API_KEY: "sk-test-omnirouter-secret-key-9999",
  OMNIROUTER_BASE_URL: "https://omni.example.test/v1",
  OMNIROUTER_MODEL: "claude/claude-sonnet-4-6",
};

function extractCookiePair(response: Response): string {
  const setCookie = response.headers.get("Set-Cookie");
  assert.ok(setCookie, "Set-Cookie debe existir");
  return setCookie.split(";")[0];
}

describe("Cloudflare Worker API, autenticacion y seguridad", () => {
  beforeEach(() => {
    resetRateLimits();
  });

  it("bloquea acceso (fail-closed 503) cuando falta APP_ACCESS_KEY", async () => {
    const worker = createWorkerHandler();
    const unconfiguredEnv: Env = {};

    const sessionRes = await worker.fetch(
      new Request("https://cronela.workers.dev/api/auth/session"),
      unconfiguredEnv
    );
    assert.equal(sessionRes.status, 200);
    const sessionData = (await sessionRes.json()) as Record<string, unknown>;
    assert.equal(sessionData.authConfigured, false);
    assert.equal(sessionData.authenticated, false);

    const bootstrapRes = await worker.fetch(
      new Request("https://cronela.workers.dev/api/bootstrap"),
      unconfiguredEnv
    );
    assert.equal(bootstrapRes.status, 503);

    const loginRes = await worker.fetch(
      new Request("https://cronela.workers.dev/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessKey: "cualquiera" }),
      }),
      unconfiguredEnv
    );
    assert.equal(loginRes.status, 503);
  });

  it("rechaza peticiones sin autenticar a /api/bootstrap y /api/analyze", async () => {
    const worker = createWorkerHandler();

    const bootstrapRes = await worker.fetch(
      new Request("https://cronela.workers.dev/api/bootstrap"),
      BASE_ENV
    );
    assert.equal(bootstrapRes.status, 401);
    assert.equal(bootstrapRes.headers.get("X-Robots-Tag"), "noindex, nofollow");
    assert.equal(bootstrapRes.headers.get("Cache-Control"), "no-store, private");

    const analyzeRes = await worker.fetch(
      new Request("https://cronela.workers.dev/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId: "T-002" }),
      }),
      BASE_ENV
    );
    assert.equal(analyzeRes.status, 401);
  });

  it("rechaza origen CSRF distinto en POST", async () => {
    const worker = createWorkerHandler();

    const res = await worker.fetch(
      new Request("https://cronela.workers.dev/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://evil.example",
        },
        body: JSON.stringify({ accessKey: BASE_ENV.APP_ACCESS_KEY }),
      }),
      BASE_ENV
    );
    assert.equal(res.status, 403);
  });

  it("permite login, emite cookie segura HttpOnly, carga bootstrap y cierra sesion", async () => {
    const worker = createWorkerHandler();

    // Clave incorrecta
    const badLogin = await worker.fetch(
      new Request("https://cronela.workers.dev/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://cronela.workers.dev",
        },
        body: JSON.stringify({ accessKey: "clave-incorrecta" }),
      }),
      BASE_ENV
    );
    assert.equal(badLogin.status, 401);

    // Clave correcta
    const loginRes = await worker.fetch(
      new Request("https://cronela.workers.dev/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://cronela.workers.dev",
        },
        body: JSON.stringify({ accessKey: BASE_ENV.APP_ACCESS_KEY }),
      }),
      BASE_ENV
    );
    assert.equal(loginRes.status, 200);
    const setCookie = loginRes.headers.get("Set-Cookie") ?? "";
    assert.ok(setCookie.includes("HttpOnly"));
    assert.ok(setCookie.includes("SameSite=Strict"));
    assert.ok(setCookie.includes("Secure"));

    const cookie = extractCookiePair(loginRes);

    // Bootstrap autenticado
    const bootstrapRes = await worker.fetch(
      new Request("https://cronela.workers.dev/api/bootstrap", {
        headers: { Cookie: cookie },
      }),
      BASE_ENV
    );
    assert.equal(bootstrapRes.status, 200);
    const bootstrapData = (await bootstrapRes.json()) as {
      tickets: Array<Record<string, unknown>>;
      documentos: Record<string, string>;
      aiConfigured: boolean;
    };
    assert.equal(bootstrapData.tickets.length, 40);
    assert.equal(Object.keys(bootstrapData.documentos).length, 15);
    assert.equal(bootstrapData.aiConfigured, true);
    assert.equal("correo" in bootstrapData.tickets[0], false);

    // Logout
    const logoutRes = await worker.fetch(
      new Request("https://cronela.workers.dev/api/auth/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://cronela.workers.dev",
          Cookie: cookie,
        },
        body: "{}",
      }),
      BASE_ENV
    );
    assert.equal(logoutRes.status, 200);
    assert.ok((logoutRes.headers.get("Set-Cookie") ?? "").includes("Max-Age=0"));
  });

  it("aplica rate limit tras multiples intentos de login", async () => {
    const worker = createWorkerHandler();
    let lastStatus = 0;

    for (let i = 0; i < 11; i++) {
      const res = await worker.fetch(
        new Request("https://cronela.workers.dev/api/auth/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "CF-Connecting-IP": "203.0.113.10",
          },
          body: JSON.stringify({ accessKey: "wrong" }),
        }),
        BASE_ENV
      );
      lastStatus = res.status;
    }

    assert.equal(lastStatus, 429);
  });

  it("no simula resultados cuando falta OMNIROUTER_API_KEY (retorna 503)", async () => {
    const worker = createWorkerHandler();
    const envNoAi: Env = {
      APP_ACCESS_KEY: BASE_ENV.APP_ACCESS_KEY,
    };

    const loginRes = await worker.fetch(
      new Request("https://cronela.workers.dev/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessKey: BASE_ENV.APP_ACCESS_KEY }),
      }),
      envNoAi
    );
    const cookie = extractCookiePair(loginRes);

    const analyzeRes = await worker.fetch(
      new Request("https://cronela.workers.dev/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: cookie,
        },
        body: JSON.stringify({ ticketId: "T-002" }),
      }),
      envNoAi
    );
    assert.equal(analyzeRes.status, 503);
    const body = (await analyzeRes.json()) as Record<string, unknown>;
    assert.equal(body.error, "ai_not_configured");
  });

  it("ejecuta analisis completo con Omnirouter simulado en test, normaliza PT/ES y reintenta fallos de calidad", async () => {
    let omniCalls = 0;
    const mockFetch: typeof fetch = async (input, init) => {
      omniCalls++;
      assert.equal(String(input), "https://omni.example.test/v1/chat/completions");
      assert.equal(
        (init?.headers as Record<string, string>).Authorization,
        `Bearer ${BASE_ENV.OMNIROUTER_API_KEY}`
      );

      // Primer intento devuelve una cita inexistente -> dispara reintento de calidad
      if (omniCalls === 1) {
        return new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    categoria: "acceso",
                    urgencia: "alta",
                    accion: "responder",
                    respuesta: "Teste",
                    citas: ["kb-99-inexistente.md"],
                  }),
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      // Segundo intento devuelve JSON en Markdown con claves en portugues
      return new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content:
                  "Analise:\n```json\n" +
                  JSON.stringify({
                    categoria: "acceso",
                    "urgência": "alta",
                    "ação": "responder",
                    resposta:
                      "Olá! Verifique se o e-mail cadastrado corresponde ao do titular e tente novamente.",
                    "citações": ["kb-05-inicio-de-sesion-y-contrasena.md"],
                  }) +
                  "\n```",
              },
            },
          ],
          usage: {
            prompt_tokens: 8500,
            completion_tokens: 180,
            total_tokens: 8680,
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    };

    const worker = createWorkerHandler({
      fetchImpl: mockFetch,
      sleepImpl: async () => {},
      retryDelayMs: 0,
    });

    const loginRes = await worker.fetch(
      new Request("https://cronela.workers.dev/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessKey: BASE_ENV.APP_ACCESS_KEY }),
      }),
      BASE_ENV
    );
    const cookie = extractCookiePair(loginRes);

    // Ticket inexistente -> 404
    const notFoundRes = await worker.fetch(
      new Request("https://cronela.workers.dev/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ ticketId: "T-NO-EXISTE" }),
      }),
      BASE_ENV
    );
    assert.equal(notFoundRes.status, 404);

    // Ticket real T-002 (portugues)
    const analyzeRes = await worker.fetch(
      new Request("https://cronela.workers.dev/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ ticketId: "T-002" }),
      }),
      BASE_ENV
    );
    assert.equal(analyzeRes.status, 200);
    const data = (await analyzeRes.json()) as {
      prediccion: Record<string, unknown>;
      metricas: Record<string, unknown>;
    };

    assert.equal(omniCalls, 2);
    assert.equal(data.prediccion.id, "T-002");
    assert.equal(data.prediccion.categoria, "acceso");
    assert.equal(data.prediccion.urgencia, "alta");
    assert.equal(data.prediccion.accion, "responder");
    assert.deepEqual(data.prediccion.citas, ["kb-05-inicio-de-sesion-y-contrasena.md"]);
    assert.equal(data.metricas.tentativas_qualidade, 2);
    assert.equal(data.metricas.tokens_entrada, 8500);
    assert.equal(data.metricas.tokens_saida, 180);
    assert.equal(data.metricas.tokens_total, 8680);
  });

  it("nunca expone OMNIROUTER_API_KEY en respuestas de error", async () => {
    const failingFetch: typeof fetch = async () => {
      throw new Error(`Network failed with key ${BASE_ENV.OMNIROUTER_API_KEY}`);
    };

    const worker = createWorkerHandler({
      fetchImpl: failingFetch,
      sleepImpl: async () => {},
      retryDelayMs: 0,
    });

    const loginRes = await worker.fetch(
      new Request("https://cronela.workers.dev/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessKey: BASE_ENV.APP_ACCESS_KEY }),
      }),
      BASE_ENV
    );
    const cookie = extractCookiePair(loginRes);

    const res = await worker.fetch(
      new Request("https://cronela.workers.dev/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: cookie },
        body: JSON.stringify({ ticketId: "T-002" }),
      }),
      BASE_ENV
    );
    assert.equal(res.status, 502);
    const bodyText = await res.text();
    assert.ok(!bodyText.includes(BASE_ENV.OMNIROUTER_API_KEY!));
  });
});
