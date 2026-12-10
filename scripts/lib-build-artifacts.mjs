import fs from "node:fs";
import path from "node:path";

export const nextDir = path.join(process.cwd(), ".next");
const vercelOutput = path.join(nextDir, "output");
const packaged = fs.existsSync(path.join(vercelOutput, "config.json"));

const localHtmlDir = path.join(nextDir, "server", "app");
const vercelFunctions = path.join(vercelOutput, "functions");
const vercelStatic = path.join(vercelOutput, "static");

export const htmlDirectories = packaged ? [vercelFunctions, vercelStatic] : [localHtmlDir];
export const staticDir = packaged ? path.join(vercelStatic, "_next", "static") : path.join(nextDir, "static");

export function prerenderedHtml(relative) {
  if (!packaged) return path.join(localHtmlDir, relative);

  const fallback = path.join(vercelFunctions, relative.replace(/\.html$/, ".prerender-fallback.html"));
  const staticFile = path.join(vercelStatic, relative);
  return fs.existsSync(fallback) ? fallback : staticFile;
}
