const PLACE_ORDER = ["field", "gate", "evidence", "archive", "private"];
const REQUIRED_FORMS = [
  "gate-pilot",
  "repository-benchmark",
  "private-workspace",
  "axiom-seed",
  "semeai-local",
  "continuity-library",
  "axiom-interface",
  "skill-forge",
  "skill-marketplace",
];
const LIFECYCLES = new Set([
  "PUBLIC_NOW",
  "PRIVATE_NOW",
  "LOCAL_VERIFIED",
  "CANDIDATE_REVIEW",
  "HELD_FUTURE",
]);

const root = document.documentElement;
const stage = document.querySelector("[data-atlas-stage]");
const chapters = [...document.querySelectorAll("[data-place-chapter]")];
const buttons = [...document.querySelectorAll("[data-place-button]")];
const position = document.querySelector("[data-atlas-position]");
const axiomState = document.querySelector("[data-axiom-atlas-state]");
const axiomMessage = document.querySelector(".atlas-axiom small");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let manifest = null;
let activePlace = "field";
let pointerFrame = 0;

function text(key, fallback) {
  const table = window.SemeAI_SystemCopy?.copy?.[window.SemeAI_I18n?.lang || "en"];
  return table?.[key] || fallback;
}

function validateManifest(value) {
  if (!value || value.schema !== "semeai.product-world.atlas.v1") throw new Error("Unexpected System Atlas schema");
  if (value.product_model !== "GOVERNED_CONTINUITY_SYSTEM") throw new Error("Unexpected product model");
  if (!Array.isArray(value.places) || value.places.length !== PLACE_ORDER.length) throw new Error("System place inventory is incomplete");
  if (value.places.some((place, index) => place.id !== PLACE_ORDER[index])) throw new Error("System place order drifted");
  if (!Array.isArray(value.forms) || value.forms.length !== REQUIRED_FORMS.length) throw new Error("Product form inventory is incomplete");
  const formIds = new Set(value.forms.map((form) => form.id));
  if (REQUIRED_FORMS.some((id) => !formIds.has(id))) throw new Error("Required product form is missing");
  if (value.forms.some((form) => !LIFECYCLES.has(form.lifecycle))) throw new Error("Unknown product lifecycle");
  if (value.runtime_states?.join("|") !== "PROCEED|NEEDS_REVIEW|SILENCE") throw new Error("Runtime authority states drifted");
  if (value.presentation_states?.join("|") !== "SHOW|REVIEW|BLOCK") throw new Error("Presentation states drifted");
  return value;
}

async function loadManifest() {
  try {
    const response = await fetch("/system/data/atlas.json", { credentials: "same-origin", cache: "no-store" });
    if (!response.ok) throw new Error(`System Atlas manifest returned ${response.status}`);
    manifest = validateManifest(await response.json());
    const byId = new Map(manifest.forms.map((form) => [form.id, form]));
    document.querySelectorAll("[data-form]").forEach((row) => {
      const form = byId.get(row.dataset.form);
      if (!form) throw new Error(`Missing manifest form ${row.dataset.form}`);
      row.dataset.contractLifecycle = form.lifecycle;
      const visibleLifecycle = row.querySelector("[data-lifecycle]")?.dataset.lifecycle;
      if (visibleLifecycle !== form.lifecycle) throw new Error(`Lifecycle mismatch for ${form.id}`);
    });
    root.dataset.atlasManifest = "verified";
    root.dataset.atlasBaseline = manifest.production_baseline.slice(0, 12);
  } catch (error) {
    root.dataset.atlasManifest = "failed";
    root.dataset.atlasError = error instanceof Error ? error.message : "manifest unavailable";
  }
}

function placeName(id) {
  const fallback = manifest?.places?.find((place) => place.id === id)?.name || id;
  const short = document.querySelector(`[data-place-button="${id}"] strong`)?.textContent?.trim();
  return short || fallback;
}

function applyAxiomCopy(id) {
  if (axiomState) axiomState.textContent = id === "gate" ? "DECISION WITNESS" : id === "evidence" ? "EVIDENCE WITNESS" : id === "archive" ? "LINEAGE WITNESS" : id === "private" ? "CONTINUITY WITNESS" : "WITNESS";
  if (axiomMessage) axiomMessage.textContent = text(`axiom.${id}`, text("axiom.field", "Witnessing the public threshold. No authority."));
}

function setActivePlace(id, { announce = true } = {}) {
  if (!PLACE_ORDER.includes(id)) return;
  activePlace = id;
  root.dataset.systemPlace = id;
  const index = PLACE_ORDER.indexOf(id);
  root.style.setProperty("--trace-offset", String([520, 390, 270, 130, 0][index]));
  buttons.forEach((button) => {
    const active = button.dataset.placeButton === id;
    button.classList.toggle("is-active", active);
    if (active) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  });
  chapters.forEach((chapter) => chapter.classList.toggle("is-active", chapter.dataset.placeChapter === id));
  if (position) position.textContent = `${String(index + 1).padStart(2, "0")} / ${placeName(id).toUpperCase()}`;
  applyAxiomCopy(id);
  if (announce) {
    window.dispatchEvent(new CustomEvent("semeai:system-place", { detail: { place: id, index } }));
  }
}

function observeChapters() {
  if (!("IntersectionObserver" in window)) {
    chapters.forEach((chapter) => chapter.classList.add("is-active"));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) setActivePlace(visible.target.dataset.placeChapter);
  }, { rootMargin: "-34% 0px -44% 0px", threshold: [0, .1, .25, .5] });
  chapters.forEach((chapter) => observer.observe(chapter));
}

function wirePlaceButtons() {
  buttons.forEach((button) => button.addEventListener("click", () => {
    const id = button.dataset.placeButton;
    const target = document.querySelector(`[data-place-chapter="${id}"]`);
    if (!target) return;
    setActivePlace(id);
    target.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "center" });
  }));
}

function wireParallax() {
  if (!stage || reducedMotion.matches) return;
  stage.addEventListener("pointermove", (event) => {
    const bounds = stage.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width - .5) * 2;
    const y = ((event.clientY - bounds.top) / bounds.height - .5) * 2;
    cancelAnimationFrame(pointerFrame);
    pointerFrame = requestAnimationFrame(() => {
      root.style.setProperty("--world-x", x.toFixed(3));
      root.style.setProperty("--world-y", y.toFixed(3));
    });
  }, { passive: true });
  stage.addEventListener("pointerleave", () => {
    root.style.setProperty("--world-x", "0");
    root.style.setProperty("--world-y", "0");
  });
}

function onLanguage() {
  window.requestAnimationFrame(() => {
    if (position) position.textContent = `${String(PLACE_ORDER.indexOf(activePlace) + 1).padStart(2, "0")} / ${placeName(activePlace).toUpperCase()}`;
    applyAxiomCopy(activePlace);
  });
}

async function boot() {
  await loadManifest();
  setActivePlace("field", { announce: false });
  wirePlaceButtons();
  observeChapters();
  wireParallax();
  window.addEventListener("semeai:lang", onLanguage);
  root.dataset.atlasReady = "true";
}

boot();
