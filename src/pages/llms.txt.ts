import type { APIRoute } from "astro";
import { getPublishedBlog, getPublishedNews, formatDate } from "../lib/content";

export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL("https://quanhua.me")).toString().replace(/\/$/, "");
  const [blog, news] = await Promise.all([getPublishedBlog(), getPublishedNews()]);

  const lines: string[] = [
    "# Quan Hua — quanhua.me",
    "",
    "> Personal website, technical notes, news, and interactive experiments by Quan Hua (Software & AI Engineer).",
    "",
    "## Pages",
    `- [Home](${origin}/)`,
    `- [Blog](${origin}/blog/)`,
    `- [News](${origin}/news/)`,
    `- [Contact](${origin}/contact/)`,
    `- [RSS Feed](${origin}/rss.xml)`,
    "",
    "## Blog Posts",
    ...blog.map(
      (p) => `- [${p.data.title}](${origin}/blog/${p.id}/) (${formatDate(p.data.date)}): ${p.data.summary}`,
    ),
    "",
    "## News & Updates",
    ...news.map(
      (n) => `- [${n.data.title}](${origin}/news/${n.id}/) (${formatDate(n.data.date)}): ${n.data.summary}`,
    ),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
