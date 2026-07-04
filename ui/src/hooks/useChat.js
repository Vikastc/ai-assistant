import { useState, useCallback } from "react";

const MAX_QUESTIONS = 3;

function loadHistory(persona) {
  try {
    return JSON.parse(localStorage.getItem(`history:${persona}`) || "[]");
  } catch {
    return [];
  }
}

function loadQuota(persona) {
  return parseInt(localStorage.getItem(`quota:${persona}`) || "0", 10);
}

function saveHistory(persona, history) {
  localStorage.setItem(`history:${persona}`, JSON.stringify(history));
}

function saveQuota(persona, count) {
  localStorage.setItem(`quota:${persona}`, String(count));
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function renderContent(content) {
  const escaped = escapeHtml(content);
  return escaped.replace(/```(\w+)?\n([\s\S]*?)```/g, (_match, lang, code) => {
    const dataLang = lang ? ` data-language="${escapeHtml(lang)}"` : "";
    return `<pre${dataLang}><code>${code}</code></pre>`;
  });
}

const API_BASE = import.meta.env.VITE_API_URL || "";

export function useChat(apiKey, onQuotaExceeded) {
  const [persona, setPersonaState] = useState(
    () => localStorage.getItem("persona") || "hitesh"
  );
  const [sessionId] = useState(
    () => localStorage.getItem("sessionId") || (() => {
      const id = crypto.randomUUID();
      localStorage.setItem("sessionId", id);
      return id;
    })()
  );
  const [histories, setHistories] = useState(() => ({
    hitesh: loadHistory("hitesh"),
    piyush: loadHistory("piyush"),
  }));
  const [freeCallsUsed, setFreeCallsUsed] = useState(() => {
    return parseInt(localStorage.getItem("free_calls_used") || "0", 10);
  });
  const [pending, setPending] = useState(false);

  const currentHistory = histories[persona];
  const quotaExceeded = !apiKey && freeCallsUsed >= MAX_QUESTIONS;

  const setPersona = useCallback((newPersona) => {
    setPersonaState(newPersona);
    localStorage.setItem("persona", newPersona);
  }, []);

  const updateHistory = useCallback((persona, newHistory) => {
    setHistories((prev) => ({ ...prev, [persona]: newHistory }));
    saveHistory(persona, newHistory);
  }, []);

  const updateFreeCalls = useCallback((count) => {
    setFreeCallsUsed(count);
    localStorage.setItem("free_calls_used", String(count));
  }, []);

  const sendMessage = useCallback(
    async (message) => {
      if (!message.trim() || pending) return;

      if (quotaExceeded) {
        if (onQuotaExceeded) onQuotaExceeded();
        return;
      }

      // If we don't have an API key, we are about to use a free call
      const isFreeCall = !apiKey;

      const userMsg = { role: "user", content: message };
      const loadingMsg = { role: "assistant", content: "Typing..." };
      const withUser = [...histories[persona], userMsg];
      const withLoading = [...withUser, loadingMsg];

      updateHistory(persona, withLoading);
      setPending(true);

      try {
        const response = await fetch(`${API_BASE}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            persona,
            message,
            sessionId,
            apiKey: apiKey || undefined,
            history: withUser.filter((m) => m.content !== "Typing..."),
          }),
        });

        const data = await response.json();

        if (response.status === 402 || (data && data.code === "free_quota_exceeded")) {
          // Exceeded free calls
          updateFreeCalls(MAX_QUESTIONS);
          if (onQuotaExceeded) onQuotaExceeded();
          throw new Error(data.error || "Free call limit reached. Please provide your own API key.");
        }

        if (!response.ok) throw new Error(data.error || "Request failed");

        // If it was a successful free call, increment our client-side counter
        if (isFreeCall) {
          updateFreeCalls(freeCallsUsed + 1);
        }

        const replied = [...withUser, { role: "assistant", content: data.reply }];
        updateHistory(persona, replied);
      } catch (error) {
        const errMsg = error instanceof Error ? error.message : "Could not reach the server.";
        const withErr = [...withUser, { role: "assistant", content: errMsg, error: true }];
        updateHistory(persona, withErr);
      } finally {
        setPending(false);
      }
    },
    [pending, quotaExceeded, freeCallsUsed, apiKey, histories, persona, sessionId, updateHistory, updateFreeCalls, onQuotaExceeded]
  );

  const clearChat = useCallback(async () => {
    updateHistory(persona, []);

    await fetch(`${API_BASE}/api/chat/reset`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ persona, sessionId }),
    }).catch(() => {});
  }, [persona, sessionId, updateHistory]);

  return {
    persona,
    setPersona,
    history: currentHistory,
    quota: freeCallsUsed,
    maxQuestions: MAX_QUESTIONS,
    quotaExceeded,
    pending,
    sendMessage,
    clearChat,
  };
}
