import source from "./content.json" with { type: "json" };
import { paths, routeNames, normalizeNavigation, canonicalPath } from "./site-structure.js";
import { reviseLegacyContent } from "./content-revision.js";
export { paths, routeNames };
export const fallbackContent = reviseLegacyContent(source);
export function safeUrl(value) {
  if (
    typeof value !== "string" ||
    !value ||
    value.trim() !== value ||
    value === "#" ||
    /[\\\x00-\x20\x7f]/.test(value)
  )
    return null;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const u = new URL(value);
    return ["https:", "http:", "mailto:", "tel:"].includes(u.protocol)
      ? value
      : null;
  } catch {
    return null;
  }
}
export function imageUrl(item, imageField, pathField) {
  const image = item?.[imageField];
  const src = safeUrl(image?.asset?.url);
  const dimensions = image?.asset?.metadata?.dimensions;
  if (src && image.crop && dimensions?.width && dimensions?.height) {
    const { left = 0, right = 0, top = 0, bottom = 0 } = image.crop;
    const { width, height } = dimensions;
    const rect = [
      Math.round(left * width),
      Math.round(top * height),
      Math.max(1, Math.round((1 - left - right) * width)),
      Math.max(1, Math.round((1 - top - bottom) * height)),
    ];
    const url = new URL(src);
    url.searchParams.set("rect", rect.join(","));
    return url.href;
  }
  return src || safeUrl(item?.[pathField]);
}
export function normalizeContent(data) {
  if (!data?.settings) return fallbackContent;
  const normalized = {
    settings: {
      ...data.settings,
      address: data.settings.address || [],
      navigation: normalizeNavigation(data.settings.navigation),
    },
    home: {
      ...(data.home || {}),
      aboutParagraphs: data.home?.aboutParagraphs || [],
    },
    pageSettings: Array.isArray(data.pages)
      ? { pages: data.pages }
      : data.pageSettings || { pages: [] },
    copy: data.copy || [],
    expertise: Array.isArray(data.expertise) ? data.expertise : [],
    ...Object.fromEntries(
      [
        "projects",
        "publications",
        "achievements",
        "news",
        "partners",
        "resources",
      ].map((key) => [key, Array.isArray(data[key]) ? data[key] : []]),
    ),
  };
  normalized.pageSettings = { ...normalized.pageSettings, pages: (normalized.pageSettings.pages || []).map((page) => ({ ...page, path: canonicalPath(page.path) })).filter((page) => paths.includes(page.path)) };
  return data.settings._id === "siteSettings" ? reviseLegacyContent(normalized) : normalized;
}
export async function fetchContent(projectId, dataset = "production", signal, { useCdn = true } = {}) {
  if (
    !projectId ||
    !/^[a-z0-9]+$/.test(projectId) ||
    !/^[a-z0-9_-]+$/.test(dataset)
  )
    return fallbackContent;
  const imageProjection =
    '...,"asset": asset->{url,metadata{dimensions{width,height}}}';
  const query = `{
    "copy": *[_type == "websiteCopy"] | order(order asc),
    "expertise": *[_type == "expertise"] | order(order asc, _id asc){...,image{${imageProjection}}},
    "pages": *[_type == "pageContent"]{...,"citationSources":null,"citationSourcesTitle":null},
    "pageSettings": *[_type == "pageSettings" && _id == "pageSettings"][0],
    "settings": *[_type == "siteSettings" && _id == "siteSettings"][0]{...,logo{${imageProjection}},favicon{${imageProjection}},socialImage{${imageProjection}}},
    "home": *[_type == "homePage" && _id == "homePage"][0]{...,heroGallery[]{...,image{${imageProjection}}}},
    "projects": *[_type == "project"] | order(order asc, _id asc){...,image{${imageProjection}}},
    "publications": *[_type == "publication" && reviewStatus == "approved"] | order(order asc, _id asc){...,"pdfUrl":pdf.asset->url},
    "news": *[_type == "newsItem"] | order(date desc, order asc, _id asc){...,cover{${imageProjection}}},
    "achievements": *[_type == "achievement"] | order(date desc, order asc, _id asc){...,cover{${imageProjection}}},
    "partners": *[_type == "partner"] | order(order asc, _id asc){...,logo{${imageProjection}},favicon{${imageProjection}},socialImage{${imageProjection}}},
    "resources": *[_type == "resource"] | order(order asc, _id asc){...,"fileUrl":file.asset->url}
  }`;
  const url = new URL(
    `https://${projectId}.${useCdn ? "apicdn" : "api"}.sanity.io/v2025-02-19/data/query/${dataset}`,
  );
  url.searchParams.set("query", query);
  url.searchParams.set("perspective", "published");
  const response = await fetch(url, {
    signal: signal || AbortSignal.timeout(8000),
    credentials: "omit",
  });
  if (!response.ok)
    throw new Error(`Content service returned ${response.status}`);
  const payload = await response.json();
  return normalizeContent(payload.result);
}
