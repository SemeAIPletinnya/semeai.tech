import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const ORIGIN = process.env.AXIOM_SEED_ORIGIN || "http://127.0.0.1:4317";
const OUTPUT = path.resolve(process.env.AXIOM_SEED_EVIDENCE_DIR || "outputs/SemeAI_Axiom_Seed_20260809/rendered");

async function inspectPage(browser, name, viewport, recordVideo = false) {
  const videoDir = path.join(OUTPUT, "video-raw", name);
  const context = await browser.newContext({
    viewport,
    reducedMotion: "no-preference",
    recordVideo: recordVideo ? { dir: videoDir, size: viewport } : undefined,
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(ORIGIN, { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.getElementById("semantic-state")?.textContent !== "CONNECTING");
  await page.waitForTimeout(800);
  const metrics = await page.evaluate(() => ({
    state: document.getElementById("semantic-state")?.textContent,
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
    scoreVisible: !document.getElementById("receipt-result")?.hidden,
    receiptEmpty: !document.getElementById("receipt-empty")?.hidden,
    providerDisabled: document.querySelector("#candidate-form button")?.disabled,
    sections: document.querySelectorAll("main > section").length,
  }));
  assert.equal(metrics.overflow, false, `${name} must not overflow horizontally`);
  assert.equal(metrics.scoreVisible, false, `${name} must not show an invented score`);
  assert.equal(metrics.receiptEmpty, true, `${name} must preserve the no-receipt state`);
  assert.equal(metrics.providerDisabled, true, `${name} must keep Ollama disabled by default`);
  assert.ok(metrics.sections >= 4);
  assert.deepEqual(errors, []);
  if (name === "axiom-seed-desktop-1440x900") {
    await page.locator("#refresh").click();
    await page.waitForFunction(() => !document.getElementById("refresh")?.disabled);
    assert.doesNotMatch(await page.locator("#repo-name").textContent(), /failed|error|required/i);
  }
  await page.screenshot({ path: path.join(OUTPUT, `${name}.png`), fullPage: true });
  let videoPath = null;
  if (recordVideo) {
    await page.evaluate(() => scrollTo({ top: document.querySelector(".repository")?.offsetTop || 700, behavior: "smooth" }));
    await page.waitForTimeout(1300);
    await page.evaluate(() => scrollTo({ top: document.querySelector(".evidence")?.offsetTop || 1400, behavior: "smooth" }));
    await page.waitForTimeout(1300);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "smooth" }));
    await page.waitForTimeout(900);
    const video = page.video();
    await context.close();
    const raw = await video.path();
    videoPath = path.join(OUTPUT, `${name}.webm`);
    fs.rmSync(videoPath, { force: true });
    fs.renameSync(raw, videoPath);
  } else {
    await context.close();
  }
  return { ...metrics, runtimeErrors: errors.length, video: videoPath };
}

async function reducedMotion(browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(ORIGIN, { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.getElementById("semantic-state")?.textContent !== "CONNECTING");
  const running = await page.evaluate(() => document.getAnimations().filter((animation) => animation.playState === "running" && animation.effect?.getTiming().duration > 5).length);
  assert.equal(running, 0);
  await context.close();
  return { runningAnimations: running };
}

async function noJavaScript(browser) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(ORIGIN, { waitUntil: "load" });
  assert.equal(await page.locator(".noscript").count(), 1);
  assert.equal(await page.locator("#repo-name").textContent(), "Resolving…");
  assert.equal(await page.locator("#receipt-result:not([hidden])").count(), 0);
  await context.close();
  return { repositoryDataRendered: false, receiptRendered: false };
}

fs.mkdirSync(OUTPUT, { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  const evidence = {
    origin: ORIGIN,
    desktop: await inspectPage(browser, "axiom-seed-desktop-1440x900", { width: 1440, height: 900 }, true),
    desktopWide: await inspectPage(browser, "axiom-seed-desktop-1920x1080", { width: 1920, height: 1080 }),
    tablet: await inspectPage(browser, "axiom-seed-tablet-834x1112", { width: 834, height: 1112 }),
    mobile: await inspectPage(browser, "axiom-seed-mobile-390x844", { width: 390, height: 844 }, true),
    reducedMotion: await reducedMotion(browser),
    noJavaScript: await noJavaScript(browser),
  };
  fs.writeFileSync(path.join(OUTPUT, "visual-metrics.json"), `${JSON.stringify(evidence, null, 2)}\n`);
  console.log(`Axiom Seed rendered visual contracts passed: ${OUTPUT}`);
} finally {
  await browser.close();
}
