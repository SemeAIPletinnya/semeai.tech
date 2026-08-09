import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import test, { after } from "node:test";
import { inspectRepository, resolveRepository } from "../app/repository.mjs";
import { stableStringify, validateBenchmarkReceipt } from "../app/receipt.mjs";

const PRODUCT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIXTURE = fs.mkdtempSync(path.join(os.tmpdir(), "axiom-seed-test-"));
fs.mkdirSync(path.join(FIXTURE, ".github", "workflows"), { recursive: true });
fs.mkdirSync(path.join(FIXTURE, "test"), { recursive: true });
fs.writeFileSync(path.join(FIXTURE, "README.md"), "# Local fixture\n");
fs.writeFileSync(path.join(FIXTURE, "package.json"), '{"name":"axiom-seed-fixture"}\n');
fs.writeFileSync(path.join(FIXTURE, "index.js"), "export const observed = true;\n");
fs.writeFileSync(path.join(FIXTURE, "test", "fixture.test.js"), "// tracked test path\n");
fs.writeFileSync(path.join(FIXTURE, ".github", "workflows", "verify.yml"), "name: verify\n");
for (const args of [
  ["init"],
  ["config", "user.email", "axiom-seed@example.invalid"],
  ["config", "user.name", "Axiom Seed Test"],
  ["add", "."],
  ["commit", "-m", "Create bounded fixture"],
]) {
  const result = spawnSync("git", args, { cwd: FIXTURE, encoding: "utf8", windowsHide: true, shell: false });
  if (result.status !== 0) throw new Error(result.stderr || `git ${args[0]} failed`);
}
after(() => fs.rmSync(FIXTURE, { recursive: true, force: true }));

function validReceipt(observation) {
  const payload = {
    schema_version: "semeai.repository-evidence.presentation-receipt.v1",
    artifact_type: "repository_evidence_presentation_receipt",
    repository: observation.repository.remote?.repository || "local/repository",
    source_mode: "LIVE PUBLIC GITHUB SNAPSHOT",
    source_commit_sha: observation.repository.head,
    snapshot_timestamp: observation.observedAt,
    analyzer_version: "test",
    scoring_policy_version: "test",
    total_score: 73,
    category_scores: [],
    admitted_signals: [],
    missing_signals: [],
    heuristic_warnings: [],
    presentation_gate: {
      decision: "SHOW",
      decision_reasons: ["fixture"],
      authority_boundary: "This deterministic presentation Gate controls benchmark display only; it is not SaC/PoR release authority.",
    },
    stars_snapshot: 0,
    visual_phase: "EXPANSION",
    visual_seed: 3,
    visual_tier: 0,
    integrity_description: "SHA-256 integrity hash; not a cryptographic signature.",
  };
  payload.receipt_hash = crypto.createHash("sha256").update(stableStringify(payload)).digest("hex");
  return payload;
}

test("repository observation is bounded metadata", () => {
  const root = resolveRepository(FIXTURE);
  const observation = inspectRepository(root);
  assert.equal(observation.schema, "semeai.axiom-seed.repository-observation.v0.1");
  assert.match(observation.repository.head, /^[a-f0-9]{40}$/);
  assert.ok(observation.trackedFiles > 0);
  assert.equal(observation.boundary.sourceContentsIngested, false);
  assert.equal(observation.boundary.uploaded, false);
  assert.equal(observation.boundary.authority, "WITNESS_ONLY");
  assert.equal(Object.hasOwn(observation, "root"), false, "absolute repository path must not enter the browser payload");
});

test("real Benchmark receipt integrity is verified", () => {
  const observation = inspectRepository(FIXTURE);
  const receipt = validReceipt(observation);
  const verified = validateBenchmarkReceipt(receipt, observation.repository);
  assert.equal(verified.verified, true);
  assert.equal(verified.score, 73);
  assert.equal(verified.decision, "SHOW");
  assert.equal(verified.sourceCommitMatch, true);
  assert.equal(verified.repositoryMatch, true);
});

test("tampered, blocked, or invented Benchmark evidence is rejected", () => {
  const observation = inspectRepository(FIXTURE);
  const tampered = validReceipt(observation);
  tampered.total_score = 99;
  assert.throws(() => validateBenchmarkReceipt(tampered, observation.repository), /SHA-256 verification failed/);
  const blocked = validReceipt(observation);
  blocked.presentation_gate.decision = "BLOCK";
  blocked.receipt_hash = crypto.createHash("sha256").update(stableStringify(Object.fromEntries(Object.entries(blocked).filter(([key]) => key !== "receipt_hash")))).digest("hex");
  assert.throws(() => validateBenchmarkReceipt(blocked, observation.repository), /unsupported or withheld/);
  assert.throws(() => validateBenchmarkReceipt({ total_score: 46 }, observation.repository), /not a SemeAI/);
});

test("shipped UI preserves local candidate and authority boundaries", () => {
  const html = fs.readFileSync(path.join(PRODUCT, "public", "index.html"), "utf8");
  const app = fs.readFileSync(path.join(PRODUCT, "public", "app.mjs"), "utf8");
  const server = fs.readFileSync(path.join(PRODUCT, "app", "server.mjs"), "utf8");
  const ollama = fs.readFileSync(path.join(PRODUCT, "app", "ollama.mjs"), "utf8");
  const combined = `${html}\n${app}\n${server}\n${ollama}`;
  assert.match(combined, /LOCAL CANDIDATE \/ NOT RELEASED/);
  assert.match(combined, /Axiom witnesses continuity\. Gate controls release\./);
  assert.match(server, /const HOST = "127\.0\.0\.1"/);
  assert.match(server, /sameOrigin/);
  assert.match(ollama, /http:\/\/127\.0\.0\.1:11434\/api\/generate/);
  assert.doesNotMatch(combined, /service[_-]?role|sb_secret_|access[_-]?token|refresh[_-]?token|provider[_-]?secret|database[_-]?password/i);
  assert.doesNotMatch(app, /innerHTML|insertAdjacentHTML|localStorage|sessionStorage/);
});

test("accepted Axiom v2 atlas is packaged intact", () => {
  const packaged = fs.readFileSync(path.join(PRODUCT, "public", "axiom-spritesheet.webp"));
  assert.equal(crypto.createHash("sha256").update(packaged).digest("hex"), "26b0f128ab3f37463e12620bdcd582e87e2218229c1de7ab330bb9256076fcd1");
  assert.ok(packaged.length > 100_000);
});
