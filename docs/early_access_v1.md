# Early Access V1 boundary

Early Access V1 separates three states that must not be conflated:

```text
registered identity
  -> early-access request
  -> owner decision
  -> product entitlement
  -> admitted build delivery (not connected in V1)
```

An authenticated request records user intent. It is not access authority. An
entitlement is created only by the owner/admin RPC after PostgreSQL verifies the
stable `auth.users.id -> admin_memberships` chain.

Product entitlement is also not SaC/PoR/Gate release authority. Gate continues
to decide whether generated output may be released. Early Access only governs
whether an identity may receive a separately admitted product build.

## V1 product scope

The only bounded product key is `narthex-repository-worlds`. Adding another
product requires a reviewed database migration. Browser input cannot invent a
new key.

The public Worlds catalog describes:

- NARTHEX as one repository-born playable candidate;
- Kyirosa and Sirkatal as provinces inside NARTHEX, not separate released games;
- the 22 repositories as a source ecosystem, not 22 fabricated games.

## RLS and RPC boundary

- Users may select only their own request and entitlement rows.
- Users receive no direct insert/update/delete grant on either table.
- `request_early_access(text)` derives the requester from `auth.uid()` and
  requires a synchronized registration.
- `set_early_access_decision(uuid,text,text)` requires
  `private.is_semeai_admin()`.
- Revocation preserves the historical request and entitlement trace.

## Build delivery

No protected NARTHEX binary is distributed in V1. The Workspace must say
`BUILD DELIVERY NOT CONNECTED` until a packaged build has:

- an admitted release manifest;
- a version and SHA-256;
- supported OS and minimum specification;
- smoke-test evidence;
- private storage and short-lived entitled delivery.

A direct GitHub Pages ZIP is public and cannot be described as an entitled
download.
