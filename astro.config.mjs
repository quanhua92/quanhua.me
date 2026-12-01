import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { remarkMermaid } from "./src/lib/remark-mermaid.ts";
import { rehypeEnhancements } from "./src/lib/rehype-enhancements.ts";

export default defineConfig({
  site: "https://quanhua.me",
  output: "static",
  server: {
    port: 8888,
  },
  devToolbar: {
    enabled: false,
  },
  adapter: cloudflare({
    imageService: "compile",
    platformProxy: {
      enabled: true,
    },
  }),
  integrations: [mdx(), react(), sitemap()],
  markdown: {
    remarkPlugins: [remarkMermaid, [remarkMath, { singleDollarTextMath: true }]],
    rehypePlugins: [rehypeKatex, rehypeEnhancements],
    shikiConfig: {
      themes: {
        light: "github-light",
        dark: "github-dark-default",
      },
      defaultColor: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: import.meta.env.PROD
        ? { "react-dom/server": "react-dom/server.edge" }
        : undefined,
    },
  },
});
