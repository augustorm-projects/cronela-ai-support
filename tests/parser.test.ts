import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  ValidationError,
  extrairJson,
  normalizarCampos,
} from "../src/outputParser.ts";

describe("Parser JSON (paridad con test_parser.py)", () => {
  const dados = {
    categoria: "facturacion",
    urgencia: "media",
    accion: "responder",
  };
  const textoJson = JSON.stringify(dados);

  it("extrae JSON puro", () => {
    assert.deepEqual(extrairJson(textoJson), dados);
  });

  it("extrae JSON dentro de bloque Markdown", () => {
    const texto = "```json\n" + textoJson + "\n```";
    assert.deepEqual(extrairJson(texto), dados);
  });

  it("extrae JSON con explicacion anterior", () => {
    const texto =
      "Analisis del ticket.\nLa politica vigente debe aplicarse.\n\n```json\n" +
      textoJson +
      "\n```";
    assert.deepEqual(extrairJson(texto), dados);
  });

  it("extrae JSON con explicacion posterior", () => {
    const texto = "```json\n" + textoJson + "\n```\nFin del analisis.";
    assert.deepEqual(extrairJson(texto), dados);
  });

  it("rechaza texto sin JSON", () => {
    assert.throws(() => extrairJson("No hay JSON."), ValidationError);
  });

  it("rechaza respuesta vacia", () => {
    assert.throws(() => extrairJson(""), ValidationError);
  });

  it("rechaza multiples objetos JSON", () => {
    const texto =
      "```json\n" + textoJson + "\n```\n```json\n" + '{"categoria":"otro"}' + "\n```";
    assert.throws(() => extrairJson(texto), ValidationError);
  });

  it("rechaza array JSON en lugar de objeto", () => {
    assert.throws(() => extrairJson('["acceso", "alta"]'), ValidationError);
  });
});

describe("Normalizacion de campos ES/PT (paridad con test_parser.py)", () => {
  it("normaliza campo en portugues", () => {
    const resultado = normalizarCampos({ resposta: "Ola, tudo bem?" });
    assert.equal(resultado.respuesta, "Ola, tudo bem?");
    assert.equal("resposta" in resultado, false);
  });

  it("preserva campo oficial", () => {
    const entrada = { respuesta: "Hola!" };
    assert.deepEqual(normalizarCampos(entrada), entrada);
  });

  it("normaliza multiples campos traducidos", () => {
    const entrada = {
      resposta: "Ola!",
      "urgência": "media",
      "ação": "responder",
      "citações": [],
    };
    assert.deepEqual(normalizarCampos(entrada), {
      respuesta: "Ola!",
      urgencia: "media",
      accion: "responder",
      citas: [],
    });
  });

  it("rechaza campos ambiguos", () => {
    const entrada = {
      respuesta: "Texto A",
      resposta: "Texto B",
    };
    assert.throws(() => normalizarCampos(entrada), ValidationError);
  });

  it("preserva campo desconocido para que el validador lo rechace", () => {
    const entrada = { campo_inventado: "teste" };
    assert.deepEqual(normalizarCampos(entrada), entrada);
  });
});
