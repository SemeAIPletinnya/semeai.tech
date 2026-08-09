import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT = path.resolve(process.env.PRIVATE_WORLD_EVIDENCE_DIR || path.join(os.tmpdir(), "semeai-private-world-evidence"));
const MIME = { ".css": "text/css", ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".svg": "image/svg+xml", ".webp": "image/webp" };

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

const privateSessionFixture = `(() => {
  const user = {
    id: "4d30f985-a307-4fd8-ad3e-c80ae2db365a",
    email: "private@example.test",
    created_at: "2026-08-08T06:00:00Z",
    app_metadata: { provider: "github", providers: ["google", "github"] },
    user_metadata: { full_name: "Private Operator", avatar_url: "" },
    identities: [{ provider: "google" }, { provider: "github" }],
  };
  const success = (data) => Promise.resolve({ data, error: null });
  window.__SEMEAI_IDENTITY_TEST_NO_REDIRECT__ = true;
  window.__SEMEAI_IDENTITY_TEST_CLIENT__ = {
    auth: {
      getSession: () => success({ session: { user } }),
      getUser: () => success({ user }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      signOut: () => success({}),
    },
    from: () => {
      const api = {
        select: () => api,
        eq: () => api,
        maybeSingle: () => success({ id: user.id, display_name: "Private Operator", primary_email: user.email, avatar_url: "", created_at: user.created_at }),
      };
      return api;
    },
  };
})();`;

const signedOutFixture = `(() => {
  const success = (data) => Promise.resolve({ data, error: null });
  window.__SEMEAI_IDENTITY_TEST_NO_REDIRECT__ = true;
  window.__SEMEAI_IDENTITY_TEST_CLIENT__ = {
    auth: {
      getSession: () => success({ session: null }),
      getUser: () => success({ user: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      signInWithOAuth: () => success({}),
      signOut: () => success({}),
    },
    from: () => ({ select() { return this; }, eq() { return this; }, maybeSingle: () => success(null) }),
  };
})();`;

async function captureMotion(browser, { name, origin, pathName, viewport, fixture, mobile = false }) {
  const videoDir = path.join(OUTPUT, "video-raw", name);
  const context = await browser.newContext({ viewport, recordVideo: { dir: videoDir, size: viewport }, locale: "en-US" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.addInitScript({ content: fixture });
  await page.goto(`${origin}${pathName}`, { waitUntil: "networkidle" });
  await page.waitForSelector(pathName === "/workspace/" ? "#workspace-private:not([hidden])" : "#identity-signed-out:not([hidden])");
  await page.waitForTimeout(1200);
  if (!mobile) {
    await page.mouse.move(viewport.width * .2, viewport.height * .35, { steps: 24 });
    await page.waitForTimeout(500);
    await page.mouse.move(viewport.width * .78, viewport.height * .44, { steps: 32 });
  }
  await page.waitForTimeout(900);
  await page.evaluate(() => scrollTo({ top: Math.min(document.documentElement.scrollHeight * .48, 940), behavior: "smooth" }));
  await page.waitForTimeout(1700);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "smooth" }));
  await page.waitForTimeout(1300);
  const metrics = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
    width: document.documentElement.clientWidth,
    height: document.documentElement.clientHeight,
    scrollHeight: document.documentElement.scrollHeight,
    worldResolved: document.body.classList.contains("private-world-resolved"),
    axiomCount: document.querySelectorAll('img[src*="axiom-witness.svg"]').length,
    resources: performance.getEntriesByType("resource").length,
  }));
  assert.equal(metrics.overflow, false, `${name} must not overflow horizontally`);
  assert.equal(metrics.worldResolved, true, `${name} must resolve its private-world state`);
  assert.ok(metrics.axiomCount >= 1, `${name} must contain the canonical Axiom witness`);
  assert.deepEqual(errors, [], `${name} must not emit runtime errors`);
  const screenshot = path.join(OUTPUT, `${name}.png`);
  await page.screenshot({ path: screenshot, fullPage: true });
  const video = page.video();
  await context.close();
  const raw = await video.path();
  const target = path.join(OUTPUT, `${name}.webm`);
  fs.rmSync(target, { force: true });
  fs.renameSync(raw, target);
  return { ...metrics, screenshot, video: target, runtimeErrors: errors.length };
}

async function verifyReducedMotion(browser, origin) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.addInitScript({ content: privateSessionFixture });
  await page.goto(`${origin}/workspace/`, { waitUntil: "networkidle" });
  await page.waitForSelector("#workspace-private:not([hidden])");
  await page.waitForTimeout(100);
  const running = await page.evaluate(() => document.getAnimations().filter((animation) => animation.playState === "running" && Number.isFinite(animation.effect?.getTiming().duration) && animation.effect.getTiming().duration > 5).length);
  assert.equal(running, 0, "Reduced motion must not leave long-running document animations active");
  await context.close();
  return { runningDocumentAnimations: running };
}

async function verifyNoJs(browser, origin) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${origin}/workspace/`, { waitUntil: "load" });
  assert.equal(await page.locator("#workspace-private:not([hidden])").count(), 0, "No-JS must not reveal the private workspace");
  assert.equal(await page.locator("noscript").count(), 1);
  await page.goto(`${origin}/account/`, { waitUntil: "load" });
  assert.equal(await page.locator("#identity-signed-in:not([hidden])").count(), 0, "No-JS must not reveal signed-in identity state");
  assert.equal(await page.locator("noscript").count(), 1);
  await context.close();
  return { privateWorkspaceVisible: 0, signedInIdentityVisible: 0 };
}

async function run() {
  fs.mkdirSync(OUTPUT, { recursive: true });
  const { server, origin } = await serve();
  const browser = await chromium.launch({ headless: true });
  try {
    const metrics = {
      origin,
      accountDesktop: await captureMotion(browser, { name: "account-desktop-motion", origin, pathName: "/account/", viewport: { width: 1440, height: 900 }, fixture: signedOutFixture }),
      workspaceDesktop: await captureMotion(browser, { name: "workspace-desktop-motion", origin, pathName: "/workspace/", viewport: { width: 1440, height: 900 }, fixture: privateSessionFixture }),
      workspaceMobile: await captureMotion(browser, { name: "workspace-mobile-motion", origin, pathName: "/workspace/", viewport: { width: 390, height: 844 }, fixture: privateSessionFixture, mobile: true }),
      reducedMotion: await verifyReducedMotion(browser, origin),
      noJs: await verifyNoJs(browser, origin),
    };
    fs.writeFileSync(path.join(OUTPUT, "visual-metrics.json"), `${JSON.stringify(metrics, null, 2)}\n`);
    console.log(`Private-world visual contracts passed. Evidence: ${OUTPUT}`);
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
