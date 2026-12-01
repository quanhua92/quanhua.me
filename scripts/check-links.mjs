import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const DIST = join(process.cwd(), "dist");
const SITE_ORIGIN = "https://quanhua.me";

function walkHtml(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      if (entry === "_worker.js") continue;
      walkHtml(full, out);
    } else if (entry.endsWith(".html")) {
      out.push(full);
    }
  }
  return out;
}

function targetExists(rawPath) {
  const clean = rawPath.split("#")[0].split("?")[0];
  if (!clean || clean === "/") return existsSync(join(DIST, "index.html"));
  if (clean.startsWith("/api/")) return true; // dynamic Cloudflare Worker route

  const rel = clean.replace(/^\/+/, "").replace(/\/+$/, "");
  const exact = join(DIST, rel);
  if (existsSync(exact) && statSync(exact).isFile()) return true;
  if (existsSync(join(exact, "index.html"))) return true;
  if (existsSync(`${exact}.html`)) return true;
  return false;
}

const htmlFiles = walkHtml(DIST);
const broken = [];

for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  const relFile = relative(DIST, file);

  const refs = new Set();
  for (const m of html.matchAll(/(?:href|src)=["'](\/[^"'#?][^"']*|\/)["']/g)) {
    refs.add(m[1]);
  }
  for (const m of html.matchAll(/content=["'](https:\/\/quanhua\.me\/[^"']+)["']/g)) {
    refs.add(m[1].slice(SITE_ORIGIN.length));
  }

  for (const ref of refs) {
    if (ref.startsWith("//")) continue;
    if (!targetExists(ref)) {
      broken.push(`${relFile} -> ${ref}`);
    }
  }
}

if (broken.length > 0) {
  console.error("Broken internal links/assets found in dist/:");
  for (const b of broken) console.error(`  - ${b}`);
  process.exit(1);
}

console.log(`check-links: verified ${htmlFiles.length} HTML page(s), 0 broken internal links.`);
