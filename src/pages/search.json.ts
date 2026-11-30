import type { APIRoute } from "astro";
import { render } from "astro:content";
import { getPublishedBlog, getPublishedNews } from "../lib/content";

export interface SearchItem {
  kind: "blog" | "news";
  title: string;
  summary: string;
  href: string;
  date: string;
  tags: string[];
  headings: string[];
}

export const GET: APIRoute = async () => {
  const [blog, news] = await Promise.all([getPublishedBlog(), getPublishedNews()]);

  const blogItems: SearchItem[] = await Promise.all(
    blog.map(async (entry) => {
      const { headings } = await render(entry);
      return {
        kind: "blog",
        title: entry.data.title,
        summary: entry.data.summary,
        href: `/blog/${entry.id}/`,
        date: entry.data.date.toISOString().slice(0, 10),
        tags: entry.data.tags,
        headings: headings.map((h) => h.text),
      };
    }),
  );

  const newsItems: SearchItem[] = await Promise.all(
    news.map(async (entry) => {
      const { headings } = await render(entry);
      return {
        kind: "news",
        title: entry.data.title,
        summary: entry.data.summary,
        href: `/news/${entry.id}/`,
        date: entry.data.date.toISOString().slice(0, 10),
        tags: entry.data.tags,
        headings: headings.map((h) => h.text),
      };
    }),
  );

  const items = [...blogItems, ...newsItems].sort((a, b) => b.date.localeCompare(a.date));

  return new Response(JSON.stringify(items), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
};
