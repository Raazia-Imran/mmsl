import React from "react";
import { renderToString } from "react-dom/server";
import { cmsConfig } from "./lib/config.js";
import App from "./App.jsx";
import { paths, routeNames, fallbackContent, fetchContent } from "./content.js";
import { karachiDay } from "./events.js";
const data = await fetchContent(
  cmsConfig.projectId,
  cmsConfig.dataset,
  undefined,
  { useCdn: false },
).catch(() => fallbackContent);
const content = { ...data, asOfDate: karachiDay() };
export { paths, routeNames, content };
export function render(path) {
  return renderToString(<App path={path} initialData={content} />);
}
