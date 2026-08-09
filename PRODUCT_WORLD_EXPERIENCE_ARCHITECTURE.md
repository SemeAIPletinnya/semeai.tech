# SemeAI product-world experience architecture

Date: 2026-08-09<br>
Candidate branch: `agent/product-world-packaging-20260809`

## Implementation decision

Build a new public **System Atlas** as the compression layer for the existing ecosystem, then make it a first-class part of discovery and navigation. Do not rewrite the working Gate, Benchmark, Genesis, identity, Workspace, or local Axiom Seed runtimes.

The Atlas is not another marketing page. It is an inspectable product-state instrument that answers:

- what exists;
- where it lives;
- what authority it has;
- what evidence supports it;
- what a user can do now;
- what is local, candidate, or held.

## Route and object architecture

### New route: `/system/`

The route has three spatial layers:

1. **Continuity map** - one sticky architectural field connecting the five product places.
2. **Product-state traversal** - scroll/pointer-driven focus on Public, Gate, Evidence, Archive, and Private/Local planes.
3. **Artifact ledger** - exact current, local, candidate, and held product forms with direct actions and proof links.

Semantic HTML and a no-JS system summary remain complete. JavaScript adds focus, motion, live route relationships, and data-manifest validation; it does not create product facts.

### Existing Home

- Preserve the current cinematic Release Field and Gate Pilot.
- Add a strong transition into the System Atlas before the existing route grid.
- Reframe the continuation as one system with different authorities, not four unrelated links.

### Global navigation

- Replace the vague `Resources` trigger with `System`.
- Put System Atlas first in the expanded panel and mobile system navigation.
- Group working product entry separately from evidence/method and future planning.
- Keep Gate, Benchmark, Genesis, pilot, language, and approved-access routes intact.

### Axiom

- Use the existing original code-native `assets/brand/axiom-witness.svg` in cinematic public worlds and System Atlas.
- Keep the accepted animated sprite for the compact archive-agent launcher and local Axiom Seed.
- Let halo, trace, node, and posture react to semantic state; do not fake facial emotion or authority.

## Spatial grammar

The Atlas derives from `D:\world` geometry rather than copying its images:

- a monumental vertical boundary acts as the Gate axis;
- deep canyon planes create public, evidence, archive, and private depth;
- interface objects are engraved into mineral planes rather than placed in glass cards;
- one grounded working plane carries actions and lifecycle facts;
- large negative space separates authority from activity;
- cyan traces assemble current evidence;
- narrow gold lines persist after a focus transition to represent continuity;
- Axiom stands at the edge and faces the system.

The ritual circle, hooded figures, altar, spacecraft, literal ruins, armor details, magenta backgrounds, floating crystal, and poster compositions are excluded.

## Motion semantics

| Motion layer | Meaning | Implementation |
| --- | --- | --- |
| Ambient drift | The system remains alive while no decision occurs | Low-frequency mineral fog, trace breathing, and depth parallax |
| Focus traversal | The viewer changes product place | Scroll observer updates the active plane and camera offset |
| Evidence assembly | A place becomes inspectable | Lines connect only after its chapter enters view |
| Authority hold | Gate remains independent | Central boundary stays fixed while other planes move around it |
| Receipt persistence | A completed trace remains | Gold continuity line remains after active focus changes |
| Axiom witness | A state-worthy transition was observed | Sternum node and surrounding trace acknowledge; figure never drives the transition |
| Route exit | Move into the real product surface | The selected line converges on the action before normal navigation |

Reduced motion removes parallax, travel, trace drawing, and continuous transforms. State, hierarchy, focus, and all actions remain visible.

## Product-state data contract

Add a committed static manifest under `/system/data/` containing only bounded production facts already supported by repository evidence:

- product form and place;
- lifecycle label;
- public/private/local/candidate availability;
- authority boundary;
- direct action route;
- proof routes;
- captured source SHA/date where appropriate;
- non-claim.

No live user, usage, receipt, repository-score, or customer counters are allowed. Static inventory counts are used only when their source manifest is committed and named.

## Multilingual contract

The complete System Atlas experience ships in EN, UA, and RU. Machine states, schema values, SHAs, route paths, and authority names remain untranslated. No language may omit a lifecycle or non-claim.

## Responsive contract

- Desktop: spatial map and narrative traversal share the viewport.
- Tablet: sticky map becomes shorter and product chapters gain more width.
- Mobile: architecture becomes a vertical sectional world; no tiny radial map, clipped labels, or horizontal overflow.
- Touch actions have at least 44px target height.
- Full product meaning remains available at 320px width.

## Accessibility and no-JS contract

- One `h1`, ordered heading structure, landmarks, visible focus, and skip link.
- Interactive product-place controls are real buttons or links with current state.
- Motion canvas and atmosphere are `aria-hidden`.
- Lifecycle status is not communicated by color alone.
- No-JS renders the product sentence, lifecycle legend, all current product actions, authority boundary, and evidence/future links.

## Admission assertions

The candidate is rejected if any are true:

- it could have been designed without the archaeology or `D:\world` references;
- it becomes a dashboard, page-card catalog, cyberpunk HUD, or giant-copy landing page;
- current, local, candidate, and future artifacts are visually indistinguishable;
- Axiom reads as a generic game character in the public cinematic world;
- the real Gate, Benchmark, identity, RLS, Genesis, multilingual, no-JS, reduced-motion, or Axiom Seed paths regress;
- a claim implies that SemeAI solves AGI, guarantees safety, or has memory/marketplace functionality that is not admitted;
- candidate content appears in REVIEW/BLOCK/SILENCE release surfaces;
- `D:\SemeAi\silence-as-control` changes.

## Verification plan

1. Static manifest and route-contract tests.
2. Full existing `npm test` suite.
3. Secret/public-key and dependency audits.
4. Desktop/mobile screenshots of Home, System Atlas chapters, expanded navigation, and private entry.
5. Desktop and mobile traversal video/WebM with normal motion.
6. Reduced-motion and no-JS screenshots.
7. EN/UA/RU route and overflow matrix.
8. Direct current-production versus candidate comparison.
9. Adversarial review against artifact lifecycle, product usefulness, evidence honesty, Axiom identity, and buyer action clarity.
10. PR, CI, merge, deploy, and fresh production verification only if every boundary passes.
