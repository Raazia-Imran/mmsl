import { getCliClient } from "sanity/cli";

const client = getCliClient({ apiVersion: "2025-02-19" }).withConfig({ useCdn: false, perspective: "raw" });
const { projectId, dataset } = client.config();
if (projectId !== "4isekt9n" || dataset !== "production") throw Error("Unexpected target dataset.");
const documents = await client.fetch('*[_id in ["siteSettings", "drafts.siteSettings"]]{_id, _rev, phoneExtension, phoneNote, phoneExtensionRevision}');
const settings = documents.find((doc) => doc._id === "siteSettings");
if (!settings) throw Error("Missing site settings.");
if (settings.phoneExtensionRevision === 20261218) {
  console.log("MMSL extension is already correct.");
  process.exit(0);
}
if (documents.some((doc) => doc._id === "drafts.siteSettings")) throw Error("Review unpublished site settings first.");
if (!process.argv.includes("--apply")) {
  console.log("Preview only: set MMSL extension 2315.");
  process.exit(0);
}
await client.patch(settings._id).ifRevisionId(settings._rev).set({
  phoneExtensionRevision: 20261218,
  phoneExtension: "2315",
  phoneNote: "Ask for MMSL at extension 2315.",
}).commit({ visibility: "sync" });
console.log("MMSL extension 2315 published.");
