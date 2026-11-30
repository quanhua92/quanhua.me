# AGENTS.md — quanhua.me

## Project Overview

Personal site, blog, news/notes, and interactive MDX reader for **Quan Hua** (`quanhua.me`). Built with **Astro 5**, **strict TypeScript**, **Tailwind CSS v4**, and **`@astrojs/cloudflare`**.

### Directory Layout

```text
quanhua.me/
├── astro.config.mjs            # Static output, CF adapter, KaTeX, Shiki, Mermaid, port 8888
├── wrangler.jsonc              # Cloudflare Workers + Static Assets config
├── public/                     # favicon.svg, robots.txt, .assetsignore
└── src/
    ├── content.config.ts       # Zod schemas for `blog` and `news`
    ├── content/
    │   ├── blog/               # Long-form essays & technical guides (.md / .mdx)
    │   └── news/               # Short updates, links, notes (.md / .mdx)
    ├── layouts/
    │   ├── Base.astro          # Shell, nav, zero-FOUC theme toggle, theme-color, Cmd+K
    │   └── Article.astro       # PageDex-inspired reader, sticky TOC, KaTeX CSS, Mermaid
    ├── components/
    │   ├── CommandMenu.astro   # Vanilla JS Cmd+K quick switcher (0 KB React)
    │   └── *.tsx               # Stateful interactive MDX islands (`client:visible`)
    ├── lib/
    │   ├── content.ts          # Single source of truth for published content & helpers
    │   └── remark-mermaid.ts   # Preserves ```mermaid fences before Shiki runs
    ├── scripts/
    │   └── mermaid-client.ts   # Conditional dynamic Mermaid import + theme re-render
    ├── styles/
    │   └── global.css          # Design tokens, dark mode, prose, Shiki dual themes, print
    └── pages/
        ├── index.astro
        ├── 404.astro
        ├── blog/               # Archive + [...slug].astro
        ├── news/               # Archive + [...slug].astro
        ├── tags/[tag].astro
        ├── search.json.ts      # Build-time search metadata index
        ├── rss.xml.ts          # RSS feed
        └── api/health.ts       # On-demand CF Worker endpoint (`prerender = false`)
```

## Non-Negotiable Invariants

1. **Static-first (`output: 'static'`):** Never switch globally to `output: 'server'`. Only opt individual dynamic `/api/*.ts` endpoints into Worker execution with `export const prerender = false`.
2. **Zero unnecessary client JS:**
   - Keep site chrome (theme toggle, TOC scroll-spy, `Cmd+K` quick switcher) in vanilla JS—never pull React into `Base.astro` or `Article.astro`.
   - Use React (`@astrojs/react`) strictly for genuinely stateful MDX widgets hydrated with `client:visible`.
   - Never eagerly import `mermaid` on pages without diagrams; keep it gated behind `hasMermaidBlock()` + `[data-mermaid]`.
3. **No draft leakage:** Always read content through `getPublishedBlog()` / `getPublishedNews()` in `src/lib/content.ts` across pages, `/search.json`, `/rss.xml`, and `/tags/[tag]`.
4. **Build-time KaTeX & local assets:** Keep `katex/dist/katex.min.css` imported locally (no external CDN dependencies).
5. **Cloudflare Workers compatibility:** Any `/api/*` route must avoid Node-only filesystem/SQLite APIs and be tested with `pnpm cf:preview` (`wrangler`), not only `astro dev`.
6. **Zero-FOUC dark mode & mobile safety:** Keep the inline `<head>` theme + `theme-color` script synchronous, and keep `.katex-display`, `pre`, `table`, and `.mermaid-block` wrapped with `overflow-x: auto; max-width: 100%`.
7. **Git hygiene:** Keep `TODO.md` gitignored.

## Commands & Verification

```bash
pnpm check        # Must exit 0 (0 errors)
pnpm build        # Runs astro check && astro build
pnpm dev          # Runs on default port 8888 (devToolbar disabled)
pnpm cf:preview   # Local Cloudflare Pages/Worker preview
```

Before committing any change, run `pnpm build` and verify there are 0 TypeScript/Astro errors.
