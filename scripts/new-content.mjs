import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [, , kind, ...titleParts] = process.argv;
const title = titleParts.join(" ").trim();

if (!["blog", "news"].includes(kind) || !title) {
  console.error('Usage: node scripts/new-content.mjs <blog|news> "Post Title"');
  process.exit(1);
}

const slug = title
  .toLowerCase()
  .normalize("NFKD")
  .replace(/[^\w\s-]/g, "")
  .trim()
  .replace(/[\s_-]+/g, "-")
  .replace(/^-+|-+$/g, "");

if (!slug) {
  console.error("Could not derive a valid slug from title.");
  process.exit(1);
}

const date = new Date().toISOString().slice(0, 10);
const ext = kind === "blog" ? "mdx" : "md";
const dir = join(process.cwd(), "src", "content", kind);
const filePath = join(dir, `${slug}.${ext}`);

if (existsSync(filePath)) {
  console.error(`File already exists: ${filePath}`);
  process.exit(1);
}

mkdirSync(dir, { recursive: true });

const content =
  kind === "blog"
    ? `---
title: "${title.replaceAll('"', '\\"')}"
date: ${date}
summary: ""
tags: []
draft: true
---

`
    : `---
title: "${title.replaceAll('"', '\\"')}"
date: ${date}
summary: ""
tags: []
draft: true
---

`;

writeFileSync(filePath, content, "utf8");
console.log(`Created ${filePath}`);
