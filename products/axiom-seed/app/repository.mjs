import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const MAX_OUTPUT = 8 * 1024 * 1024;
const MAX_TRACKED_PATHS = 250_000;
const LANGUAGE_BY_EXTENSION = Object.freeze({
  ".js": "JavaScript", ".mjs": "JavaScript", ".cjs": "JavaScript",
  ".ts": "TypeScript", ".tsx": "TypeScript", ".jsx": "JavaScript",
  ".py": "Python", ".rs": "Rust", ".go": "Go", ".java": "Java",
  ".kt": "Kotlin", ".kts": "Kotlin", ".swift": "Swift", ".cs": "C#",
  ".c": "C", ".h": "C/C++", ".cc": "C++", ".cpp": "C++", ".hpp": "C++",
  ".rb": "Ruby", ".php": "PHP", ".scala": "Scala", ".lua": "Lua",
  ".html": "HTML", ".css": "CSS", ".scss": "CSS", ".vue": "Vue", ".svelte": "Svelte",
  ".sh": "Shell", ".ps1": "PowerShell", ".sql": "SQL", ".sol": "Solidity",
});

function git(root, args, options = {}) {
  const result = spawnSync("git", args, {
    cwd: root,
    encoding: options.encoding || "utf8",
    maxBuffer: MAX_OUTPUT,
    windowsHide: true,
    shell: false,
  });
  if (result.error) throw new Error(`Git could not run: ${result.error.message}`);
  if (result.status !== 0) {
    const detail = String(result.stderr || "").trim().split(/\r?\n/)[0];
    throw new Error(detail || `Git exited with code ${result.status}`);
  }
  return result.stdout;
}

function sanitizeRemote(raw) {
  const value = String(raw || "").trim();
  if (!value) return null;
  const ssh = value.match(/^(?:ssh:\/\/)?git@([^/:]+)[:/]([^/]+)\/(.+?)(?:\.git)?$/i);
  if (ssh) return { host: ssh[1].toLowerCase(), repository: `${ssh[2]}/${ssh[3].replace(/\.git$/i, "")}` };
  try {
    const parsed = new URL(value);
    const parts = parsed.pathname.replace(/^\/+|\/+$/g, "").replace(/\.git$/i, "").split("/");
    return {
      host: parsed.hostname.toLowerCase(),
      repository: parts.length >= 2 ? `${parts.at(-2)}/${parts.at(-1)}` : parts[0] || null,
    };
  } catch {
    return { host: "local-or-unknown", repository: null };
  }
}

function compactLanguages(paths) {
  const counts = new Map();
  for (const trackedPath of paths) {
    const language = LANGUAGE_BY_EXTENSION[path.extname(trackedPath).toLowerCase()];
    if (language) counts.set(language, (counts.get(language) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([name, files]) => ({ name, files }));
}

function pathSignals(paths) {
  const normalized = paths.map((value) => value.replaceAll("\\", "/").toLowerCase());
  const includes = (predicate) => normalized.some(predicate);
  return {
    manifest: includes((value) => /(^|\/)(package\.json|pyproject\.toml|cargo\.toml|go\.mod|pom\.xml|build\.gradle(?:\.kts)?)$/.test(value)),
    tests: includes((value) => /(^|\/)(test|tests|spec|specs)(\/|$)|\.(test|spec)\.[^/]+$/.test(value)),
    ci: includes((value) => value.startsWith(".github/workflows/") || value === ".gitlab-ci.yml"),
    docs: includes((value) => /(^|\/)(readme(?:\.[^/]+)?|docs\/|documentation\/)/.test(value)),
    benchmark: includes((value) => /(^|\/)(benchmarks?|evals?)(\/|$)/.test(value)),
  };
}

function statusCounts(porcelain) {
  const lines = String(porcelain || "").split(/\r?\n/).filter(Boolean);
  const result = { changed: lines.length, staged: 0, unstaged: 0, untracked: 0 };
  for (const line of lines) {
    const x = line[0] || " ";
    const y = line[1] || " ";
    if (x === "?" && y === "?") result.untracked += 1;
    else {
      if (x !== " ") result.staged += 1;
      if (y !== " ") result.unstaged += 1;
    }
  }
  return result;
}

export function resolveRepository(input) {
  if (!input) throw new Error("A repository path is required. Use --repo <path>.");
  const root = path.resolve(String(input).replace(/^"|"$/g, ""));
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) throw new Error("The repository path is not a directory.");
  const top = String(git(root, ["rev-parse", "--show-toplevel"])).trim();
  return fs.realpathSync(top);
}

export function inspectRepository(root) {
  const branchRaw = String(git(root, ["branch", "--show-current"])).trim();
  const head = String(git(root, ["rev-parse", "HEAD"])).trim();
  const commitTime = String(git(root, ["show", "-s", "--format=%cI", "HEAD"])).trim();
  const recent = String(git(root, ["log", "-5", "--format=%H%x09%cI"])).trim().split(/\r?\n/).filter(Boolean).map((line) => {
    const [sha, timestamp] = line.split("\t");
    return { sha, timestamp };
  });
  const trackedRaw = git(root, ["ls-files", "-z"]);
  const tracked = String(trackedRaw).split("\0").filter(Boolean);
  if (tracked.length > MAX_TRACKED_PATHS) throw new Error(`Repository exceeds the ${MAX_TRACKED_PATHS.toLocaleString()} tracked-path safety limit.`);
  let remote = null;
  try { remote = sanitizeRemote(git(root, ["remote", "get-url", "origin"])); } catch { remote = null; }
  const status = statusCounts(git(root, ["status", "--porcelain=v1", "--untracked-files=normal"]));
  return {
    schema: "semeai.axiom-seed.repository-observation.v0.1",
    observedAt: new Date().toISOString(),
    repository: {
      name: path.basename(root),
      branch: branchRaw || "DETACHED",
      head,
      commitTime,
      remote,
    },
    continuity: { recent },
    workingTree: { ...status, clean: status.changed === 0 },
    trackedFiles: tracked.length,
    languages: compactLanguages(tracked),
    signals: pathSignals(tracked),
    boundary: {
      sourceContentsIngested: false,
      uploaded: false,
      authority: "WITNESS_ONLY",
    },
  };
}

export function publicSummary(observation) {
  return {
    repository: observation.repository,
    continuity: observation.continuity,
    workingTree: observation.workingTree,
    trackedFiles: observation.trackedFiles,
    languages: observation.languages,
    signals: observation.signals,
    observedAt: observation.observedAt,
  };
}
