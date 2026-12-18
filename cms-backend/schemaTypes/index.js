import { defineType, defineField } from "sanity";
import { navigationPaths, routeNames } from "../../frontend-ui/src/site-structure.js";
const text = (name, title, options = {}) =>
  defineField({ name, title, type: "string", ...options });
const area = (name, title) =>
  defineField({ name, title, type: "text", rows: 4 });
const required = (Rule) => Rule.required();
const image = (name, title) =>
  defineField({ name, title, type: "image", options: { hotspot: true } });
const url = (name, title) =>
  defineField({
    name,
    title,
    type: "url",
    validation: (Rule) =>
      Rule.uri({ scheme: ["http", "https", "mailto", "tel"] }),
  });
const order = text("order", "Display order", {
  type: "number",
  initialValue: 10,
  validation: (Rule) => Rule.integer().min(0),
});
const status = text("reviewStatus", "Client content review", {
  options: {
    list: [
      { title: "Needs client review", value: "needs-review" },
      { title: "Approved by client", value: "approved" },
    ],
  },
  initialValue: "needs-review",
  description:
    "The migration preserves supplied content. Confirm claims, names and links before public launch.",
});
const capabilityFields = (name, title) => defineField({
  name, title, type: "array",
  hidden: ({ document }) => document?.path !== "/services/",
  of: [{ type: "object", fields: [
    text("title", "Name", { validation: required }),
    area("description", "Description"),
  ], preview: { select: { title: "title", subtitle: "description" } } }],
});
const common = [order, status];
const schema = (name, title, fields) =>
  defineType({
    name,
    title,
    type: "document",
    fields,
    orderings: [
      {
        title: "Display order",
        name: "displayOrder",
        by: [{ field: "order", direction: "asc" }],
      },
    ],
  });
export const schemaTypes = [
  defineType({
    name: "websiteCopy",
    title: "Website wording",
    type: "document",
    fields: [
      text("title", "Website area", { readOnly: true }),
      defineField({
        name: "entries",
        title: "Text and messages",
        type: "array",
        of: [
          {
            type: "object",
            fields: [
              text("key", "Original wording for identification", {
                readOnly: true,
              }),
              area("value", "Website text"),
            ],
            preview: { select: { title: "key", subtitle: "value" } },
          },
        ],
      }),
      order,
    ],
    preview: { select: { title: "title" } },
  }),
  defineType({
    name: "pageContent",
    title: "Page content",
    type: "document",
    fields: [
      text("path", "Page address", { readOnly: true }),
      text("kicker", "Small heading"),
      text("title", "Page title", { validation: required }),
      area("description", "Page introduction"),
      text("seoTitle", "Search result title"),
      area("seoDescription", "Search result description"),
      text("softwareExpertiseTitle", "Software expertise heading", { hidden: ({ document }) => document?.path !== "/services/" }),
      capabilityFields("softwareExpertise", "Software expertise"),
      text("engineeringServicesTitle", "Engineering services heading", { hidden: ({ document }) => document?.path !== "/services/" }),
      capabilityFields("engineeringServices", "Engineering services"),
      text("citationSourcesTitle", "Additional citation links heading", { hidden: ({ document }) => document?.path !== "/publications/" }),
      defineField({
        name: "citationSources", title: "Additional publication sources", type: "array",
        hidden: ({ document }) => document?.path !== "/publications/",
        description: "Sources awaiting complete bibliographic records. Remove a link when its publication record is ready.",
        of: [{ type: "object", fields: [
          text("label", "Link label", { validation: required }),
          defineField({ name: "url", title: "Source URL", type: "url", validation: (Rule) => Rule.required().uri({scheme: ["https"]}) }),
        ], preview: { select: { title: "label", subtitle: "url" } } }],
      }),
      defineField({ name: "approvedServicesRevision", type: "number", hidden: true, readOnly: true }),
      ...["mission", "vision"].map((name) => ({
        ...area(
          name,
          name === "mission" ? "Mission statement" : "Vision statement",
        ),
        hidden: ({ document }) =>
          document?.path !== "/about/" &&
          document?._id?.replace(/^drafts\./, "") !== "page-about",
      })),
    ],
    preview: { select: { title: "title", subtitle: "path" } },
  }),
  defineType({
    name: "pageSettings",
    title: "Page headings and introductions",
    type: "document",
    fields: [
      defineField({
        name: "pages",
        title: "Pages",
        type: "array",
        of: [
          {
            type: "object",
            fields: [
              text("path", "Page path", { validation: required }),
              text("kicker", "Section label"),
              text("title", "Page title"),
              area("description", "Introduction"),
            ],
            preview: { select: { title: "path", subtitle: "title" } },
          },
        ],
      }),
      status,
    ],
  }),
  defineType({
    name: "siteSettings",
    title: "Site settings",
    type: "document",
    fields: [
      text("title", "Lab name", { validation: required }),
      text("university", "University", { validation: required }),
      text("department", "Department"),
      image("logo", "Lab logo used in header and footer"),
      image("favicon", "Browser tab icon"),
      defineField({ name: "cmsMediaMigrated", type: "boolean", hidden: true }),
      image("socialImage", "Social sharing image"),
      text("socialImageAlt", "Social sharing image description"),

      text("emailPlaceholder", "Placeholder shown until email is confirmed"),

      text("email", "Contact email", { validation: (Rule) => Rule.email() }),
      text("phone", "Phone display number"),
      text("phoneDial", "Dialable number (international format)", { validation: (Rule) => Rule.regex(/^\+?[0-9]+$/) }),
      text("phoneLabel", "Phone label"),
      defineField({ name: "publicationsRevision", type: "number", hidden: true, readOnly: true }),
      defineField({ name: "phoneExtensionRevision", type: "number", hidden: true, readOnly: true }),
      text("phoneExtension", "Telephone extension", { validation: (Rule) => Rule.regex(/^[0-9]*$/) }),
      text("contactFormAccessKey", "Web3Forms public access key", { description: "Public form identifier linked to the receiving inbox. Leave empty to disable the form.", validation: (Rule) => Rule.regex(/^[0-9a-f-]*$/i) }),
      defineField({name: "contentRevision", type: "number", hidden: true, readOnly: true}),
      text("phoneNote", "Phone clarification"),
      text("labHead", "Lab head"),
      text("decorationStyle", "Hero abstract patterns", {
        initialValue: "expressive",
        options: { list: [{ title: "Expressive", value: "expressive" }, { title: "Subtle", value: "subtle" }, { title: "Off", value: "off" }] },
        validation: (Rule) => Rule.valid("expressive", "subtle", "off"),
      }),
      defineField({
        name: "address",
        title: "Postal address",
        type: "array",
        of: [{ type: "string" }],
        validation: (Rule) => Rule.required(),
      }),
      defineField({
        name: "socialLinks",
        title: "Social / academic links",
        type: "array",
        of: [
          {
            type: "object",
            fields: [text("label", "Label"), url("url", "URL")],
          },
        ],
      }),
      defineField({
        name: "navigation",
        title: "Navigation",
        type: "array",
        of: [
          {
            type: "object",
            fields: [
              text("label", "Label", { validation: required }),
              text("path", "Page path", {
                options: { list: navigationPaths.map((path) => ({title: routeNames[path], value: path})) },
                validation: (Rule) => Rule.required().valid(...navigationPaths),
              }),
            ],
          },
        ],
      }),
      status,
    ],
    preview: { select: { title: "title" } },
  }),
  defineType({
    name: "homePage",
    title: "Home page & section headings",
    type: "document",
    fields: [
      text("eyebrow", "Hero eyebrow"),
      text("heroTitle", "Hero title", { validation: required }),
      area("heroDescription", "Hero introduction"),
      defineField({
        name: "heroGallery", title: "Hero photo collage", type: "array",
        description: "Add up to eight photographs. Empty photo slots display a white card.",
        of: [{ name: "galleryPhoto", type: "object", fields: [
          image("image", "Photograph"),
          text("alt", "Image description", { validation: (Rule) => Rule.custom((value, { parent }) => !parent?.image?.asset || value?.trim() ? true : "Describe the photograph for accessibility.") }),
        ], preview: { select: { title: "alt", media: "image" }, prepare: ({title, media}) => ({title: title || "Empty photo slot", media}) } }],
        validation: (Rule) => Rule.max(8),
      }),
      text("newsTitle", "Upcoming events heading"),

      text("aboutTitle", "About heading"),
      defineField({
        name: "aboutParagraphs",
        title: "About paragraphs",
        type: "array",
        of: [{ type: "text" }],
        validation: required,
      }),
      ...[
        ["projectTitle", "Projects heading"],
        ["papersTitle", "Research papers heading"],
        ["achievementTitle", "Achievements heading"],
        ["partnersTitle", "Clients heading"],
        ["partnersSubtitle", "Clients introduction"],

        ["primaryActionLabel", "Projects button"],
        ["secondaryActionLabel", "About button"],
      ].map(([n, t]) => text(n, t)),
      ...["resourcesTitle", "contactTitle", "contactActionLabel"].map((name) =>
        text(name, name, { hidden: true }),
      ),
      status,
    ],
    preview: { select: { title: "heroTitle" } },
  }),
  schema("expertise", "Expertise card", [
    text("title", "Expertise title", { validation: required }),
    area("description", "Short service description"),
    image("image", "Replacement icon or image"),
    text("imageAlt", "Image description"),
    ...common,
  ]),
  schema("project", "Project", [
    text("title", "Project title", { validation: required }),
    text("slug", "Page anchor", {
      validation: (Rule) => Rule.required().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    }),
    text("discipline", "Research discipline"),
    defineField({
      name: "methods",
      title: "Methods",
      type: "array",
      of: [{ type: "string" }],
    }),
    area("summary", "Summary"),
    area("description", "Additional project details"),
    image("image", "Project image"),
    text("imageAlt", "Image description"),
    ...common,
  ]),
  schema("publication", "Publication", [
    text("title", "Publication title", { validation: required }),
    text("authors", "Short author line"),
    defineField({
      name: "authorList",
      title: "Complete author list in publication order",
      type: "array",
      of: [{ type: "string" }],
    }),
    text("doi", "DOI", {
      description: "Enter the DOI starting with 10. Do not invent a DOI.",
      validation: (Rule) =>
        Rule.custom(
          (v) =>
            !v ||
            /^10\.[0-9]{4,9}\//.test(v) ||
            "Enter a DOI starting with 10.",
        ),
    }),
    text("publicationType", "Publication type", { initialValue: "Journal article", options: { list: ["Journal article", "Conference paper", "Book chapter", "Preprint", "Other"] } }),
    text("publisher", "Publisher"),
    text("volume", "Volume"),
    text("issue", "Issue / part"),
    text("articleNumber", "Article number / pages"),
    defineField({ name: "onlineDate", title: "Published online", type: "date" }),
    area("abstract", "Abstract (authorized text)"),
    area("researchSummary", "Research summary"),
    defineField({ name: "highlights", title: "Research highlights", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "keywords", title: "Keywords", type: "array", of: [{ type: "string" }], validation: (Rule) => Rule.unique() }),
    defineField({
      name: "topics",
      title: "Research topics",
      type: "array",
      of: [{ type: "string" }],
      validation: (Rule) => Rule.unique(),
    }),
    defineField({
      name: "pdf",
      title: "Publication PDF with permission to share",
      type: "file",
      options: { accept: "application/pdf" },
    }),
    text("year", "Year", {
      type: "number",
      validation: (Rule) => Rule.required().integer().min(1900).max(2200),
    }),
    text("journal", "Journal / venue"),
    url("url", "DOI or publication URL"),
    defineField({ name: "openAccessUrl", title: "Authorized open-access PDF link", type: "url", validation: (Rule) => Rule.uri({ scheme: ["https"] }) }),
    ...common,
  ]),
  schema("newsItem", "News item", [
    defineField({
      name: "placeholder",
      title: "Hide unfinished placeholder",
      type: "boolean",
      initialValue: false,
    }),
    text("title", "News headline", {
      validation: (Rule) =>
        Rule.custom((value, context) =>
          context.document?.placeholder || value?.trim()
            ? true
            : "Enter a headline or enable the empty card option.",
        ),
    }),
    area("description", "News details"),
    defineField({ name: "date", title: "Announcement date", type: "date" }),
    defineField({ name: "startDate", title: "Event start date", type: "date" }),
    defineField({ name: "endDate", title: "Event end date", type: "date",
      validation: (Rule) => Rule.custom((value, {document}) =>
        !value || !document?.startDate || value >= document.startDate || "End date must be on or after the start date.") }),
    text("displayStatus", "Website placement", {
      initialValue: "auto",
      description: "Automatic moves the event to Achievements after its last day in Karachi time. Use the override to keep it in News, mark completed or hide.",
      options: { list: [
        { title: "Automatic (by date)", value: "auto" },
        { title: "Keep in News", value: "news" },
        { title: "Move to Achievements", value: "achievement" },
        { title: "Hide from website", value: "hidden" },
      ] },
    }),
    image("cover", "News cover image"),
    text("coverAlt", "Cover image description"),
    url("storyUrl", "Full story link"),
    ...common,
  ]),
  schema("achievement", "Achievement", [
    text("title", "Achievement", { validation: required }),
    area("description", "Additional details"),
    defineField({ name: "date", title: "Publication date", type: "date" }),
    image("cover", "Approved cover photograph"),
    text("coverAlt", "Cover photograph description"),
    url("storyUrl", "Story or supporting source link"),
    ...common,
  ]),
  schema("partner", "Client / partner", [
    text("title", "Organization name / image alt text", {
      validation: required,
    }),
    image("logo", "Logo"),

    text("sourceAlt", "Original source alt text", {
      readOnly: true,
      description:
        "Some source alt text conflicts with the actual image. Confirm the organization name.",
    }),
    url("url", "Organization website"),
    ...common,
  ]),
  schema("resource", "Resource", [
    text("category", "Resource category", {
      options: {
        list: [
          "Guide",
          "Equipment",
          "Tutorial",
          "Software",
          "Dataset",
          "Resource",
        ],
      },
    }),
    text("title", "Resource title", { validation: required }),
    area("description", "Description"),
    url("url", "External resource URL"),
    defineField({ name: "file", title: "Downloadable file", type: "file" }),
    ...common,
  ]),
];
