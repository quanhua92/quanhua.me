let renderSeq = 0;

function isDarkMode(): boolean {
  return document.documentElement.classList.contains("dark");
}

export async function renderMermaidDiagrams(): Promise<void> {
  const containers = Array.from(
    document.querySelectorAll<HTMLElement>("[data-mermaid]"),
  );
  if (containers.length === 0) return;

  const { default: mermaid } = await import("mermaid");
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    theme: isDarkMode() ? "dark" : "neutral",
    fontFamily: "ui-sans-serif, system-ui, -apple-system, sans-serif",
  });

  for (const el of containers) {
    const source = el.getAttribute("data-mermaid-source");
    if (!source) continue;
    try {
      const id = `mermaid-svg-${++renderSeq}`;
      const { svg } = await mermaid.render(id, source);
      el.innerHTML = svg;
      el.dataset.mermaidRendered = "true";
    } catch (err) {
      console.error("Mermaid render error:", err);
    }
  }
}

export function initMermaid(): void {
  if (!document.querySelector("[data-mermaid]")) return;
  void renderMermaidDiagrams();
  window.addEventListener("themechange", () => {
    void renderMermaidDiagrams();
  });
}
