export default function CapabilityList({ title, items = [] }) {
  if (!items.length) return null;
  return (
    <section className="capability-section">
      {title && <h2>{title}</h2>}
      <div className="capability-grid">
        {items.map(({ _key, title, description }) => (
          <article className="capability-card" key={_key}>
            <h3>{title}</h3>
            {description && <p>{description}</p>}
          </article>
        ))}
      </div>
    </section>
  );
}
