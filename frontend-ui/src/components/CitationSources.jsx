import { safeUrl } from "../content.js";
import Icon from "./Icon.jsx";

export default function CitationSources({ title, items = [] }) {
  const links = items.filter((link) => safeUrl(link.url)?.startsWith("https://"));
  if (!links.length) return null;
  return (
    <section className="capability-section">
      {title && <h2>{title}</h2>}
      <ul className="citation-links">
        {links.map(({ _key, label, url }) => (
          <li key={_key}>
            <a href={url} target="_blank" rel="noopener noreferrer">
              {label}<Icon name="upRight" size={16} />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
