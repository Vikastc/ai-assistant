export default function QuotaBadge({ used, max, hasApiKey }) {
  if (hasApiKey) {
    return (
      <div className="quota-badge quota-badge-key" aria-label="Using custom API key">
        <span className="quota-dot filled" aria-hidden="true" />
        <span>key active</span>
      </div>
    );
  }

  return (
    <div className="quota-badge" aria-label={`${used} of ${max} free questions used`}>
      <div className="quota-dots" aria-hidden="true">
        {Array.from({ length: max }, (_, i) => (
          <span
            key={i}
            className={`quota-dot${i < used ? " filled" : ""}`}
          />
        ))}
      </div>
      <span>
        {used}/{max} free
      </span>
    </div>
  );
}
