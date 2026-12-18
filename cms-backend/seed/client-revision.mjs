import { getCliClient } from "sanity/cli";
import update from "../../frontend-ui/src/client-content.json" with { type: "json" };
import { revision } from "../../frontend-ui/src/content-revision.js";
import { normalizeNavigation } from "../../frontend-ui/src/site-structure.js";

const client = getCliClient({ apiVersion: "2025-02-19" }).withConfig({
  useCdn: false, perspective: "raw",
});
const { projectId, dataset } = client.config();
if (projectId !== "4isekt9n" || dataset !== "production") throw Error("Unexpected target dataset.");

const docs = await client.fetch('*[_type in ["siteSettings","homePage","pageContent","expertise","websiteCopy","publication"]]');
const entry = (id) => docs.find((doc) => doc._id === id);
const settings = entry("siteSettings");
if (!settings) throw Error("Site settings missing.");
if (settings.contentRevision === revision) {
  console.log("Client revision is already applied.");
  process.exit(0);
}
const navigation = normalizeNavigation(settings.navigation);
if (!navigation.some((item) => item.path === "/news/")) {
  const position = navigation.findIndex((item) => item.path === "/achievements/");
  navigation.splice(position < 0 ? navigation.length : position, 0, { _key: "news", path: "/news/", label: "News" });
}
let tx = client.transaction();
const changed = [];
function patch(id, fields) {
  const published = entry(id);
  if (entry("drafts." + id)) throw Error(`Unpublished edits exist for ${id}; review the draft before applying this revision.`);
  if (!published) throw Error(`Missing expected document ${id}.`);
  tx = tx.patch(id, (p) => p.ifRevisionId(published._rev).set(fields));
  changed.push(id);
}
patch("siteSettings", { ...update.settings, navigation, contentRevision: revision });
patch("homePage", update.home);
for (const [id, fields] of Object.entries(update.pages)) {
  if (entry(id)) patch(id, fields);
  else {
    if (entry("drafts." + id)) throw Error(`Draft exists for ${id}.`);
    tx = tx.createIfNotExists({ _id: id, _type: "pageContent", ...fields });
    changed.push(id);
  }
}
// Retire the obsolete standalone pages while retaining collaborator logo records.
for (const id of ["page-team", "page-clients"]) {
  if (entry("drafts." + id)) throw Error(`Unpublished edits exist for retired page ${id}.`);
  const doc = entry(id);
  if (doc) {
    tx = tx.patch(id, (p) => p.ifRevisionId(doc._rev).set({ path: doc.path })).delete(id);
  }
}
for (const [id, fields] of Object.entries(update.expertise)) {
  if (entry(id)) patch(id, fields);
}
for (const doc of docs.filter((doc) => doc._type === "websiteCopy" && !doc._id.startsWith("drafts."))) {
  const entries = doc.entries || [];
  if (entries.some(({ key }) => Object.hasOwn(update.copy, key))) {
    patch(doc._id, { entries: entries.map((item) => Object.hasOwn(update.copy, item.key) ? { ...item, value: update.copy[item.key] } : item) });
  }
}
const existingKeys = new Set(docs.filter((doc) => doc._type === "websiteCopy").flatMap((doc) => (doc.entries || []).map((item) => item.key)));
const newEntries = Object.entries(update.copy).filter(([key]) => !existingKeys.has(key));
if (newEntries.length) tx = tx.createIfNotExists({
  _id: "wording-client-revision", _type: "websiteCopy", title: "New page and form labels", order: 100,
  entries: newEntries.map(([key, value], index) => ({ _key: `label-${index}`, key, value })),
});
// Existing publication records stay intact. Citation-only drafts require a real title and year before publishing.
for (const [index, url] of update.citationLinks.entries()) {
  if (!docs.some((doc) => doc._type === "publication" && doc.url === url)) {
    tx = tx.createIfNotExists({ _id: `drafts.client-citation-${index + 1}`, _type: "publication", url, reviewStatus: "needs-review" });
  }
}
console.log(`Prepared client revision for ${changed.length} existing/new content documents and six citation sources.`);
if (!process.argv.includes("--apply")) {
  console.log("Preview only. Run with --apply after reviewing.");
  process.exit(0);
}
await tx.commit({ visibility: "sync" });
console.log("Client revision published. Citation records remain drafts.");
