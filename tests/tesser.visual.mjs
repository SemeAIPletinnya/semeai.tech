import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT = path.join(ROOT, "outputs", "tesser-world-evidence");
const MIME = { ".css": "text/css", ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".svg": "image/svg+xml" };

function serve() {
  const server = http.createServer((request, response) => {
    let pathname = decodeURIComponent(new URL(request.url, "http://local").pathname);
    if (pathname.endsWith("/")) pathname += "index.html";
    const file = path.resolve(ROOT, `.${pathname}`);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return response.writeHead(404).end("not found");
    response.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(response);
  });
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => resolve({ server, origin: `http://127.0.0.1:${server.address().port}` }));
  });
}

async function capture(browser, origin, name, viewport, locale = "en-US") {
  const context = await browser.newContext({ viewport, locale });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(`${origin}/tesser/`, { waitUntil: "networkidle" });
  await page.waitForSelector("[data-semeai-header]");
  await page.waitForTimeout(800);
  const metrics = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
    navLinks: document.querySelectorAll("[data-semeai-header] a").length,
    localTargets: [...document.querySelectorAll('a[href="http://127.0.0.1:8765/"]')].length,
    sourceTargets: [...document.querySelectorAll('a[href*="github.com/SemeAIPletinnya/TESSER"]')].length,
    fetchCalls: performance.getEntriesByType("resource").filter((entry) => entry.name.startsWith("http://127.0.0.1:8765")).length,
  }));
  assert.equal(metrics.overflow, false, `${name} must not overflow horizontally`);
  assert.ok(metrics.navLinks >= 3, `${name} must retain the shared navigation`);
  assert.ok(metrics.localTargets >= 1, `${name} must expose an explicit loopback launch target`);
  assert.ok(metrics.sourceTargets >= 1, `${name} must expose the public source`);
  assert.equal(metrics.fetchCalls, 0, `${name} must not probe the operator's local runtime`);
  assert.deepEqual(errors, [], `${name} must not emit runtime errors`);
  const screenshot = path.join(OUTPUT, `${name}.png`);
  await page.screenshot({ path: screenshot, fullPage: true });
  await context.close();
  return { ...metrics, screenshot };
}

async function verifyLanguages(browser, origin) {
  const expectations = {
    en: "YOUR CONTEXT",
    uk: "ТВІЙ КОНТЕКСТ",
    ru: "ТВОЙ КОНТЕКСТ",
  };
  const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, locale: "en-US" });
  const page = await context.newPage();
  const results = {};
  for (const [lang, expected] of Object.entries(expectations)) {
    await page.goto(`${origin}/tesser/?lang=${lang}`, { waitUntil: "networkidle" });
    const text = (await page.locator('[data-tesser-copy="hero.titleA"]').textContent()).trim();
    assert.equal(text, expected, `TESSER ${lang} copy must be applied after shared i18n initializes`);
    results[lang] = text;
  }
  await context.close();
  return results;
}

async function verifyReducedMotion(browser, origin) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(`${origin}/tesser/`, { waitUntil: "networkidle" });
  const running = await page.evaluate(() => document.getAnimations().filter((animation) => animation.playState === "running" && Number(animation.effect?.getTiming().duration) > 5).length);
  assert.equal(running, 0, "Reduced motion must not leave long-running TESSER animations active");
  await context.close();
  return { runningDocumentAnimations: running };
}

fs.mkdirSync(OUTPUT, { recursive: true });
const { server, origin } = await serve();
const browser = await chromium.launch({ headless: true });
try {
  const desktop = await capture(browser, origin, "tesser-desktop-1440x900", { width: 1440, height: 900 });
  const mobile = await capture(browser, origin, "tesser-mobile-390x844", { width: 390, height: 844 }, "uk-UA");
  const languages = await verifyLanguages(browser, origin);
  const reducedMotion = await verifyReducedMotion(browser, origin);
  console.log(JSON.stringify({ desktop, mobile, languages, reducedMotion }, null, 2));
  console.log("ok - TESSER world rendered evidence verified");
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
