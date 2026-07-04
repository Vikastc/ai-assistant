import { useState } from "react";

export default function ApiKeyModal({ onSubmit }) {
  const [key, setKey] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = key.trim();

    if (!trimmed) {
      setError("You'll need to paste a key to proceed. Can't chat on vibes alone.");
      return;
    }

    if (!trimmed.startsWith("sk-")) {
      setError("That doesn't look like an OpenAI key. They usually start with sk-…");
      return;
    }

    setError("");
    onSubmit(trimmed);
  }

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-card">
        <div className="modal-icon" aria-hidden="true" />

        <h2 id="modal-title">One quick thing before we start</h2>
        <p className="modal-subtitle">
          You can use 3 free questions from the server key. After that, add your own OpenAI API key to keep chatting.{" "}
          <em>
            Each model call may cost money on your OpenAI account, so use a key
            you control and can rotate.
          </em>
          <br />
          <br />
          Your key is stored in this browser and sent to the API only when you
          submit a chat request. It is not stored by this app's server.
        </p>

        <form onSubmit={handleSubmit}>
          {error && <div className="modal-error" role="alert">{error}</div>}

          <div className="key-input-wrap">
            <label className="sr-only" htmlFor="api-key-input">
              OpenAI API Key
            </label>
            <input
              id="api-key-input"
              className="key-input"
              type={visible ? "text" : "password"}
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="sk-proj-..."
              autoComplete="off"
              spellCheck={false}
              autoFocus
            />
            <button
              type="button"
              className="toggle-visibility"
              onClick={() => setVisible((v) => !v)}
              aria-label={visible ? "Hide key" : "Show key"}
            >
              {visible ? "hide" : "show"}
            </button>
          </div>

          <button
            type="submit"
            className="modal-submit"
            disabled={!key.trim()}
          >
            Let's go →
          </button>
        </form>

        <p className="modal-disclaimer">
          Don't have one?{" "}
          <a
            href="https://platform.openai.com/api-keys"
            target="_blank"
            rel="noopener noreferrer"
          >
            Grab it from OpenAI
          </a>
          . Your key is only used for your own requests.
        </p>
      </div>
    </div>
  );
}
