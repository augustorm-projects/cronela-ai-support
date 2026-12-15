const I18N = {
  es: {
    authTitle: "Acceso restringido",
    authSubtitle:
      "Ingresá la clave de acceso para consultar la bandeja de soporte y la base de conocimiento interna.",
    accessKeyLabel: "Clave de acceso",
    loginButton: "Ingresar",
    loginLoading: "Verificando...",
    authFootnote:
      "La IA sugiere. El agente decide. No se envían respuestas automáticamente.",
    authNotConfigured:
      "El servidor aún no tiene configurada la variable secreta APP_ACCESS_KEY. Configurala con Wrangler antes de habilitar el acceso.",
    aiNotConfiguredBanner:
      "Aviso: la clave OMNIROUTER_API_KEY aún no está configurada en el backend. Podés navegar tickets y documentación, pero el análisis con IA se habilitará cuando se cargue la credencial.",
    sidebarTitle: "Bandeja de soporte",
    navInbox: "🎧 Bandeja de soporte",
    navChat: "💬 Chat de prueba",
    searchLabel: "Buscar ticket",
    searchPlaceholder: "ID, asunto o mensaje",
    selectLabel: "Seleccionar ticket",
    noTicketsFound: "No se encontraron tickets.",
    showingLabel: "Mostrando",
    logoutButton: "Cerrar sesión",
    appTitle: "🎧 Cronela | Soporte Inteligente",
    appCaption: "Asistente de atención al cliente con inteligencia artificial",
    metricTotal: "Tickets totales",
    metricAnalyzed: "Analizados",
    metricPending: "Pendientes",
    metricDocs: "Documentos internos",
    metaTicket: "Ticket:",
    metaCountry: "País:",
    metaChannel: "Canal:",
    metaPlan: "Plan:",
    customerMessageTitle: "Mensaje del cliente",
    analysisTitle: "Análisis de inteligencia artificial",
    analyzeButton: "Analizar ticket",
    analyzingSpinner: "Analizando ticket y consultando la documentación interna...",
    analysisPlaceholder:
      "Seleccioná un ticket y presioná 'Analizar ticket' para comenzar.",
    resultCategory: "Categoría",
    resultUrgency: "Urgencia",
    resultAction: "Acción",
    priorityHigh: "Ticket de prioridad alta",
    priorityMedium: "Ticket de prioridad media",
    priorityLow: "Ticket de prioridad baja",
    recommendReply: "La IA recomienda responder al cliente.",
    recommendEscalate:
      "La IA recomienda escalar este ticket para revisión por otro equipo.",
    suggestedResponseLabel: "Respuesta sugerida — editable",
    copyButton: "Copiar respuesta",
    copiedButton: "¡Copiada!",
    reviewBeforeSending: "Revisá la respuesta antes de enviarla.",
    sourcesTitle: "Fuentes consultadas",
    noApplicableDocs: "No se identificaron documentos aplicables.",
    techMetricsTitle: "Métricas del procesamiento",
    metricLatency: "Latencia",
    metricInputTokens: "Tokens de entrada",
    metricOutputTokens: "Tokens de salida",
    modelLabel: "Modelo:",
    attemptsLabel: "Intentos de validación:",
    downloadJson: "Descargar predicción JSON",
    fullKbTitle: "Base de conocimiento completa",
    footerCaption:
      "Cronela — Prueba técnica | La IA sugiere. El agente decide. No se envían respuestas automáticamente.",
    genericAnalyzeError:
      "No fue posible analizar el ticket. Revisalo manualmente o intentá nuevamente.",
    technicalErrorPrefix: "Error técnico:",
    sessionExpired: "Tu sesión expiró. Ingresá nuevamente.",
    invalidCredentials: "Clave de acceso incorrecta.",
  },
  pt: {
    authTitle: "Acesso restrito",
    authSubtitle:
      "Informe a chave de acesso para consultar a fila de suporte e a base de conhecimento interna.",
    accessKeyLabel: "Chave de acesso",
    loginButton: "Entrar",
    loginLoading: "Verificando...",
    authFootnote:
      "A IA sugere. O agente decide. Nenhuma resposta é enviada automaticamente.",
    authNotConfigured:
      "O servidor ainda não possui a variável secreta APP_ACCESS_KEY configurada. Configure-a com o Wrangler antes de liberar o acesso.",
    aiNotConfiguredBanner:
      "Aviso: a chave OMNIROUTER_API_KEY ainda não está configurada no backend. Você pode navegar pelos tickets e documentos, mas a análise por IA será habilitada quando a credencial for adicionada.",
    sidebarTitle: "Caixa de suporte",
    navInbox: "🎧 Caixa de suporte",
    navChat: "💬 Chat de teste",
    searchLabel: "Buscar ticket",
    searchPlaceholder: "ID, assunto ou mensagem",
    selectLabel: "Selecionar ticket",
    noTicketsFound: "Nenhum ticket encontrado.",
    showingLabel: "Exibindo",
    logoutButton: "Sair",
    appTitle: "🎧 Cronela | Suporte Inteligente",
    appCaption: "Assistente de atendimento ao cliente com inteligência artificial",
    metricTotal: "Tickets totais",
    metricAnalyzed: "Analisados",
    metricPending: "Pendentes",
    metricDocs: "Documentos internos",
    metaTicket: "Ticket:",
    metaCountry: "País:",
    metaChannel: "Canal:",
    metaPlan: "Plano:",
    customerMessageTitle: "Mensagem do cliente",
    analysisTitle: "Análise de inteligência artificial",
    analyzeButton: "Analisar ticket",
    analyzingSpinner:
      "Analisando ticket e consultando a documentação interna...",
    analysisPlaceholder:
      "Selecione um ticket e clique em 'Analisar ticket' para começar.",
    resultCategory: "Categoria",
    resultUrgency: "Urgência",
    resultAction: "Ação",
    priorityHigh: "Ticket de prioridade alta",
    priorityMedium: "Ticket de prioridade média",
    priorityLow: "Ticket de prioridade baixa",
    recommendReply: "A IA recomenda responder ao cliente.",
    recommendEscalate:
      "A IA recomenda escalar este ticket para revisão por outra equipe.",
    suggestedResponseLabel: "Resposta sugerida — editável",
    copyButton: "Copiar resposta",
    copiedButton: "Copiada!",
    reviewBeforeSending: "Revise a resposta antes de enviá-la.",
    sourcesTitle: "Fontes consultadas",
    noApplicableDocs: "Não foram identificados documentos aplicáveis.",
    techMetricsTitle: "Métricas de processamento",
    metricLatency: "Latência",
    metricInputTokens: "Tokens de entrada",
    metricOutputTokens: "Tokens de saída",
    modelLabel: "Modelo:",
    attemptsLabel: "Tentativas de validação:",
    downloadJson: "Baixar predição JSON",
    fullKbTitle: "Base de conhecimento completa",
    footerCaption:
      "Cronela — Prova técnica | A IA sugere. O agente decide. Nenhuma resposta é enviada automaticamente.",
    genericAnalyzeError:
      "Não foi possível analisar o ticket. Revise manualmente ou tente novamente.",
    technicalErrorPrefix: "Erro técnico:",
    sessionExpired: "Sua sessão expirou. Faça login novamente.",
    invalidCredentials: "Chave de acesso incorreta.",
  },
};

const STORAGE_RESULTS_KEY = "cronela_session_resultados_v1";
const STORAGE_EDITS_KEY = "cronela_session_edits_v1";
const STORAGE_CHAT_MESSAGES_KEY = "cronela_chat_messages_v1";
const STORAGE_CHAT_TICKET_KEY = "cronela_chat_ticket_id_v1";
const STORAGE_LANG_KEY = "cronela_ui_lang_v1";

function clearAllSessionData() {
  try {
    sessionStorage.removeItem(STORAGE_RESULTS_KEY);
    sessionStorage.removeItem(STORAGE_EDITS_KEY);
    sessionStorage.removeItem(STORAGE_CHAT_MESSAGES_KEY);
    sessionStorage.removeItem(STORAGE_CHAT_TICKET_KEY);
  } catch {
    // Ignore storage errors
  }
}

const state = {
  lang: loadInitialLang(),
  tickets: [],
  filteredTickets: [],
  documentos: {},
  selectedTicketId: null,
  resultados: loadSessionJson(STORAGE_RESULTS_KEY),
  editedResponses: loadSessionJson(STORAGE_EDITS_KEY),
  aiConfigured: false,
  analyzingTicketId: null,
};

function loadInitialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    return saved === "pt" ? "pt" : "es";
  } catch {
    return "es";
  }
}

function loadSessionJson(key) {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveSessionJson(key, value) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function t(key) {
  return I18N[state.lang]?.[key] ?? I18N.es[key] ?? key;
}

function capitalize(value) {
  if (!value) return "";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

// Strict HTML escaping to prevent XSS when rendering internal Markdown documents
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderInlineMarkdown(text) {
  let html = escapeHtml(text);
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return html;
}

// Lightweight, dependency-free, XSS-safe Markdown renderer for KB documents
function renderMarkdown(markdown) {
  const lines = String(markdown || "").replace(/\r\n/g, "\n").split("\n");
  const parts = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{1,3})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      parts.push(`<h${level}>${renderInlineMarkdown(headingMatch[2].trim())}</h${level}>`);
      i++;
      continue;
    }

    // Markdown table
    if (
      line.includes("|") &&
      i + 1 < lines.length &&
      /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])
    ) {
      const parseRow = (row) =>
        row
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((cell) => renderInlineMarkdown(cell.trim()));

      const headers = parseRow(line);
      i += 2;
      const bodyRows = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
        bodyRows.push(parseRow(lines[i]));
        i++;
      }

      const thead = `<thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead>`;
      const tbody = `<tbody>${bodyRows
        .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`)
        .join("")}</tbody>`;
      parts.push(`<div class="md-table-wrap"><table>${thead}${tbody}</table></div>`);
      continue;
    }

    // Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(`<li>${renderInlineMarkdown(lines[i].replace(/^\s*[-*]\s+/, ""))}</li>`);
        i++;
      }
      parts.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${renderInlineMarkdown(lines[i].replace(/^\s*\d+\.\s+/, ""))}</li>`);
        i++;
      }
      parts.push(`<ol>${items.join("")}</ol>`);
      continue;
    }

    // Paragraph
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^#{1,3}\s+/.test(lines[i]) &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      paraLines.push(renderInlineMarkdown(lines[i]));
      i++;
    }
    parts.push(`<p>${paraLines.join("<br />")}</p>`);
  }

  return `<div class="md-doc">${parts.join("")}</div>`;
}

// DOM REFERENCES
const els = {
  authScreen: document.getElementById("auth-screen"),
  authConfigWarning: document.getElementById("auth-config-warning"),
  loginForm: document.getElementById("login-form"),
  accessKeyInput: document.getElementById("access-key-input"),
  loginError: document.getElementById("login-error"),
  loginSubmit: document.getElementById("login-submit"),

  appShell: document.getElementById("app-shell"),
  aiConfigBanner: document.getElementById("ai-config-banner"),
  ticketSearch: document.getElementById("ticket-search"),
  ticketSelect: document.getElementById("ticket-select"),
  sidebarEmptyWarning: document.getElementById("sidebar-empty-warning"),
  sidebarMatchCount: document.getElementById("sidebar-match-count"),
  logoutBtn: document.getElementById("logout-btn"),

  metricTotal: document.getElementById("metric-total"),
  metricAnalyzed: document.getElementById("metric-analyzed"),
  metricPending: document.getElementById("metric-pending"),
  metricDocs: document.getElementById("metric-docs"),

  noTicketMain: document.getElementById("no-ticket-main"),
  ticketWorkspace: document.getElementById("ticket-workspace"),
  ticketSubject: document.getElementById("ticket-subject"),
  metaId: document.getElementById("meta-id"),
  metaPais: document.getElementById("meta-pais"),
  metaCanal: document.getElementById("meta-canal"),
  metaPlan: document.getElementById("meta-plan"),
  ticketMessage: document.getElementById("ticket-message"),

  analyzeBtn: document.getElementById("analyze-btn"),
  analyzeSpinner: document.getElementById("analyze-spinner"),
  analyzeErrorBox: document.getElementById("analyze-error-box"),
  analyzeErrorMsg: document.getElementById("analyze-error-msg"),
  analyzeErrorTech: document.getElementById("analyze-error-tech"),

  analysisPlaceholder: document.getElementById("analysis-placeholder"),
  analysisResult: document.getElementById("analysis-result"),
  resCategoria: document.getElementById("res-categoria"),
  resUrgencia: document.getElementById("res-urgencia"),
  resAccion: document.getElementById("res-accion"),
  urgencyBanner: document.getElementById("urgency-banner"),

  actionResponderBlock: document.getElementById("action-responder-block"),
  actionEscalarBlock: document.getElementById("action-escalar-block"),
  suggestedResponse: document.getElementById("suggested-response"),
  copyResponseBtn: document.getElementById("copy-response-btn"),

  citationsList: document.getElementById("citations-list"),
  citationsEmpty: document.getElementById("citations-empty"),

  techLatency: document.getElementById("tech-latency"),
  techInputTokens: document.getElementById("tech-input-tokens"),
  techOutputTokens: document.getElementById("tech-output-tokens"),
  techModel: document.getElementById("tech-model"),
  techAttemptsWrap: document.getElementById("tech-attempts-wrap"),
  techAttempts: document.getElementById("tech-attempts"),
  techJson: document.getElementById("tech-json"),
  downloadJsonBtn: document.getElementById("download-json-btn"),

  fullKbBody: document.getElementById("full-kb-body"),
};

function applyLanguage() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.getAttribute("data-i18n");
    if (key) node.textContent = t(key);
  });
  els.ticketSearch.placeholder = t("searchPlaceholder");

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-lang") === state.lang);
  });

  if (!els.aiConfigBanner.classList.contains("hidden")) {
    els.aiConfigBanner.textContent = t("aiNotConfiguredBanner");
  }
  if (!els.authConfigWarning.classList.contains("hidden")) {
    els.authConfigWarning.textContent = t("authNotConfigured");
  }

  renderCurrentTicket();
}

function setLanguage(lang) {
  state.lang = lang === "pt" ? "pt" : "es";
  try {
    localStorage.setItem(STORAGE_LANG_KEY, state.lang);
  } catch {
    // Ignore storage error
  }
  applyLanguage();
}

function showAuthScreen({ authConfigured = true, errorMessage = "" } = {}) {
  els.appShell.classList.add("hidden");
  els.authScreen.classList.remove("hidden");

  if (!authConfigured) {
    els.authConfigWarning.textContent = t("authNotConfigured");
    els.authConfigWarning.classList.remove("hidden");
    els.loginSubmit.disabled = true;
    els.accessKeyInput.disabled = true;
  } else {
    els.authConfigWarning.classList.add("hidden");
    els.loginSubmit.disabled = false;
    els.accessKeyInput.disabled = false;
  }

  if (errorMessage) {
    els.loginError.textContent = errorMessage;
    els.loginError.classList.remove("hidden");
  } else {
    els.loginError.classList.add("hidden");
  }

  els.accessKeyInput.value = "";
  if (authConfigured) {
    els.accessKeyInput.focus();
  }
}

function showAppShell() {
  els.authScreen.classList.add("hidden");
  els.appShell.classList.remove("hidden");
}

function renderTopMetrics() {
  const total = state.tickets.length;
  const analyzed = Object.keys(state.resultados).filter((id) =>
    state.tickets.some((tk) => tk.id === id)
  ).length;
  const docsCount = Object.keys(state.documentos).length;

  els.metricTotal.textContent = String(total);
  els.metricAnalyzed.textContent = String(analyzed);
  els.metricPending.textContent = String(Math.max(0, total - analyzed));
  els.metricDocs.textContent = String(docsCount);
}

function renderFullKnowledgeBase() {
  const entries = Object.entries(state.documentos);
  els.fullKbBody.innerHTML = entries
    .map(
      ([nombre, contenido], index) => `
      <div class="kb-doc-block">
        <div class="kb-doc-filename">${escapeHtml(nombre)}</div>
        ${renderMarkdown(contenido)}
      </div>
      ${index < entries.length - 1 ? '<hr class="divider" />' : ""}
    `
    )
    .join("");
}

function filterTickets() {
  const query = els.ticketSearch.value.trim().toLowerCase();
  state.filteredTickets = state.tickets.filter((tk) => {
    const haystack = `${tk.id} ${tk.asunto} ${tk.mensaje}`.toLowerCase();
    return haystack.includes(query);
  });

  els.sidebarMatchCount.textContent = `${state.filteredTickets.length} / ${state.tickets.length}`;
  els.ticketSelect.innerHTML = "";

  if (state.filteredTickets.length === 0) {
    els.sidebarEmptyWarning.classList.remove("hidden");
    els.noTicketMain.classList.remove("hidden");
    els.ticketWorkspace.classList.add("hidden");
    state.selectedTicketId = null;
    return;
  }

  els.sidebarEmptyWarning.classList.add("hidden");
  els.noTicketMain.classList.add("hidden");
  els.ticketWorkspace.classList.remove("hidden");

  for (const tk of state.filteredTickets) {
    const opt = document.createElement("option");
    opt.value = tk.id;
    const doneMark = state.resultados[tk.id] ? "✓ " : "";
    opt.textContent = `${doneMark}${tk.id} — ${tk.asunto}`;
    els.ticketSelect.appendChild(opt);
  }

  const stillVisible = state.filteredTickets.some(
    (tk) => tk.id === state.selectedTicketId
  );
  if (!stillVisible) {
    state.selectedTicketId = state.filteredTickets[0].id;
  }
  els.ticketSelect.value = state.selectedTicketId;
  renderCurrentTicket();
}

function getSelectedTicket() {
  return state.tickets.find((tk) => tk.id === state.selectedTicketId) || null;
}

function renderCurrentTicket() {
  const ticket = getSelectedTicket();
  if (!ticket) return;

  els.ticketSubject.textContent = ticket.asunto;
  els.metaId.textContent = ticket.id;
  els.metaPais.textContent = ticket.pais;
  els.metaCanal.textContent = ticket.canal;
  els.metaPlan.textContent = ticket.plan;
  els.ticketMessage.textContent = ticket.mensaje;

  els.analyzeErrorBox.classList.add("hidden");

  const isAnalyzingThis = state.analyzingTicketId === ticket.id;
  els.analyzeBtn.disabled = Boolean(state.analyzingTicketId);
  els.analyzeSpinner.classList.toggle("hidden", !isAnalyzingThis);

  const registro = state.resultados[ticket.id];
  if (!registro) {
    els.analysisPlaceholder.classList.remove("hidden");
    els.analysisResult.classList.add("hidden");
    return;
  }

  els.analysisPlaceholder.classList.add("hidden");
  els.analysisResult.classList.remove("hidden");

  const { prediccion, metricas } = registro;

  els.resCategoria.textContent = capitalize(prediccion.categoria);
  els.resUrgencia.textContent = capitalize(prediccion.urgencia);
  els.resAccion.textContent = capitalize(prediccion.accion);

  els.urgencyBanner.className = "alert";
  if (prediccion.urgencia === "alta") {
    els.urgencyBanner.classList.add("alert-error");
    els.urgencyBanner.textContent = t("priorityHigh");
  } else if (prediccion.urgencia === "media") {
    els.urgencyBanner.classList.add("alert-warning");
    els.urgencyBanner.textContent = t("priorityMedium");
  } else {
    els.urgencyBanner.classList.add("alert-success");
    els.urgencyBanner.textContent = t("priorityLow");
  }

  if (prediccion.accion === "responder") {
    els.actionResponderBlock.classList.remove("hidden");
    els.actionEscalarBlock.classList.add("hidden");
    const editedValue = state.editedResponses[ticket.id];
    els.suggestedResponse.value =
      typeof editedValue === "string" ? editedValue : prediccion.respuesta || "";
    els.copyResponseBtn.textContent = t("copyButton");
  } else {
    els.actionResponderBlock.classList.add("hidden");
    els.actionEscalarBlock.classList.remove("hidden");
  }

  // Citations
  if (Array.isArray(prediccion.citas) && prediccion.citas.length > 0) {
    els.citationsEmpty.classList.add("hidden");
    els.citationsList.innerHTML = prediccion.citas
      .map((cita) => {
        const docContent = state.documentos[cita] || "";
        return `
          <details class="expander">
            <summary>${escapeHtml(cita)}</summary>
            <div class="expander-body">${renderMarkdown(docContent)}</div>
          </details>
        `;
      })
      .join("");
  } else {
    els.citationsList.innerHTML = "";
    els.citationsEmpty.classList.remove("hidden");
  }

  // Technical metrics
  els.techLatency.textContent = `${metricas.latencia_segundos} s`;
  els.techInputTokens.textContent =
    metricas.tokens_entrada !== null && metricas.tokens_entrada !== undefined
      ? String(metricas.tokens_entrada)
      : "-";
  els.techOutputTokens.textContent =
    metricas.tokens_saida !== null && metricas.tokens_saida !== undefined
      ? String(metricas.tokens_saida)
      : "-";
  els.techModel.textContent = metricas.modelo || "-";

  if (metricas.tentativas_qualidade && metricas.tentativas_qualidade > 1) {
    els.techAttempts.textContent = String(metricas.tentativas_qualidade);
    els.techAttemptsWrap.classList.remove("hidden");
  } else {
    els.techAttemptsWrap.classList.add("hidden");
  }

  els.techJson.textContent = JSON.stringify(prediccion, null, 2);
}

async function loadBootstrap() {
  const res = await fetch("/api/bootstrap", { credentials: "same-origin" });
  if (res.status === 401) {
    clearAllSessionData();
    state.resultados = {};
    state.editedResponses = {};
    showAuthScreen({ authConfigured: true, errorMessage: t("sessionExpired") });
    return;
  }
  if (!res.ok) {
    showAuthScreen({ authConfigured: false });
    return;
  }

  const data = await res.json();
  state.tickets = data.tickets || [];
  state.documentos = data.documentos || {};
  state.aiConfigured = Boolean(data.aiConfigured);

  els.aiConfigBanner.textContent = t("aiNotConfiguredBanner");
  els.aiConfigBanner.classList.toggle("hidden", state.aiConfigured);

  renderTopMetrics();
  renderFullKnowledgeBase();
  showAppShell();
  filterTickets();
}

async function checkSessionAndInit() {
  applyLanguage();
  try {
    const res = await fetch("/api/auth/session", { credentials: "same-origin" });
    const data = await res.json();
    if (!data.authConfigured) {
      showAuthScreen({ authConfigured: false });
      return;
    }
    if (data.authenticated) {
      await loadBootstrap();
    } else {
      clearAllSessionData();
      state.resultados = {};
      state.editedResponses = {};
      showAuthScreen({ authConfigured: true });
    }
  } catch {
    showAuthScreen({ authConfigured: true });
  }
}

// EVENT LISTENERS
document.querySelectorAll(".lang-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    setLanguage(btn.getAttribute("data-lang"));
  });
});

els.loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const accessKey = els.accessKeyInput.value.trim();
  if (!accessKey) return;

  els.loginError.classList.add("hidden");
  els.loginSubmit.disabled = true;
  els.loginSubmit.textContent = t("loginLoading");

  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessKey }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg =
        res.status === 401
          ? t("invalidCredentials")
          : data.message || t("invalidCredentials");
      els.loginError.textContent = msg;
      els.loginError.classList.remove("hidden");
      return;
    }

    await loadBootstrap();
  } catch {
    els.loginError.textContent = t("invalidCredentials");
    els.loginError.classList.remove("hidden");
  } finally {
    els.loginSubmit.disabled = false;
    els.loginSubmit.textContent = t("loginButton");
  }
});

els.logoutBtn.addEventListener("click", async () => {
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
  } finally {
    clearAllSessionData();
    state.tickets = [];
    state.filteredTickets = [];
    state.documentos = {};
    state.resultados = {};
    state.editedResponses = {};
    state.selectedTicketId = null;
    showAuthScreen({ authConfigured: true });
  }
});

els.ticketSearch.addEventListener("input", () => {
  filterTickets();
});

els.ticketSelect.addEventListener("change", () => {
  state.selectedTicketId = els.ticketSelect.value;
  renderCurrentTicket();
});

els.suggestedResponse.addEventListener("input", () => {
  if (!state.selectedTicketId) return;
  state.editedResponses[state.selectedTicketId] = els.suggestedResponse.value;
  saveSessionJson(STORAGE_EDITS_KEY, state.editedResponses);
});

els.copyResponseBtn.addEventListener("click", async () => {
  const text = els.suggestedResponse.value;
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    els.copyResponseBtn.textContent = t("copiedButton");
    setTimeout(() => {
      els.copyResponseBtn.textContent = t("copyButton");
    }, 1800);
  } catch {
    els.suggestedResponse.select();
  }
});

els.downloadJsonBtn.addEventListener("click", () => {
  const ticket = getSelectedTicket();
  if (!ticket) return;
  const registro = state.resultados[ticket.id];
  if (!registro) return;

  const blob = new Blob([JSON.stringify(registro.prediccion, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${ticket.id}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

els.analyzeBtn.addEventListener("click", async () => {
  const ticket = getSelectedTicket();
  if (!ticket || state.analyzingTicketId) return;

  state.analyzingTicketId = ticket.id;
  els.analyzeBtn.disabled = true;
  els.analyzeSpinner.classList.remove("hidden");
  els.analyzeErrorBox.classList.add("hidden");

  try {
    const res = await fetch("/api/analyze", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticketId: ticket.id }),
    });

    if (res.status === 401) {
      clearAllSessionData();
      state.resultados = {};
      state.editedResponses = {};
      showAuthScreen({ authConfigured: true, errorMessage: t("sessionExpired") });
      return;
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      els.analyzeErrorMsg.textContent = data.message || t("genericAnalyzeError");
      els.analyzeErrorTech.textContent = `${t("technicalErrorPrefix")} ${
        data.technicalType || `HTTP_${res.status}`
      }`;
      els.analyzeErrorBox.classList.remove("hidden");
      return;
    }

    state.resultados[ticket.id] = {
      prediccion: data.prediccion,
      metricas: data.metricas,
    };
    delete state.editedResponses[ticket.id];
    saveSessionJson(STORAGE_RESULTS_KEY, state.resultados);
    saveSessionJson(STORAGE_EDITS_KEY, state.editedResponses);

    renderTopMetrics();
    filterTickets();
  } catch (err) {
    els.analyzeErrorMsg.textContent = t("genericAnalyzeError");
    els.analyzeErrorTech.textContent = `${t("technicalErrorPrefix")} ${
      err?.name || "NetworkError"
    }`;
    els.analyzeErrorBox.classList.remove("hidden");
  } finally {
    state.analyzingTicketId = null;
    els.analyzeBtn.disabled = false;
    els.analyzeSpinner.classList.add("hidden");
  }
});

checkSessionAndInit();
