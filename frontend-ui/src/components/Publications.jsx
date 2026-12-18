import { useCopy } from "./ContentCopy.jsx";
import React, { useState, useMemo, useCallback } from "react";
import Icon from "./Icon.jsx";
import FilterSelect from "./FilterSelect.jsx";
import Dialog from "./Dialog.jsx";
import { safeUrl } from "../content.js";
import { authorLine, filterPublications, formatCitation, publicationTypes, researchTopics } from "../publications.js";

const doiLink = (paper) => /^10\.[0-9]{4,9}\/\S+$/.test(paper.doi || "") ? `https://doi.org/${encodeURI(paper.doi)}` : null;
const webLink = (value) => {
  const url = safeUrl(value);
  return url?.startsWith("https://") || url?.startsWith("http://") || url?.startsWith("/") ? url : null;
};
const pdfLink = (paper) => webLink(paper.pdfUrl || paper.openAccessUrl || paper.pdfPath);
const options = (values, label) => [{ value: "all", label }, ...values.map((value) => ({ value: String(value), label: String(value) }))];

function PublicationLinks({ paper }) {
  const copy = useCopy();
  const doi = doiLink(paper);
  const publisher = webLink(paper.url);
  const pdf = pdfLink(paper);
  return <>
    {(doi || publisher) && <a className="paper-action" href={doi || publisher} target="_blank" rel="noopener noreferrer">{copy(doi ? "DOI" : "Publisher article")} <Icon name="upRight" size={16} /></a>}
    {pdf && <a className="paper-action" href={pdf} target="_blank" rel="noopener noreferrer"><Icon name="download" size={16} />{copy("PDF")}</a>}
  </>;
}

function PublicationDetails({ paper, onClose }) {
  const copy = useCopy();
  const [status, setStatus] = useState("");
  const citation = formatCitation(paper);
  const publisher = webLink(paper.url) || doiLink(paper);
  const facts = [
    ["Authors", authorLine(paper)], ["Publication type", paper.publicationType],
    ["Published in", paper.journal], ["Publisher", paper.publisher],
    ["Publication year", paper.year], ["Published online", paper.onlineDate],
    ["Volume", paper.volume], ["Issue", paper.issue], ["Article number", paper.articleNumber],
    ["DOI", paper.doi]
  ].filter(([, value]) => value);
  async function copyCitation() {
    try { await navigator.clipboard.writeText(citation); setStatus(copy("Citation copied")); }
    catch { setStatus(copy("Copy failed. Select the citation text instead.")); }
  }
  return <Dialog title={paper.title} onClose={onClose}>
    <div className="publication-detail">
      <dl className="paper-facts">{facts.map(([label, value]) => <div key={label}><dt>{copy(label)}</dt><dd>{label === "DOI" && doiLink(paper) ? <a href={doiLink(paper)} target="_blank" rel="noopener noreferrer">{value}</a> : value}</dd></div>)}</dl>
      {paper.researchSummary && <><h3>{copy("Research summary")}</h3><p>{paper.researchSummary}</p></>}
      {paper.abstract && <><h3>{copy("Abstract")}</h3><p>{paper.abstract}</p></>}
      {!!paper.highlights?.length && <><h3>{copy("Research highlights")}</h3><ul className="paper-highlights">{paper.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul></>}
      {!!paper.keywords?.length && <><h3>{copy("Keywords")}</h3><div className="research-tags">{paper.keywords.map((keyword) => <span key={keyword}>{keyword}</span>)}</div></>}
      <div className="citation-box"><h3>{copy("Citation")}</h3><p>{citation}</p><button className="paper-action" type="button" onClick={copyCitation}>{copy("Copy citation")}</button><span role="status">{status}</span></div>
      <div className="publication-detail-actions">
        {publisher && <a className="button primary" href={publisher} target="_blank" rel="noopener noreferrer">{copy("Publisher article")} <Icon name="upRight" /></a>}
        {pdfLink(paper) && <a className="button secondary" href={pdfLink(paper)} target="_blank" rel="noopener noreferrer">{copy("Open paper PDF")} <Icon name="download" /></a>}
      </div>
    </div>
  </Dialog>;
}

export default function Publications({ data, compact = false }) {
  const copy = useCopy();
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("all");
  const [topic, setTopic] = useState("all");
  const [type, setType] = useState("all");
  const [sort, setSort] = useState("newest");
  const [selected, setSelected] = useState(null);
  const close = useCallback(() => setSelected(null), []);
  const years = useMemo(() => [...new Set(data.map((paper) => paper.year).filter(Number.isFinite))].sort((a, b) => b - a), [data]);
  const filtered = useMemo(() => filterPublications(data, { query, year, topic, type, sort }), [data, query, year, topic, type, sort]);
  const active = query || year !== "all" || topic !== "all" || type !== "all" || sort !== "newest";
  return <div className={`publication-catalogue${compact ? " compact-catalogue" : ""}`}>
    {!compact && <div className="publication-tools" data-reveal>
      <label className="search-field"><Icon name="search" /><input type="search" aria-label={copy("Search publications")} placeholder={copy("Search by title, author, topic or DOI")} value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <div className="paper-filters">
        <FilterSelect label={copy("Publication year")} value={year} onChange={setYear} options={options(years, copy("All years"))} />
        <FilterSelect label={copy("Research topic")} value={topic} onChange={setTopic} options={options(researchTopics(data), copy("All research topics"))} />
        <FilterSelect label={copy("Publication type")} value={type} onChange={setType} options={options(publicationTypes(data), copy("All publication types"))} />
        <FilterSelect label={copy("Sort publications")} value={sort} onChange={setSort} options={[{ value: "newest", label: copy("Newest research") }, { value: "oldest", label: copy("Oldest first") }]} />
      </div>
    </div>}
    <div className="publication-count" aria-live="polite"><span>{filtered.length} {copy(filtered.length === 1 ? "publication" : "publications")}</span>
      {!compact && active && <button onClick={() => { setQuery(""); setYear("all"); setTopic("all"); setType("all"); setSort("newest"); }}>{copy("Clear filters ")}<Icon name="close" size={13} /></button>}
    </div>
    <div className="publication-grid">
      {filtered.map((paper) => <article className="publication-card" key={paper._id} data-reveal>
        <div className="publication-card-band"><span>{paper.publicationType || copy("Publications")}</span><strong>{paper.year}</strong><div className="publication-emblem" aria-hidden="true"><Icon name="layers" size={37} /></div></div>
        <div className="publication-body">
          <p className="journal">{[paper.journal, paper.publisher].filter(Boolean).join(" · ")}</p>
          {(paper.volume || paper.issue || paper.articleNumber) && <p className="publication-bibliography">{[paper.volume && `${copy("Volume")} ${paper.volume}`, paper.issue && `${copy("Issue")} ${paper.issue}`, paper.articleNumber && `${copy("Article number")} ${paper.articleNumber}`].filter(Boolean).join(" · ")}</p>}
          {paper.onlineDate && Number(paper.onlineDate.slice(0, 4)) !== paper.year && <p className="publication-bibliography">{copy("Published online")}: {paper.onlineDate}</p>}
          <h3><button type="button" onClick={() => setSelected(paper)}>{paper.title}</button></h3>
          <p className="publication-authors">{authorLine(paper)}</p>
          {!!paper.topics?.length && <div className="research-tags">{paper.topics.map((tag) => <span key={tag}>{tag}</span>)}</div>}
          {!compact && (paper.researchSummary || paper.abstract) && <p className="abstract-preview">{paper.researchSummary || paper.abstract}</p>}
          <div className="publication-actions"><button type="button" className="text-link" onClick={() => setSelected(paper)}>{copy("View details")} <Icon name="arrow" size={16} /></button><PublicationLinks paper={paper} /></div>
        </div>
      </article>)}
    </div>
    {!filtered.length && <div className="empty-state"><Icon name="search" size={30} /><h3>{copy("No matching publications")}</h3><p>{copy("Try a different title, author or year.")}</p></div>}
    {selected && <PublicationDetails paper={selected} onClose={close} />}
  </div>;
}
