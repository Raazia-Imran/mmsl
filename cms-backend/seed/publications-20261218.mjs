import { getCliClient } from "sanity/cli";
import update from "./publications-20261218.json" with { type: "json" };

const client = getCliClient({ apiVersion: "2025-02-19" }).withConfig({ useCdn: false, perspective: "raw" });
const { projectId, dataset } = client.config();
if (projectId !== "4isekt9n" || dataset !== "production") throw Error("Unexpected target dataset.");
const docs = await client.fetch('*[_type == "publication" || _id in ["siteSettings","drafts.siteSettings","page-papers","drafts.page-papers"]]');
const get = (id) => docs.find((doc) => doc._id === id);
const settings = get("siteSettings");
if (!settings) throw Error("Missing site settings.");
if (settings.publicationsRevision === 20261218) {
  console.log("Publication revision already applied.");
  process.exit(0);
}
if (get("drafts.siteSettings")) throw Error("Review unpublished site settings first.");
const tx = client.transaction();
tx.patch(settings._id, (p) => p.ifRevisionId(settings._rev).set({ ...update.phone, publicationsRevision: 20261218 }));
for (const paper of update.papers) {
  const { _id, ...fields } = paper;
  const matches = docs.filter((doc) => doc._type === "publication" && (doc._id.replace(/^drafts\./, "") === _id || doc.doi === paper.doi || doc.title?.toLowerCase() === paper.title.toLowerCase()));
  if (matches.some((doc) => doc._id.startsWith("drafts."))) throw Error("Review unpublished publication edits first.");
  if (matches.length > 1) throw Error("Duplicate publication requires review.");
  if (matches.length) tx.patch(matches[0]._id, (p) => p.ifRevisionId(matches[0]._rev).set(fields));
  else tx.createIfNotExists({ _id, _type: "publication", ...fields });
}
const labels = ["All research topics","Research topic","Publication type","All publication types","Newest research","Search by title, author, topic or DOI","Research summary","Research highlights","Publisher","Volume","Issue","Article number","Published online","Keywords","View details","Publisher article","Copy citation","Citation copied","Copy failed. Select the citation text instead.","Citation","Publication year","University switchboard"];
tx.createIfNotExists({
  _id: "wording-publication-catalogue", _type: "websiteCopy", title: "Publication catalogue labels", order: 110,
  entries: labels.map((key, index) => ({ _key: "label-" + index, key, value: key })),
});
if (!process.argv.includes("--apply")) {
  console.log("Preview only: two publication records and university switchboard.");
  process.exit(0);
}
await tx.commit({ visibility: "sync" });
console.log("Published two publication records and corrected switchboard.");
