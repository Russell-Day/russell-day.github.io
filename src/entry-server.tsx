// Server entry for the build's prerender step (scripts/prerender.mjs): the
// page as HTML, and the structured data about its owner.
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import App from "./App";
import UsagePage from "./usage/UsagePage";
import { personJsonLd } from "./components/seo";

export function render(): string {
  return renderToStaticMarkup(<App />);
}

/** The /usage page as HTML (usage/index.html). */
export function renderUsage(): string {
  return renderToString(<UsagePage />);
}

export { personJsonLd };
