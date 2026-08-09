# SemeAI Mission Control V1

Date: 2026-08-09<br>
Authority baseline: production `24f53bed0fc4e05017afd8b7105a965bc5a5a035`

## Product decision

Mission Control joins the existing real product surfaces without replacing them:

```text
Supabase identity / RLS access
  -> bounded public repository capture
  -> real seven-signal Benchmark candidate
  -> Benchmark Presentation Gate
  -> local presentation receipt
  -> explicit pre-Gate candidate and policy bindings
  -> authenticated production Gate API
  -> PROCEED | NEEDS_REVIEW | SILENCE
  -> decision receipt
  -> exact release or withholding
  -> browser-session continuity link
```

The Benchmark Presentation Gate remains presentation authority only. The production Gate remains the release authority. Mission Control only orchestrates these boundaries and never computes, upgrades, or substitutes a release decision.

## Availability boundary

- Mission Control is available only after the existing production Supabase identity check.
- Supabase identity does not imply a Gate API subscription or token.
- A real Gate API session is a second explicit boundary. Mission Control can use the existing same-origin session token or accept one for the current browser session.
- V1 benchmarks public GitHub repositories only. It does not imply a GitHub App installation or private-repository access.
- Benchmark receipts and continuity links are retained in `sessionStorage` only. They are not account-synchronized, signed, or server receipts.
- Production Gate decision receipts continue to be retained by the existing Gate backend according to its contract.

## Receipt separation

| Artifact | Issuer | Meaning | Persistence |
| --- | --- | --- | --- |
| Repository evidence presentation receipt | Browser Benchmark engine | Bounded public repository evidence and presentation decision | Current browser session; downloadable JSON on the Benchmark route |
| Runtime decision receipt | Production Gate API | Release decision for the exact submitted candidate | Existing Gate backend |
| Execution/result receipt | Execution runtime | Result of an admitted execution | Not created by Mission Control V1 |
| Mission continuity link | Browser Mission Control | Integrity link between the two real receipt identifiers | Current browser session only |

The continuity link is an integrity hash, not a signature, release decision, or execution receipt.

## Leakage and mutation boundary

- While the Gate is working, the candidate remains on the input side.
- `PROCEED` renders only the exact submitted candidate after its SHA-256 hash matches the Gate response.
- `NEEDS_REVIEW` and `SILENCE` clear the candidate input and render no candidate content in the result or continuity surfaces.
- Malformed, unknown, inconsistent, or unreachable Gate responses fail closed.
- No warning or fallback is appended to a released candidate.
- Mission session persistence stores candidate hashes, not candidate text.

## Axiom

Axiom acknowledges identity restoration, evidence assembly, and decision receipt creation. It never invokes a transition automatically and never becomes authentication, Benchmark scoring, presentation, Gate, or execution authority.

## Admission gates

Reject the candidate if any are true:

- the public Benchmark engine or production Gate API is replaced by staged logic;
- a Benchmark score is presented after `BLOCK`;
- held candidate text appears in a released/result/receipt surface;
- a `PROCEED` candidate is rendered without a matching Gate hash;
- the continuity link is described as a signed or authoritative receipt;
- identity or Gate API authorization is simulated in production;
- EN/UA/RU, mobile, no-overflow, reduced-motion, no-JS meaning, or existing routes regress;
- SaC/PoR semantics change;
- `D:\SemeAi\silence-as-control` changes.
