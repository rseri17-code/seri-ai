// Fail-closed check: the synthetic article fixture must not exist in any build or shipped output.
// Run after `next build`. Scans build output, public assets and generated artifacts for the
// fixture sentinel and slug. Usage: node scripts/validate-fixture-absent.mjs [--require-build]
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const SENTINEL = "SYNTHETIC-FIXTURE-SENTINEL-7f3a9c2e-DO-NOT-SHIP";
const SLUG = "synthetic-fixture-render-check";
const NEEDLES = [SENTINEL, SLUG, "SYNTHETIC TEST CONTENT"];
const ROOTS = [".next", "out", ".vercel/output", "public", "app", "components", "lib", "content", "memory", "supabase"];
const requireBuild = process.argv.includes("--require-build");

if (requireBuild && !existsSync(path.join(root, ".next"))) {
  console.error("fixture-absent: .next is missing, run next build first");
  process.exit(1);
}

const hits = [];
let files = 0;
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (name === "cache" && dir.endsWith(".next")) continue; // webpack/turbopack caches mirror source, scanned via app/
      walk(p);
    } else if (st.size < 50_000_000) {
      files += 1;
      const buf = readFileSync(p);
      if (p.includes(SLUG)) hits.push(`${p} (path)`);
      for (const n of NEEDLES) if (buf.includes(n)) hits.push(`${p} contains "${n}"`);
    }
  }
};
for (const r of ROOTS) if (existsSync(path.join(root, r))) walk(path.join(root, r));

if (hits.length) {
  console.error(`fixture-absent: FAIL, synthetic fixture content found in shipped paths:\n${hits.join("\n")}`);
  process.exit(1);
}
console.log(`fixture-absent: ok, ${files} files scanned, no sentinel, slug or marker text (build present: ${existsSync(path.join(root, ".next"))})`);
