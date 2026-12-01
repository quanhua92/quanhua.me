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
pnpm cf:preview   # wrangler dev (tests static assets + /api/health in Workers runtime)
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

## Deploy to Cloudflare Workers

### Option A: Git-Connected Workers Build (Recommended)

1. Push this repo to GitHub (`quanhua92/quanhua.me`).
2. In the **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Continue with GitHub**.
3. Select `quanhua92/quanhua.me` and configure:
   - **Project name:** `quanhua-me`
   - **Build command:** `pnpm run build`
   - **Deploy command:** `npx wrangler deploy`
   - **Non-production (Preview) deploy command:** `npx wrangler versions upload` *(or leave Cloudflare's default)*
4. Click **Deploy**. `wrangler.jsonc` wires `dist/_worker.js/index.js` + static `dist/` assets automatically (`public/.assetsignore` keeps `_worker.js` and `_routes.json` out of public assets).

### Option B: Direct CLI Deploy (`wrangler`)

```bash
pnpm build
npx wrangler deploy
```

### Optional Features (Giscus Comments & Newsletter)

Both features stay hidden cleanly until configured (see `.env.example`):

- **Giscus Comments:** Enable GitHub Discussions on `quanhua92/quanhua.me`, grab your repo/category IDs at [giscus.app](https://giscus.app), and set `PUBLIC_GISCUS_REPO_ID` + `PUBLIC_GISCUS_CATEGORY_ID` in Cloudflare Workers build variables.
- **Newsletter (`/api/subscribe`):** Set `PUBLIC_SUBSCRIBE_ENABLED=true` (and optional `PUBLIC_TURNSTILE_SITE_KEY`) in build variables, then add Worker secrets:
  ```bash
  npx wrangler secret put BUTTONDOWN_API_KEY
  npx wrangler secret put TURNSTILE_SECRET_KEY
  ```

### Custom Domain, SSL, Email & Redirects

1. **DNS:** Add `quanhua.me` to Cloudflare and update nameservers at your registrar (Namecheap).
2. **Custom domain:** In your Worker (`quanhua-me`) → **Settings** → **Domains & Routes** → **Add** → **Custom domain** → `quanhua.me`.
3. **SSL/TLS:** Set Cloudflare SSL/TLS encryption mode to **Full (Strict)** (avoids redirect loops).
4. **Email Routing (optional):** Enable Cloudflare Email Routing for `hi@quanhua.me` → your personal inbox, and verify SPF/DKIM/DMARC records.
5. **Verify live endpoints:**
   - `https://quanhua.me/`
   - `https://quanhua.me/blog/`
   - `https://quanhua.me/news/`
   - `https://quanhua.me/rss.xml`
   - `https://quanhua.me/sitemap-index.xml`
   - `https://quanhua.me/api/health`
