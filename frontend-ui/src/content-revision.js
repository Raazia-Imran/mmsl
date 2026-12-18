import update from "./client-content.json" with { type: "json" };
import { canonicalPath, normalizeNavigation, paths } from "./site-structure.js";

export const revision = 20261218;

// A one-time compatibility bridge for the prior published CMS schema. Once the
// migration sets the revision, every subsequent edit comes directly from Sanity.
export function reviseLegacyContent(data) {
  if (data.settings.contentRevision === revision) return data;
  const navigation = normalizeNavigation(data.settings.navigation);
  if (navigation.length && !navigation.some((entry) => entry.path === "/news/")) {
    const index = navigation.findIndex((entry) => entry.path === "/achievements/");
    navigation.splice(index < 0 ? navigation.length : index, 0, {
      _key: "news", path: "/news/", label: "News",
    });
  }
  const pages = data.pageSettings.pages.map((page) => ({
    ...page, ...(update.pages[page._id] || {}), path: canonicalPath(page.path),
  }));
  for (const [id, page] of Object.entries(update.pages)) {
    if (!pages.some((entry) => entry._id === id)) {
      pages.push({ _id: id, _type: "pageContent", ...page });
    }
  }
  return {
    ...data,
    settings: { ...data.settings, ...update.settings, navigation },
    home: { ...data.home, ...update.home },
    pageSettings: { ...data.pageSettings, pages: pages.filter((page) => paths.includes(page.path)) },
    expertise: data.expertise.map((entry) => ({ ...entry, ...update.expertise[entry._id] })),
    copy: [
      ...data.copy,
      { _id: "client-revision-copy", entries: Object.entries(update.copy).map(([key, value]) => ({ key, value })) },
    ],
  };
}
