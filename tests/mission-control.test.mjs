import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MIME = { ".css": "text/css", ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp" };
const CANDIDATE = "Yes, SAVE30 is active for 30% off.";
const CANDIDATE_HASH = crypto.createHash("sha256").update(CANDIDATE).digest("hex");
const EVIDENCE_DIR = process.env.MISSION_EVIDENCE_DIR ? path.resolve(process.env.MISSION_EVIDENCE_DIR) : "";

function source(relative) { return fs.readFileSync(path.join(ROOT, relative), "utf8"); }

async function capture(page, name, selector = "") {
  if (!EVIDENCE_DIR) return;
  fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    document.body.tabIndex = -1;
    document.body.focus({ preventScroll: true });
  });
  await page.waitForTimeout(100);
  if (selector) await page.locator(selector).screenshot({ path: path.join(EVIDENCE_DIR, `${name}.png`) });
  else await page.screenshot({ path: path.join(EVIDENCE_DIR, `${name}.png`), fullPage: false });
  await page.evaluate(() => document.body.removeAttribute("tabindex"));
}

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

function identityAndBenchmarkFixture({ signedIn = true } = {}) {
  return `(() => {
    const user = {
      id: "4d30f985-a307-4fd8-ad3e-c80ae2db365a",
      email: "owner@example.test",
      created_at: "2026-08-08T06:00:00Z",
      app_metadata: { provider: "github", providers: ["google", "github"] },
      user_metadata: { full_name: "Mission Operator", avatar_url: "" },
      identities: [{ provider: "google" }, { provider: "github" }],
    };
    const success = (data) => Promise.resolve({ data, error: null });
    window.__SEMEAI_IDENTITY_TEST_CLIENT__ = {
      auth: {
        getSession: () => success({ session: ${signedIn ? "{ user }" : "null"} }),
        getUser: () => success({ user: ${signedIn ? "user" : "null"} }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
        signOut: () => success({}),
      },
      from: () => ({
        select() { return this; },
        eq() { return this; },
        maybeSingle: () => success(${signedIn ? "{ id: user.id, display_name: user.user_metadata.full_name, primary_email: user.email, avatar_url: '', created_at: user.created_at }" : "null"}),
      }),
    };
    const receipt = {
      schema_version: "semeai.repository-evidence.presentation-receipt.v1",
      artifact_type: "repository_evidence_presentation_receipt",
      repository: "SemeAIPletinnya/semeai-gate-basic",
      owner: "SemeAIPletinnya",
      source_mode: "live",
      source_commit_sha: "1234567890abcdef1234567890abcdef12345678",
      snapshot_timestamp: "2026-08-09T12:00:00Z",
      analyzer_version: "1.0.0",
      scoring_policy_version: "semeai.repository-evidence.score.v1",
      total_score: 52,
      category_scores: [
        { key: "implementation", name: "Implementation", score: 12, maximum: 20 },
        { key: "tests", name: "Tests", score: 10, maximum: 20 },
        { key: "evidence", name: "Evidence", score: 8, maximum: 20 },
        { key: "continuity", name: "Continuity", score: 7, maximum: 15 },
        { key: "release_control", name: "Release", score: 10, maximum: 15 },
        { key: "research", name: "Research", score: 3, maximum: 5 },
        { key: "external", name: "External", score: 2, maximum: 5 }
      ],
      admitted_signals: [], missing_signals: [], heuristic_warnings: [],
      presentation_gate: { decision: "SHOW", decision_reasons: ["fixture"] },
    };
    window.__SEMEAI_MISSION_TEST_BENCHMARK__ = {
      normalizeRepositoryInput: (value) => {
        if (!/^[A-Za-z0-9._-]+\\/[A-Za-z0-9._-]+$/.test(value)) throw new Error("bad repo");
        const [owner, repository] = value.split("/");
        return { owner, repository, fullName: value };
      },
      collectLiveSnapshot: async (identity) => ({ repository: identity.fullName, public_metadata: { stars: 0 } }),
      scoreSnapshot: () => ({ totalScore: 52 }),
      runPresentationGate: () => ({ decision: "SHOW", reasons: ["fixture"] }),
      computeVisualPhase: () => ({ visualPhase: "EXPANSION", visualSeed: 3, tier: 0 }),
      buildReceipt: async () => {
        const canonical = window.SemeAIBenchmarkCore.stableStringify(receipt);
        const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonical));
        const receipt_hash = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
        return { ...receipt, receipt_hash };
      },
    };
  })();`;
}

async function preparedPage(browser, origin, action = "SHOW", viewport = { width: 1440, height: 1000 }) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  await page.addInitScript({ content: identityAndBenchmarkFixture({ signedIn: true }) });
  await page.route("https://api.semeai.tech/v0/check", async (route) => {
    const request = route.request();
    const payload = request.postDataJSON();
    const response = action === "SHOW"
      ? { action: "SHOW", internal_decision: "PROCEED", show_to_user: true, audit_preserved: true, reason: "Bounded evidence supports release.", receipt_id: "decision-show-1", answer_hash: CANDIDATE_HASH }
      : action === "REVIEW"
        ? { action: "REVIEW", internal_decision: "NEEDS_REVIEW", show_to_user: false, audit_preserved: true, reason: "Operator review required.", receipt_id: "decision-review-1", ai_answer: payload.ai_answer }
        : { action: "BLOCK", internal_decision: "SILENCE", show_to_user: false, audit_preserved: true, reason: "Release denied.", receipt_id: "decision-block-1", ai_answer: payload.ai_answer };
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(response) });
  });
  await page.goto(`${origin}/mission/`, { waitUntil: "networkidle" });
  await page.waitForSelector("#mission-private:not([hidden])");
  assert.equal(await page.locator("#mission-benchmark-result").isHidden(), true);
  assert.notEqual(await page.locator("#mission-gate-fieldset").getAttribute("disabled"), null);
  await page.locator("#mission-benchmark-run").click();
  await page.waitForSelector("#mission-benchmark-result:not([hidden])");
  await page.locator("#mission-load-fixture").click();
  await page.locator("#mission-gate-token").fill("session-token-must-not-persist-in-mission-receipt");
  return { context, page };
}

async function run() {
  const html = source("mission/index.html");
  const js = source("assets/js/mission-control.mjs");
  const css = source("assets/css/mission-control.css");
  const identity = source("assets/js/identity-app.mjs");

  assert.match(html, /data-identity-route="mission"/);
  assert.match(html, /https:\/\/api\.github\.com https:\/\/api\.semeai\.tech/);
  assert.match(html, /id="mission-released-output" hidden/);
  assert.doesNotMatch(html, /<iframe/i);
  assert.match(identity, /"\/mission\/"/);
  assert.match(js, /STATE_PAIRS = Object\.freeze\(\{ SHOW: "PROCEED", REVIEW: "NEEDS_REVIEW", BLOCK: "SILENCE" \}\)/);
  assert.match(js, /gateHash\.toLowerCase\(\) !== candidateHash/);
  assert.match(js, /execution_receipt_id: null/);
  assert.match(js, /persistence: "browser_session_only"/);
  assert.doesNotMatch(js, /innerHTML|insertAdjacentHTML|document\.write/);
  assert.doesNotMatch(`${html}\n${js}`, /service[_-]?role|sb_secret|refresh[_-]?token|client_secret|database_password/i);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(html, /<noscript>[\s\S]*No candidate is released/);

  const { server, origin } = await serve();
  const browser = await chromium.launch({ headless: true });
  try {
    {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const page = await context.newPage();
      await page.addInitScript({ content: identityAndBenchmarkFixture({ signedIn: false }) });
      await page.goto(`${origin}/mission/`);
      await page.waitForURL(/\/account\/\?next=%2Fmission%2F&reason=auth_required/);
      assert.equal(await page.locator("#mission-private").count(), 0);
      await context.close();
    }

    {
      const { context, page } = await preparedPage(browser, origin, "SHOW");
      assert.equal(await page.locator("#mission-score").textContent(), "52");
      assert.equal(await page.locator("#mission-benchmark-gate").textContent(), "SHOW");
      assert.equal(await page.locator("#mission-gate-fieldset").isDisabled(), false);
      await capture(page, "mission-desktop-evidence-ready", '[data-mission-stage="evidence"]');
      await page.locator("#mission-gate-run").click();
      await page.waitForSelector('#mission-gate-terminal[data-decision="SHOW"]');
      assert.equal(await page.locator("#mission-released-output").textContent(), CANDIDATE);
      assert.equal(await page.locator("#mission-released-output").isVisible(), true);
      assert.equal(await page.locator("#mission-internal-decision").textContent(), "PROCEED");
      assert.equal(await page.locator("#mission-decision-receipt").textContent(), "decision-show-1");
      assert.equal(await page.locator("#mission-link").isVisible(), true);
      await capture(page, "mission-desktop-proceed", '[data-mission-stage="gate"]');
      await capture(page, "mission-desktop-continuity", '[data-mission-stage="continuity"]');
      const session = await page.evaluate(() => sessionStorage.getItem("semeai_mission_control_v1"));
      assert.equal(session.includes(CANDIDATE), false, "Candidate text must not persist in Mission continuity");
      assert.equal(session.includes("session-token-must-not-persist"), false, "Gate token must not enter Mission continuity");
      assert.match(session, /decision-show-1/);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2), false);
      await page.reload({ waitUntil: "networkidle" });
      await page.waitForSelector("#mission-private:not([hidden])");
      assert.equal(await page.locator("#mission-released-output").isHidden(), true, "Released candidate text is not restored from session storage");
      assert.equal(await page.locator("#mission-candidate").inputValue(), "");
      assert.match(await page.locator("#mission-terminal-title").textContent(), /PROCEED receipt/);
      await page.locator('[data-lang="uk"]').click();
      assert.match(await page.locator("#mission-title").textContent(), /Докази входять/);
      await page.locator('[data-lang="ru"]').click();
      assert.match(await page.locator("#mission-title").textContent(), /Доказательства входят/);
      await page.evaluate(() => {
        const value = JSON.parse(sessionStorage.getItem("semeai_mission_control_v1"));
        value.benchmark_receipt.total_score = 99;
        sessionStorage.setItem("semeai_mission_control_v1", JSON.stringify(value));
      });
      await page.reload({ waitUntil: "networkidle" });
      await page.waitForSelector("#mission-private:not([hidden])");
      await page.waitForTimeout(150);
      assert.equal(await page.locator("#mission-benchmark-result").isHidden(), true, "Tampered session receipt must not be restored");
      assert.notEqual(await page.locator("#mission-gate-fieldset").getAttribute("disabled"), null, "Tampered Benchmark continuity must not unlock Gate input");
      await context.close();
    }

    for (const action of ["REVIEW", "BLOCK"]) {
      const { context, page } = await preparedPage(browser, origin, action, { width: 390, height: 844 });
      const leak = `LEAK-ME-${action}`;
      await page.locator("#mission-candidate").fill(leak);
      await page.locator("#mission-gate-run").click();
      await page.waitForSelector(`#mission-gate-terminal[data-decision="${action}"]`);
      assert.equal(await page.locator("#mission-released-output").isHidden(), true);
      assert.equal(await page.locator("#mission-released-output").textContent(), "");
      assert.equal(await page.locator("#mission-candidate").inputValue(), "");
      assert.equal((await page.locator("body").innerText()).includes(leak), false, `${action} must expose no held candidate content`);
      assert.equal(await page.locator("#mission-internal-decision").textContent(), action === "REVIEW" ? "NEEDS_REVIEW" : "SILENCE");
      const overflow = await page.evaluate(() => ({
        exceeds: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
        nodes: [...document.querySelectorAll("body *")]
          .filter((node) => !node.closest(".mission-world"))
          .filter((node) => {
            const rect = node.getBoundingClientRect();
            return rect.right > document.documentElement.clientWidth + 2 || rect.left < -2;
          })
          .slice(0, 12)
          .map((node) => ({ tag: node.tagName, id: node.id, className: String(node.className || ""), rect: node.getBoundingClientRect().toJSON() })),
      }));
      assert.equal(overflow.exceeds, false, `Mobile overflow detected: ${JSON.stringify(overflow.nodes)}`);
      await capture(page, `mission-mobile-${action.toLowerCase()}`, '[data-mission-stage="gate"]');
      await context.close();
    }

    {
      const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
      const page = await context.newPage();
      await page.goto(`${origin}/mission/`);
      assert.equal(await page.locator("noscript .identity-noscript").isVisible(), true);
      assert.equal(await page.locator("#mission-private:not([hidden])").count(), 0);
      await capture(page, "mission-mobile-nojs");
      await context.close();
    }

    console.log("Mission Control contracts passed: auth boundary, real-engine orchestration, exact PROCEED release, REVIEW/BLOCK leakage denial, session continuity, EN/UA/RU, mobile, and no-JS.");
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
