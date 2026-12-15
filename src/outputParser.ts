// Ported from output_parser.py with identical extraction & normalization rules.

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function extrairJson(texto: unknown): Record<string, unknown> {
  if (typeof texto !== "string" || !texto.trim()) {
    throw new ValidationError("Resposta vazia da IA.");
  }

  const trimmed = texto.trim();

  // ESTRATEGIA 1: Tentar interpretar JSON puro
  try {
    const resultado: unknown = JSON.parse(trimmed);
    if (isPlainObject(resultado)) {
      return resultado;
    }
  } catch {
    // Seguir para estrategia 2
  }

  // ESTRATEGIA 2: Localizar JSON dentro de blocos Markdown
  const regex = /```(?:json)?\s*([\s\S]*?)```/gi;
  const candidatos: Record<string, unknown>[] = [];

  for (const match of trimmed.matchAll(regex)) {
    const bloco = match[1]?.trim();
    if (!bloco) continue;
    try {
      const resultado: unknown = JSON.parse(bloco);
      if (isPlainObject(resultado)) {
        candidatos.push(resultado);
      }
    } catch {
      continue;
    }
  }

  if (candidatos.length === 1) {
    return candidatos[0];
  }

  if (candidatos.length > 1) {
    throw new ValidationError("Resposta ambigua: varios objetos JSON.");
  }

  throw new ValidationError("Nao foi encontrado um objeto JSON valido.");
}

const ALIASES: Record<string, string> = {
  resposta: "respuesta",
  urgencia: "urgencia",
  "urgência": "urgencia",
  "ação": "accion",
  acao: "accion",
  "acción": "accion",
  "categoría": "categoria",
  "citações": "citas",
  citacoes: "citas",
};

export function normalizarCampos(
  resultado: Record<string, unknown>
): Record<string, unknown> {
  const copia: Record<string, unknown> = { ...resultado };

  for (const [alternativo, oficial] of Object.entries(ALIASES)) {
    if (alternativo === oficial) {
      continue;
    }

    if (Object.prototype.hasOwnProperty.call(copia, alternativo)) {
      if (Object.prototype.hasOwnProperty.call(copia, oficial)) {
        throw new ValidationError(`Campos ambiguos: ${oficial}`);
      }

      copia[oficial] = copia[alternativo];
      delete copia[alternativo];
    }
  }

  return copia;
}
