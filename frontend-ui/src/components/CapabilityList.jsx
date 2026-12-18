import { useState } from "react";
import Icon from "./Icon.jsx";
import { useCopy } from "./ContentCopy.jsx";

function CapabilityCard({ title, description, variant }) {
  const copy = useCopy();
  const [flipped, setFlipped] = useState(false);
  return (
    <article className="capability-tile">
      <button type="button" className="capability-card" aria-pressed={flipped}
        aria-label={[title, description].filter(Boolean).join(". ")}
        onClick={() => setFlipped((value) => !value)}>
        <span className="capability-flip" aria-hidden="true">
          <span className="capability-face capability-front">
            <span className="capability-symbol"><Icon name={variant === "engineering" ? "mesh" : "layers"} size={32} /></span>
            <span className="capability-title">{title}</span>
            <span className="capability-action">{copy("View details")} <Icon name="arrow" size={20} /></span>
          </span>
          <span className="capability-face capability-back">
            <span className="capability-title">{title}</span>
            {description && <span className="capability-description">{description}</span>}
            <span className="capability-action"><Icon name="arrow" size={18} /></span>
          </span>
        </span>
      </button>
    </article>
  );
}

export default function CapabilityList({ title, items = [], variant = "software" }) {
  if (!items.length) return null;
  return (
    <section className="capability-section">
      {title && <h2>{title}</h2>}
      <div className={`capability-grid capability-${variant}`}>
        {items.map(({ _key, title, description }) => <CapabilityCard key={_key} title={title} description={description} variant={variant} />)}
      </div>
    </section>
  );
}
