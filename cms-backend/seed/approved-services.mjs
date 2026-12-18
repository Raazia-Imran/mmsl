import { getCliClient } from "sanity/cli";
import update from "./approved-services.json" with { type: "json" };

const client = getCliClient({ apiVersion: "2025-02-19" }).withConfig({
  useCdn: false, perspective: "raw",
});
const { projectId, dataset } = client.config();
if (projectId !== "4isekt9n" || dataset !== "production") throw Error("Unexpected target dataset.");
const ids = ["page-projects", "page-papers", ...Object.keys(update.projects)];
const docs = await client.fetch("*[_id in $ids]", { ids: [...ids, ...ids.map((id) => "drafts." + id)] });
const get = (id) => docs.find((doc) => doc._id === id);
if (get("page-projects")?.approvedServicesRevision === 20261218) {
  console.log("Approved services revision already applied.");
  process.exit(0);
}
const tx = client.transaction();
function patch(id, fields, create = false) {
  if (get("drafts." + id)) throw Error(`Unpublished edits exist for ${id}; review the draft before applying.`);
  const doc = get(id);
  if (doc) tx.patch(id, (p) => p.ifRevisionId(doc._rev).set(fields));
  else if (create) tx.createIfNotExists({ _id: id, _type: "project", ...fields });
  else throw Error(`Missing expected document ${id}.`);
}
patch("page-projects", { ...update.services, approvedServicesRevision: 20261218 });
patch("page-papers", update.publications);
for (const [id, fields] of Object.entries(update.projects)) {
  patch(id, { ...fields, reviewStatus: "approved" }, true);
}
if (!process.argv.includes("--apply")) {
  console.log("Preview only: six software tools, four engineering services, three project themes and six citation links.");
  process.exit(0);
}
await tx.commit({ visibility: "sync" });
console.log("Approved services, projects and citation source links published successfully.");
