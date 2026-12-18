export const authorLine = (paper) => paper.authorList?.length ? paper.authorList.join(", ") : paper.authors || "";
export const publicationTypes = (data) => [...new Set(data.map((paper) => paper.publicationType).filter(Boolean))].sort((a, b) => a.localeCompare(b));
export const researchTopics = (data) => [...new Set(data.flatMap((paper) => paper.topics || []).filter(Boolean))].sort((a, b) => a.localeCompare(b));
export function filterPublications(data, { query = "", year = "all", topic = "all", type = "all", sort = "newest" } = {}) {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return data.filter((paper) => {
    const searchable = [paper.title, authorLine(paper), paper.journal, paper.publisher, paper.doi, ...(paper.topics || []), ...(paper.keywords || [])].join(" ").toLowerCase();
    return terms.every((term) => searchable.includes(term)) &&
      (year === "all" || String(paper.year) === year) &&
      (topic === "all" || paper.topics?.includes(topic)) &&
      (type === "all" || paper.publicationType === type);
  }).sort((a, b) => sort === "oldest" ? (a.year || 0) - (b.year || 0) : (b.year || 0) - (a.year || 0));
}
export function formatCitation(paper) {
  const authors = authorLine(paper);
  const details = [paper.journal, [paper.volume, paper.issue && `(${paper.issue})`].filter(Boolean).join(" "), paper.articleNumber].filter(Boolean).join(", ");
  return [authors, paper.year && `(${paper.year})`, paper.title && `${paper.title}.`, details && `${details}.`, paper.doi && `https://doi.org/${paper.doi}`].filter(Boolean).join(" ");
}
