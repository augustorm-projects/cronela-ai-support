import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { KNOWLEDGE_DOCUMENTS } from "../src/generated/dataBundle.ts";
import { ValidationError } from "../src/outputParser.ts";
import { sanitizarTexto, sanitizarTicket } from "../src/sanitizer.ts";
import { validarPrediccion } from "../src/schemas.ts";

function makeValidPrediccion(): Record<string, unknown> {
  return {
    id: "TEST-001",
    categoria: "acceso",
    urgencia: "alta",
    accion: "responder",
    respuesta: "Texto de prueba.",
    citas: ["kb-05-inicio-de-sesion-y-contrasena.md"],
  };
}

describe("Guardrails (paridad con test_guardrails.py y sanitizer.py)", () => {
  it("acepta prediccion valida", () => {
    const resultado = validarPrediccion(makeValidPrediccion(), KNOWLEDGE_DOCUMENTS);
    assert.equal(resultado.categoria, "acceso");
  });

  it("rechaza categoria invalida", () => {
    const pred = makeValidPrediccion();
    pred.categoria = "seguridad";
    assert.throws(() => validarPrediccion(pred, KNOWLEDGE_DOCUMENTS), ValidationError);
  });

  it("rechaza urgencia invalida", () => {
    const pred = makeValidPrediccion();
    pred.urgencia = "critica";
    assert.throws(() => validarPrediccion(pred, KNOWLEDGE_DOCUMENTS), ValidationError);
  });

  it("rechaza accion invalida", () => {
    const pred = makeValidPrediccion();
    pred.accion = "enviar";
    assert.throws(() => validarPrediccion(pred, KNOWLEDGE_DOCUMENTS), ValidationError);
  });

  it("rechaza cita inventada", () => {
    const pred = makeValidPrediccion();
    pred.citas = ["kb-99-inventado.md"];
    assert.throws(() => validarPrediccion(pred, KNOWLEDGE_DOCUMENTS), ValidationError);
  });

  it("rechaza cita con propiedad de prototipo (toString)", () => {
    const pred = makeValidPrediccion();
    pred.citas = ["toString"];
    assert.throws(() => validarPrediccion(pred, KNOWLEDGE_DOCUMENTS), ValidationError);
  });

  it("rechaza campos extra no permitidos (extra=forbid)", () => {
    const pred = makeValidPrediccion();
    pred.extra_field = "invalido";
    assert.throws(() => validarPrediccion(pred, KNOWLEDGE_DOCUMENTS), ValidationError);
  });

  it("rechaza respuesta vacia cuando accion es responder", () => {
    const pred = makeValidPrediccion();
    pred.respuesta = "";
    assert.throws(() => validarPrediccion(pred, KNOWLEDGE_DOCUMENTS), ValidationError);
  });

  it("rechaza respuesta solo con espacios", () => {
    const pred = makeValidPrediccion();
    pred.respuesta = "   \n\t  ";
    assert.throws(() => validarPrediccion(pred, KNOWLEDGE_DOCUMENTS), ValidationError);
  });

  it("rechaza respuesta sin fuentes para categorias distintas de otro", () => {
    const pred = makeValidPrediccion();
    pred.citas = [];
    assert.throws(() => validarPrediccion(pred, KNOWLEDGE_DOCUMENTS), ValidationError);
  });

  it("acepta escalamiento valido con respuesta null y sin citas", () => {
    const pred = makeValidPrediccion();
    pred.accion = "escalar";
    pred.respuesta = null;
    pred.citas = [];
    const resultado = validarPrediccion(pred, KNOWLEDGE_DOCUMENTS);
    assert.equal(resultado.accion, "escalar");
    assert.equal(resultado.respuesta, null);
  });

  it("acepta respuesta de cortesia en categoria otro sin citas", () => {
    const pred = makeValidPrediccion();
    pred.categoria = "otro";
    pred.urgencia = "baja";
    pred.respuesta = "Muchas gracias.";
    pred.citas = [];
    const resultado = validarPrediccion(pred, KNOWLEDGE_DOCUMENTS);
    assert.deepEqual(resultado.citas, []);
  });

  it("sanitiza emails, credenciales y API keys en espanol y portugues", () => {
    const casos: Array<[string, string]> = [
      ["Meu email é cliente@example.com", "[EMAIL_OCULTO]"],
      ["Minha senha é Exemplo123", "[CREDENCIAL_OCULTA]"],
      ["Mi contraseña es Prueba456", "[CREDENCIAL_OCULTA]"],
      ["Password: Teste789", "[CREDENCIAL_OCULTA]"],
      ["Minha API key: sk-exemplo123456789", "[API_KEY_OCULTA]"],
    ];

    for (const [original, esperado] of casos) {
      const sanitizado = sanitizarTexto(original);
      assert.ok(sanitizado.includes(esperado), `Esperado ${esperado} em ${sanitizado}`);
    }

    const textoNormal = "Esqueci minha senha.";
    assert.equal(sanitizarTexto(textoNormal), textoNormal);
  });

  it("sanitiza ticket sin mutar el objeto original", () => {
    const ticket = {
      mensaje: "Mi contraseña es Prueba123 y mi correo es test@example.com",
    };
    const resultado = sanitizarTicket(ticket);

    assert.ok(!resultado.mensaje.includes("Prueba123"));
    assert.ok(!resultado.mensaje.includes("test@example.com"));
    assert.ok(resultado.mensaje.includes("[CREDENCIAL_OCULTA]"));
    assert.ok(resultado.mensaje.includes("[EMAIL_OCULTO]"));
    assert.ok(ticket.mensaje.includes("Prueba123"));
  });
});
