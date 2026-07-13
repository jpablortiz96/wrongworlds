# Judges: Start Here

WrongWorlds turns a misconception into an explorable world. Instead of telling a learner why an answer is wrong, Signal City lets the learner test whether a campaign caused a sales spike, discover a confounder, reconstruct the explanation, and transfer the reasoning.

## Current repository state

**Milestone 3 is an executable AI-assisted, deterministic learning slice.** Signal City now includes immersive and accessible views of a shared Belief Constellation, schema-bound bilingual interpretation, deterministic evidence reconciliation, and a genuine Bloom Station transfer investigation. AI mirrors language; local engines still own every value, unlock, evidence label, and success decision. Fixture mode makes the complete judging path reproducible without credentials.

## Five-minute review path

1. Read `PRODUCT_CONSTITUTION.md` for the learning and AI authority invariants.
2. Read `SCOPE_LOCK.md` for exactly what will and will not be built.
3. Read `docs/signal-city-spec.md` for the deterministic causal truth and test oracles.
4. Read `ARCHITECTURE.md` for layer boundaries and the system diagram.
5. Read `docs/golden-path.md` for the intended learner demonstration.
6. Read `EVIDENCE_PLAN.md` and `LIMITATIONS.md` for reproducibility and honest non-claims.

## What is locked

- One finished bilingual world: Signal City.
- One installable web PWA with immersive and equivalent accessible views.
- A deterministic engine owns mathematical truth and correctness constraints.
- AI is schema-bound and may interpret/sequence feedback, never alter truth or independently grade.
- Embed, REST, and basic read-only MCP are the complete MVP integration scope.
- Evidence comes from traceable actions and reproducible artifacts, never invented scores.

## Signal City truth in one paragraph

The opening observation moves from inland/no campaign/no festival at 100 sales units to coastal/campaign/festival at 170. The `+70` change combines campaign `+10`, festival `+40`, and coastal district `+20`. A controlled comparison shows the campaign contributed, but the temporal difference alone cannot estimate that contribution or establish it as the primary cause. The complete manifest and test oracles live in `docs/signal-city-spec.md`.

## How to evaluate Milestone 3

- Run `npm install`, `npm run dev`, and open `http://localhost:3000`.
- Complete the golden path using only the keyboard; confirm the fixture indicator, watch the constellation respond to recorded comparisons, revise meaningfully, and complete Bloom Station.
- Switch between Immersive and Accessible 2D after parsing a belief; the session, constellation, AI provenance, actions, and logical clock must remain unchanged.
- In Bloom Station, first run before/after only: conclusion remains locked. Isolate irrigation, then submit a conclusion acknowledging the insufficiency of temporal evidence and an alternative contributor or uncertainty.
- Repeat identical interventions and verify identical results.
- Inspect the Evidence Card: every statement should cite an action/fact, and no mastery score should appear.
- Run `npm run verify` to execute lint, typecheck, unit tests, production build, Playwright keyboard tests, reduced-motion verification, and axe scans.

For a live provider demonstration set `OPENAI_API_KEY` and `OPENAI_MODEL`. A provider failure is visible and retryable; it never silently changes to fixture mode. See `docs/AI_ROLE.md` and `docs/PROMPT_CONTRACTS.md`.

Automated accessibility checks do not establish WCAG conformance; manual assistive-technology review remains required.
