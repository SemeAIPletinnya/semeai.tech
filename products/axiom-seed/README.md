# Axiom Seed 0.1

A local repository companion for SemeAI. Axiom Seed observes bounded Git metadata, visualizes continuity, validates real SemeAI Benchmark receipts, and can optionally ask a local Ollama model for an explicitly unreleased candidate explanation.

## Start on Windows

1. Install [Node.js 20 or newer](https://nodejs.org/).
2. Extract the ZIP.
3. Run `start-axiom-seed.cmd`.
4. Paste the full path to a local Git repository.
5. Open the printed local URL, normally `http://127.0.0.1:4317`.

Or run directly:

```powershell
node app/server.mjs --repo "D:\path\to\repository"
```

The server refuses non-loopback binding.

## Optional local AI candidate

Ollama is disabled by default. To enable it for one launch:

```powershell
$env:AXIOM_OLLAMA_ENABLED = "1"
$env:AXIOM_OLLAMA_MODEL = "qwen3:8b"
node app/server.mjs --repo "D:\path\to\repository"
```

Only a bounded repository metadata summary and your question are sent to `http://127.0.0.1:11434`. Raw repository files are not included in that request. The response remains `LOCAL CANDIDATE / NOT RELEASED`.

## Real Benchmark evidence

Run the real SemeAI Benchmark at `https://semeai.tech/benchmark/`, download its repository evidence receipt, then import the JSON inside Axiom Seed. The local runtime validates its schema and SHA-256 before showing a score. It never creates a replacement or placeholder score.

## Boundaries

- local loopback only;
- no cloud upload;
- no durable memory;
- no credentials;
- no source-file content parsing, persistence, or provider ingestion (local Git may read working-tree files to calculate status);
- no release, authentication, RLS, admin, Gate, SaC, or PoR authority.

Axiom witnesses continuity. Gate controls release.
