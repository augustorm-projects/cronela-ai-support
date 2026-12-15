const I18N = {
  es: {
    authTitle: "Acceso restringido",
    authSubtitle:
      "Ingresá la clave de acceso para consultar el chat de prueba y la base de conocimiento interna.",
    accessKeyLabel: "Clave de acceso",
    loginButton: "Ingresar",
    loginLoading: "Verificando...",
    authFootnote:
      "La IA sugiere. El agente decide. No se envían respuestas automáticamente.",
    authNotConfigured:
      "El servidor aún no tiene configurada la variable secreta APP_ACCESS_KEY. Configurala con Wrangler antes de habilitar el acceso.",
    aiNotConfiguredBanner:
      "Aviso: la clave OMNIROUTER_API_KEY aún no está configurada en el backend. El chat se habilitará cuando se cargue la credencial.",
    navInbox: "🎧 Bandeja de soporte",
    navChat: "💬 Chat de prueba",
    sidebarChatTitle: "Contexto de prueba",
    referenceTicketLabel: "Ticket de referencia",
    noTicketOption: "Sin ticket seleccionado",
    newConversationBtn: "🗑️ Nueva conversación",
    docsAvailableSuffix: "documentos disponibles como contexto",
    logoutButton: "Cerrar sesión",
    chatTitle: "💬 Chat de prueba",
    chatCaption:
      "Conversá con el agente usando la base de conocimiento interna. No se envían respuestas automáticamente.",
    initialGreeting:
      "Hola. Soy el agente de soporte de Cronela. Podés consultarme sobre políticas, funciones o casos de soporte. La respuesta es una sugerencia para revisión humana.",
    resetGreeting:
      "Nueva conversación iniciada. ¿Qué caso de soporte querés revisar?",
    suggestionsLabel: "Probá una consulta",
    suggestions: [
      {
        label: "¿Cómo cambio mi plan?",
        prompt: "¿Cómo puedo cambiar mi plan y qué debo tener en cuenta?",
      },
      {
        label: "No puedo iniciar sesión",
        prompt: "No puedo iniciar sesión. ¿Qué pasos debería seguir?",
      },
      {
        label: "Necesito redactar una respuesta",
        prompt:
          "Ayúdame a redactar una respuesta para un cliente que no recibe el correo de recuperación.",
      },
    ],
    inputPlaceholder: "Escribí tu consulta sobre soporte",
    sendButton: "Enviar",
    statusConsulting: "Consultando la base de conocimiento...",
    techDetailsTitle: "Detalles técnicos",
    modelLabel: "Modelo",
    latencyLabel: "Latencia",
    tokensLabel: "Tokens",
    genericChatError:
      "No pude procesar esta consulta. Revisá la configuración de la API o intentá nuevamente.",
    technicalErrorPrefix: "Error técnico:",
    sessionExpired: "Tu sesión expiró. Ingresá nuevamente.",
    invalidCredentials: "Clave de acceso incorrecta.",
    limitReachedBanner:
      "Se alcanzó el límite de mensajes para esta conversación. Hacé clic en 'Nueva conversación' para continuar.",
    messagesCounterLabel: "Mensajes en contexto",
  },
  pt: {
    authTitle: "Acesso restrito",
    authSubtitle:
      "Informe a chave de acesso para consultar o chat de teste e a base de conhecimento interna.",
    accessKeyLabel: "Chave de acesso",
    loginButton: "Entrar",
    loginLoading: "Verificando...",
    authFootnote:
      "A IA sugere. O agente decide. Nenhuma resposta é enviada automaticamente.",
    authNotConfigured:
      "O servidor ainda não possui a variável secreta APP_ACCESS_KEY configurada. Configure-a com o Wrangler antes de liberar o acesso.",
    aiNotConfiguredBanner:
      "Aviso: a chave OMNIROUTER_API_KEY ainda não está configurada no backend. O chat será habilitado quando a credencial for adicionada.",
    navInbox: "🎧 Caixa de suporte",
    navChat: "💬 Chat de teste",
    sidebarChatTitle: "Contexto de teste",
    referenceTicketLabel: "Ticket de referência",
    noTicketOption: "Sem ticket selecionado",
    newConversationBtn: "🗑️ Nova conversa",
    docsAvailableSuffix: "documentos disponíveis como contexto",
    logoutButton: "Sair",
    chatTitle: "💬 Chat de teste",
    chatCaption:
      "Converse com o agente usando a base de conhecimento interna. Nenhuma resposta é enviada automaticamente.",
    initialGreeting:
      "Olá. Sou o agente de suporte da Cronela. Você pode consultar sobre políticas, recursos ou casos de suporte. A resposta é uma sugestão para revisão humana.",
    resetGreeting:
      "Nova conversa iniciada. Qual caso de suporte você quer revisar?",
    suggestionsLabel: "Experimente uma consulta",
    suggestions: [
      {
        label: "Como mudo meu plano?",
        prompt: "Como posso mudar meu plano e o que devo levar em conta?",
      },
      {
        label: "Não consigo entrar",
        prompt: "Não consigo fazer login. Quais passos devo seguir?",
      },
      {
        label: "Preciso redigir uma resposta",
        prompt:
          "Ajude-me a redigir uma resposta para um cliente que não recebe o e-mail de recuperação.",
      },
    ],
    inputPlaceholder: "Escreva sua consulta sobre suporte",
    sendButton: "Enviar",
    statusConsulting: "Consultando a base de conhecimento...",
    techDetailsTitle: "Detalhes técnicos",
    modelLabel: "Modelo",
    latencyLabel: "Latência",
    tokensLabel: "Tokens",
    genericChatError:
      "Não foi possível processar esta consulta. Verifique a configuração da API ou tente novamente.",
    technicalErrorPrefix: "Erro técnico:",
    sessionExpired: "Sua sessão expirou. Faça login novamente.",
    invalidCredentials: "Chave de acesso incorreta.",
    limitReachedBanner:
      "O limite de mensagens desta conversa foi atingido. Clique em 'Nova conversa' para continuar.",
    messagesCounterLabel: "Mensagens no contexto",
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

function loadInitialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    return saved === "pt" ? "pt" : "es";
  } catch {
    return "es";
  }
}

function createMessageId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function makeInitialMessage(kind = "initial") {
  const key = kind === "reset" ? "resetGreeting" : "initialGreeting";
  return {
    id: createMessageId(),
    role: "assistant",
    content: I18N[state.lang][key],
    greetingKind: kind,
    metricas: null,
  };
}

function loadChatMessages(lang) {
  try {
    const raw = sessionStorage.getItem(STORAGE_CHAT_MESSAGES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore malformed storage
  }
  return [
    {
      id: createMessageId(),
      role: "assistant",
      content: I18N[lang].initialGreeting,
      greetingKind: "initial",
      metricas: null,
    },
  ];
}

function loadSelectedTicketId() {
  try {
    return sessionStorage.getItem(STORAGE_CHAT_TICKET_KEY) || "";
  } catch {
    return "";
  }
}

const initialLang = loadInitialLang();

const state = {
  lang: initialLang,
  tickets: [],
  docsCount: 0,
  selectedTicketId: loadSelectedTicketId(),
  messages: loadChatMessages(initialLang),
  aiConfigured: false,
  isSending: false,
  chatLimits: {
    maxMessages: 24,
    maxMessageChars: 2000,
    maxTotalChars: 16000,
  },
};

function saveChatState() {
  try {
    sessionStorage.setItem(STORAGE_CHAT_MESSAGES_KEY, JSON.stringify(state.messages));
    sessionStorage.setItem(STORAGE_CHAT_TICKET_KEY, state.selectedTicketId || "");
  } catch {
    // Ignore storage quota errors
  }
}

function t(key) {
  return I18N[state.lang]?.[key] ?? I18N.es[key] ?? key;
}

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

    const headingMatch = line.match(/^(#{1,3})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      parts.push(`<h${level}>${renderInlineMarkdown(headingMatch[2].trim())}</h${level}>`);
      i++;
      continue;
    }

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

    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(`<li>${renderInlineMarkdown(lines[i].replace(/^\s*[-*]\s+/, ""))}</li>`);
        i++;
      }
      parts.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${renderInlineMarkdown(lines[i].replace(/^\s*\d+\.\s+/, ""))}</li>`);
        i++;
      }
      parts.push(`<ol>${items.join("")}</ol>`);
      continue;
    }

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
  ticketSelect: document.getElementById("chat-ticket-select"),
  newChatBtn: document.getElementById("new-chat-btn"),
  docsCaption: document.getElementById("chat-docs-caption"),
  ticketContextCard: document.getElementById("ticket-context-card"),
  contextTicketId: document.getElementById("context-ticket-id"),
  contextTicketSubject: document.getElementById("context-ticket-subject"),
  contextTicketMessage: document.getElementById("context-ticket-message"),
  logoutBtn: document.getElementById("logout-btn"),

  chatMessages: document.getElementById("chat-messages"),
  chatSuggestions: document.getElementById("chat-suggestions"),
  suggestionsPills: document.getElementById("suggestions-pills"),
  chatLimitBanner: document.getElementById("chat-limit-banner"),

  chatForm: document.getElementById("chat-form"),
  chatInput: document.getElementById("chat-input"),
  chatSendBtn: document.getElementById("chat-send-btn"),
  chatTurnCounter: document.getElementById("chat-turn-counter"),
  chatCharCounter: document.getElementById("chat-char-counter"),
};

function getApiMessages() {
  return state.messages
    .filter((m) => !m.isError && !m.isPending)
    .map((m) => ({ role: m.role, content: m.content }));
}

function isConversationLimitReached() {
  const apiMsgs = getApiMessages();
  // Need room for at least 1 more user message within CHAT_MAX_MESSAGES
  return apiMsgs.length >= state.chatLimits.maxMessages;
}

function renderTicketSelect() {
  els.ticketSelect.innerHTML = "";

  const noneOpt = document.createElement("option");
  noneOpt.value = "";
  noneOpt.textContent = t("noTicketOption");
  els.ticketSelect.appendChild(noneOpt);

  for (const tk of state.tickets) {
    const opt = document.createElement("option");
    opt.value = tk.id;
    opt.textContent = `${tk.id} — ${tk.asunto}`;
    els.ticketSelect.appendChild(opt);
  }

  const valid = state.tickets.some((tk) => tk.id === state.selectedTicketId);
  if (!valid) {
    state.selectedTicketId = "";
  }
  els.ticketSelect.value = state.selectedTicketId;
  renderTicketContextCard();
}

function renderTicketContextCard() {
  const ticket = state.tickets.find((tk) => tk.id === state.selectedTicketId);
  if (!ticket) {
    els.ticketContextCard.classList.add("hidden");
    return;
  }

  els.contextTicketId.textContent = ticket.id;
  els.contextTicketSubject.textContent = ticket.asunto;
  els.contextTicketMessage.textContent = ticket.mensaje;
  els.ticketContextCard.classList.remove("hidden");
}

function renderSuggestions() {
  const showSuggestions =
    state.messages.length === 1 && !state.isSending && !isConversationLimitReached();
  els.chatSuggestions.classList.toggle("hidden", !showSuggestions);

  if (!showSuggestions) return;

  const list = t("suggestions");
  els.suggestionsPills.innerHTML = "";
  for (const item of list) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pill-btn";
    btn.textContent = item.label;
    btn.disabled = state.isSending;
    btn.addEventListener("click", () => {
      sendMessage(item.prompt);
    });
    els.suggestionsPills.appendChild(btn);
  }
}

function renderComposerState() {
  const limitReached = isConversationLimitReached();
  const disabled = state.isSending || limitReached;

  els.chatInput.disabled = disabled;
  els.chatSendBtn.disabled = disabled;
  els.chatInput.maxLength = state.chatLimits.maxMessageChars;

  els.chatLimitBanner.textContent = t("limitReachedBanner");
  els.chatLimitBanner.classList.toggle("hidden", !limitReached);

  const count = getApiMessages().length;
  els.chatTurnCounter.textContent = `${t("messagesCounterLabel")}: ${count} / ${state.chatLimits.maxMessages}`;
  els.chatCharCounter.textContent = `${els.chatInput.value.length} / ${state.chatLimits.maxMessageChars}`;
}

function renderMessages() {
  els.chatMessages.innerHTML = state.messages
    .map((msg) => {
      const isUser = msg.role === "user";
      const rowClass = isUser ? "chat-row chat-row-user" : "chat-row chat-row-assistant";
      const avatar = isUser ? "👤" : "🤖";

      let bodyHtml = "";
      if (msg.isPending) {
        bodyHtml = `
          <div class="chat-status-pill" role="status">
            <span class="spinner" aria-hidden="true"></span>
            <span>${escapeHtml(t("statusConsulting"))}</span>
          </div>
        `;
      } else if (msg.isError) {
        bodyHtml = `
          <div class="alert alert-error">${escapeHtml(msg.content)}</div>
          ${
            msg.technicalType
              ? `<p class="caption">${escapeHtml(t("technicalErrorPrefix"))} ${escapeHtml(
                  msg.technicalType
                )}</p>`
              : ""
          }
        `;
      } else {
        bodyHtml = renderMarkdown(msg.content);
        if (msg.metricas) {
          const m = msg.metricas;
          const totalTokens = m.tokens_total !== null && m.tokens_total !== undefined ? m.tokens_total : "-";
          const summaryLine =
            `${t("modelLabel")}: ${m.modelo || "-"} · ` +
            `${t("latencyLabel")}: ${m.latencia_segundos} s · ` +
            `${t("tokensLabel")}: ${totalTokens}`;

          bodyHtml += `
            <details class="expander chat-tech-details">
              <summary>${escapeHtml(t("techDetailsTitle"))}</summary>
              <div class="expander-body">
                <p class="caption">${escapeHtml(summaryLine)}</p>
              </div>
            </details>
          `;
        }
      }

      return `
        <article class="${rowClass}">
          <div class="chat-avatar" aria-hidden="true">${avatar}</div>
          <div class="chat-bubble">${bodyHtml}</div>
        </article>
      `;
    })
    .join("");

  renderSuggestions();
  renderComposerState();

  const last = els.chatMessages.lastElementChild;
  if (last && typeof last.scrollIntoView === "function") {
    last.scrollIntoView({ behavior: "smooth", block: "end" });
  }
}

function applyLanguage() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const key = node.getAttribute("data-i18n");
    if (key) node.textContent = t(key);
  });

  els.chatInput.placeholder = t("inputPlaceholder");
  els.docsCaption.textContent = `${state.docsCount} ${t("docsAvailableSuffix")}`;

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-lang") === state.lang);
  });

  if (!els.aiConfigBanner.classList.contains("hidden")) {
    els.aiConfigBanner.textContent = t("aiNotConfiguredBanner");
  }
  if (!els.authConfigWarning.classList.contains("hidden")) {
    els.authConfigWarning.textContent = t("authNotConfigured");
  }

  // Keep initial/reset greeting synced with UI language when conversation hasn't started
  if (state.messages.length === 1 && state.messages[0].greetingKind) {
    const key =
      state.messages[0].greetingKind === "reset" ? "resetGreeting" : "initialGreeting";
    state.messages[0].content = t(key);
  }

  renderTicketSelect();
  renderMessages();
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

function resetConversation() {
  if (state.isSending) return;
  state.messages = [makeInitialMessage("reset")];
  saveChatState();
  renderMessages();
  els.chatInput.focus();
}

function handleSessionExpired() {
  clearAllSessionData();
  state.tickets = [];
  state.selectedTicketId = "";
  state.messages = [makeInitialMessage("initial")];
  showAuthScreen({ authConfigured: true, errorMessage: t("sessionExpired") });
}

async function sendMessage(rawText) {
  const prompt = String(rawText || "").trim();
  if (!prompt || state.isSending || isConversationLimitReached()) return;

  const userMsg = {
    id: createMessageId(),
    role: "user",
    content: prompt.slice(0, state.chatLimits.maxMessageChars),
    metricas: null,
  };

  state.messages.push(userMsg);
  const apiMessages = getApiMessages();

  const pendingMsg = {
    id: createMessageId(),
    role: "assistant",
    content: "",
    isPending: true,
    metricas: null,
  };

  state.messages.push(pendingMsg);
  state.isSending = true;
  els.chatInput.value = "";
  autoResizeInput();
  renderMessages();

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: apiMessages,
        ticketId: state.selectedTicketId || null,
      }),
    });

    if (res.status === 401) {
      handleSessionExpired();
      return;
    }

    const data = await res.json().catch(() => ({}));
    state.messages = state.messages.filter((m) => m.id !== pendingMsg.id);

    if (!res.ok) {
      state.messages.push({
        id: createMessageId(),
        role: "assistant",
        content: data.message || t("genericChatError"),
        technicalType: data.technicalType || `HTTP_${res.status}`,
        isError: true,
        metricas: null,
      });
    } else {
      state.messages.push({
        id: createMessageId(),
        role: "assistant",
        content: data.respuesta || "",
        metricas: data.metricas || null,
      });
    }
    saveChatState();
  } catch (err) {
    state.messages = state.messages.filter((m) => m.id !== pendingMsg.id);
    state.messages.push({
      id: createMessageId(),
      role: "assistant",
      content: t("genericChatError"),
      technicalType: err?.name || "NetworkError",
      isError: true,
      metricas: null,
    });
    saveChatState();
  } finally {
    state.isSending = false;
    renderMessages();
    if (!isConversationLimitReached()) {
      els.chatInput.focus();
    }
  }
}

function autoResizeInput() {
  els.chatInput.style.height = "auto";
  els.chatInput.style.height = `${Math.min(els.chatInput.scrollHeight, 150)}px`;
}

async function loadBootstrap() {
  const res = await fetch("/api/bootstrap", { credentials: "same-origin" });
  if (res.status === 401) {
    handleSessionExpired();
    return;
  }
  if (!res.ok) {
    showAuthScreen({ authConfigured: false });
    return;
  }

  const data = await res.json();
  state.tickets = data.tickets || [];
  state.docsCount = Object.keys(data.documentos || {}).length;
  state.aiConfigured = Boolean(data.aiConfigured);
  if (data.chatLimits) {
    state.chatLimits = {
      maxMessages: data.chatLimits.maxMessages || 24,
      maxMessageChars: data.chatLimits.maxMessageChars || 2000,
      maxTotalChars: data.chatLimits.maxTotalChars || 16000,
    };
  }

  els.aiConfigBanner.textContent = t("aiNotConfiguredBanner");
  els.aiConfigBanner.classList.toggle("hidden", state.aiConfigured);
  els.docsCaption.textContent = `${state.docsCount} ${t("docsAvailableSuffix")}`;

  renderTicketSelect();
  renderMessages();
  showAppShell();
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
      state.messages = [makeInitialMessage("initial")];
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
    state.docsCount = 0;
    state.selectedTicketId = "";
    state.messages = [makeInitialMessage("initial")];
    showAuthScreen({ authConfigured: true });
  }
});

els.ticketSelect.addEventListener("change", () => {
  state.selectedTicketId = els.ticketSelect.value;
  saveChatState();
  renderTicketContextCard();
});

els.newChatBtn.addEventListener("click", () => {
  resetConversation();
});

els.chatInput.addEventListener("input", () => {
  autoResizeInput();
  renderComposerState();
});

els.chatInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    els.chatForm.requestSubmit();
  }
});

els.chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage(els.chatInput.value);
});

checkSessionAndInit();
