// Ported from engine.py for Cloudflare Workers runtime (Fetch API, no Node-only APIs).

import {
  ValidationError,
  extrairJson,
  normalizarCampos,
} from "./outputParser.ts";
import { CHAT_SYSTEM_PROMPT, SYSTEM_PROMPT } from "./prompts.ts";
import { sanitizarTexto, sanitizarTicket } from "./sanitizer.ts";
import { validarPrediccion } from "./schemas.ts";
import type {
  AnaliseResultado,
  ChatMessage,
  ChatResultado,
  KnowledgeDocuments,
  MetricasProcesamiento,
  Ticket,
} from "./types.ts";

export const DEFAULT_OMNIROUTER_BASE_URL =
  "https://omni.mtgai01.montagne.com.ar/v1";
export const DEFAULT_OMNIROUTER_MODEL = "claude/claude-sonnet-4-6";

export const CHAT_MAX_MESSAGES = 24;
export const CHAT_MAX_MESSAGE_CHARS = 2_000;
export const CHAT_MAX_TOTAL_CHARS = 16_000;
export const CHAT_MAX_OUTPUT_TOKENS = 1_500;

const CAMPOS_PERMITIDOS = [
  "id",
  "fecha",
  "canal",
  "pais",
  "plan",
  "asunto",
  "mensaje",
] as const;

const RETRYABLE_HTTP_STATUSES = new Set([408, 429, 500, 502, 503, 504]);

export class UpstreamApiError extends Error {
  readonly statusCode: number | null;

  constructor(message: string, statusCode: number | null = null) {
    super(message);
    this.name = "UpstreamApiError";
    this.statusCode = statusCode;
  }
}

export class ConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigurationError";
  }
}

export interface EngineConfig {
  apiKey: string;
  baseUrl?: string;
  model?: string;
  timeoutMs?: number;
  httpMaxRetries?: number;
  qualityMaxAttempts?: number;
  retryDelayMs?: number;
  fetchImpl?: typeof fetch;
  sleepImpl?: (ms: number) => Promise<void>;
}

interface ChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
}

export function redatarCredencial(texto: string, apiKey?: string): string {
  if (!apiKey) return texto;
  return texto.split(apiKey).join("[CREDENCIAL OCULTADA]");
}

export function prepararContexto(documentos: KnowledgeDocuments): string {
  return Object.entries(documentos)
    .map(([nome, conteudo]) => `DOCUMENTO: ${nome}\n${conteudo}`)
    .join("\n\n---\n\n");
}

export function montarDadosTicket(
  ticket: Ticket,
  documentos: KnowledgeDocuments
): string {
  const contexto = prepararContexto(documentos);

  // Enviar somente os campos necessarios (exclui correo e eventuais rotulos)
  const ticketLimpo: Record<string, unknown> = {};
  for (const campo of CAMPOS_PERMITIDOS) {
    if (ticket[campo] !== undefined) {
      ticketLimpo[campo] = ticket[campo];
    }
  }

  // Ocultar dados sensiveis antes de enviar a IA
  const ticketSanitizado = sanitizarTicket(ticketLimpo);

  return (
    "BASE DE CONOCIMIENTO:\n\n" +
    contexto +
    "\n\nTICKET A ANALIZAR:\n\n" +
    JSON.stringify(ticketSanitizado, null, 2)
  );
}

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function roundSeconds(ms: number): number {
  return Math.round(ms) / 1000;
}

interface ApiChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

function extrairTicketSeguro(ticket: Ticket): Record<string, unknown> {
  const ticketLimpo: Record<string, unknown> = {};
  for (const campo of CAMPOS_PERMITIDOS) {
    if (ticket[campo] !== undefined) {
      ticketLimpo[campo] = ticket[campo];
    }
  }
  return sanitizarTicket(ticketLimpo);
}

export function montarMensagensChat(
  mensagens: readonly ChatMessage[],
  documentos: KnowledgeDocuments,
  ticket?: Ticket | null
): ApiChatMessage[] {
  const contexto = prepararContexto(documentos);

  let systemPrompt =
    CHAT_SYSTEM_PROMPT + "\n\nBASE DE CONOCIMIENTO INTERNA:\n\n" + contexto;

  if (ticket) {
    const ticketSeguro = extrairTicketSeguro(ticket);
    systemPrompt +=
      "\n\nTICKET DE REFERENCIA:\n\n" + JSON.stringify(ticketSeguro, null, 2);
  }

  const mensajesApi: ApiChatMessage[] = [
    { role: "system", content: systemPrompt },
  ];

  for (const mensaje of mensagens) {
    const rol = mensaje.role;
    const contenido = mensaje.content;
    if (
      (rol === "user" || rol === "assistant") &&
      typeof contenido === "string"
    ) {
      mensajesApi.push({
        role: rol,
        content: rol === "user" ? sanitizarTexto(contenido) : contenido,
      });
    }
  }

  return mensajesApi;
}

async function executarChatCompletion(
  messages: ApiChatMessage[],
  config: EngineConfig,
  extraBody: Record<string, unknown> = {}
): Promise<{
  texto: string | null | undefined;
  metricas: Omit<MetricasProcesamiento, "tentativas_qualidade">;
}> {
  const apiKey = config.apiKey?.trim();
  if (!apiKey || apiKey === "YOUR_API_KEY_HERE") {
    throw new ConfigurationError("OMNIROUTER_API_KEY nao configurada.");
  }

  const baseUrl = (config.baseUrl?.trim() || DEFAULT_OMNIROUTER_BASE_URL).replace(
    /\/+$/,
    ""
  );
  const model = config.model?.trim() || DEFAULT_OMNIROUTER_MODEL;
  const timeoutMs = config.timeoutMs ?? 55_000;
  const httpMaxRetries = config.httpMaxRetries ?? 2;
  const retryDelayMs = config.retryDelayMs ?? 1_000;
  const fetchImpl = config.fetchImpl ?? fetch;
  const sleepImpl = config.sleepImpl ?? defaultSleep;

  const endpoint = `${baseUrl}/chat/completions`;
  const inicio = performance.now();
  let lastError: unknown = null;

  for (let attempt = 0; attempt <= httpMaxRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetchImpl(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          ...extraBody,
        }),
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (!response.ok) {
        const status = response.status;
        if (RETRYABLE_HTTP_STATUSES.has(status) && attempt < httpMaxRetries) {
          await sleepImpl(retryDelayMs * (attempt + 1));
          continue;
        }
        throw new UpstreamApiError(
          `Erro HTTP ${status} ao consultar Omnirouter.`,
          status
        );
      }

      const payload = (await response.json()) as ChatCompletionResponse;
      const latencia = performance.now() - inicio;
      const texto = payload.choices?.[0]?.message?.content;

      const uso = payload.usage;
      const metricas = {
        modelo: model,
        latencia_segundos: roundSeconds(latencia),
        tokens_entrada: uso?.prompt_tokens ?? null,
        tokens_saida: uso?.completion_tokens ?? null,
        tokens_total: uso?.total_tokens ?? null,
      };

      return { texto, metricas };
    } catch (error) {
      clearTimeout(timer);

      if (error instanceof ValidationError || error instanceof ConfigurationError) {
        throw error;
      }

      if (error instanceof UpstreamApiError) {
        throw error;
      }

      lastError = error;
      if (attempt < httpMaxRetries) {
        await sleepImpl(retryDelayMs * (attempt + 1));
        continue;
      }
    }
  }

  const rawMessage =
    lastError instanceof Error ? lastError.message : "Falha de comunicacao.";
  const safeMessage = redatarCredencial(rawMessage, apiKey);
  throw new UpstreamApiError(`Erro de rede ao consultar Omnirouter: ${safeMessage}`);
}

export async function consultarIa(
  instrucoes: string,
  dados: string,
  config: EngineConfig
): Promise<{
  resultado: Record<string, unknown>;
  metricas: Omit<MetricasProcesamiento, "tentativas_qualidade">;
}> {
  const { texto, metricas } = await executarChatCompletion(
    [
      { role: "system", content: instrucoes },
      { role: "user", content: dados },
    ],
    config
  );

  const extraido = extrairJson(texto);
  const normalizado = normalizarCampos(extraido);

  return { resultado: normalizado, metricas };
}

export async function consultarChat(
  mensagens: readonly ChatMessage[],
  documentos: KnowledgeDocuments,
  config: EngineConfig,
  ticket?: Ticket | null
): Promise<ChatResultado> {
  const mensajesApi = montarMensagensChat(mensagens, documentos, ticket);
  const { texto, metricas } = await executarChatCompletion(
    mensajesApi,
    config,
    { max_tokens: CHAT_MAX_OUTPUT_TOKENS }
  );

  const respuesta = (texto ?? "").trim();
  if (!respuesta) {
    throw new ValidationError("Resposta vazia da IA no chat.");
  }

  return { respuesta, metricas };
}

export async function analisarTicketUmaVez(
  ticket: Ticket,
  documentos: KnowledgeDocuments,
  config: EngineConfig
): Promise<{
  prediccion: AnaliseResultado["prediccion"];
  metricas: Omit<MetricasProcesamiento, "tentativas_qualidade">;
}> {
  const dados = montarDadosTicket(ticket, documentos);
  const { resultado, metricas } = await consultarIa(SYSTEM_PROMPT, dados, config);

  // O identificador vem do sistema, nao da IA
  resultado.id = ticket.id;

  const prediccion = validarPrediccion(resultado, documentos);
  return { prediccion, metricas };
}

export async function analisarTicket(
  ticket: Ticket,
  documentos: KnowledgeDocuments,
  config: EngineConfig,
  singleAttemptFn: typeof analisarTicketUmaVez = analisarTicketUmaVez
): Promise<AnaliseResultado> {
  const maxTentativas = config.qualityMaxAttempts ?? 3;
  const retryDelayMs = config.retryDelayMs ?? 1_000;
  const sleepImpl = config.sleepImpl ?? defaultSleep;
  const inicio = performance.now();

  for (let tentativa = 1; tentativa <= maxTentativas; tentativa++) {
    try {
      const { prediccion, metricas } = await singleAttemptFn(
        ticket,
        documentos,
        config
      );

      return {
        prediccion,
        metricas: {
          ...metricas,
          tentativas_qualidade: tentativa,
          latencia_segundos: roundSeconds(performance.now() - inicio),
        },
      };
    } catch (error) {
      const isQualityError =
        error instanceof ValidationError || error instanceof SyntaxError;

      if (!isQualityError || tentativa === maxTentativas) {
        throw error;
      }

      await sleepImpl(retryDelayMs);
    }
  }

  throw new ValidationError("Falha ao validar resposta apos tentativas maximas.");
}
