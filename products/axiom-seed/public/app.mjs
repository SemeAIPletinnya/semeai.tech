const byId = (id) => document.getElementById(id);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const STATE_ATLAS = Object.freeze({
  IDLE: { row: 0, frames: 6, interval: 260 },
  ATTENTIVE: { row: 6, frames: 6, interval: 190 },
  RUNNING: { row: 7, frames: 6, interval: 150 },
  REVIEW: { row: 8, frames: 6, interval: 210 },
  FAILED: { row: 5, frames: 8, interval: 180 },
});
let frameTimer = 0;
let currentState = "RUNNING";

function text(id, value) {
  const node = byId(id);
  if (node) node.textContent = value;
}

function shortSha(value) {
  return String(value || "—").slice(0, 12);
}

function dateLabel(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "UNKNOWN";
  return new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit" }).format(date);
}

function setSprite(row, column) {
  const x = (column / 7) * 100;
  const y = (row / 10) * 100;
  const sprite = byId("axiom-sprite");
  sprite.style.setProperty("--sprite-x", `${x}%`);
  sprite.style.setProperty("--sprite-y", `${y}%`);
}

function setState(next) {
  const config = STATE_ATLAS[next] || STATE_ATLAS.IDLE;
  currentState = next in STATE_ATLAS ? next : "IDLE";
  text("semantic-state", currentState);
  document.querySelector(".presence").dataset.state = currentState;
  document.body.dataset.state = currentState;
  clearInterval(frameTimer);
  let frame = 0;
  setSprite(config.row, frame);
  if (!reducedMotion.matches && config.frames > 1) {
    frameTimer = setInterval(() => {
      frame = (frame + 1) % config.frames;
      setSprite(config.row, frame);
    }, config.interval);
  }
}

function renderStrata(commits) {
  const list = byId("commit-strata");
  list.replaceChildren();
  commits.forEach((commit, index) => {
    const item = document.createElement("li");
    const mark = document.createElement("i");
    const sha = document.createElement("code");
    const time = document.createElement("time");
    mark.style.setProperty("--stratum", String(index));
    sha.textContent = shortSha(commit.sha);
    time.dateTime = commit.timestamp;
    time.textContent = dateLabel(commit.timestamp);
    item.append(mark, sha, time);
    list.append(item);
  });
}

function renderSignals(signals) {
  const labels = { manifest: "Manifest", tests: "Tests", ci: "CI", docs: "Documentation", benchmark: "Benchmark paths" };
  const root = byId("signal-ledger");
  root.replaceChildren();
  Object.entries(labels).forEach(([key, label]) => {
    const row = document.createElement("p");
    const name = document.createElement("span");
    const value = document.createElement("b");
    name.textContent = label;
    value.textContent = signals[key] ? "OBSERVED" : "NOT OBSERVED";
    row.dataset.observed = String(Boolean(signals[key]));
    row.append(name, value);
    root.append(row);
  });
}

function renderLanguages(languages) {
  const root = byId("languages");
  root.replaceChildren();
  languages.forEach(({ name, files }) => {
    const item = document.createElement("span");
    item.textContent = `${name} · ${files}`;
    root.append(item);
  });
  if (!languages.length) root.textContent = "NO RECOGNIZED LANGUAGE PATHS";
}

function renderReceipt(receipt) {
  byId("receipt-empty").hidden = Boolean(receipt);
  byId("receipt-result").hidden = !receipt;
  if (!receipt) return;
  text("receipt-score", String(receipt.score));
  text("receipt-decision", receipt.decision);
  text("receipt-repository", receipt.repository);
  text("receipt-commit", shortSha(receipt.sourceCommitSha));
  text("receipt-hash", shortSha(receipt.receiptHash));
  text("receipt-match", receipt.repositoryMatch && receipt.sourceCommitMatch
    ? "Receipt identity and source commit match the observed repository."
    : "Verified receipt, but repository identity or current HEAD differs from its captured source.");
  byId("receipt-result").dataset.decision = receipt.decision;
}

function renderStatus(payload) {
  const observation = payload.observation;
  const remote = observation.repository.remote;
  text("repo-host", remote?.host || "LOCAL REPOSITORY");
  text("repo-name", remote?.repository || observation.repository.name);
  text("repo-branch", observation.repository.branch);
  text("repo-head", shortSha(observation.repository.head));
  text("tracked-files", Number(observation.trackedFiles).toLocaleString());
  text("working-tree", observation.workingTree.clean ? "CLEAN" : `${observation.workingTree.changed} CHANGE${observation.workingTree.changed === 1 ? "" : "S"}`);
  text("commit-time", dateLabel(observation.repository.commitTime));
  renderStrata(observation.continuity.recent);
  renderSignals(observation.signals);
  renderLanguages(observation.languages);
  renderReceipt(payload.benchmarkReceipt);
  const enabled = payload.localProvider.enabled;
  const form = byId("candidate-form");
  form.querySelector("input").disabled = !enabled;
  form.querySelector("button").disabled = !enabled;
  text("provider-boundary", enabled
    ? `LOCAL OLLAMA ENABLED · ${payload.localProvider.model} · METADATA ONLY`
    : "LOCAL OLLAMA DISABLED · ENABLE EXPLICITLY AT LAUNCH");
  setState(payload.state);
}

async function request(path, options) {
  const response = await fetch(path, options);
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || `Local request failed (${response.status}).`);
  return payload;
}

async function load() {
  try {
    renderStatus(await request("/api/status"));
  } catch (error) {
    setState("FAILED");
    text("repo-name", error.message);
  }
}

byId("refresh").addEventListener("click", async () => {
  setState("RUNNING");
  byId("refresh").disabled = true;
  try {
    renderStatus(await request("/api/inspect", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }));
  } catch (error) {
    setState("FAILED");
    text("repo-name", error.message);
  } finally {
    byId("refresh").disabled = false;
  }
});

byId("receipt-file").addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  const errorNode = byId("receipt-error");
  errorNode.hidden = true;
  setState("RUNNING");
  try {
    if (file.size > 1024 * 1024) throw new Error("Receipt exceeds the 1 MiB local limit.");
    const receipt = JSON.parse(await file.text());
    const payload = await request("/api/receipt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receipt }),
    });
    renderStatus(payload);
  } catch (error) {
    errorNode.textContent = error.message;
    errorNode.hidden = false;
    setState("FAILED");
  } finally {
    event.target.value = "";
  }
});

byId("candidate-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const input = byId("question");
  const question = input.value.trim();
  if (!question) return;
  setState("RUNNING");
  byId("candidate-result").hidden = true;
  try {
    const payload = await request("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
    text("candidate-text", payload.candidate);
    byId("candidate-result").hidden = false;
    setState("IDLE");
  } catch (error) {
    text("provider-boundary", error.message);
    setState("FAILED");
  }
});

reducedMotion.addEventListener?.("change", () => setState(currentState));
addEventListener("pagehide", () => clearInterval(frameTimer), { once: true });
load();
