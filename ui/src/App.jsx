import { useState, useCallback } from "react";
import ApiKeyModal from "./components/ApiKeyModal.jsx";
import BrandRail from "./components/BrandRail.jsx";
import ChatStage from "./components/ChatStage.jsx";
import { useChat } from "./hooks/useChat.js";

function loadApiKey() {
  return localStorage.getItem("openai_api_key") || "";
}

export default function App() {
  const [apiKey, setApiKey] = useState(loadApiKey);
  const [showModal, setShowModal] = useState(() => {
    const key = loadApiKey();
    if (key) return false;
    const freeCallsUsed = parseInt(localStorage.getItem("free_calls_used") || "0", 10);
    return freeCallsUsed >= 3;
  });

  const handleQuotaExceeded = useCallback(() => {
    setShowModal(true);
  }, []);

  const {
    persona,
    setPersona,
    history,
    quota,
    maxQuestions,
    quotaExceeded,
    pending,
    sendMessage,
    clearChat,
  } = useChat(apiKey, handleQuotaExceeded);

  const handleKeySubmit = useCallback((key) => {
    localStorage.setItem("openai_api_key", key);
    setApiKey(key);
    setShowModal(false);
  }, []);

  const handleChangeKey = useCallback(() => {
    setShowModal(true);
  }, []);

  return (
    <>
      {showModal && <ApiKeyModal onSubmit={handleKeySubmit} />}
      <main className="site-shell">
        <BrandRail maxQuestions={maxQuestions} />
        <ChatStage
          persona={persona}
          setPersona={setPersona}
          history={history}
          quota={quota}
          maxQuestions={maxQuestions}
          quotaExceeded={quotaExceeded}
          pending={pending}
          sendMessage={sendMessage}
          clearChat={clearChat}
          onChangeKey={handleChangeKey}
          hasApiKey={!!apiKey}
        />
      </main>
    </>
  );
}
