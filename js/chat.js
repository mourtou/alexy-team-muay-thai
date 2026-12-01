// The chat assistant bubble. It talks to the chat worker (chat-worker/), which holds the API key.
// The worker's address is in <meta name="chat-endpoint"> in index.html, and the same address must be
// in the page's content security policy (connect-src). With no address set, the bubble doesn't show.
(function () {
  const meta = document.querySelector('meta[name="chat-endpoint"]');
  const ENDPOINT = meta && meta.content.trim();
  if (!ENDPOINT) return;

  const WHATSAPP = "https://wa.me/35796539444";
  const MAX_CHARS = 600;
  const MAX_SENT = 12;      // the worker only reads the last 12 messages
  const GREETING = "Hi! I'm the ALEXY Team assistant. Ask me about classes, times, kids training or your free trial.";
  const SUGGESTIONS = ["I'm a complete beginner. Where do I start?", "Do you have kids classes?", "What should I bring?", "Where is the gym?"];
  const STORE = "alexyChat";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The conversation lasts for this browser tab only.
  let history = [];
  try { history = JSON.parse(sessionStorage.getItem(STORE) || "[]"); } catch (_) { history = []; }
  if (!Array.isArray(history)) history = [];
  const save = () => { try { sessionStorage.setItem(STORE, JSON.stringify(history.slice(-30))); } catch (_) {} };

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const icon = (paths, size = 22) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

  // ---- Build the bubble and the panel
  const fab = el("button", "chat-fab");
  fab.type = "button";
  fab.setAttribute("aria-label", "Ask the ALEXY Team assistant");
  fab.setAttribute("aria-expanded", "false");
  fab.setAttribute("aria-controls", "chat-panel");
  fab.innerHTML = icon('<path d="M21 12a8.5 8.5 0 0 1-12.4 7.6L3 21l1.4-5.6A8.5 8.5 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/>', 24);

  const panel = el("div", "chat-panel");
  panel.id = "chat-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Chat with the ALEXY Team assistant");
  panel.hidden = true;

  const head = el("div", "chat-head");
  const logo = el("img");
  logo.src = "img/logo.jpg"; logo.alt = ""; logo.width = 36; logo.height = 36;
  const titles = el("div");
  titles.append(el("strong", "", "ALEXY Team assistant"), el("span", "", "Answers in seconds · AI"));
  const close = el("button", "chat-x");
  close.type = "button";
  close.setAttribute("aria-label", "Close chat");
  close.innerHTML = icon('<path d="M18 6 6 18M6 6l12 12"/>', 20);
  head.append(logo, titles, close);

  const log = el("div", "chat-log");
  log.setAttribute("aria-live", "polite");
  const chips = el("div", "chat-chips");
  SUGGESTIONS.forEach((s) => {
    const b = el("button", "", s);
    b.type = "button";
    b.addEventListener("click", () => send(s));
    chips.append(b);
  });

  const form = el("form", "chat-form");
  const input = el("textarea");
  input.rows = 1;
  input.maxLength = MAX_CHARS;
  input.placeholder = "Ask about classes, times, kids…";
  input.setAttribute("aria-label", "Your message");
  const sendBtn = el("button", "chat-send");
  sendBtn.type = "submit";
  sendBtn.setAttribute("aria-label", "Send");
  sendBtn.innerHTML = icon('<path d="M5 12h14M13 5l7 7-7 7"/>', 20);
  form.append(input, sendBtn);

  const foot = el("p", "chat-foot");
  foot.innerHTML = 'AI answers can be wrong. For bookings and prices, <a href="#contact">book a free trial</a> or <a href="' +
    WHATSAPP + '" target="_blank" rel="noopener">WhatsApp us</a>.';

  panel.append(head, log, chips, form, foot);
  document.body.append(fab, panel);
  document.body.classList.add("has-chat");

  // ---- Messages
  const bubble = (role, text) => {
    const row = el("div", "chat-msg " + (role === "user" ? "me" : "bot"));
    row.append(el("p", "", text));
    log.append(row);
    log.scrollTop = log.scrollHeight;
    return row;
  };
  const render = () => {
    log.textContent = "";
    bubble("assistant", GREETING);
    history.forEach((m) => bubble(m.role, m.content));
    chips.hidden = history.length > 0;
  };
  render();

  let busy = false;
  async function send(text) {
    text = (text || "").trim().slice(0, MAX_CHARS);
    if (!text || busy) return;
    busy = true;
    sendBtn.disabled = true;
    chips.hidden = true;
    history.push({ role: "user", content: text });
    save();
    bubble("user", text);
    input.value = "";
    resize();
    const typing = bubble("assistant", "");
    typing.classList.add("typing");
    typing.firstChild.innerHTML = "<i></i><i></i><i></i>";
    typing.setAttribute("aria-label", "The assistant is typing");

    let reply = "";
    let failed = false;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 30000);
    try {
      // Only the last messages are sent, starting with one of the visitor's.
      let recent = history.slice(-MAX_SENT);
      while (recent.length && recent[0].role !== "user") recent = recent.slice(1);
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: recent }),
        signal: ctrl.signal,
      });
      const data = await res.json().catch(() => ({}));
      reply = typeof data.reply === "string" ? data.reply.trim() : "";
      failed = !res.ok;
    } catch (_) {
      failed = true;
    } finally {
      clearTimeout(timer);
    }
    typing.remove();

    if (!reply) {
      failed = true;
      reply = "Sorry, I can't answer right now. Message us on WhatsApp at +357 96 539444 and the coaches will help.";
    }
    const row = bubble("assistant", reply);
    if (failed) {
      // A failed answer isn't kept, so the next question starts clean.
      history.pop();
      const a = el("a", "chat-wa", "Open WhatsApp →");
      a.href = WHATSAPP; a.target = "_blank"; a.rel = "noopener";
      row.append(a);
    } else {
      history.push({ role: "assistant", content: reply });
    }
    save();
    busy = false;
    sendBtn.disabled = false;
    if (!panel.hidden) input.focus({ preventScroll: true });
  }

  // ---- Opening, closing and typing
  const open = (show) => {
    panel.hidden = !show;
    fab.setAttribute("aria-expanded", String(show));
    fab.classList.toggle("open", show);
    document.body.classList.toggle("chat-open", show);
    if (show) {
      log.scrollTop = log.scrollHeight;
      setTimeout(() => input.focus({ preventScroll: true }), reduce ? 0 : 120);
    } else {
      fab.focus({ preventScroll: true });
    }
  };
  fab.addEventListener("click", () => open(panel.hidden));
  close.addEventListener("click", () => open(false));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) open(false); });
  foot.querySelector('a[href="#contact"]').addEventListener("click", () => open(false));

  // Grow with the text, from one line (44px) up to 120px. +2 for the border, which scrollHeight leaves out.
  const resize = () => {
    input.style.height = "auto";
    input.style.height = Math.min(Math.max(input.scrollHeight + 2, 44), 120) + "px";
  };
  input.addEventListener("input", resize);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input.value); }
  });
  form.addEventListener("submit", (e) => { e.preventDefault(); send(input.value); });
})();
