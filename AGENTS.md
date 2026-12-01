# AGENTS.md — quanhua.me

## Project Overview

Personal website, technical blog, news/notes, and interactive MDX reader for **Quan Hua** (`quanhua.me`). Built with **Astro 5**, **strict TypeScript**, **Tailwind CSS v4**, and **`@astrojs/cloudflare`** (Cloudflare Workers with Static Assets).

**Privacy boundary:** This repository is strictly for public writing. Never copy or sync private content from `~/vault` or `~/roadmap/2027` into this repo.

### Directory Layout

```text
quanhua.me/
├── astro.config.mjs            # Static output, CF adapter, KaTeX, Shiki, Mermaid, port 8888
├── wrangler.jsonc              # Cloudflare Workers + Static Assets config
├── .env.example                # Optional Giscus + Newsletter/Turnstile env vars
├── public/
│   ├── _headers                # Security headers + immutable caching for /_astro/* and /og/*
│   ├── .assetsignore           # Excludes _worker.js and _routes.json from static assets
│   ├── favicon.svg / icon-*.png / apple-touch-icon.png / manifest.webmanifest
│   ├── og/                     # Build-time generated OG PNGs (gitignored)
│   └── robots.txt
├── scripts/
│   ├── generate-og.mjs         # Build-time Satori + Resvg OG cards (outside Vite/Workers)
│   ├── generate-icons.mjs      # Regenerates PNG icons from public/favicon.svg
│   ├── check-links.mjs         # Build-time internal link & asset integrity checker
│   ├── new-content.mjs         # Scaffolds new blog/news files (`pnpm new:post` / `new:news`)
│   └── test-playwright.mjs     # Desktop + 375px mobile Playwright E2E suite (`pnpm test:e2e`)
└── src/
    ├── content.config.ts       # Zod schemas for `blog` and `news`
    ├── content/
    │   ├── blog/               # Long-form essays & technical guides (.md / .mdx)
    │   └── news/               # Short updates, links, notes (.md / .mdx)
    ├── layouts/
    │   ├── Base.astro          # Shell, nav, zero-FOUC theme + theme-color, JSON-LD, Cmd+K
    │   └── Article.astro       # PageDex-inspired reader, sticky TOC, copy-code, KaTeX, Mermaid, Giscus
    ├── components/
    │   ├── CommandMenu.astro   # Vanilla JS Cmd+K quick switcher (0 KB React)
    │   ├── Comments.astro      # Lazy Giscus comments with theme sync (env-gated)
    │   ├── SubscribeForm.astro # Vanilla JS newsletter form (env-gated)
    │   ├── mdx/                # Zero-JS MDX primitives (Callout.astro, Figure.astro)
    │   └── *.tsx               # Stateful interactive MDX islands (`client:visible` only)
    ├── lib/
    │   ├── content.ts          # Single source of truth for published content & helpers
    │   └── remark-mermaid.ts   # Preserves ```mermaid fences before Shiki runs
    ├── scripts/
    │   └── mermaid-client.ts   # Conditional dynamic Mermaid import + theme re-render
    ├── styles/
    │   └── global.css          # Design tokens, dark mode, prose, Shiki dual themes, print
    └── pages/
        ├── index.astro
        ├── contact.astro       # Direct contact page with 1-click email copy
        ├── 404.astro
        ├── blog/               # Archive + [...slug].astro
        ├── news/               # Archive + [...slug].astro
        ├── tags/[tag].astro
        ├── search.json.ts      # Build-time search metadata index
        ├── rss.xml.ts          # RSS feed
        ├── llms.txt.ts         # Build-time AI-agent index (/llms.txt)
        └── api/
            ├── health.ts       # On-demand CF Worker endpoint (`prerender = false`)
            └── subscribe.ts    # On-demand Buttondown + Turnstile Worker (`prerender = false`)
```

## Non-Negotiable Invariants

1. **Static-first (`output: 'static'`):** Never switch globally to `output: 'server'`. Only opt individual dynamic `/api/*.ts` endpoints into Worker execution with `export const prerender = false`.
2. **React 19 + Cloudflare Workers alias:** Keep `"react-dom/server": "react-dom/server.edge"` in `astro.config.mjs` scoped strictly to `import.meta.env.PROD`—unconditional aliasing breaks `astro dev` (`require is not defined`), while omitting it in production breaks Cloudflare Workers (`MessageChannel is not defined`).
3. **Zero unnecessary client JS:**
   - Keep site chrome (theme toggle, TOC scroll-spy, `Cmd+K` quick switcher, copy buttons, subscribe form) in vanilla JS—never pull React into `Base.astro` or `Article.astro`.
   - Use React (`@astrojs/react`) and Recharts strictly inside specific `.mdx` posts with `client:visible`. Non-chart pages must ship 0 KB of Recharts.
   - Never eagerly import `mermaid` on pages without diagrams; keep it gated behind `hasMermaidBlock()` + `[data-mermaid]`.
4. **Build-time native binaries stay out of Vite/Workers:** Keep `@resvg/resvg-js` strictly inside standalone Node scripts (`scripts/generate-og.mjs`, `scripts/generate-icons.mjs`), never imported in Astro routes.
5. **No draft leakage:** Always read content through `getPublishedBlog()` / `getPublishedNews()` in `src/lib/content.ts` across pages, `/search.json`, `/rss.xml`, `/llms.txt`, and `/tags/[tag]`.
6. **Build-time KaTeX & local assets:** Keep `katex/dist/katex.min.css` imported locally (no external CDN dependencies).
7. **Mobile & browser polish:**
   - Keep the inline `<head>` theme + `theme-color` script synchronous (zero FOUC) and `color-scheme` set on `:root` / `.dark`.
   - Keep header logo as PNG (`/icon-192.png`) so Samsung Internet dark mode preserves colors.
   - Keep `.katex-display`, `pre`, `table`, and `.mermaid-block` wrapped with `overflow-x: auto; max-width: 100%`.
   - Keep Recharts focus outlines disabled on tap/click (`.recharts-wrapper *:focus { outline: none }`).
8. **Env-gated optional features:** `Comments.astro` and `SubscribeForm.astro` must render nothing until their required `PUBLIC_*` env vars are configured.
9. **Git hygiene:** Keep `TODO.md` and `public/og/` gitignored.

## Commands & Verification

```bash
pnpm dev                     # Local dev server on port 8888 (devToolbar disabled)
pnpm check                   # Astro + TypeScript diagnostics (must exit 0)
pnpm build                   # generate-og -> astro check -> astro build -> check-links
pnpm test:e2e                # Playwright E2E (desktop + 375px mobile, 0 console/page errors)
npx wrangler deploy --dry-run # Verify Cloudflare Workers bundle + static assets
pnpm new:post "Post Title"   # Scaffold new blog MDX post
pnpm new:news "Update Title" # Scaffold new news Markdown item
```

Before committing any change, run `pnpm build` (includes `check-links`) and `pnpm test:e2e`, and verify `npx wrangler deploy --dry-run` whenever touching config, adapters, or `/api/*`.
