import { getCollection, type CollectionEntry } from "astro:content";

export type BlogEntry = CollectionEntry<"blog">;
export type NewsEntry = CollectionEntry<"news">;

export async function getPublishedBlog(): Promise<BlogEntry[]> {
  const entries = await getCollection("blog", ({ data }) => !data.draft);
  return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getPublishedNews(): Promise<NewsEntry[]> {
  const entries = await getCollection("news", ({ data }) => !data.draft);
  return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getAllTags(): Promise<Map<string, number>> {
  const [blog, news] = await Promise.all([getPublishedBlog(), getPublishedNews()]);
  const counts = new Map<string, number>();
  for (const item of [...blog, ...news]) {
    for (const tag of item.data.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return new Map([...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])));
}

export function estimateReadingTime(body: string | undefined): number {
  if (!body) return 1;
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function hasMermaidBlock(body: string | undefined): boolean {
  if (!body) return false;
  return /```mermaid\b/i.test(body);
}
