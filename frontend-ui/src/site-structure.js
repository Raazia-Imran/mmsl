export const routes = [
  ["/", "Home"],
  ["/about/", "About"],
  ["/services/", "Services"],
  ["/publications/", "Publications"],
  ["/news/", "News"],
  ["/achievements/", "Achievements"],
  ["/#collaborators", "Collaborators"],
  ["/contact/", "Contact"],
  ["/privacy/", "Privacy Notice"],
];
export const paths = routes.map(([path]) => path).filter((path) => !path.includes("#"));
export const routeNames = Object.fromEntries(routes);
export const navigationPaths = routes.map(([path]) => path).filter((path) => path !== "/privacy/");
export const canonicalPath = (path) => ({
  "/papers/": "/publications/",
  "/projects/": "/services/",
  "/clients/": "/#collaborators",
  "/collaborators/": "/#collaborators",
})[path] || path;

export function normalizeNavigation(items = []) {
  const seen = new Set();
  return items.flatMap((item) => {
    const path = canonicalPath(item.path);
    if (!navigationPaths.includes(path) || seen.has(path)) return [];
    seen.add(path);
    const label = item.path === "/papers/" || item.label === "Lab Highlights"
      ? routeNames[path] : item.label;
    return [{ ...item, path, label }];
  });
}
