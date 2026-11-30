import { visit } from "unist-util-visit";

interface MdastNode {
  type: string;
  children?: MdastNode[];
}

interface CodeNode extends MdastNode {
  type: "code";
  lang?: string | null;
  value: string;
}

interface HtmlNode extends MdastNode {
  type: "html";
  value: string;
}

function escapeAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

/**
 * Intercepts ```mermaid fences before Shiki runs, preserving raw diagram
 * source in `data-mermaid-source` so theme switches can re-render SVGs.
 */
export function remarkMermaid() {
  return (tree: MdastNode) => {
    visit(tree, "code", (node: CodeNode, index, parent: MdastNode | undefined) => {
      if (!parent?.children || typeof index !== "number") return;
      if (node.lang?.trim().toLowerCase() !== "mermaid") return;

      const source = node.value.trim();
      const htmlNode: HtmlNode = {
        type: "html",
        value: `<div class="mermaid-block" data-mermaid data-mermaid-source="${escapeAttr(source)}"><pre class="mermaid-fallback"><code>${escapeHtml(source)}</code></pre></div>`,
      };

      parent.children[index] = htmlNode;
    });
  };
}
