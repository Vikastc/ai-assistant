import { useState, useRef, useEffect } from "react";
import QuotaBadge from "./QuotaBadge.jsx";
import { renderContent } from "../hooks/useChat.js";

const profiles = {
  hitesh: {
    name: "Hitesh Choudhary",
    summary: "Energetic Hinglish mentor focused on fundamentals, logic building, and practical projects.",
    toneA: "practical",
    toneB: "high energy",
    tone: 78,
    starter: "Haanji, pucho. Logic, JavaScript, backend ya project building me jahan atak rahe ho, wahi se start karte hain.",
    prompts: [
      { label: "closures", text: "JavaScript closures ko simple analogy ke saath samjhao" },
      { label: "roadmap", text: "Mujhe ek backend project roadmap do" },
      { label: "docker", text: "Docker volumes real world me kab use karte hain?" },
    ],
  },
  piyush: {
    name: "Piyush Garg",
    summary: "Calm engineering mentor focused on systems, clean implementation, and real-world tradeoffs.",
    toneA: "precise",
    toneB: "systems",
    tone: 58,
    starter: "Let's understand the problem first. Ask about backend, Docker, Node.js, GenAI, or architecture.",
    prompts: [
      { label: "Node.js", text: "Node.js event loop ko clear karo" },
      { label: "Docker", text: "Docker compose vs Kubernetes kab use karein?" },
      { label: "GenAI", text: "RAG architecture explain karo with a use case" },
    ],
  },
};

export default function ChatStage({
  persona,
  setPersona,
  history,
  quota,
  maxQuestions,
  quotaExceeded,
  pending,
  sendMessage,
  clearChat,
  onChangeKey,
  hasApiKey,
}) {
  const profile = profiles[persona];
  const [input, setInput] = useState("");
  const textareaRef = useRef(null);
  const messagesRef = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [history]);

  // Auto-resize textarea
  function handleInput(e) {
    setInput(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  function submit() {
    const msg = input.trim();
    if (!msg || pending || quotaExceeded) return;
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    sendMessage(msg);
  }

  function handlePromptClick(text) {
    setInput(text);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
      textareaRef.current.focus();
    }
  }

  const canSend = !pending && !quotaExceeded && input.trim().length > 0;

  return (
    <section className="chat-stage" aria-label="AI persona chat">
      {/* Topbar */}
      <header className="topbar">
        <div className="topbar-left">
          <p className="eyebrow">Active persona</p>
          <h2>{profile.name}</h2>
        </div>
        <div className="topbar-right">
          <span className="status-pill">
            <span className="status-dot" aria-hidden="true" />
            online
          </span>
          <QuotaBadge used={quota} max={maxQuestions} hasApiKey={hasApiKey} />
          <button
            className="icon-button"
            id="clearButton"
            type="button"
            onClick={clearChat}
            aria-label="Clear chat"
          >
            clear
          </button>
          <button
            className="icon-button"
            type="button"
            onClick={onChangeKey}
            aria-label="Change API key"
            title="Change API key"
          >
            key
          </button>
        </div>
      </header>

      {/* Persona Selector */}
      <div className="persona-grid" role="tablist" aria-label="Choose persona">
        {Object.entries(profiles).map(([key, p], idx) => (
          <button
            key={key}
            className={`persona-card${persona === key ? " active" : ""}`}
            data-persona={key}
            type="button"
            role="tab"
            aria-selected={persona === key}
            onClick={() => setPersona(key)}
          >
            <span className="persona-index">0{idx + 1}</span>
            <span className="persona-avatar" aria-hidden="true" />
            <span className="persona-info">
              <strong>{p.name.split(" ")[0]}</strong>
              <small>
                {key === "hitesh"
                  ? "Energetic, practical, fundamentals-first"
                  : "Calm, precise, systems-oriented"}
              </small>
            </span>
          </button>
        ))}
      </div>

      {/* Persona Console */}
      <div className="persona-console">
        <p>{profile.summary}</p>
        <div className="tone-meter" aria-label="Persona tone meter">
          <div className="tone-meter-labels">
            <span>{profile.toneA}</span>
            <span>{profile.toneB}</span>
          </div>
          <div className="tone-track">
            <i
              className="tone-fill"
              style={{ width: `${profile.tone}%` }}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* Prompt Strip */}
      <div className="prompt-strip" aria-label="Suggested prompts">
        {profile.prompts.map((p) => (
          <button
            key={p.label}
            type="button"
            className="prompt-chip"
            onClick={() => handlePromptClick(p.text)}
            disabled={quotaExceeded}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Quota Banner */}
      {quotaExceeded && (
        <div className="quota-banner" role="status">
          <span>
            You've used all <strong>{maxQuestions} free questions</strong>.
          </span>
          <button type="button" onClick={onChangeKey}>
            Add your OpenAI Key to keep chatting
          </button>
        </div>
      )}

      {/* Messages */}
      <div
        className="messages"
        id="messages"
        ref={messagesRef}
        aria-live="polite"
      >
        {history.length === 0 ? (
          <div className="empty-state">{profile.starter}</div>
        ) : (
          history.map((msg, i) => (
            <div
              key={i}
              className={`message ${msg.role}${msg.error ? " error" : ""}`}
              dangerouslySetInnerHTML={{ __html: renderContent(msg.content) }}
            />
          ))
        )}
      </div>

      {/* Composer */}
      <form
        className="composer"
        id="chatForm"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label className="sr-only" htmlFor="messageInput">
          Message
        </label>
        <textarea
          id="messageInput"
          ref={textareaRef}
          rows={1}
          value={input}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder={
            quotaExceeded
              ? "Question limit reached - add your API key"
              : "Ask JavaScript, backend, Docker, GenAI..."
          }
          disabled={pending || quotaExceeded}
          autoComplete="off"
        />
        <div className="composer-side">
          <span className="char-count" aria-label="Character count">
            {input.length}
          </span>
          <button
            type="submit"
            className="send-button"
            disabled={!canSend}
            aria-label="Send message"
          >
            send
          </button>
        </div>
      </form>
    </section>
  );
}
