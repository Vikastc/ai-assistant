const profiles = {
  hitesh: {
    name: "Hitesh Choudhary",
    summary:
      "Energetic Hinglish mentor focused on fundamentals, logic building, and practical projects.",
    starter:
      "Haanji, pucho. Logic, JavaScript, backend ya project building me jahan atak rahe ho, wahi se start karte hain.",
  },
  piyush: {
    name: "Piyush Garg",
    summary:
      "Calm engineering mentor focused on systems, clean implementation, and real-world tradeoffs.",
    starter:
      "Let's understand the problem first. Ask about backend, Docker, Node.js, GenAI, or architecture.",
  },
};

const state = {
  persona: localStorage.getItem("persona") || "hitesh",
  sessionId: localStorage.getItem("sessionId") || crypto.randomUUID(),
  histories: {
    hitesh: JSON.parse(localStorage.getItem("history:hitesh") || "[]"),
    piyush: JSON.parse(localStorage.getItem("history:piyush") || "[]"),
  },
  pending: false,
};

localStorage.setItem("sessionId", state.sessionId);

const messagesEl = document.querySelector("#messages");
const inputEl = document.querySelector("#messageInput");
const formEl = document.querySelector("#chatForm");
const clearButton = document.querySelector("#clearButton");
const personaName = document.querySelector("#personaName");
const personaSummary = document.querySelector("#personaSummary");
const personaButtons = document.querySelectorAll("[data-persona]");

function saveState() {
  localStorage.setItem("persona", state.persona);
  localStorage.setItem("history:hitesh", JSON.stringify(state.histories.hitesh));
  localStorage.setItem("history:piyush", JSON.stringify(state.histories.piyush));
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderContent(content) {
  const escaped = escapeHtml(content);
  return escaped.replace(/```(\w+)?\n([\s\S]*?)```/g, (_match, lang, code) => {
    const language = lang ? ` data-language="${escapeHtml(lang)}"` : "";
    return `<pre${language}><code>${code}</code></pre>`;
  });
}

function render() {
  const profile = profiles[state.persona];
  const history = state.histories[state.persona];

  personaName.textContent = profile.name;
  personaSummary.textContent = profile.summary;
  personaButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.persona === state.persona);
  });

  messagesEl.innerHTML = "";

  if (!history.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = profile.starter;
    messagesEl.append(empty);
  } else {
    for (const message of history) {
      const bubble = document.createElement("div");
      bubble.className = `message ${message.role}${message.error ? " error" : ""}`;
      bubble.innerHTML = renderContent(message.content);
      messagesEl.append(bubble);
    }
  }

  messagesEl.scrollTop = messagesEl.scrollHeight;
  inputEl.disabled = state.pending;
  formEl.querySelector("button").disabled = state.pending;
}

function addMessage(role, content, extra = {}) {
  state.histories[state.persona].push({ role, content, ...extra });
  saveState();
  render();
}

async function sendMessage(message) {
  addMessage("user", message);
  const loadingMessage = { role: "assistant", content: "Typing..." };
  state.histories[state.persona].push(loadingMessage);
  state.pending = true;
  render();

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        persona: state.persona,
        message,
        sessionId: state.sessionId,
        history: state.histories[state.persona].filter((item) => item.content !== "Typing..."),
      }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Request failed");

    state.histories[state.persona].pop();
    state.histories[state.persona].push({ role: "assistant", content: data.reply });
  } catch (error) {
    state.histories[state.persona].pop();
    state.histories[state.persona].push({
      role: "assistant",
      content: error instanceof Error ? error.message : "Could not reach the server.",
      error: true,
    });
  } finally {
    state.pending = false;
    saveState();
    render();
    inputEl.focus();
  }
}

personaButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state.persona = button.dataset.persona;
    saveState();
    render();
  });
});

clearButton.addEventListener("click", async () => {
  state.histories[state.persona] = [];
  saveState();
  render();

  await fetch("/api/chat/reset", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ persona: state.persona, sessionId: state.sessionId }),
  }).catch(() => {});
});

inputEl.addEventListener("input", () => {
  inputEl.style.height = "auto";
  inputEl.style.height = `${inputEl.scrollHeight}px`;
});

inputEl.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    formEl.requestSubmit();
  }
});

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  const message = inputEl.value.trim();
  if (!message || state.pending) return;
  inputEl.value = "";
  inputEl.style.height = "auto";
  sendMessage(message);
});

render();
