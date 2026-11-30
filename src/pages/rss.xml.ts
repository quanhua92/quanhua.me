import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getPublishedBlog, getPublishedNews } from "../lib/content";

export async function GET(context: APIContext) {
  const [blog, news] = await Promise.all([getPublishedBlog(), getPublishedNews()]);

  const items = [
    ...blog.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.summary,
      link: `/blog/${post.id}/`,
      categories: post.data.tags,
    })),
    ...news.map((item) => ({
      title: item.data.title,
      pubDate: item.data.date,
      description: item.data.summary,
      link: `/news/${item.id}/`,
      categories: item.data.tags,
    })),
  ].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  return rss({
    title: "Quan Hua — quanhua.me",
    description: "Technical notes, essays, news, and interactive experiments by Quan Hua.",
    site: context.site ?? "https://quanhua.me",
    items,
  });
}
