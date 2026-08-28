# Subagent Observatory public boundary

The Subagent Observatory is a sanitized, timestamped evidence snapshot. It is
not a public worker runtime, a delegation API, or a marketplace.

```text
local role and skill evidence
  -> bounded metadata extraction
  -> privacy and authority filter
  -> static public snapshot
  -> read-only observatory
```

## What the snapshot can represent

- a role or worker template that exists in a local implementation;
- whether that implementation is real, a prototype, or declared only;
- whether execution is local, host-bound, or public read-only;
- whether the public page can observe a runtime connection;
- the bounded authority of the role;
- public evidence references that are safe to disclose.

The current snapshot reports `NOT_CONNECTED`. The GitHub Pages site does not
probe loopback services and cannot inspect local TESSER or Codex activity.

## What the snapshot cannot claim

- that a role is a currently running worker;
- that a completed agent task is an admitted skill;
- that public presence grants execution, publication, or release authority;
- that `0` workers are running when the live state is unobservable;
- that a local or host-bound skill is publicly invokable;
- that Axiom or a generated candidate can make a Gate decision.

`Generation is not release authority.` A subagent may observe, compose a
candidate, or perform an explicitly bounded review. Only a real SaC/PoR/Gate
decision receipt may represent `PROCEED`, `NEEDS_REVIEW`, or `SILENCE`.

## Privacy boundary

The public snapshot excludes prompts, raw chats, chain-of-thought, local task
identifiers, absolute filesystem paths, tokens, credentials, private repository
names, browser state, and local receipts. Held or reviewed candidate content is
not published.

Skill Forge counts and Subagent Observatory cells are intentionally separate.
A subagent role is not an admitted skill, and a skill candidate is not a live
subagent.
