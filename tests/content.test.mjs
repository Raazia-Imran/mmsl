import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  fallbackContent,
  normalizeContent,
  safeUrl,
  paths,
} from "../frontend-ui/src/content.js";
test("CMS deliberately empty collections remain empty", () => {
  const live = normalizeContent({
    settings: { title: "Live lab" },
    home: { heroTitle: "Live title" },
    projects: [],
    publications: [],
    achievements: [],
    partners: [],
    resources: [],
  });
  assert.equal(live.settings.title, "Live lab");
  for (const key of [
    "projects",
    "publications",
    "achievements",
    "partners",
    "resources",
  ])
    assert.deepEqual(live[key], []);
});
test("unconfigured CMS keeps supplied content", () =>
  assert.deepEqual(normalizeContent(null), fallbackContent));
test("links cannot execute script or become fake downloads", () => {
  for (const input of [
    "javascript:alert(1)",
    "data:text/html,abc",
    "//evil.example",
    "#",
    "",
  ])
    assert.equal(safeUrl(input), null);
  assert.equal(
    safeUrl("https://example.org/paper"),
    "https://example.org/paper",
  );
  assert.equal(safeUrl("/projects/"), "/projects/");
});
test("supplied source text and asset counts are retained", async () => {
  assert.equal(fallbackContent.projects.length, 3);
  assert.equal(fallbackContent.publications.length, 2);
  assert.equal(fallbackContent.partners.length, 6);
  assert.equal(fallbackContent.achievements.length, 4);
  assert.equal(fallbackContent.resources.length, 4);
  assert.equal(paths.length, 8);
});
test("imported document IDs are unique and require editorial review", () => {
  const all = [
    fallbackContent.settings,
    fallbackContent.home,
    ...fallbackContent.projects,
    ...fallbackContent.publications,
    ...fallbackContent.achievements,
    ...fallbackContent.partners,
    ...fallbackContent.resources,
  ];
  assert.equal(new Set(all.map((d) => d._id)).size, all.length);
  assert.ok(all.every((d) => d.reviewStatus === "needs-review"));
});

test("CMS removals do not restore bundled text or media", () => {
  const data = normalizeContent({
    settings: { title: "Client lab", navigation: [], address: [] },
    home: {},
    pages: [],
    expertise: [],
    copy: [],
  });
  assert.equal(data.settings.logo, undefined);
  assert.equal(data.home.heroImage, undefined);
  assert.equal(data.home.heroDescription, undefined);
  assert.deepEqual(data.pageSettings.pages, []);
  assert.deepEqual(data.expertise, []);
  assert.deepEqual(data.copy, []);
});
test("published copy and resolved media survive the CMS boundary", () => {
  const photo = {
    asset: { url: "https://cdn.sanity.io/images/test/production/photo.webp" },
  };
  const copy = [{ entries: [{ key: "Expertise", value: "Our capabilities" }] }];
  const data = normalizeContent({
    settings: { title: "Client lab", logo: photo },
    home: { heroImage: photo },
    copy,
    projects: [{ _id: "project", image: photo }],
    expertise: [{ _id: "service", image: photo }],
  });
  assert.deepEqual(data.copy, copy);
  assert.deepEqual(data.settings.logo, photo);
  assert.deepEqual(data.home.heroImage, photo);
  assert.deepEqual(data.projects[0].image, photo);
  assert.deepEqual(data.expertise[0].image, photo);
});

test("each project and expertise uses a distinct topic image", () => {
  const images = [
    ...fallbackContent.projects,
    ...fallbackContent.expertise,
  ].map((entry) => entry.image?.asset?.url);
  assert.equal(images.length, 6);
  assert.equal(new Set(images).size, 6);
  assert.ok(images.every((url) => url?.startsWith("https://cdn.sanity.io/")));
});
test("News placeholders are intentionally empty and CMS news can be cleared", () => {
  assert.equal(fallbackContent.news.length, 3);
  assert.ok(
    fallbackContent.news.every(
      (item) => item.placeholder && !item.title && !item.description,
    ),
  );
  assert.deepEqual(
    normalizeContent({ settings: { title: "Client" }, news: [] }).news,
    [],
  );
});

test("event dates and overrides classify without duplicating records", async () => {
  const { classifyHighlights, karachiDay } = await import("../frontend-ui/src/events.js");
  const items = [
    { _id: "past", title: "Past", startDate: "2026-12-16", endDate: "2026-12-17" },
    { _id: "today", title: "Today", endDate: "2026-12-18" },
    { _id: "future", title: "Future", startDate: "2026-12-20" },
    { _id: "manual", title: "Manual", startDate: "2026-12-20", displayStatus: "achievement" },
    { _id: "keep", title: "Keep", startDate: "2026-12-01", displayStatus: "news" },
    { _id: "hidden", title: "Hidden", displayStatus: "hidden" },
    { _id: "placeholder", placeholder: true },
  ];
  const result = classifyHighlights(items, [], "2026-12-18");
  assert.deepEqual(result.news.map((item) => item._id).sort(), ["future", "keep", "today"]);
  assert.deepEqual(result.achievements.map((item) => item._id).sort(), ["manual", "past"]);
  assert.equal(karachiDay(new Date("2026-12-17T19:00:00Z")), "2026-12-18");
});
test("legacy navigation links map to the new pages without duplicates", async () => {
  const { normalizeNavigation } = await import("../frontend-ui/src/site-structure.js");
  const nav = normalizeNavigation([{ path: "/papers/", label: "Papers" }, { path: "/team/", label: "Team" }, { path: "/collaborators/", label: "Collaborators" }, {path: "/clients/", label: "Clients"}]);
  assert.deepEqual(nav.map((item) => item.path), ["/publications/", "/#collaborators"]);
});

test("publication search combines filters and DOI, topic and author fields", async () => {
  const { filterPublications, approvedPublications } = await import("../frontend-ui/src/publications.js");
  const papers = [
    { title: "Silver model", authorList: ["A Shaikh"], year: 2026, doi: "10.1/silver", topics: ["Molecular dynamics"], publicationType: "Journal article" },
    { title: "Lattice wings", authorList: ["A Iqbal"], year: 2027, doi: "10.1/lattice", topics: ["Aeroelasticity"], publicationType: "Journal article" },
  ];
  assert.deepEqual(filterPublications(papers, { query: "shaikh silver", topic: "Molecular dynamics", year: "2026" }), [papers[0]]);
  assert.deepEqual(filterPublications(papers, { query: "10.1/lattice", type: "Journal article" }), [papers[1]]);
  assert.deepEqual(filterPublications(papers).map((p) => p.year), [2027, 2026]);
  assert.deepEqual(approvedPublications([{...papers[0], reviewStatus: "approved"}, {...papers[1], reviewStatus: "needs-review"}]).map((p) => p.title), ["Silver model"]);
});

test("fallback uses the confirmed MMSL telephone extension", () => {
  assert.equal(fallbackContent.settings.phoneDial, "+922199261261");
  assert.equal(fallbackContent.settings.phoneExtension, "2315");
});
