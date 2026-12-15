// Ported from sanitizer.py with identical redaction patterns and behavior.

const PADRAO_EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

const PADRAO_CREDENCIAL =
  /\b(senha|contrase(?:ñ|n)a|password|clave)\s*(?:é|es|:|=)\s*[^\s,;]+/gi;

const PADRAO_API_KEY = /\bsk-[A-Za-z0-9_-]{10,}\b/g;

export function sanitizarTexto(texto: string): string {
  return texto
    .replace(PADRAO_EMAIL, "[EMAIL_OCULTO]")
    .replace(PADRAO_CREDENCIAL, "$1: [CREDENCIAL_OCULTA]")
    .replace(PADRAO_API_KEY, "[API_KEY_OCULTA]");
}

export function sanitizarTicket<T extends Record<string, unknown>>(ticket: T): T {
  const ticketSeguro: Record<string, unknown> = { ...ticket };

  for (const campo of ["asunto", "mensaje"]) {
    if (typeof ticketSeguro[campo] === "string") {
      ticketSeguro[campo] = sanitizarTexto(ticketSeguro[campo] as string);
    }
  }

  return ticketSeguro as T;
}
