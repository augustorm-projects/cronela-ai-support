export type Categoria =
  | "facturacion"
  | "acceso"
  | "plan"
  | "incidencia"
  | "uso"
  | "otro";

export type Urgencia = "alta" | "media" | "baja";

export type Accion = "responder" | "escalar";

export interface Ticket {
  id: string;
  fecha?: string;
  canal: string;
  pais: string;
  plan: string;
  asunto: string;
  mensaje: string;
  [key: string]: unknown;
}

export type KnowledgeDocuments = Record<string, string>;

export interface Prediccion {
  id: string;
  categoria: Categoria;
  urgencia: Urgencia;
  accion: Accion;
  respuesta: string | null;
  citas: string[];
}

export interface MetricasProcesamiento {
  modelo: string;
  latencia_segundos: number;
  tokens_entrada: number | null;
  tokens_saida: number | null;
  tokens_total: number | null;
  tentativas_qualidade: number;
}

export interface AnaliseResultado {
  prediccion: Prediccion;
  metricas: MetricasProcesamiento;
}

export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface ChatMetricas {
  modelo: string;
  latencia_segundos: number;
  tokens_entrada: number | null;
  tokens_saida: number | null;
  tokens_total: number | null;
}

export interface ChatResultado {
  respuesta: string;
  metricas: ChatMetricas;
}

export interface AssetsFetcher {
  fetch(input: Request | string, init?: RequestInit): Promise<Response>;
}

export interface Env {
  ASSETS?: AssetsFetcher;
  OMNIROUTER_API_KEY?: string;
  OMNIROUTER_BASE_URL?: string;
  OMNIROUTER_MODEL?: string;
  APP_ACCESS_KEY?: string;
  APP_SESSION_SECRET?: string;
  APP_SESSION_TTL_SECONDS?: string;
}
