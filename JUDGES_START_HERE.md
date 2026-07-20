# Judges: Start Here

WrongWorlds turns a misconception into an explorable world. Instead of telling a learner why an answer is wrong, Signal City lets the learner test whether a campaign caused a sales spike, discover a confounder, reconstruct the explanation, and transfer the reasoning.

## Current repository state

**Milestone 4.4 is an executable, evidence-backed deterministic learning slice with the final pre-holdout semantic prompt frozen as v2.2.** Signal City includes immersive and accessible views of a shared Belief Constellation, schema-bound bilingual interpretation, deterministic reconciliation, Bloom Station transfer, and a raw-first evidence archive. `BeliefModel@2.0.0` separates expressed linguistic confidence from deterministic evidential validity and separates explanatory variables from the sales effect. Prompt v2.2 resolves six audited development boundaries; local engines still own every value, unlock, evidence label, and success decision.

## Five-minute review path

1. Read `PRODUCT_CONSTITUTION.md` for the learning and AI authority invariants.
2. Read `SCOPE_LOCK.md` for exactly what will and will not be built.
3. Read `docs/signal-city-spec.md` for the deterministic causal truth and test oracles.
4. Read `ARCHITECTURE.md` for layer boundaries and the system diagram.
5. Read `docs/golden-path.md` for the intended learner demonstration.
6. Open `/evidence`, then read `evidence/README.md` and `LIMITATIONS.md` for raw artifacts, reproduction, and honest non-claims.

## What is locked

- One finished bilingual world: Signal City.
- One installable web PWA with immersive and equivalent accessible views.
- A deterministic engine owns mathematical truth and correctness constraints.
- AI is schema-bound and may interpret/sequence feedback, never alter truth or independently grade.
- Embed, REST, and basic read-only MCP are the complete MVP integration scope.
- Evidence comes from traceable actions and reproducible artifacts, never invented scores.

## Signal City truth in one paragraph

The opening observation moves from inland/no campaign/no festival at 100 sales units to coastal/campaign/festival at 170. The `+70` change combines campaign `+10`, festival `+40`, and coastal district `+20`. A controlled comparison shows the campaign contributed, but the temporal difference alone cannot estimate that contribution or establish it as the primary cause. The complete manifest and test oracles live in `docs/signal-city-spec.md`.

## How to evaluate Milestone 4

- Run `npm ci`, `npm run dev`, and open `http://localhost:3000`.
- Complete the golden path using only the keyboard; confirm the fixture indicator, watch the constellation respond to recorded comparisons, revise meaningfully, and complete Bloom Station.
- Switch between Immersive and Accessible 2D after parsing a belief; the session, constellation, AI provenance, actions, and logical clock must remain unchanged.
- In Bloom Station, first run before/after only: conclusion remains locked. Isolate irrigation, then submit a conclusion acknowledging the insufficiency of temporal evidence and an alternative contributor or uncertainty.
- Repeat identical interventions and verify identical results.
- Inspect the Evidence Card: every statement should cite an action/fact, and no mastery score should appear.
- Run `npm run verify` to execute lint, typecheck, unit tests, production build, Playwright keyboard tests, reduced-motion verification, and axe scans.
- Open `/evidence`; verify three promoted records are marked verified and prompt-v2.2 live evaluation is marked pending. Follow any visible metric to its raw/report source.
- Run `npm run evidence:verify`; it must validate both 80-example belief dataset versions, the frozen 10-pair/20-ID development selection, 30 transfer sessions, 10 replays, nine raw runs, all immutable live hashes, version-aware report equality, UTF-8 integrity, archive references, and credential scanning offline.

The v1 and v2 committed fixture runs evaluate all 80 belief examples but only prove pipeline operation. Three v1 GPT-5.6 Sol development runs, one repeated historical-prompt v2 run, and two v2.1 runs are preserved as exploratory evidence. The frozen balanced 20-case run exposed the final v2.2 semantic boundaries and remains `exploratory_not_promoted`; it is not holdout evidence. No holdout output informed v2.2, and no additional prompt tuning is allowed after its one targeted development check. The deterministic transfer benchmark records 10 true positives, 18 true negatives, 2 false positives, and 0 false negatives; the two irrelevant-prose failures remain visible. No learner pilot has been run.

For the one future human-authorized targeted v2.2 development check, use the exact ordered IDs in `evidence/selections/balanced-development-20.v1.json`; `evidence/README.md` provides the PowerShell command. A provider failure is visible and manually retryable; it never silently changes to fixture mode. Do not use the frozen holdout for prompt tuning. See `docs/AI_ROLE.md` and `docs/PROMPT_CONTRACTS.md`.

Automated accessibility checks do not establish WCAG conformance; manual assistive-technology review remains required.
