import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import {
  analisarTicket,
  montarDadosTicket,
  redatarCredencial,
} from "../src/engine.ts";
import { KNOWLEDGE_DOCUMENTS, TICKETS } from "../src/generated/dataBundle.ts";
import { ValidationError } from "../src/outputParser.ts";
import { SYSTEM_PROMPT } from "../src/prompts.ts";
import type { AnaliseResultado, Ticket } from "../src/types.ts";

const ROOT = process.cwd();

describe("Reintentos y motor (paridad con test_retry.py y prompts.py)", () => {
  const dummyTicket: Ticket = {
    id: "TEST-001",
    canal: "correo",
    pais: "AR",
    plan: "basico",
    asunto: "Consulta",
    mensaje: "Hola",
  };

  it("recupera ante JSON invalido en el primer intento", async () => {
    let calls = 0;
    const fakeSingleAttempt = async (): Promise<{
      prediccion: AnaliseResultado["prediccion"];
      metricas: Omit<AnaliseResultado["metricas"], "tentativas_qualidade">;
    }> => {
      calls++;
      if (calls === 1) {
        throw new ValidationError("JSON invalido");
      }
      return {
        prediccion: {
          id: "TEST-001",
          categoria: "acceso",
          urgencia: "alta",
          accion: "responder",
          respuesta: "Ok",
          citas: ["kb-05-inicio-de-sesion-y-contrasena.md"],
        },
        metricas: {
          modelo: "test-model",
          latencia_segundos: 1.0,
          tokens_entrada: 100,
          tokens_saida: 20,
          tokens_total: 120,
        },
      };
    };

    const { prediccion, metricas } = await analisarTicket(
      dummyTicket,
      KNOWLEDGE_DOCUMENTS,
      {
        apiKey: "test-key",
        retryDelayMs: 0,
        sleepImpl: async () => {},
      },
      fakeSingleAttempt
    );

    assert.equal(prediccion.categoria, "acceso");
    assert.equal(calls, 2);
    assert.equal(metricas.tentativas_qualidade, 2);
  });

  it("respeta el limite maximo de 3 intentos", async () => {
    let calls = 0;
    const alwaysInvalid = async () => {
      calls++;
      throw new ValidationError("Resposta invalida");
    };

    await assert.rejects(
      () =>
        analisarTicket(
          dummyTicket,
          KNOWLEDGE_DOCUMENTS,
          {
            apiKey: "test-key",
            retryDelayMs: 0,
            sleepImpl: async () => {},
          },
          alwaysInvalid
        ),
      ValidationError
    );

    assert.equal(calls, 3);
  });

  it("tiene exito en el primer intento", async () => {
    let calls = 0;
    const okAttempt = async () => {
      calls++;
      return {
        prediccion: {
          id: "TEST-003",
          categoria: "uso" as const,
          urgencia: "baja" as const,
          accion: "responder" as const,
          respuesta: "Guia de uso",
          citas: ["kb-08-sincronizacion-google-calendar.md"],
        },
        metricas: {
          modelo: "test-model",
          latencia_segundos: 0.5,
          tokens_entrada: 100,
          tokens_saida: 20,
          tokens_total: 120,
        },
      };
    };

    const { metricas } = await analisarTicket(
      dummyTicket,
      KNOWLEDGE_DOCUMENTS,
      {
        apiKey: "test-key",
        retryDelayMs: 0,
        sleepImpl: async () => {},
      },
      okAttempt
    );

    assert.equal(calls, 1);
    assert.equal(metricas.tentativas_qualidade, 1);
  });

  it("preserva SYSTEM_PROMPT identico a prompts.py", () => {
    const pySource = readFileSync(join(ROOT, "prompts.py"), "utf8").replace(/\r\n/g, "\n");
    const match = pySource.match(/SYSTEM_PROMPT\s*=\s*"""([\s\S]*?)"""/);
    assert.ok(match, "Debe encontrar SYSTEM_PROMPT en prompts.py");
    assert.equal(SYSTEM_PROMPT, match[1]);
  });

  it("incluye los 15 documentos KB y los 40 tickets sin exponer correo", () => {
    assert.equal(Object.keys(KNOWLEDGE_DOCUMENTS).length, 15);
    assert.equal(TICKETS.length, 40);
    for (const ticket of TICKETS) {
      assert.equal("correo" in ticket, false);
      assert.ok(ticket.id && ticket.asunto && ticket.mensaje);
    }
  });

  it("montarDadosTicket excluye campos prohibidos y sanitiza credenciales", () => {
    const payload = montarDadosTicket(
      {
        id: "T-999",
        fecha: "2026-11-20T10:00:00Z",
        canal: "correo",
        pais: "BR",
        plan: "equipo",
        correo: "privado@cliente.example",
        etiqueta_secreta: "facturacion",
        asunto: "Ajuda senha",
        mensaje: "Minha senha é Segredo99 e email suporte@loja.com",
      },
      KNOWLEDGE_DOCUMENTS
    );

    assert.ok(!payload.includes("privado@cliente.example"));
    assert.ok(!payload.includes("etiqueta_secreta"));
    assert.ok(!payload.includes("Segredo99"));
    assert.ok(!payload.includes("suporte@loja.com"));
    assert.ok(payload.includes("[CREDENCIAL_OCULTA]"));
    assert.ok(payload.includes("[EMAIL_OCULTO]"));
  });

  it("redatarCredencial oculta siempre la clave de API", () => {
    const safe = redatarCredencial("Error with key sk-secret-1234567890", "sk-secret-1234567890");
    assert.ok(!safe.includes("sk-secret-1234567890"));
    assert.ok(safe.includes("[CREDENCIAL OCULTADA]"));
  });
});
