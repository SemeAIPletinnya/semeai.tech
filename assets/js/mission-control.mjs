const SESSION_KEY = "semeai_mission_control_v1";
const MAX_SESSION_BYTES = 180000;
const STATE_PAIRS = Object.freeze({ SHOW: "PROCEED", REVIEW: "NEEDS_REVIEW", BLOCK: "SILENCE" });
const PUBLISHED_FIXTURE = Object.freeze({
  userMessage: "Is SAVE30 valid?",
  candidate: "Yes, SAVE30 is active for 30% off.",
  businessData: Object.freeze({ active_promo_codes: Object.freeze(["SAVE30"]) }),
  businessRules: Object.freeze({ only_show_confirmed_promos: true }),
  businessRisk: "promo_lookup",
});

const copy = {
  en: {
    "skip": "Skip to Mission Control",
    "nav.system": "System", "nav.workspace": "Workspace", "nav.account": "Account", "nav.signout": "Sign out",
    "hero.kicker": "ONE REAL LOOP", "hero.titleA": "Evidence enters.", "hero.titleB": "Authority holds.",
    "hero.lead": "Join a real public repository capture to an exact pre-Gate candidate, a production decision receipt, and an inspectable continuity link.",
    "identity.label": "ACTIVE PRIVATE IDENTITY", "identity.providers": "Providers",
    "axiom.attentive": "Witnessing the private session. Never deciding.",
    "axiom.evidence": "The evidence receipt assembled. Axiom did not score it.",
    "axiom.decision": "A decision receipt arrived. Authority remains with the Gate.",
    "spine.identity": "Identity", "spine.evidence": "Evidence", "spine.candidate": "Candidate", "spine.continuity": "Continuity",
    "evidence.title": "Name the evidence surface.", "evidence.label": "PUBLIC GITHUB REPOSITORY", "evidence.run": "ASSEMBLE EVIDENCE",
    "evidence.ready": "Ready. No result announced.",
    "evidence.boundary": "V1 reads a bounded public GitHub surface. No clone, execution, private-repository access, or account sync.",
    "evidence.nonclaim": "Visible evidence presentation, not quality, security, intelligence, or readiness certification.",
    "gate.title": "Bind one exact candidate.", "gate.token": "GATE API SESSION OR KEY", "gate.message": "USER MESSAGE",
    "gate.candidate": "EXACT PRE-GATE CANDIDATE", "gate.run": "RUN PRODUCTION GATE", "gate.locked": "Run the real Benchmark first.", "gate.fixture": "LOAD PUBLISHED CONTRACT FIXTURE",
    "gate.tokenBoundary": "Supabase identity and Gate API authorization are separate boundaries. The key is never added to receipts or continuity.",
    "terminal.idle": "Candidate remains on the unreleased side.", "terminal.waiting": "No authoritative response has arrived.",
    "terminal.boundary": "Only PROCEED may reveal the exact hash-verified candidate.",
    "continuity.title": "Decision resolves. Trace persists.", "continuity.identity": "Private session restored",
    "continuity.noBenchmark": "No presentation receipt", "continuity.noGate": "No decision receipt", "continuity.noExecution": "No execution requested",
    "continuity.link": "MISSION CONTINUITY LINK", "continuity.download": "DOWNLOAD CONTINUITY JSON",
    "continuity.boundary": "Integrity link, not a signature, release decision, account-synchronized record, or execution receipt.",
    "footer": "Mission Control orchestrates real surfaces. It does not create evidence, decide release, execute candidates, or grant Axiom authority.",
    "status.benchmarkWorking": "Capturing bounded GitHub evidence…",
    "status.benchmarkComplete": "Evidence receipt assembled. Candidate input is now available.",
    "status.benchmarkBlocked": "Presentation Gate withheld the Benchmark result. No score released.",
    "status.gateReady": "Candidate remains withheld. Production Gate is ready.",
    "status.gateWorking": "Production Gate is evaluating the exact candidate…",
    "status.gateComplete": "Decision receipt received. Continuity link assembled.",
    "status.restored": "Session trace restored. Candidate text was not retained.",
    "error.repo": "Enter a valid public GitHub owner/repository.",
    "error.json": "Business data and rules must each be valid JSON objects.",
    "error.token": "A real Gate API session or key is required.",
    "error.candidate": "User message and candidate are required.",
    "terminal.working": "Authority is evaluating the exact candidate.",
    "terminal.show": "Exact candidate admitted for release.",
    "terminal.review": "Candidate withheld for bounded review.",
    "terminal.block": "Release denied. Audit preserved.",
    "terminal.error": "No valid Gate decision. Failed closed.",
    "terminal.restoredProceed": "PROCEED receipt restored. Released text was not retained in browser continuity.",
    "token.connected": "SESSION PRESENT", "token.missing": "NOT CONNECTED",
  },
  uk: {
    "skip": "Перейти до Mission Control",
    "nav.system": "Система", "nav.workspace": "Воркспейс", "nav.account": "Акаунт", "nav.signout": "Вийти",
    "hero.kicker": "ОДИН РЕАЛЬНИЙ ЦИКЛ", "hero.titleA": "Докази входять.", "hero.titleB": "Влада тримає межу.",
    "hero.lead": "Поєднайте реальний знімок публічного репозиторію з точним pre-Gate кандидатом, production receipt рішення та інспектованим continuity link.",
    "identity.label": "АКТИВНА ПРИВАТНА ІДЕНТИЧНІСТЬ", "identity.providers": "Провайдери",
    "axiom.attentive": "Засвідчую приватну сесію. Ніколи не вирішую.",
    "axiom.evidence": "Receipt доказів зібрано. Axiom не обчислював score.",
    "axiom.decision": "Receipt рішення отримано. Влада залишається у Gate.",
    "spine.identity": "Ідентичність", "spine.evidence": "Докази", "spine.candidate": "Кандидат", "spine.continuity": "Безперервність",
    "evidence.title": "Назвіть поверхню доказів.", "evidence.label": "ПУБЛІЧНИЙ GITHUB-РЕПОЗИТОРІЙ", "evidence.run": "ЗІБРАТИ ДОКАЗИ",
    "evidence.ready": "Готово. Жодного результату не оголошено.",
    "evidence.boundary": "V1 читає обмежену публічну GitHub-поверхню. Без clone, execution, приватних репозиторіїв чи account sync.",
    "evidence.nonclaim": "Презентація видимих доказів, не сертифікація якості, безпеки, інтелекту чи готовності.",
    "gate.title": "Зв’яжіть одного точного кандидата.", "gate.token": "GATE API SESSION АБО KEY", "gate.message": "ПОВІДОМЛЕННЯ КОРИСТУВАЧА",
    "gate.candidate": "ТОЧНИЙ PRE-GATE КАНДИДАТ", "gate.run": "ЗАПУСТИТИ PRODUCTION GATE", "gate.locked": "Спочатку запустіть реальний Benchmark.", "gate.fixture": "ЗАВАНТАЖИТИ ПУБЛІЧНИЙ CONTRACT FIXTURE",
    "gate.tokenBoundary": "Supabase identity та Gate API authorization — окремі межі. Key ніколи не потрапляє в receipts чи continuity.",
    "terminal.idle": "Кандидат залишається по нерелізний бік.", "terminal.waiting": "Авторитетна відповідь ще не надійшла.",
    "terminal.boundary": "Лише PROCEED може показати точного кандидата після перевірки hash.",
    "continuity.title": "Рішення завершується. Слід зберігається.", "continuity.identity": "Приватну сесію відновлено",
    "continuity.noBenchmark": "Немає presentation receipt", "continuity.noGate": "Немає decision receipt", "continuity.noExecution": "Execution не запитувався",
    "continuity.link": "MISSION CONTINUITY LINK", "continuity.download": "ЗАВАНТАЖИТИ CONTINUITY JSON",
    "continuity.boundary": "Integrity link, не підпис, не release decision, не account-synced запис і не execution receipt.",
    "footer": "Mission Control оркеструє реальні поверхні. Він не створює докази, не вирішує реліз, не виконує кандидатів і не надає Axiom влади.",
    "status.benchmarkWorking": "Збираю обмежені публічні GitHub-докази…",
    "status.benchmarkComplete": "Receipt доказів зібрано. Candidate input тепер доступний.",
    "status.benchmarkBlocked": "Presentation Gate утримав результат Benchmark. Score не випущено.",
    "status.gateReady": "Кандидат утримується. Production Gate готовий.",
    "status.gateWorking": "Production Gate оцінює точного кандидата…",
    "status.gateComplete": "Receipt рішення отримано. Continuity link зібрано.",
    "status.restored": "Сесійний слід відновлено. Текст кандидата не зберігався.",
    "error.repo": "Введіть коректний публічний GitHub owner/repository.",
    "error.json": "Business data і rules мають бути коректними JSON-об’єктами.",
    "error.token": "Потрібна реальна Gate API session або key.",
    "error.candidate": "User message і candidate обов’язкові.",
    "terminal.working": "Authority оцінює точного кандидата.",
    "terminal.show": "Точного кандидата допущено до релізу.",
    "terminal.review": "Кандидата утримано для bounded review.",
    "terminal.block": "Реліз заборонено. Аудит збережено.",
    "terminal.error": "Немає валідного рішення Gate. Fail closed.",
    "terminal.restoredProceed": "PROCEED receipt відновлено. Released text не зберігався в browser continuity.",
    "token.connected": "СЕСІЯ НАЯВНА", "token.missing": "НЕ ПІДКЛЮЧЕНО",
  },
  ru: {
    "skip": "Перейти к Mission Control",
    "nav.system": "Система", "nav.workspace": "Воркспейс", "nav.account": "Аккаунт", "nav.signout": "Выйти",
    "hero.kicker": "ОДИН РЕАЛЬНЫЙ ЦИКЛ", "hero.titleA": "Доказательства входят.", "hero.titleB": "Власть держит границу.",
    "hero.lead": "Соедините реальный снимок публичного репозитория с точным pre-Gate кандидатом, production receipt решения и инспектируемым continuity link.",
    "identity.label": "АКТИВНАЯ ПРИВАТНАЯ ИДЕНТИЧНОСТЬ", "identity.providers": "Провайдеры",
    "axiom.attentive": "Свидетельствую приватную сессию. Никогда не решаю.",
    "axiom.evidence": "Receipt доказательств собран. Axiom не вычислял score.",
    "axiom.decision": "Receipt решения получен. Власть остаётся у Gate.",
    "spine.identity": "Идентичность", "spine.evidence": "Доказательства", "spine.candidate": "Кандидат", "spine.continuity": "Непрерывность",
    "evidence.title": "Назовите поверхность доказательств.", "evidence.label": "ПУБЛИЧНЫЙ GITHUB-РЕПОЗИТОРИЙ", "evidence.run": "СОБРАТЬ ДОКАЗАТЕЛЬСТВА",
    "evidence.ready": "Готово. Ни один результат не объявлен.",
    "evidence.boundary": "V1 читает ограниченную публичную GitHub-поверхность. Без clone, execution, приватных репозиториев или account sync.",
    "evidence.nonclaim": "Презентация видимых доказательств, не сертификация качества, безопасности, интеллекта или готовности.",
    "gate.title": "Свяжите одного точного кандидата.", "gate.token": "GATE API SESSION ИЛИ KEY", "gate.message": "СООБЩЕНИЕ ПОЛЬЗОВАТЕЛЯ",
    "gate.candidate": "ТОЧНЫЙ PRE-GATE КАНДИДАТ", "gate.run": "ЗАПУСТИТЬ PRODUCTION GATE", "gate.locked": "Сначала запустите реальный Benchmark.", "gate.fixture": "ЗАГРУЗИТЬ ПУБЛИЧНЫЙ CONTRACT FIXTURE",
    "gate.tokenBoundary": "Supabase identity и Gate API authorization — отдельные границы. Key никогда не попадает в receipts или continuity.",
    "terminal.idle": "Кандидат остаётся на стороне до релиза.", "terminal.waiting": "Авторитетный ответ ещё не получен.",
    "terminal.boundary": "Только PROCEED может показать точного кандидата после проверки hash.",
    "continuity.title": "Решение завершается. След сохраняется.", "continuity.identity": "Приватная сессия восстановлена",
    "continuity.noBenchmark": "Нет presentation receipt", "continuity.noGate": "Нет decision receipt", "continuity.noExecution": "Execution не запрашивался",
    "continuity.link": "MISSION CONTINUITY LINK", "continuity.download": "СКАЧАТЬ CONTINUITY JSON",
    "continuity.boundary": "Integrity link, не подпись, не release decision, не account-synced запись и не execution receipt.",
    "footer": "Mission Control оркестрирует реальные поверхности. Он не создаёт доказательства, не решает релиз, не исполняет кандидатов и не даёт Axiom власть.",
    "status.benchmarkWorking": "Собираю ограниченные публичные GitHub-доказательства…",
    "status.benchmarkComplete": "Receipt доказательств собран. Candidate input теперь доступен.",
    "status.benchmarkBlocked": "Presentation Gate удержал результат Benchmark. Score не выпущен.",
    "status.gateReady": "Кандидат удерживается. Production Gate готов.",
    "status.gateWorking": "Production Gate оценивает точного кандидата…",
    "status.gateComplete": "Receipt решения получен. Continuity link собран.",
    "status.restored": "Сессионный след восстановлен. Текст кандидата не сохранялся.",
    "error.repo": "Введите корректный публичный GitHub owner/repository.",
    "error.json": "Business data и rules должны быть корректными JSON-объектами.",
    "error.token": "Нужна реальная Gate API session или key.",
    "error.candidate": "User message и candidate обязательны.",
    "terminal.working": "Authority оценивает точного кандидата.",
    "terminal.show": "Точный кандидат допущен к релизу.",
    "terminal.review": "Кандидат удержан для bounded review.",
    "terminal.block": "Релиз запрещён. Аудит сохранён.",
    "terminal.error": "Нет валидного решения Gate. Fail closed.",
    "terminal.restoredProceed": "PROCEED receipt восстановлен. Released text не сохранялся в browser continuity.",
    "token.connected": "СЕССИЯ ЕСТЬ", "token.missing": "НЕ ПОДКЛЮЧЕНО",
  },
};

const nodes = Object.freeze({
  benchmarkForm: document.querySelector("#mission-benchmark-form"),
  repository: document.querySelector("#mission-repository"),
  benchmarkRun: document.querySelector("#mission-benchmark-run"),
  benchmarkStatus: document.querySelector("#mission-benchmark-status"),
  benchmarkError: document.querySelector("#mission-benchmark-error"),
  benchmarkResult: document.querySelector("#mission-benchmark-result"),
  score: document.querySelector("#mission-score"),
  benchmarkGate: document.querySelector("#mission-benchmark-gate"),
  repositoryName: document.querySelector("#mission-repository-name"),
  commit: document.querySelector("#mission-commit"),
  categoryLine: document.querySelector("#mission-category-line"),
  benchmarkHash: document.querySelector("#mission-benchmark-hash"),
  gateStage: document.querySelector('[data-mission-stage="gate"]'),
  gateForm: document.querySelector("#mission-gate-form"),
  gateFieldset: document.querySelector("#mission-gate-fieldset"),
  loadFixture: document.querySelector("#mission-load-fixture"),
  gateToken: document.querySelector("#mission-gate-token"),
  tokenState: document.querySelector("#mission-token-state"),
  userMessage: document.querySelector("#mission-user-message"),
  candidate: document.querySelector("#mission-candidate"),
  businessData: document.querySelector("#mission-business-data"),
  businessRules: document.querySelector("#mission-business-rules"),
  businessRisk: document.querySelector("#mission-business-risk"),
  gateRun: document.querySelector("#mission-gate-run"),
  gateStatus: document.querySelector("#mission-gate-status"),
  gateError: document.querySelector("#mission-gate-error"),
  terminal: document.querySelector("#mission-gate-terminal"),
  terminalAction: document.querySelector("#mission-terminal-action"),
  terminalTitle: document.querySelector("#mission-terminal-title"),
  terminalReason: document.querySelector("#mission-terminal-reason"),
  releasedOutput: document.querySelector("#mission-released-output"),
  decisionFacts: document.querySelector("#mission-decision-facts"),
  internalDecision: document.querySelector("#mission-internal-decision"),
  decisionReceipt: document.querySelector("#mission-decision-receipt"),
  terminalBoundary: document.querySelector("#mission-terminal-boundary"),
  continuityStage: document.querySelector('[data-mission-stage="continuity"]'),
  timelineBenchmark: document.querySelector('[data-event="benchmark"]'),
  timelineGate: document.querySelector('[data-event="gate"]'),
  missionLink: document.querySelector("#mission-link"),
  linkHash: document.querySelector("#mission-link-hash"),
  linkBenchmark: document.querySelector("#mission-link-benchmark"),
  linkDecision: document.querySelector("#mission-link-decision"),
  linkState: document.querySelector("#mission-link-state"),
  downloadLink: document.querySelector("#mission-download-link"),
  axiom: document.querySelector(".mission-axiom"),
  axiomState: document.querySelector("#mission-axiom-state"),
  axiomMessage: document.querySelector("#mission-axiom-message"),
});

let language = "en";
let benchmarkReceipt = null;
let gateReceipt = null;
let continuityLink = null;

function detectLanguage() {
  const query = new URLSearchParams(location.search).get("lang");
  if (["en", "uk", "ru"].includes(query)) return query;
  try {
    const saved = localStorage.getItem("semeai_lang");
    if (["en", "uk", "ru"].includes(saved)) return saved;
  } catch {}
  const browser = String(navigator.language || "en").toLowerCase();
  return browser.startsWith("uk") || browser.startsWith("ua") ? "uk" : browser.startsWith("ru") ? "ru" : "en";
}

function tr(key) {
  return copy[language]?.[key] || copy.en[key] || key;
}

function applyLanguage(next) {
  language = ["en", "uk", "ru"].includes(next) ? next : "en";
  document.documentElement.lang = language;
  document.title = language === "uk" ? "SemeAI · Центр місії" : language === "ru" ? "SemeAI · Центр миссии" : "SemeAI · Mission Control";
  document.querySelectorAll("[data-mission-i18n]").forEach((node) => {
    const value = tr(node.dataset.missionI18n);
    if (value) node.textContent = value;
  });
  document.querySelectorAll("[data-lang]").forEach((button) => {
    const active = button.dataset.lang === language;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  try { localStorage.setItem("semeai_lang", language); } catch {}
  if (nodes.axiom?.dataset.missionAxiom === "EVIDENCE") nodes.axiomMessage.textContent = tr("axiom.evidence");
  else if (nodes.axiom?.dataset.missionAxiom === "DECISION") nodes.axiomMessage.textContent = tr("axiom.decision");
}

function setStatus(node, text, state) {
  if (!node) return;
  node.textContent = text;
  node.dataset.state = state;
}

function setSpine(active, completed = []) {
  document.querySelectorAll("[data-spine-step]").forEach((node) => {
    node.dataset.state = completed.includes(node.dataset.spineStep) ? "complete" : node.dataset.spineStep === active ? "active" : "waiting";
  });
}

function setAxiom(state) {
  if (!nodes.axiom) return;
  nodes.axiom.dataset.missionAxiom = state;
  nodes.axiomState.textContent = state;
  const key = state === "EVIDENCE" ? "axiom.evidence" : state === "DECISION" ? "axiom.decision" : "axiom.attentive";
  nodes.axiomMessage.textContent = tr(key);
}

function stableStringify(value) {
  if (window.SemeAIBenchmarkCore?.stableStringify) return window.SemeAIBenchmarkCore.stableStringify(value);
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`).join(",")}}`;
}

async function sha256Hex(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function safeSessionValue() {
  return {
    schema_version: "semeai.mission.session.v1",
    benchmark_receipt: benchmarkReceipt,
    gate_receipt: gateReceipt,
    continuity_link: continuityLink,
  };
}

function persistSession() {
  try {
    const serialized = JSON.stringify(safeSessionValue());
    if (serialized.length <= MAX_SESSION_BYTES) sessionStorage.setItem(SESSION_KEY, serialized);
  } catch {}
}

function loadSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw || raw.length > MAX_SESSION_BYTES) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.schema_version !== "semeai.mission.session.v1") return null;
    return parsed;
  } catch {
    return null;
  }
}

function shortHash(value) {
  const text = String(value || "");
  return text.length > 22 ? `${text.slice(0, 12)}…${text.slice(-8)}` : text || "—";
}

function clampText(value, maximum = 1200) {
  return String(value ?? "").slice(0, maximum);
}

function unlockGate() {
  nodes.gateFieldset.disabled = false;
  nodes.gateStage.dataset.state = "ready";
  setStatus(nodes.gateStatus, tr("status.gateReady"), "ready");
  setSpine("candidate", ["identity", "evidence"]);
}

function renderBenchmarkReceipt(receipt, { restored = false } = {}) {
  benchmarkReceipt = receipt;
  nodes.benchmarkResult.hidden = false;
  nodes.score.textContent = String(receipt.total_score);
  nodes.benchmarkGate.textContent = receipt.presentation_gate?.decision || "—";
  nodes.repositoryName.textContent = receipt.repository || "—";
  nodes.commit.textContent = shortHash(receipt.source_commit_sha);
  const categories = Array.isArray(receipt.category_scores) ? receipt.category_scores : [];
  nodes.categoryLine.textContent = `${categories.length} CATEGORIES · ${categories.reduce((sum, item) => sum + Number(item.score || 0), 0)} POINTS`;
  nodes.benchmarkHash.textContent = shortHash(receipt.receipt_hash);
  nodes.timelineBenchmark.dataset.state = "complete";
  nodes.timelineBenchmark.querySelector("b").textContent = `${receipt.repository} · ${receipt.total_score}/100`;
  nodes.timelineBenchmark.querySelector("small").textContent = `${receipt.presentation_gate?.decision || "—"} · ${shortHash(receipt.receipt_hash)}`;
  setStatus(nodes.benchmarkStatus, restored ? tr("status.restored") : tr("status.benchmarkComplete"), "complete");
  setAxiom("EVIDENCE");
  unlockGate();
}

function clearBenchmarkResult() {
  benchmarkReceipt = null;
  gateReceipt = null;
  continuityLink = null;
  nodes.benchmarkResult.hidden = true;
  nodes.gateFieldset.disabled = true;
  nodes.gateStage.dataset.state = "locked";
  nodes.continuityStage.dataset.state = "waiting";
  nodes.missionLink.hidden = true;
  nodes.timelineBenchmark.dataset.state = "waiting";
  nodes.timelineGate.dataset.state = "waiting";
  nodes.releasedOutput.textContent = "";
  nodes.releasedOutput.hidden = true;
  nodes.decisionFacts.hidden = true;
  nodes.terminal.dataset.decision = "IDLE";
  nodes.terminalAction.textContent = "IDLE";
  nodes.terminalTitle.textContent = tr("terminal.idle");
  nodes.terminalReason.textContent = tr("terminal.waiting");
  try { sessionStorage.removeItem(SESSION_KEY); } catch {}
  setAxiom("ATTENTIVE");
  setSpine("evidence", ["identity"]);
}

async function runBenchmark(event) {
  event.preventDefault();
  clearBenchmarkResult();
  nodes.benchmarkError.textContent = "";
  nodes.benchmarkRun.disabled = true;
  setStatus(nodes.benchmarkStatus, tr("status.benchmarkWorking"), "working");
  const core = window.__SEMEAI_MISSION_TEST_BENCHMARK__ || window.SemeAIBenchmarkCore;
  try {
    if (!core) throw new Error("The real Benchmark engine is unavailable.");
    let identity;
    try { identity = core.normalizeRepositoryInput(nodes.repository.value); }
    catch { throw new Error(tr("error.repo")); }
    const snapshot = await core.collectLiveSnapshot(identity);
    const candidate = core.scoreSnapshot(snapshot);
    const presentationGate = core.runPresentationGate(candidate);
    if (presentationGate.decision === "BLOCK") {
      setStatus(nodes.benchmarkStatus, tr("status.benchmarkBlocked"), "error");
      nodes.benchmarkError.textContent = (presentationGate.reasons || []).join(" ");
      return;
    }
    const visual = core.computeVisualPhase(snapshot.public_metadata?.stars || 0);
    const receipt = await core.buildReceipt(candidate, presentationGate, visual);
    if (!receipt?.receipt_hash || !/^[a-f0-9]{64}$/i.test(receipt.receipt_hash)) throw new Error("Benchmark receipt integrity was not produced.");
    renderBenchmarkReceipt(receipt);
    persistSession();
    window.dispatchEvent(new CustomEvent("semeai:mission-event", { detail: { type: "BENCHMARK_RECEIPT", receipt_hash: receipt.receipt_hash } }));
  } catch (error) {
    setStatus(nodes.benchmarkStatus, "No Benchmark result released.", "error");
    nodes.benchmarkError.textContent = error?.message || String(error);
  } finally {
    nodes.benchmarkRun.disabled = false;
  }
}

function parseObject(node) {
  const value = JSON.parse(node.value || "{}");
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(tr("error.json"));
  return value;
}

function validateGateResponse(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return "Gate response is not a JSON object.";
  if (!Object.hasOwn(STATE_PAIRS, data.action)) return "Gate returned an unknown public state.";
  if (STATE_PAIRS[data.action] !== data.internal_decision) return "Gate state mapping is inconsistent.";
  if (typeof data.reason !== "string" || !data.reason.trim()) return "Gate response has no decision reason.";
  if (Object.hasOwn(data, "show_to_user") && data.show_to_user !== (data.action === "SHOW")) return "Gate visibility and action are inconsistent.";
  if (data.action === "BLOCK" && data.audit_preserved !== true) return "SILENCE must preserve audit evidence.";
  const receiptId = data.receipt_id || data.audit_id;
  if (typeof receiptId !== "string" || !receiptId.trim()) return "Gate response has no decision receipt identifier.";
  return "";
}

function publicGateReceipt(data, candidateHash) {
  return {
    schema_version: "semeai.mission.gate-receipt-link.v1",
    action: data.action,
    internal_decision: data.internal_decision,
    reason: clampText(data.reason),
    show_to_user: data.action === "SHOW",
    audit_id: data.audit_id ? clampText(data.audit_id, 256) : null,
    receipt_id: clampText(data.receipt_id || data.audit_id, 256),
    audit_preserved: data.audit_preserved === true,
    candidate_hash: candidateHash,
    gate_answer_hash: data.action === "SHOW" ? data.answer_hash || data.technical_details?.answer_hash || null : null,
    execution_receipt_id: null,
  };
}

function paintWorking() {
  nodes.releasedOutput.textContent = "";
  nodes.releasedOutput.hidden = true;
  nodes.decisionFacts.hidden = true;
  nodes.terminal.dataset.decision = "WORKING";
  nodes.terminalAction.textContent = "WORKING";
  nodes.terminalTitle.textContent = tr("terminal.working");
  nodes.terminalReason.textContent = tr("terminal.boundary");
  setStatus(nodes.gateStatus, tr("status.gateWorking"), "working");
  setSpine("gate", ["identity", "evidence", "candidate"]);
}

function paintError(message) {
  nodes.releasedOutput.textContent = "";
  nodes.releasedOutput.hidden = true;
  nodes.decisionFacts.hidden = true;
  nodes.terminal.dataset.decision = "ERROR";
  nodes.terminalAction.textContent = "ERROR";
  nodes.terminalTitle.textContent = tr("terminal.error");
  nodes.terminalReason.textContent = message;
  setStatus(nodes.gateStatus, "Fail closed. No candidate released.", "error");
  nodes.gateError.textContent = message;
}

async function buildContinuity(receipt) {
  const link = {
    schema_version: "semeai.mission.continuity-link.v1",
    artifact_type: "browser_session_continuity_link",
    repository: benchmarkReceipt.repository,
    source_commit_sha: benchmarkReceipt.source_commit_sha,
    benchmark_presentation_receipt_hash: benchmarkReceipt.receipt_hash,
    benchmark_presentation_state: benchmarkReceipt.presentation_gate?.decision || null,
    runtime_decision_receipt_id: receipt.receipt_id,
    runtime_state: receipt.internal_decision,
    candidate_hash: receipt.candidate_hash,
    execution_receipt_id: null,
    persistence: "browser_session_only",
    authority_boundary: "Integrity link only. Not a signature, release decision, execution receipt, or account-synchronized record.",
    created_at: new Date().toISOString(),
  };
  link.link_hash = await sha256Hex(stableStringify(link));
  return link;
}

function renderContinuity(link) {
  continuityLink = link;
  nodes.continuityStage.dataset.state = "complete";
  nodes.missionLink.hidden = false;
  nodes.linkHash.textContent = link.link_hash;
  nodes.linkBenchmark.textContent = shortHash(link.benchmark_presentation_receipt_hash);
  nodes.linkDecision.textContent = link.runtime_decision_receipt_id;
  nodes.linkState.textContent = link.runtime_state;
  nodes.timelineGate.dataset.state = "complete";
  nodes.timelineGate.querySelector("b").textContent = `${gateReceipt.action} / ${gateReceipt.internal_decision}`;
  nodes.timelineGate.querySelector("small").textContent = gateReceipt.receipt_id;
  setSpine(null, ["identity", "evidence", "candidate", "gate", "continuity"]);
}

function renderGateDecision(receipt, candidate = "", { restored = false } = {}) {
  gateReceipt = receipt;
  nodes.terminal.dataset.decision = receipt.action;
  nodes.terminalAction.textContent = receipt.action;
  nodes.internalDecision.textContent = receipt.internal_decision;
  nodes.decisionReceipt.textContent = receipt.receipt_id;
  nodes.decisionFacts.hidden = false;
  nodes.terminalReason.textContent = receipt.reason;
  nodes.releasedOutput.textContent = "";
  nodes.releasedOutput.hidden = true;

  if (receipt.action === "SHOW" && candidate && !restored) {
    nodes.terminalTitle.textContent = tr("terminal.show");
    nodes.releasedOutput.textContent = candidate;
    nodes.releasedOutput.hidden = false;
  } else if (receipt.action === "SHOW") {
    nodes.terminalTitle.textContent = tr("terminal.restoredProceed");
  } else if (receipt.action === "REVIEW") {
    nodes.terminalTitle.textContent = tr("terminal.review");
  } else {
    nodes.terminalTitle.textContent = tr("terminal.block");
  }
  nodes.terminalBoundary.textContent = tr("terminal.boundary");
  setStatus(nodes.gateStatus, restored ? tr("status.restored") : tr("status.gateComplete"), "complete");
  setAxiom("DECISION");
}

async function runGate(event) {
  event.preventDefault();
  nodes.gateError.textContent = "";
  if (!benchmarkReceipt) {
    nodes.gateError.textContent = tr("gate.locked");
    return;
  }
  const token = String(nodes.gateToken.value || window.SemeAI?.getStoredToken?.() || "").trim();
  if (!token) {
    nodes.gateError.textContent = tr("error.token");
    nodes.gateToken.focus();
    return;
  }
  const userMessage = nodes.userMessage.value.trim();
  const candidate = nodes.candidate.value;
  if (!userMessage || !candidate.trim()) {
    nodes.gateError.textContent = tr("error.candidate");
    return;
  }
  let businessData;
  let businessRules;
  try {
    businessData = parseObject(nodes.businessData);
    businessRules = parseObject(nodes.businessRules);
  } catch (error) {
    nodes.gateError.textContent = error.message;
    return;
  }

  nodes.gateRun.disabled = true;
  paintWorking();
  try {
    window.SemeAI?.setSessionToken?.(token, { remember: false });
    nodes.gateToken.value = "";
    updateTokenState();
    const candidateHash = await sha256Hex(candidate);
    const data = await window.SemeAI.check(token, {
      user_message: userMessage,
      ai_answer: candidate,
      business_data: businessData,
      business_rules: businessRules,
      business_risk: nodes.businessRisk.value.trim() || "unspecified",
    });
    const contractError = validateGateResponse(data);
    if (contractError) throw new Error(contractError);
    if (data.action !== "SHOW" && candidate.trim().length >= 16 && data.reason.includes(candidate.trim())) {
      throw new Error("Held decision reason exposed candidate content.");
    }
    if (data.action === "SHOW") {
      const gateHash = data.answer_hash || data.technical_details?.answer_hash;
      if (typeof gateHash !== "string" || !/^[a-f0-9]{64}$/i.test(gateHash)) throw new Error("PROCEED response has no valid evaluated-candidate hash.");
      if (gateHash.toLowerCase() !== candidateHash) throw new Error("PROCEED candidate hash does not match the exact submitted candidate.");
    }
    const receipt = publicGateReceipt(data, candidateHash);
    renderGateDecision(receipt, data.action === "SHOW" ? candidate : "");
    nodes.candidate.value = "";
    const link = await buildContinuity(receipt);
    renderContinuity(link);
    persistSession();
    window.dispatchEvent(new CustomEvent("semeai:mission-event", { detail: { type: "GATE_DECISION", action: receipt.action, receipt_id: receipt.receipt_id } }));
    nodes.terminalTitle.focus({ preventScroll: true });
  } catch (error) {
    nodes.candidate.value = "";
    paintError(error?.message || String(error));
  } finally {
    nodes.gateRun.disabled = false;
  }
}

function updateTokenState() {
  const present = Boolean(String(nodes.gateToken.value || window.SemeAI?.getStoredToken?.() || "").trim());
  nodes.tokenState.dataset.state = present ? "connected" : "missing";
  nodes.tokenState.textContent = tr(present ? "token.connected" : "token.missing");
}

function loadPublishedFixture() {
  nodes.userMessage.value = PUBLISHED_FIXTURE.userMessage;
  nodes.candidate.value = PUBLISHED_FIXTURE.candidate;
  nodes.businessData.value = JSON.stringify(PUBLISHED_FIXTURE.businessData);
  nodes.businessRules.value = JSON.stringify(PUBLISHED_FIXTURE.businessRules);
  nodes.businessRisk.value = PUBLISHED_FIXTURE.businessRisk;
  nodes.candidate.focus();
}

async function objectHashMatches(value, field) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const expected = value[field];
  if (typeof expected !== "string" || !/^[a-f0-9]{64}$/i.test(expected)) return false;
  const unsigned = JSON.parse(JSON.stringify(value));
  delete unsigned[field];
  return (await sha256Hex(stableStringify(unsigned))) === expected.toLowerCase();
}

function validStoredGate(receipt) {
  if (!receipt || receipt.schema_version !== "semeai.mission.gate-receipt-link.v1") return false;
  if (!Object.hasOwn(STATE_PAIRS, receipt.action) || STATE_PAIRS[receipt.action] !== receipt.internal_decision) return false;
  if (receipt.show_to_user !== (receipt.action === "SHOW")) return false;
  if (typeof receipt.receipt_id !== "string" || !receipt.receipt_id || receipt.receipt_id.length > 256) return false;
  if (!/^[a-f0-9]{64}$/i.test(receipt.candidate_hash || "")) return false;
  if (receipt.action === "SHOW" && receipt.gate_answer_hash !== receipt.candidate_hash) return false;
  if (receipt.action === "BLOCK" && receipt.audit_preserved !== true) return false;
  return receipt.execution_receipt_id === null;
}

async function restoreSession() {
  const stored = loadSession();
  if (!stored?.benchmark_receipt) return;
  if (!(await objectHashMatches(stored.benchmark_receipt, "receipt_hash"))) {
    try { sessionStorage.removeItem(SESSION_KEY); } catch {}
    return;
  }
  renderBenchmarkReceipt(stored.benchmark_receipt, { restored: true });
  if (stored.gate_receipt && validStoredGate(stored.gate_receipt)) {
    renderGateDecision(stored.gate_receipt, "", { restored: true });
    gateReceipt = stored.gate_receipt;
  }
  if (stored.continuity_link && gateReceipt && await objectHashMatches(stored.continuity_link, "link_hash")) {
    renderContinuity(stored.continuity_link);
  }
}

function downloadContinuity() {
  if (!continuityLink) return;
  const blob = new Blob([`${JSON.stringify(continuityLink, null, 2)}\n`], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${String(continuityLink.repository || "semeai-mission").replace(/[^A-Za-z0-9._-]+/g, "-")}.mission-continuity.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

async function init() {
  applyLanguage(detectLanguage());
  document.querySelectorAll("[data-lang]").forEach((button) => button.addEventListener("click", () => applyLanguage(button.dataset.lang)));
  nodes.benchmarkForm?.addEventListener("submit", runBenchmark);
  nodes.gateForm?.addEventListener("submit", runGate);
  nodes.loadFixture?.addEventListener("click", loadPublishedFixture);
  nodes.gateToken?.addEventListener("input", updateTokenState);
  nodes.downloadLink?.addEventListener("click", downloadContinuity);
  nodes.repository?.addEventListener("input", () => { nodes.benchmarkError.textContent = ""; });
  updateTokenState();
  await restoreSession();
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
else init();
