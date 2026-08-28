import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (...parts) => fs.readFileSync(path.join(ROOT, ...parts), "utf8");

const account = read("account", "index.html");
const workspace = read("workspace", "index.html");
const crm = read("crm", "index.html");
const runtime = read("assets", "js", "identity-app.mjs");
const privateWorldRuntime = read("assets", "js", "private-world.mjs");
const privateWorldCss = read("assets", "css", "private-world.css");
const axiomWitness = read("assets", "brand", "axiom-witness.svg");
const config = read("assets", "js", "identity-config.js");
const migration = read("supabase", "migrations", "202608080001_identity_foundation_v1.sql");
const earlyAccessMigration = read("supabase", "migrations", "202608280001_early_access_v1.sql");
const worlds = read("worlds", "index.html");
const worldCatalog = JSON.parse(read("assets", "data", "repository-worlds.json"));
const packageJson = JSON.parse(read("package.json"));

assert.match(account, /data-identity-provider="google"/);
assert.match(account, /data-identity-provider="github"/);
assert.doesNotMatch(account, /type="password"|account-register-form|email\/password/i);
assert.match(account, /identity-config\.js/);
assert.match(account, /identity-app\.mjs/);
assert.match(account, /private-world\.css/);
assert.match(account, /private-world\.mjs/);
assert.match(account, /axiom-witness\.svg/);
assert.match(account, /https:\/\/\*\.supabase\.co/);

assert.match(workspace, /id="workspace-private"[^>]*hidden/);
assert.match(workspace, /No private history yet/i);
assert.match(workspace, /No example activity has been fabricated/i);
assert.match(workspace, /private-world\.css/);
assert.match(workspace, /private-world\.mjs/);
assert.match(workspace, /axiom-witness\.svg/);
assert.match(workspace, /workspace-seed-title/);
assert.match(workspace, /href="\/downloads\/axiom-seed-windows\.zip"/);
assert.match(workspace, /READ-ONLY V1/);
assert.match(workspace, /WITNESS ONLY/);
assert.match(workspace, /id="early-access"/);
assert.match(workspace, /data-early-access-product="narthex-repository-worlds"/);
assert.match(workspace, /BUILD DELIVERY/);
assert.match(workspace, /NOT CONNECTED/);
assert.doesNotMatch(workspace, /data-private-record|sample receipt/i);
assert.match(crm, /id="crm-private"[^>]*hidden/);
assert.match(crm, /OWNER-ONLY CRM/);
assert.match(crm, /id="crm-access-rows"/);
assert.match(crm, /Approval creates a separate product entitlement/);
assert.doesNotMatch(crm, /data-semeai-nav|href="\/crm\/"/);

assert.match(runtime, /flowType:\s*"pkce"/);
assert.match(runtime, /storage:\s*window\.sessionStorage/);
assert.match(runtime, /auth\.getSession\(\)/);
assert.match(runtime, /auth\.getUser\(\)/);
assert.match(runtime, /signInWithOAuth/);
assert.match(runtime, /provider !== "google" && provider !== "github"/);
assert.match(runtime, /safeNextPath/);
assert.match(runtime, /ALLOWED_PRIVATE_ROUTES/);
assert.match(runtime, /window\.top !== window\.self/);
assert.match(runtime, /admin_memberships/);
assert.match(runtime, /request_early_access/);
assert.match(runtime, /set_early_access_decision/);
assert.match(runtime, /early_access_requests/);
assert.match(runtime, /product_entitlements/);
assert.doesNotMatch(runtime, /from\("early_access_requests"\)\.insert|from\("product_entitlements"\)\.(insert|update|delete)/);
assert.ok(runtime.indexOf("const membership = await") < runtime.indexOf("const [registrationResult"), "CRM membership must be checked before registration and access queries");
assert.doesNotMatch(runtime, /service[_-]?role|provider_token|provider_refresh_token|localStorage/i);
assert.match(privateWorldRuntime, /prefers-reduced-motion/);
assert.match(privateWorldRuntime, /MutationObserver/);
assert.match(privateWorldRuntime, /seedFrameTimer/);
assert.doesNotMatch(privateWorldRuntime, /fetch\(|XMLHttpRequest|WebSocket|service[_-]?role|provider_token|access_token/i);
assert.match(privateWorldCss, /prefers-reduced-motion:\s*reduce/);
assert.match(privateWorldCss, /--private-cyan:\s*#68d9dc/);
assert.match(privateWorldCss, /--private-gold:\s*#c9a765/);
assert.match(axiomWitness, /Axiom witness silhouette/);
assert.doesNotMatch(axiomWitness, /script|foreignObject|magenta|#f0f|weapon/i);

assert.match(config, /supabaseUrl:\s*"https:\/\/zzeekfnppjphsvsxcvmg\.supabase\.co"/);
assert.match(config, /supabasePublishableKey:\s*"sb_publishable_[A-Za-z0-9_-]{20,}"/);
assert.match(config, /enabled:\s*true/);
assert.doesNotMatch(config, /sb_secret_[A-Za-z0-9_-]+|eyJ[A-Za-z0-9_-]{30,}/i);

for (const table of ["profiles", "linked_identities", "registrations", "admin_memberships"]) {
  assert.match(migration, new RegExp(`alter table public\\.${table} enable row level security`, "i"));
}
assert.match(migration, /registrations_owner_select/);
assert.match(migration, /registrations_owner_update/);
assert.match(migration, /private\.is_semeai_admin\(\)/);
assert.match(migration, /memberships_select_self/);
assert.match(migration, /revoke all on public\.profiles[\s\S]+from anon/i);
assert.match(migration, /grant update \(lifecycle_status, owner_note\) on public\.registrations to authenticated/i);
assert.doesNotMatch(migration, /grant (insert|delete)[\s\S]+registrations[\s\S]+authenticated/i);
assert.match(migration, /auth\.users/);
assert.match(migration, /auth\.identities/);
assert.match(migration, /provider in \('google', 'github'\)/);

for (const table of ["early_access_requests", "product_entitlements"]) {
  assert.match(earlyAccessMigration, new RegExp(`alter table public\\.${table} enable row level security`, "i"));
  assert.match(earlyAccessMigration, new RegExp(`revoke all on public\\.${table} from public, anon, authenticated`, "i"));
  assert.match(earlyAccessMigration, new RegExp(`grant select on public\\.${table} to authenticated`, "i"));
}
assert.match(earlyAccessMigration, /create or replace function public\.request_early_access/);
assert.match(earlyAccessMigration, /create or replace function public\.set_early_access_decision/);
assert.match(earlyAccessMigration, /security definer/g);
assert.match(earlyAccessMigration, /caller_id := \(select auth\.uid\(\)\)/);
assert.match(earlyAccessMigration, /not \(select private\.is_semeai_admin\(\)\)/);
assert.match(earlyAccessMigration, /product_key in \('narthex-repository-worlds'\)/);
assert.match(earlyAccessMigration, /from public\.registrations registration/);
assert.doesNotMatch(earlyAccessMigration, /grant (insert|update|delete) on public\.(early_access_requests|product_entitlements) to authenticated/i);
assert.doesNotMatch(earlyAccessMigration, /service[_-]?role|provider_token|provider_refresh_token|access_token|sb_secret/i);

assert.match(worlds, /NARTHEX/);
assert.match(worlds, /KYIROSA/);
assert.match(worlds, /SIRKATAL/);
assert.match(worlds, /BUILD DISTRIBUTION HELD/);
assert.doesNotMatch(worlds, /download[^<]*(game|narthex).*\.zip/i);
assert.equal(worldCatalog.schema_version, "semeai.repository-worlds.v0.1");
assert.deepEqual(worldCatalog.ecosystem, {
  declared_repositories: 22,
  pinned_repositories: 21,
  empty_repositories: 1,
  playable_products: 1,
});
assert.equal(worldCatalog.product.product_key, "narthex-repository-worlds");
assert.equal(worldCatalog.product.distribution, "HELD_NO_ADMITTED_BUILD");

assert.equal(packageJson.dependencies["@supabase/supabase-js"], "2.112.2");
assert.match(packageJson.scripts["test:axiom-seed"], /products\/axiom-seed/);
assert.match(packageJson.scripts["test:identity"], /identity-foundation\.test\.mjs/);
assert.ok(fs.statSync(path.join(ROOT, "assets", "js", "supabase-browser.mjs")).size > 100_000);
assert.ok(fs.statSync(path.join(ROOT, "downloads", "axiom-seed-windows.zip")).size > 1_000_000);

console.log("Identity foundation static/security contracts passed.");
