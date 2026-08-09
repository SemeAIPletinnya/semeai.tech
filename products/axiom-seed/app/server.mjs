import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inspectRepository, publicSummary, resolveRepository } from "./repository.mjs";
import { validateBenchmarkReceipt } from "./receipt.mjs";
import { generateLocalCandidate } from "./ollama.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_ROOT = path.resolve(HERE, "..", "public");
const HOST = "127.0.0.1";
const BODY_LIMIT = 1024 * 1024;
const MIME = Object.freeze({
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
});

function argument(name, fallback = "") {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] || fallback : fallback;
}

function safePort(value) {
  const port = Number(value || 4317);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error("Port must be between 1024 and 65535.");
  return port;
}

function securityHeaders(contentType) {
  return {
    "Cache-Control": "no-store",
    "Content-Security-Policy": "default-src 'self'; connect-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'",
    "Content-Type": contentType,
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=()",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
  };
}

function json(response, status, body) {
  response.writeHead(status, securityHeaders("application/json; charset=utf-8"));
  response.end(`${JSON.stringify(body)}\n`);
}

async function bodyJson(request) {
  const chunks = [];
  let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length > BODY_LIMIT) throw new Error("Request exceeds the 1 MiB local safety limit.");
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

function sameOrigin(request, origin) {
  return request.headers.origin === origin && String(request.headers["content-type"] || "").toLowerCase().startsWith("application/json");
}

function semanticState(observation, receipt, operation, failed) {
  if (operation) return "RUNNING";
  if (failed) return "FAILED";
  if (receipt?.decision === "REVIEW") return "REVIEW";
  if (observation && !observation.workingTree.clean) return "ATTENTIVE";
  return "IDLE";
}

const port = safePort(argument("--port", process.env.AXIOM_SEED_PORT));
const root = resolveRepository(argument("--repo", process.env.AXIOM_SEED_REPOSITORY));
const providerEnabled = process.env.AXIOM_OLLAMA_ENABLED === "1";
const providerModel = String(process.env.AXIOM_OLLAMA_MODEL || "qwen3:8b").trim().slice(0, 120);
const origin = `http://${HOST}:${port}`;
let observation = inspectRepository(root);
let receipt = null;
let operation = "";
let lastError = "";

function statusPayload() {
  return {
    product: "Axiom Seed",
    version: "0.1.0",
    state: semanticState(observation, receipt, operation, lastError),
    operation: operation || null,
    observation: publicSummary(observation),
    benchmarkReceipt: receipt,
    localProvider: { enabled: providerEnabled, model: providerEnabled ? providerModel : null, origin: providerEnabled ? "127.0.0.1" : null },
    boundary: {
      repositoryContentIngested: false,
      uploaded: false,
      persistentMemory: false,
      releaseAuthority: false,
      statement: "Axiom witnesses continuity. Gate controls release.",
    },
  };
}

async function api(request, response, pathname) {
  if (request.method === "GET" && pathname === "/api/status") return json(response, 200, statusPayload());
  if (request.method !== "POST") return json(response, 405, { error: "Method not allowed." });
  if (!sameOrigin(request, origin)) return json(response, 403, { error: "Local same-origin JSON request required." });
  try {
    if (pathname === "/api/inspect") {
      operation = "OBSERVING_REPOSITORY";
      lastError = "";
      observation = inspectRepository(root);
      operation = "";
      return json(response, 200, statusPayload());
    }
    if (pathname === "/api/receipt") {
      operation = "VERIFYING_RECEIPT";
      lastError = "";
      const payload = await bodyJson(request);
      receipt = validateBenchmarkReceipt(payload.receipt, observation.repository);
      operation = "";
      return json(response, 200, statusPayload());
    }
    if (pathname === "/api/ask") {
      if (!providerEnabled) return json(response, 409, { error: "Local provider is disabled. Relaunch with AXIOM_OLLAMA_ENABLED=1." });
      const payload = await bodyJson(request);
      const question = String(payload.question || "").trim();
      if (!question || question.length > 500) return json(response, 400, { error: "Question must contain 1 to 500 characters." });
      operation = "GENERATING_CANDIDATE";
      lastError = "";
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 45_000);
      try {
        const candidate = await generateLocalCandidate({
          question,
          observation: publicSummary(observation),
          model: providerModel,
          signal: controller.signal,
        });
        operation = "";
        return json(response, 200, {
          label: "LOCAL CANDIDATE / NOT RELEASED",
          candidate,
          gateEvaluated: false,
          persisted: false,
        });
      } finally {
        clearTimeout(timer);
      }
    }
    return json(response, 404, { error: "Local API route not found." });
  } catch (error) {
    operation = "";
    lastError = error instanceof Error ? error.message : "Local operation failed.";
    return json(response, 400, { error: lastError, state: "FAILED" });
  }
}

function staticFile(response, pathname) {
  const relative = pathname === "/" ? "index.html" : decodeURIComponent(pathname).replace(/^\/+/, "");
  const file = path.resolve(PUBLIC_ROOT, relative);
  if (file !== PUBLIC_ROOT && !file.startsWith(`${PUBLIC_ROOT}${path.sep}`)) return json(response, 404, { error: "Not found." });
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return json(response, 404, { error: "Not found." });
  const type = MIME[path.extname(file).toLowerCase()] || "application/octet-stream";
  response.writeHead(200, securityHeaders(type));
  fs.createReadStream(file).pipe(response);
}

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url || "/", origin);
    if (url.pathname.startsWith("/api/")) return await api(request, response, url.pathname);
    if (request.method !== "GET" && request.method !== "HEAD") return json(response, 405, { error: "Method not allowed." });
    return staticFile(response, url.pathname);
  } catch {
    return json(response, 400, { error: "Malformed local request." });
  }
});

server.on("error", (error) => {
  console.error(`Axiom Seed could not start: ${error.message}`);
  process.exitCode = 1;
});

server.listen(port, HOST, () => {
  console.log("Axiom Seed is listening locally.");
  console.log(`Open: ${origin}`);
  console.log(`Repository: ${observation.repository.name} @ ${observation.repository.head.slice(0, 12)}`);
  console.log(`Ollama candidate provider: ${providerEnabled ? `enabled (${providerModel})` : "disabled"}`);
  console.log("No repository content is uploaded. Axiom is witness only; Gate remains release authority.");
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
