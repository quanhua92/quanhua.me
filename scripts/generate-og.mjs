import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, extname, join, resolve } from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";

const ROOT = process.cwd();
const OUT_DIR = join(ROOT, "public", "og");

const fontRegular = readFileSync(
  resolve(ROOT, "node_modules/@fontsource/inter/files/inter-latin-400-normal.woff"),
);
const fontBold = readFileSync(
  resolve(ROOT, "node_modules/@fontsource/inter/files/inter-latin-700-normal.woff"),
);

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!m) continue;
    const key = m[1].trim();
    let val = m[2].trim();
    if (val.startsWith("[") && val.endsWith("]")) {
      data[key] = val
        .slice(1, -1)
        .split(",")
        .map((s) => s.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
    } else if (val === "true" || val === "false") {
      data[key] = val === "true";
    } else {
      data[key] = val.replace(/^["']|["']$/g, "");
    }
  }
  return data;
}

function formatDate(rawDate) {
  if (!rawDate) return "";
  const d = new Date(rawDate);
  if (Number.isNaN(d.getTime())) return String(rawDate);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

async function renderCard({ title, subtitle, eyebrow, tags = [] }) {
  const titleSize = title.length > 68 ? 44 : title.length > 46 ? 52 : 60;
  const clampedTitle = title.length > 120 ? `${title.slice(0, 117)}...` : title;
  const clampedSub = subtitle && subtitle.length > 150 ? `${subtitle.slice(0, 147)}...` : subtitle;

  const svg = await satori(
    {
      type: "div",
      props: {
        style: {
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: "#0c0e12",
          color: "#e4e4e7",
          fontFamily: "Inter",
          border: "1px solid #262a35",
        },
        children: [
          {
            type: "div",
            props: {
              style: { display: "flex", justifyContent: "space-between", alignItems: "center" },
              children: [
                {
                  type: "div",
                  props: {
                    style: {
                      fontSize: "24px",
                      fontWeight: 700,
                      color: "#60a5fa",
                      letterSpacing: "-0.02em",
                    },
                    children: "quanhua.me",
                  },
                },
                eyebrow
                  ? {
                      type: "div",
                      props: {
                        style: {
                          fontSize: "18px",
                          color: "#a1a1aa",
                          border: "1px solid #262a35",
                          borderRadius: "8px",
                          padding: "6px 14px",
                          backgroundColor: "#14171f",
                        },
                        children: eyebrow,
                      },
                    }
                  : null,
              ],
            },
          },
          {
            type: "div",
            props: {
              style: { display: "flex", flexDirection: "column", gap: "20px" },
              children: [
                {
                  type: "div",
                  props: {
                    style: {
                      fontSize: `${titleSize}px`,
                      fontWeight: 700,
                      lineHeight: 1.15,
                      letterSpacing: "-0.03em",
                      color: "#fafafa",
                    },
                    children: clampedTitle,
                  },
                },
                clampedSub
                  ? {
                      type: "div",
                      props: {
                        style: { fontSize: "24px", lineHeight: 1.45, color: "#a1a1aa" },
                        children: clampedSub,
                      },
                    }
                  : null,
              ],
            },
          },
          {
            type: "div",
            props: {
              style: {
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderTop: "1px solid #262a35",
                paddingTop: "24px",
              },
              children: [
                {
                  type: "div",
                  props: { style: { fontSize: "20px", color: "#a1a1aa" }, children: "Quan Hua" },
                },
                {
                  type: "div",
                  props: {
                    style: { display: "flex", gap: "12px" },
                    children: tags.slice(0, 4).map((tag) => ({
                      type: "div",
                      props: {
                        style: {
                          fontSize: "16px",
                          color: "#a1a1aa",
                          border: "1px solid #262a35",
                          backgroundColor: "#14171f",
                          borderRadius: "6px",
                          padding: "4px 12px",
                        },
                        children: `#${tag}`,
                      },
                    })),
                  },
                },
              ],
            },
          },
        ],
      },
    },
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Inter", data: fontRegular, weight: 400, style: "normal" },
        { name: "Inter", data: fontBold, weight: 700, style: "normal" },
      ],
    },
  );

  const resvg = new Resvg(svg, { fitTo: { mode: "width", value: 1200 } });
  return resvg.render().asPng();
}

async function generateCollection(kind) {
  const srcDir = join(ROOT, "src", "content", kind);
  const outSub = join(OUT_DIR, kind);
  mkdirSync(outSub, { recursive: true });

  const files = readdirSync(srcDir).filter((f) => /\.(md|mdx)$/.test(f));
  let count = 0;
  for (const file of files) {
    const raw = readFileSync(join(srcDir, file), "utf8");
    const fm = parseFrontmatter(raw);
    if (fm.draft === true) continue;
    const slug = basename(file, extname(file));
    const png = await renderCard({
      title: fm.title || slug,
      subtitle: fm.summary || "",
      eyebrow: `${kind === "blog" ? "Blog" : "News"} · ${formatDate(fm.date)}`,
      tags: Array.isArray(fm.tags) ? fm.tags : [],
    });
    writeFileSync(join(outSub, `${slug}.png`), png);
    count++;
  }
  return count;
}

mkdirSync(OUT_DIR, { recursive: true });
const defaultPng = await renderCard({
  title: "Quan Hua",
  subtitle: "Software & AI engineer. Technical notes, news, and interactive experiments.",
  eyebrow: "quanhua.me",
  tags: ["engineering", "ai", "systems"],
});
writeFileSync(join(OUT_DIR, "default.png"), defaultPng);

const blogCount = await generateCollection("blog");
const newsCount = await generateCollection("news");
console.log(`Generated ${1 + blogCount + newsCount} OG card(s) in public/og/`);
