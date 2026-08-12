import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = path.resolve(import.meta.dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const json = (file) => JSON.parse(read(file));

const manifest = json("system/data/atlas.json");
const html = read("system/index.html");
const systemCss = read("system/assets/system.css");
const cinematicCss = read("assets/css/cinematic-system.css");
const systemJs = read("system/assets/system.mjs");
const shellJs = read("assets/js/site-shell.js");
const home = read("index.html");

assert.equal(manifest.schema, "semeai.product-world.atlas.v1");
assert.equal(manifest.product_model, "GOVERNED_CONTINUITY_SYSTEM");
assert.deepEqual(manifest.runtime_states, ["PROCEED", "NEEDS_REVIEW", "SILENCE"]);
assert.deepEqual(manifest.presentation_states, ["SHOW", "REVIEW", "BLOCK"]);
assert.deepEqual(manifest.places.map((place) => place.id), ["field", "gate", "evidence", "archive", "private"]);
assert.equal(new Set(manifest.forms.map((form) => form.id)).size, manifest.forms.length);
assert.equal(manifest.forms.length, 10);

const lifecycle = new Set(["PUBLIC_NOW", "PRIVATE_NOW", "LOCAL_VERIFIED", "CANDIDATE_REVIEW", "HELD_FUTURE"]);
manifest.forms.forEach((form) => {
  assert(lifecycle.has(form.lifecycle), `unknown lifecycle ${form.lifecycle}`);
  assert(form.authority_boundary.length > 20, `${form.id} lacks authority boundary`);
  assert(form.non_claim.length > 20, `${form.id} lacks non-claim`);
  assert(form.action.startsWith("/") || form.action.startsWith("https://"), `${form.id} action is not bounded`);
});

assert.equal(manifest.forms.find((form) => form.id === "skill-forge")?.lifecycle, "CANDIDATE_REVIEW");
assert.equal(manifest.forms.find((form) => form.id === "skill-marketplace")?.lifecycle, "HELD_FUTURE");
assert.equal(manifest.forms.find((form) => form.id === "semeai-local")?.lifecycle, "LOCAL_VERIFIED");
assert.equal(manifest.forms.find((form) => form.id === "semeai-local")?.name, "TESSER Local Studio");
assert.equal(manifest.forms.find((form) => form.id === "semeai-local")?.action, "/tesser/");
assert.equal(manifest.forms.find((form) => form.id === "semeai-local")?.authority_boundary.includes("SaC/PoR Gate"), true);
assert.equal(manifest.forms.find((form) => form.id === "mission-control")?.lifecycle, "PRIVATE_NOW");
assert.equal(manifest.forms.find((form) => form.id === "mission-control")?.action, "/account/?next=/mission/");
assert.match(read("tesser/index.html"), /http:\/\/127\.0\.0\.1:8765\//);
assert.match(read("tesser/index.html"), /github\.com\/SemeAIPletinnya\/TESSER/);
assert.doesNotMatch(read("tesser/index.html"), /fetch\(/);
assert.match(read("assets/css/tesser-world.css"), /prefers-reduced-motion/);
assert.match(read("workspace/index.html"), /id="tesser-local"/);
assert.match(read("workspace/index.html"), /http:\/\/127\.0\.0\.1:8765\//);
assert.match(read("workspace/index.html"), /github\.com\/SemeAIPletinnya\/TESSER/);
assert.match(manifest.claim_boundary, /does not create or prove AGI/i);
assert.doesNotMatch(JSON.stringify(manifest), /solves AGI|AGI solved|guarantees safety/i);

const domFormIds = [...html.matchAll(/data-form="([^"]+)"/g)].map((match) => match[1]);
assert.deepEqual(domFormIds.sort(), manifest.forms.map((form) => form.id).sort());
assert.match(html, /<noscript>[\s\S]*Gate Chamber[\s\S]*Evidence Observatory[\s\S]*Private \/ Local World[\s\S]*<\/noscript>/);
assert.match(html, /data-place-chapter="field"/);
assert.match(html, /data-place-chapter="gate"/);
assert.match(html, /data-place-chapter="evidence"/);
assert.match(html, /data-place-chapter="archive"/);
assert.match(html, /data-place-chapter="private"/);
assert.match(html, /assets\/brand\/axiom-witness\.svg/);
assert.match(html, /DOES NOT CREATE OR PROVE AGI/);
assert.doesNotMatch(html, /customer count|live users|memory score|AGI probability/i);

assert.match(systemCss, /prefers-reduced-motion/);
assert.match(systemCss, /@media \(max-width: 620px\)/);
assert.match(systemCss, /min-width: 320px/);
assert.match(systemJs, /fetch\("\/system\/data\/atlas\.json"/);
assert.match(systemJs, /PROCEED\|NEEDS_REVIEW\|SILENCE/);
assert.match(systemJs, /SHOW\|REVIEW\|BLOCK/);

const witnessBlock = cinematicCss.match(/\.axiom-witness__sprite\s*\{[\s\S]*?\n\}/)?.[0] || "";
assert.match(witnessBlock, /axiom-witness\.svg/);
assert.doesNotMatch(witnessBlock, /spritesheet\.webp/);
assert.match(shellJs, /path === "\/system\/"/);
assert.match(shellJs, /href: "\/system\/"/);
assert.match(shellJs, /shell\.nav\.system/);
assert.match(home, /href="\/system\/"/);
assert.match(home, /v2\.field\.systemTitle/);

const genesis = json("genesis/data/eras.json");
const skills = json("skills/data/registry.json");
const benchmark = read("benchmark/index.html");
assert.equal(genesis.eras.length, manifest.inventory_facts.genesis_eras);
assert.equal(skills.counts.candidates, manifest.inventory_facts.skill_candidates);
assert.equal(skills.counts.admitted, manifest.inventory_facts.admitted_skills);
assert.equal((benchmark.match(/data-cinematic-signal/g) || []).length, manifest.inventory_facts.benchmark_signals);

const bookContext = { window: {} };
vm.createContext(bookContext);
vm.runInContext(read("assets/js/book-content.js"), bookContext);
assert.equal(bookContext.window.SEMEAI_ENGINEERING_BOOK.chapters.length, manifest.inventory_facts.engineering_book_chapters);

const fakeDocument = {
  readyState: "complete",
  title: "",
  querySelectorAll: () => [],
  querySelector: () => null,
};
const i18nContext = {
  document: fakeDocument,
  window: {
    SemeAI_I18n: { lang: "en", dict: { en: {}, uk: {}, ru: {} } },
    addEventListener: () => {},
  },
  Object,
};
vm.createContext(i18nContext);
vm.runInContext(read("system/assets/system-i18n.js"), i18nContext);
const copy = i18nContext.window.SemeAI_SystemCopy.copy;
const keys = [...html.matchAll(/data-system-copy="([^"]+)"/g)].map((match) => match[1]);
["en", "uk", "ru"].forEach((lang) => keys.forEach((key) => assert(copy[lang][key], `${lang} missing ${key}`)));

console.log("Product world contract: PASS");
