# D drive product-signal audit

Date: 2026-08-09
Method: read-only filesystem metadata inventory, Steam application manifests, repository markers, and the already-authorized SemeAI/Axiom reference material. Save files, account databases, credentials, browser state, tokens, and private game content were not opened.

## Scope inspected

- Every reachable top-level directory on `D:\` was included in the recursive metadata inventory.
- `D:\SteamLibrary` was inventoried through Steam application manifests and directory metadata.
- SemeAI repositories, archives, visual references, prior prototype artifacts, and Axiom product documents were located and classified.
- `D:\System Volume Information` was not readable and was neither bypassed nor modified.
- `D:\SemeAi\silence-as-control` was identified as protected authority and was not modified.

## Product signals

The installed library clusters around persistent narrative worlds, systemic strategy, authored companions, modding, workshops, and long-lived progression. The local SemeAI material adds a stronger requirement: provenance, inspectable evidence, bounded authority, and history that is admitted rather than invented.

The useful synthesis is therefore not a generic assistant or decorative Tamagotchi. It is a repository-born companion whose visible state changes only because something observable changed:

- a repository was attached;
- a real Git commit exists;
- the working tree changed;
- a real Benchmark presentation receipt was imported and verified;
- an explicitly enabled local provider produced an untrusted candidate.

## Design consequences

- **World, not widget:** the companion occupies a quiet spatial environment rather than a chat bubble.
- **Continuity, not XP:** progress is repository continuity and evidence depth, not invented points or an approval bar.
- **Embodiment, not mascot authority:** Axiom can be expressive and alive while remaining a witness.
- **Local-first:** the repository path stays on the operator's machine. The first release binds only to loopback.
- **Evidence before claims:** no Benchmark score appears without a valid imported receipt.
- **Candidate before release:** local provider text is labelled candidate output and is never represented as a released answer.

## Deliberately excluded

- No installed-game names, save state, play time, personal files, or account information are shipped in the product.
- No game art, character design, UI chrome, textures, or proprietary assets are copied.
- No Steam, Rockstar, Wargaming, browser, GitHub, Supabase, or other credentials are accessed.
- No private repository contents are uploaded or sent to SemeAI.
- No durable memory is claimed or enabled.

## Admission thesis

`Axiom Seed` is admitted only as a local repository companion and continuity witness. It may inspect bounded repository metadata, validate an existing SemeAI Benchmark receipt, and optionally ask a loopback Ollama provider for a candidate explanation. Gate, SaC, PoR, authentication, RLS, and admin authorization remain separate authorities.
