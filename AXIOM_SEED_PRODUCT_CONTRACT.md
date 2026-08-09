# Axiom Seed product contract v0.1

## Product identity

Axiom Seed is a downloadable, local-first repository companion available from the authenticated SemeAI Workspace. It gives a repository an embodied continuity surface without turning Axiom into an authorization or release authority.

## Runtime boundary

- Node.js 20 or newer.
- Binds to `127.0.0.1` only.
- Invokes local Git and consumes metadata plus tracked path names; Axiom Seed does not parse, retain, or transmit source-file contents. Git itself may read working-tree files while computing status.
- Does not upload repository data.
- Does not contain credentials, provider secrets, Supabase tokens, service-role keys, cookies, or private workspace data.
- Keeps imported receipts and generated candidates in memory only; restart clears them.
- Makes no external network call by default.

## Observable state model

| State | Observable cause | Meaning |
| --- | --- | --- |
| `IDLE` | valid repository attached, no active operation | witness present |
| `ATTENTIVE` | repository has uncommitted tracked changes | continuity requires attention; not a Gate decision |
| `RUNNING` | a bounded scan, receipt validation, or local generation is active | work is in progress |
| `REVIEW` | a verified Benchmark presentation receipt carries `REVIEW` | the presentation result remains held for review |
| `FAILED` | repository, receipt, or local-provider operation failed | operation failed; no evidence is fabricated |

The state model is presence metadata only. It cannot grant access, admit evidence, or release output.

## Repository observation contract

The local scanner may report:

- repository root display name;
- current branch and HEAD SHA;
- commit timestamp and bounded recent SHA chronology;
- clean/dirty counts without exposing changed file names;
- tracked-file count;
- extension/language distribution derived from tracked path names;
- presence of common manifests, tests, CI, and documentation paths;
- sanitized remote host and repository slug.

It must not infer implementation quality, correctness, security, or release readiness from these signals.

## Benchmark receipt contract

- A score is shown only after importing a real `semeai.repository-evidence.presentation-receipt.v1` JSON artifact.
- The runtime recomputes the receipt SHA-256 over the canonical payload without `receipt_hash`.
- Repository identity and source commit are displayed with the receipt.
- The receipt's `presentation_gate` is explicitly described as the Benchmark display boundary, not SaC/PoR release authority.
- Invalid or mismatched receipts are rejected; no fallback score is generated.

## Local provider contract

- Ollama support is disabled by default and must be explicitly enabled at launch.
- The only permitted provider origin is `http://127.0.0.1:11434`.
- The provider receives the user's question and a bounded metadata summary. Raw repository files are never included in the provider request.
- Provider text is always labelled `LOCAL CANDIDATE / NOT RELEASED`.
- A provider response cannot alter repository evidence, a receipt, a Gate decision, or user-visible released output.

## Authority separation

- Identity answers who entered the hosted private Workspace.
- PostgreSQL RLS controls hosted private authorization.
- Axiom witnesses repository continuity.
- Benchmark produces bounded repository-evidence presentation receipts.
- Gate / SaC / PoR remain the only release authority in their governed runtime.

Axiom Seed is not authentication, authorization, admin, Benchmark, Gate, SaC, or PoR authority.

## Distribution contract

The ZIP is a client artifact with no user-specific content. The authenticated Workspace is its discovery and download surface. Because the current site is static GitHub Pages, the binary itself must not be described as access-controlled; there is no fake signed-download claim. A future private binary entitlement requires a separate admitted storage/signing backend.
