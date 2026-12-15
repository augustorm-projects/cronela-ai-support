// Ported from schemas.py preserving strict extra="forbid" schema and citation checks.

import { ValidationError } from "./outputParser.ts";
import type {
  Accion,
  Categoria,
  KnowledgeDocuments,
  Prediccion,
  Urgencia,
} from "./types.ts";

const ALLOWED_KEYS = new Set([
  "id",
  "categoria",
  "urgencia",
  "accion",
  "respuesta",
  "citas",
]);

const ALLOWED_CATEGORIAS = new Set<Categoria>([
  "facturacion",
  "acceso",
  "plan",
  "incidencia",
  "uso",
  "otro",
]);

const ALLOWED_URGENCIAS = new Set<Urgencia>(["alta", "media", "baja"]);

const ALLOWED_ACCIONES = new Set<Accion>(["responder", "escalar"]);

export function validarPrediccion(
  resultado: Record<string, unknown>,
  documentos: KnowledgeDocuments
): Prediccion {
  if (typeof resultado !== "object" || resultado === null || Array.isArray(resultado)) {
    throw new ValidationError("Prediccion deve ser um objeto.");
  }

  // ConfigDict(extra="forbid")
  for (const key of Object.keys(resultado)) {
    if (!ALLOWED_KEYS.has(key)) {
      throw new ValidationError(`Campo nao permitido: ${key}`);
    }
  }

  const { id, categoria, urgencia, accion, respuesta, citas } = resultado;

  if (typeof id !== "string" || !id) {
    throw new ValidationError("Campo 'id' obrigatorio e deve ser string.");
  }

  if (typeof categoria !== "string" || !ALLOWED_CATEGORIAS.has(categoria as Categoria)) {
    throw new ValidationError(`Categoria invalida: ${String(categoria)}`);
  }

  if (typeof urgencia !== "string" || !ALLOWED_URGENCIAS.has(urgencia as Urgencia)) {
    throw new ValidationError(`Urgencia invalida: ${String(urgencia)}`);
  }

  if (typeof accion !== "string" || !ALLOWED_ACCIONES.has(accion as Accion)) {
    throw new ValidationError(`Accion invalida: ${String(accion)}`);
  }

  if (respuesta !== null && typeof respuesta !== "string") {
    throw new ValidationError("Campo 'respuesta' deve ser string ou null.");
  }

  if (!Array.isArray(citas) || !citas.every((item) => typeof item === "string")) {
    throw new ValidationError("Campo 'citas' deve ser uma lista de strings.");
  }

  // Verificar se os documentos citados existem (safe against prototype keys)
  for (const cita of citas) {
    if (!Object.prototype.hasOwnProperty.call(documentos, cita)) {
      throw new ValidationError(`Documento inexistente: ${cita}`);
    }
  }

  // Uma resposta precisa conter texto e fontes (exceto cortesia em 'otro')
  if (accion === "responder") {
    if (!respuesta) {
      throw new ValidationError("Resposta obrigatoria ausente.");
    }

    if (!respuesta.trim()) {
      throw new ValidationError("Resposta vazia.");
    }

    if (citas.length === 0 && categoria !== "otro") {
      throw new ValidationError("Resposta sem fundamentacao documental.");
    }
  }

  return {
    id,
    categoria: categoria as Categoria,
    urgencia: urgencia as Urgencia,
    accion: accion as Accion,
    respuesta: respuesta as string | null,
    citas: [...citas],
  };
}
