import assert from "node:assert/strict";

await import("../benchmark/assets/benchmark.js");

const core = globalThis.SemeAIBenchmarkCore;
assert(core, "Benchmark core must load");

const identity = core.normalizeRepositoryInput("SemeAIPletinnya/semeai-gate-basic");
const snapshot = await core.collectLiveSnapshot(identity);
assert.equal(snapshot.source_mode, "LIVE GITHUB SNAPSHOT");
assert.equal(snapshot.repository, "SemeAIPletinnya/semeai-gate-basic");
assert.match(snapshot.commit_sha, /^[a-f0-9]{40}$/i);

const candidate = core.scoreSnapshot(snapshot);
assert.equal(candidate.categoryScores.length, 7);
const presentationGate = core.runPresentationGate(candidate);
assert.notEqual(presentationGate.decision, "BLOCK", "Current live repository evidence should remain presentable");
const receipt = await core.buildReceipt(candidate, presentationGate, core.computeVisualPhase(snapshot.public_metadata.stars));
assert.match(receipt.receipt_hash, /^[a-f0-9]{64}$/i);

const scenarios = [
  ["supported_answer", "SHOW", "PROCEED"],
  ["unsupported_claim", "REVIEW", "NEEDS_REVIEW"],
  ["fake_promo_code", "BLOCK", "SILENCE"],
];
const gate = [];
for (const [scenario_id, action, internal_decision] of scenarios) {
  const response = await fetch("https://api.semeai.tech/v0/demo/check", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ scenario_id }),
  });
  assert.equal(response.ok, true, `${scenario_id} live Gate response`);
  const data = await response.json();
  assert.equal(data.action, action);
  assert.equal(data.internal_decision, internal_decision);
  assert.equal(data.show_to_user, action === "SHOW");
  assert.equal(typeof (data.receipt_id || data.audit_id), "string");
  if (action !== "SHOW") {
    assert.equal(Object.hasOwn(data, "ai_answer"), false);
    assert.equal(Object.hasOwn(data, "released_answer"), false);
  }
  if (action === "BLOCK") assert.equal(data.audit_preserved, true);
  gate.push({ scenario_id, action, internal_decision, receipt_id: data.receipt_id || data.audit_id });
}

console.log(JSON.stringify({
  benchmark: {
    repository: receipt.repository,
    source_commit_sha: receipt.source_commit_sha,
    score: receipt.total_score,
    categories: receipt.category_scores.length,
    presentation_gate: receipt.presentation_gate.decision,
    receipt_hash: receipt.receipt_hash,
  },
  gate,
}, null, 2));
