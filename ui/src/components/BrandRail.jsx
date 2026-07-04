export default function BrandRail({ maxQuestions }) {
  return (
    <section className="brand-rail" aria-label="Project overview">
      <div className="wordmark" aria-label="Persona Matrix">
        <span>PERSONA</span>
        <span>MATRIX</span>
      </div>

      <div className="matrix-preview" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <div className="rail-copy">
        <p className="eyebrow">LLM chat lab</p>
        <h1>Talk to a teaching style, not a generic bot.</h1>
        <p>
          Switch between two Indian dev educators and keep the answers
          practical, contextual, and easy to act on.
        </p>
      </div>

      <div className="signal-stack" aria-label="Interface signals">
        <div>
          <strong>02</strong>
          <span>personas</span>
        </div>
        <div>
          <strong>0{maxQuestions}</strong>
          <span>free questions</span>
        </div>
        <div>
          <strong>AI</strong>
          <span>live model</span>
        </div>
      </div>
    </section>
  );
}
