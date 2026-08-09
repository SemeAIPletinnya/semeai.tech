# Mission Control V1 — rendered and contract evidence

Date: 2026-08-09<br>
Production baseline: `24f53bed0fc4e05017afd8b7105a965bc5a5a035`

## What is implemented

`/mission/` is an authenticated orchestration surface joining:

1. the existing real seven-signal Repository Evidence Benchmark engine;
2. an explicit exact pre-Gate candidate and policy binding;
3. the existing authenticated production Gate API;
4. a whitelisted decision-receipt view;
5. a browser-session continuity link between the Benchmark presentation receipt and runtime decision receipt.

Mission Control does not replace either engine. It does not create an execution receipt, synchronize Mission history to an account, or grant Axiom authority.

## Automated verified

`npm run test:mission` verifies:

- unauthenticated redirect to the real Supabase identity boundary;
- real production code path selection for `SemeAIBenchmarkCore` and `SemeAI.check`;
- Benchmark Presentation Gate separation from SaC/PoR runtime states;
- exact candidate SHA-256 verification before `SHOW / PROCEED` rendering;
- no candidate result, storage, or continuity leakage for `REVIEW / NEEDS_REVIEW` and `BLOCK / SILENCE`;
- fail-closed behavior for invalid Gate responses;
- decision and execution receipt separation;
- session-only continuity with no candidate text or Gate token persistence;
- receipt-hash revalidation that rejects tampered restored Benchmark continuity;
- EN / UA / RU;
- desktop/mobile overflow boundaries;
- reduced-motion and no-JS meaning.

The full site suite additionally covers the existing Gate, Benchmark, Genesis, Axiom, Identity/RLS, System Atlas, navigation, 17 routes, seven viewports, and 119 route/viewport renders.

Fresh `node tests/mission-live-smoke.mjs` evidence:

- real public repository: `SemeAIPletinnya/semeai-gate-basic`;
- source commit: `444ecbc48f3674cb6376bfe64f50931a51b29dd6`;
- real Benchmark result: `52 / 100`, seven categories, Presentation Gate `SHOW`;
- Benchmark receipt hash: `7280819f8524db8103b045f2b5408a99ba650d1a0f459b851df9f8152b299ca4`;
- live Gate `SHOW / PROCEED` receipt: `c4ab1a0ab742`;
- live Gate `REVIEW / NEEDS_REVIEW` receipt: `e30c0d356942`;
- live Gate `BLOCK / SILENCE` receipt: `e254bcd127c3`, with audit preservation and no candidate field.

The fresh Gate smoke uses the published deterministic live endpoint. A fresh authenticated arbitrary-candidate `/v0/check` smoke was not performed because no Gate credential was extracted or requested. The production Mission path and exact-candidate leakage boundaries are covered by the automated browser contract against the same API wrapper and response schema.

## Rendered evidence

The files under `candidate/` use a deterministic authenticated identity fixture and deterministic external response fixtures so private presentation states can be rendered without exposing a real user session or Gate credential.

- `mission-desktop-evidence-ready.png`
- `mission-desktop-proceed.png`
- `mission-desktop-continuity.png`
- `mission-mobile-review.png`
- `mission-mobile-block.png`
- `mission-mobile-nojs.png`

The screenshots prove rendered presentation and leakage behavior. They do not claim a fresh human OAuth execution or replace live production smoke evidence.

## Truth boundary

- The production route uses live public GitHub requests through the existing Benchmark core.
- The production route uses `https://api.semeai.tech/v0/check` through the existing Gate API wrapper.
- Supabase identity and Gate API authorization remain visibly separate.
- The browser continuity link is an integrity hash, not a signature, release decision, synchronized receipt, or execution result.
- Candidate text is never stored in Mission session continuity.
- Axiom witnesses UI state changes only.
