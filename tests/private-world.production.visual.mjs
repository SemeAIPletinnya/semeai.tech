import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const ORIGIN = String(process.env.PRIVATE_WORLD_PRODUCTION_ORIGIN || "https://semeai.tech").replace(/\/+$/, "");
const OUTPUT = path.resolve(process.env.PRIVATE_WORLD_PRODUCTION_EVIDENCE_DIR || "outputs/private-world-production");
const LABEL = process.env.PRIVATE_WORLD_PRODUCTION_LABEL || "production";

const privateFixture = `(() => {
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

async function capture(browser, route, name, viewport, fixture, selector) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  await page.addInitScript({ content: fixture });
  await page.goto(`${ORIGIN}${route}`, { waitUntil: "networkidle" });
  await page.waitForSelector(selector);
  await page.waitForTimeout(900);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
  assert.equal(overflow, false, `${route} must not overflow at ${viewport.width}x${viewport.height}`);
  const target = path.join(OUTPUT, `${LABEL}-${name}.png`);
  await page.screenshot({ path: target, fullPage: true });
  const facts = await page.evaluate(() => ({
    title: document.title,
    privateWorld: document.body.classList.contains("private-world-route"),
    seed: Boolean(document.querySelector(".workspace-seed")),
    download: document.querySelector(".workspace-seed-download")?.getAttribute("href") || null,
  }));
  await context.close();
  return { route, viewport, screenshot: target, overflow, ...facts };
}

fs.mkdirSync(OUTPUT, { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  const evidence = {
    origin: ORIGIN,
    label: LABEL,
    accountDesktop: await capture(browser, "/account/", "account-1440x900", { width: 1440, height: 900 }, signedOutFixture, "#identity-signed-out:not([hidden])"),
    workspaceDesktop: await capture(browser, "/workspace/", "workspace-1440x900", { width: 1440, height: 900 }, privateFixture, "#workspace-private:not([hidden])"),
    workspaceWide: await capture(browser, "/workspace/", "workspace-1920x1080", { width: 1920, height: 1080 }, privateFixture, "#workspace-private:not([hidden])"),
    workspaceTablet: await capture(browser, "/workspace/", "workspace-834x1112", { width: 834, height: 1112 }, privateFixture, "#workspace-private:not([hidden])"),
    workspaceMobile: await capture(browser, "/workspace/", "workspace-390x844", { width: 390, height: 844 }, privateFixture, "#workspace-private:not([hidden])"),
  };
  fs.writeFileSync(path.join(OUTPUT, `${LABEL}-metrics.json`), `${JSON.stringify(evidence, null, 2)}\n`);
  console.log(`Production private-world render captured: ${OUTPUT}`);
} finally {
  await browser.close();
}
