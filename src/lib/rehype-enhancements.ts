import { visit } from "unist-util-visit";

interface HastElement {
  type: "element";
  tagName: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

type HastNode = HastElement | { type: string; children?: HastNode[] };

/**
 * Opens external http(s) links in Markdown/MDX in a new tab with rel="noopener noreferrer".
 */
export function rehypeEnhancements() {
  return (tree: HastNode) => {
    visit(tree, "element", (node: HastElement) => {
      if (node.tagName !== "a") return;
      const href = typeof node.properties?.href === "string" ? node.properties.href : "";
      if (/^https?:\/\//i.test(href) && !href.startsWith("https://quanhua.me")) {
        node.properties = {
          ...node.properties,
          target: "_blank",
          rel: "noopener noreferrer",
        };
      }
    });
  };
}
