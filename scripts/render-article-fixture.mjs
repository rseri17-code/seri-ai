// Renders the synthetic fixture through react-dom/server into a standalone HTML file.
// Test tool only: the fixture has no route and is never imported by the application.
// Usage: node --import ./scripts/lib/ts-register.mjs scripts/render-article-fixture.mjs <out.html>
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const root = process.cwd();
const out = process.argv[2];
if (!out) throw new Error("usage: render-article-fixture.mjs <out.html>");

const { ResearchArticle } = await import("../app/ideas/_template/research-article.tsx");
const { syntheticArticle, FIXTURE_NOTICE } = await import("./fixtures/synthetic-article.fixture.ts");

const read = (p) => readFileSync(path.join(root, p), "utf8");
const fonts = `file://${root}/public/fonts/editorial/`;
const css = [read("app/editorial-tokens.css"), read("app/ideas/editorial.css"), read("app/ideas/_template/research-article.css")]
  .join("\n")
  .replaceAll("/fonts/editorial/", fonts);
const base = `
*,*::before,*::after{box-sizing:border-box}
body{margin:0}
h1,h2,h3,p,ul,ol,dl,dd,figure{margin:0}
ul,ol{padding:0}
.mt-5{margin-top:1.25rem}.text-sm{font-size:.875rem;line-height:1.25rem}
.sticky-test-header{position:sticky;top:0;height:3rem;background:#191b1d;color:#f5f3ee;display:flex;align-items:center;padding-inline:1rem;z-index:5}
`;
const body = renderToStaticMarkup(createElement("div", { className: "editorial-surface" }, createElement(ResearchArticle, { article: syntheticArticle })));
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="x-synthetic-fixture" content="${FIXTURE_NOTICE}">
<title>${FIXTURE_NOTICE}</title><style>${base}${css}</style></head><body><header class="sticky-test-header">Test harness header</header><main>${body}</main></body></html>`;
writeFileSync(out, html);
console.log(`wrote ${out} (${html.length} bytes)`);
