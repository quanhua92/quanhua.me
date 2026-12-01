import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:8888";

function assert(cond, msg) {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
});

const consoleErrors = [];
const pageErrors = [];

try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => {
    pageErrors.push(err.message);
  });

  // 1. Home page + Q logo + Cmd+K quick switcher
  const homeRes = await page.goto(`${BASE}/`, { waitUntil: "load", timeout: 15000 });
  assert(homeRes?.status() === 200, `Home returned ${homeRes?.status()}`);
  const logoOk = await page.locator('header img[src="/icon-192.png"]').evaluate((img) => {
    return img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0;
  });
  assert(logoOk, "Header Q logo failed to load");

  await page.click("#cmd-trigger");
  await page.waitForSelector("#cmd-dialog[open]");
  await page.fill("#cmd-input", "Mermaid");
  await page.waitForFunction(
    () => document.querySelectorAll("#cmd-results a").length >= 1,
    null,
    { timeout: 5000 },
  );
  await page.keyboard.press("Escape");
  console.log("  ok: home, Q logo, Cmd+K search");

  // 2. Blog post: KaTeX, Mermaid, Copy button, KV-Cache island, Recharts island, Dark toggle
  const blogRes = await page.goto(`${BASE}/blog/hello-quanhua-me/`, {
    waitUntil: "load",
    timeout: 15000,
  });
  assert(blogRes?.status() === 200, `Blog returned ${blogRes?.status()}`);

  const katexCount = await page.locator(".katex").count();
  assert(katexCount >= 2, `Expected >=2 KaTeX nodes, got ${katexCount}`);

  await page.waitForSelector("[data-mermaid] svg", { timeout: 15000 });
  const copyBtnCount = await page.locator(".copy-code-btn").count();
  assert(copyBtnCount === 1, `Expected 1 copy button (not on Mermaid), got ${copyBtnCount}`);
  console.log("  ok: KaTeX, Mermaid SVG, Copy button");

  // Scroll to hydrate client:visible islands
  await page.locator("text=KV-Cache Memory Estimator").scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const beforeMem = await page.locator("text=/GiB|MiB/").first().textContent();
  await page.getByRole("button", { name: "FP8 (1 B)" }).click();
  await page.waitForTimeout(150);
  const afterMem = await page.locator("text=/GiB|MiB/").first().textContent();
  assert(beforeMem !== afterMem, `KV-Cache calculator did not update (${beforeMem} -> ${afterMem})`);

  await page.locator("text=Sample Decode Throughput Scaling").scrollIntoViewIfNeeded();
  await page.waitForSelector(".recharts-wrapper > svg.recharts-surface", { timeout: 15000 });
  const chartBox = await page.locator(".recharts-wrapper > svg.recharts-surface").first().boundingBox();
  assert(
    chartBox && chartBox.width > 200 && chartBox.height > 150,
    `Recharts SVG box too small: ${JSON.stringify(chartBox)}`,
  );
  console.log("  ok: KV-Cache + Recharts interactive islands");

  // Theme toggle + theme-color sync + Mermaid re-render
  const wasDark = await page.evaluate(() => document.documentElement.classList.contains("dark"));
  await page.click("#theme-toggle");
  await page.waitForTimeout(300);
  const isDarkNow = await page.evaluate(() => document.documentElement.classList.contains("dark"));
  assert(isDarkNow !== wasDark, "Theme toggle did not flip html.dark");
  const themeColor = await page.locator("#theme-color-meta").getAttribute("content");
  assert(
    themeColor === (isDarkNow ? "#0c0e12" : "#ffffff"),
    `theme-color mismatch: ${themeColor}`,
  );
  await page.waitForSelector("[data-mermaid] svg", { timeout: 5000 });
  console.log("  ok: dark/light toggle + theme-color + Mermaid re-render");

  // 3. News, Contact + API health
  const newsRes = await page.goto(`${BASE}/news/`, { waitUntil: "load", timeout: 15000 });
  assert(newsRes?.status() === 200, `News returned ${newsRes?.status()}`);
  const contactRes = await page.goto(`${BASE}/contact/`, { waitUntil: "load", timeout: 15000 });
  assert(contactRes?.status() === 200, `Contact returned ${contactRes?.status()}`);
  const healthRes = await page.request.get(`${BASE}/api/health`);
  assert(healthRes.status() === 200, `/api/health returned ${healthRes.status()}`);
  const healthJson = await healthRes.json();
  assert(healthJson.ok === true, "/api/health ok !== true");
  console.log("  ok: /news, /contact and /api/health");

  // 4. Mobile viewport overflow check (375x812)
  await page.setViewportSize({ width: 375, height: 812 });
  for (const path of ["/", "/blog/hello-quanhua-me/", "/news/", "/contact/"]) {
    await page.goto(`${BASE}${path}`, { waitUntil: "load", timeout: 15000 });
    await page.waitForTimeout(300);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    assert(overflow <= 1, `Mobile horizontal overflow on ${path}: ${overflow}px`);
  }
  console.log("  ok: mobile 375px zero horizontal overflow");

  assert(consoleErrors.length === 0, `Console errors: ${consoleErrors.join(" | ")}`);
  assert(pageErrors.length === 0, `Page errors: ${pageErrors.join(" | ")}`);

  console.log("PLAYWRIGHT_E2E_PASSED: desktop + mobile, 0 console errors, 0 page errors");
} finally {
  await browser.close();
}
