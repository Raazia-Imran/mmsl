import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { schemaTypes } from "./schemaTypes/index.js";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || "4isekt9n";
const singletons = ["siteSettings", "homePage", "pageSettings"];

function singleton(S, title, type, id = type) {
  return S.listItem().title(title).child(S.document().schemaType(type).documentId(id));
}
function collection(S, title, type) {
  return S.listItem().title(title).child(S.documentTypeList(type).title(title));
}
function page(S, title, key, items = []) {
  return S.listItem().title(title).child(
    S.list().title(title).items([
      singleton(S, "Page heading and introduction", "pageContent", "page-" + key),
      ...items,
    ]),
  );
}

export default defineConfig({
  name: "default",
  title: "Multiscale Lab Content Studio",
  projectId,
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  plugins: [
    structureTool({
      structure: (S) => S.list().title("Multiscale Lab").items([
        singleton(S, "Global site settings", "siteSettings"),
        S.listItem().title("Home").child(S.list().title("Home").items([
          singleton(S, "Hero collage and home content", "homePage"),
          collection(S, "Collaborator logos", "partner"),
        ])),
        page(S, "About", "about", [singleton(S, "About the laboratory text", "homePage")]),
        page(S, "Services", "projects", [
          collection(S, "Research projects", "project"),
          collection(S, "Expertise", "expertise"),
        ]),
        page(S, "Publications", "papers", [collection(S, "Publication records and PDFs", "publication")]),
        page(S, "News & upcoming events", "news", [collection(S, "Event records and scheduling", "newsItem")]),
        page(S, "Achievements", "achievements", [
          collection(S, "Achievement records", "achievement"),
          collection(S, "Event placement and dates", "newsItem"),
        ]),
        page(S, "Contact", "contact", [singleton(S, "Contact details and form", "siteSettings")]),
        page(S, "Privacy", "privacy"),
        S.divider(),
        collection(S, "Website labels and messages", "websiteCopy"),
      ]),
    }),
    visionTool(),
  ],
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter((t) => !singletons.includes(t.schemaType)),
  },
  document: {
    actions: (actions, context) => singletons.includes(context.schemaType)
      ? actions.filter((a) => !["delete", "duplicate", "unpublish"].includes(a.action))
      : actions,
  },
});
