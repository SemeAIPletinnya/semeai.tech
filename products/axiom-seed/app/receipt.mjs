import crypto from "node:crypto";

const SCHEMA = "semeai.repository-evidence.presentation-receipt.v1";

function stableStringify(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`).join(",")}}`;
}

export function validateBenchmarkReceipt(input, repository) {
  const receipt = typeof input === "string" ? JSON.parse(input) : structuredClone(input);
  if (!receipt || typeof receipt !== "object" || Array.isArray(receipt)) throw new Error("Receipt must be a JSON object.");
  if (receipt.schema_version !== SCHEMA || receipt.artifact_type !== "repository_evidence_presentation_receipt") {
    throw new Error("This is not a SemeAI repository-evidence presentation receipt.");
  }
  if (!/^[a-f0-9]{64}$/i.test(String(receipt.receipt_hash || ""))) throw new Error("Receipt SHA-256 is missing or malformed.");
  const expected = String(receipt.receipt_hash).toLowerCase();
  delete receipt.receipt_hash;
  const actual = crypto.createHash("sha256").update(stableStringify(receipt)).digest("hex");
  if (!crypto.timingSafeEqual(Buffer.from(actual), Buffer.from(expected))) throw new Error("Receipt SHA-256 verification failed.");
  const decision = String(receipt.presentation_gate?.decision || "").toUpperCase();
  if (decision !== "SHOW" && decision !== "REVIEW") throw new Error("Receipt presentation decision is unsupported or withheld.");
  if (!Number.isFinite(receipt.total_score) || receipt.total_score < 0 || receipt.total_score > 100) throw new Error("Receipt score is outside the bounded range.");
  const observedSlug = repository?.remote?.repository?.toLowerCase();
  const receiptSlug = String(receipt.repository || "").toLowerCase();
  const repositoryMatch = !observedSlug || observedSlug === receiptSlug;
  return {
    schema: SCHEMA,
    verified: true,
    receiptHash: expected,
    repository: receipt.repository,
    repositoryMatch,
    sourceCommitSha: receipt.source_commit_sha,
    sourceCommitMatch: String(receipt.source_commit_sha || "").toLowerCase() === String(repository?.head || "").toLowerCase(),
    score: receipt.total_score,
    categoryScores: Array.isArray(receipt.category_scores) ? receipt.category_scores : [],
    decision,
    sourceMode: receipt.source_mode,
    snapshotTimestamp: receipt.snapshot_timestamp,
    scoringPolicyVersion: receipt.scoring_policy_version,
    authorityBoundary: receipt.presentation_gate?.authority_boundary || "Benchmark presentation boundary only; not SaC/PoR release authority.",
  };
}

export { stableStringify };
