# quanhua.me

Personal website, technical blog, news/notes, and interactive experiments by **Quan Hua**.

## Stack

- **Framework:** Astro 5 (`output: 'static'`) + strict TypeScript
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) — custom PageDex-inspired reader, zero prebuilt theme
- **Hosting & API:** `@astrojs/cloudflare` (static HTML/CSS at edge + on-demand `/api/*.ts` Cloudflare Workers)
- **Markdown / MDX:**
  - **LaTeX:** `remark-math` + `rehype-katex` + locally bundled `katex.min.css` (0 KB client math JS)
  - **Diagrams:** Conditional client-side Mermaid (`remark-mermaid.ts` preserves raw source for light/dark theme re-renders; 0 KB Mermaid JS on non-diagram pages)
  - **Code:** Build-time Shiki dual light/dark themes
  - **Interactive Islands:** React 19 (`@astrojs/react`) hydrated lazily via `client:visible` only on pages that use them
- **Search & Feeds:** Build-time `/search.json` + zero-React `⌘K` quick switcher, `/rss.xml`, `/sitemap-index.xml`

## Local Development

```bash
pnpm install
pnpm dev          # http://localhost:8888 (default port in astro.config.mjs)
pnpm check        # astro check (TypeScript + Astro diagnostics)
pnpm build        # astro check && astro build
pnpm cf:preview   # wrangler pages dev dist (tests /api/health in Workers runtime)
```

## Authoring Content

- **Blog posts:** Add `.md` or `.mdx` files under `src/content/blog/`
  ```yaml
  ---
  title: "Post title"
  date: 2026-11-30
  summary: "One-sentence summary."
  tags: ["engineering", "llm"]
  draft: false
  ---
  ```
- **News / short notes:** Add `.md` or `.mdx` files under `src/content/news/` (supports optional `link: "https://..."`).
- **Interactive MDX widgets:** Import React components from `src/components/` and mount with `client:visible`.
- **LaTeX & Currency:** Use `$...$` for inline math, `$$...$$` for display math, and escape literal currency signs (`\$2.48`).

## Deploy to Cloudflare

### Option A: Cloudflare Pages (Git-Connected — Recommended)

1. Push this repo to GitHub (e.g., `quanhua92/quanhua.me`).
2. In the **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select the repository and configure:
   - **Framework preset:** `Astro`
   - **Build command:** `pnpm build`
   - **Build output directory:** `dist`
   - **Environment variable:** `NODE_VERSION=22`
4. Click **Save and Deploy**. Every push to `main` auto-builds and deploys to the edge.

### Option B: Direct CLI Deploy (`wrangler`)

```bash
pnpm build
npx wrangler pages deploy dist --project-name=quanhua-me
```

### Custom Domain, SSL, Email & Redirects

1. **DNS:** Add `quanhua.me` to Cloudflare and update nameservers at your registrar (Namecheap).
2. **Custom domain:** In Cloudflare Pages → **Custom domains** → add `quanhua.me` (and optionally `www.quanhua.me`).
3. **SSL/TLS:** Set Cloudflare SSL/TLS encryption mode to **Full (Strict)** (avoids redirect loops).
4. **Email Routing (optional):** Enable Cloudflare Email Routing for `hi@quanhua.me` → your personal inbox, and verify SPF/DKIM/DMARC records.
5. **Old domain redirect:** Add a **Redirect Rule** (301) on `huahongquan.com` → `https://quanhua.me`.
6. **Verify live endpoints:**
   - `https://quanhua.me/`
   - `https://quanhua.me/blog/`
   - `https://quanhua.me/news/`
   - `https://quanhua.me/rss.xml`
   - `https://quanhua.me/sitemap-index.xml`
   - `https://quanhua.me/api/health`
