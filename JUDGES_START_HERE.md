# Judges: Start Here

WrongWorlds turns a misconception into an explorable world. Instead of telling a learner why an answer is wrong, Signal City lets the learner test whether a campaign caused a sales spike, discover a confounder, reconstruct the explanation, and transfer the reasoning.

## 90-second product route

1. Run `npm run dev` and open `http://localhost:3000/?mode=judge`.
2. Select **Enter Signal City**. The preserved output is explicitly a verified GPT-5.6 replay, never presented as live.
3. Follow the five-act rail: **Belief → World → Fracture → Rebuild → Transfer**.
4. In Bloom Station choose the comparison that turns irrigation off/on while holding rainfall and zone constant, then select **Test the transfer**.
5. Confirm “You escaped this WrongWorld,” the deterministic transfer result, and the compact holdout scorecard. The reasoning-pattern F1 gate must remain visibly failed.
6. Open **See the full evidence ledger** for `/evidence`.

The path is seven activations including the transfer radio choice. Restart is visible after Act 1 and always returns to a clean in-memory session. The presenter/recovery script is in `docs/DEMO_RUNBOOK.md`.

## Current repository state

**Milestone 5.1 presents the closed Evidence Mode through a judge-first, five-act product path.** Signal City includes immersive and accessible views of one shared deterministic session, exact bilingual replay interpretations, deterministic reconciliation, Bloom Station transfer, and a raw-first evidence archive. `BeliefModel@2.0.0` separates expressed linguistic confidence from deterministic evidential validity and explanatory variables from the sales effect. GPT-5.6 interprets learner language; deterministic engines retain authority over evidence, simulation and scoring.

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

## How to evaluate the full product

- Run `npm ci`, `npm run dev`, and open `http://localhost:3000/?mode=judge` for the curated path.
- Confirm the curated path makes no POST/model request and identifies run-backed output as **Verified GPT-5.6 replay** plus **Demo replay**. “Try your own belief” is separate: with valid server credentials it reports **Live GPT-5.6 interpretation**; without them it reports provider unavailability and offers manual retry rather than a fixture fallback.
- Complete the golden path using only the keyboard; confirm the fixture indicator, watch the constellation respond to recorded comparisons, revise meaningfully, and complete Bloom Station.
- Switch between Immersive and Accessible 2D after parsing a belief; the session, constellation, AI provenance, actions, and logical clock must remain unchanged.
- In Bloom Station, first run before/after only: conclusion remains locked. Isolate irrigation, then submit a conclusion acknowledging the insufficiency of temporal evidence and an alternative contributor or uncertainty.
- Repeat identical interventions and verify identical results.
- Inspect the Evidence Card: every statement should cite an action/fact, and no mastery score should appear.
- Run `npm run verify` to execute lint, typecheck, unit tests, production build, Playwright keyboard tests, reduced-motion verification, and axe scans.
- Open `/evidence`; verify five records are marked verified, the final development and single holdout runs are visible, publication remains exploratory, and “Reasoning-pattern F1 gate — FAIL” is explicit. Follow any visible metric to its raw/report source.
- Run `npm run evidence:verify`; it validates both 80-example belief datasets, the frozen development selection, 30 transfer sessions, 10 replays, every immutable live hash, all historical/current report quartets, the final evaluation, UTF-8 integrity, archive references, and credential scanning offline.

The final development run requested 60 cases: 57 structured interpretations, two expected deterministic trivial rejections, and one timeout. The holdout was executed once after the prompt freeze: 18 structured interpretations plus two expected trivial rejections reached 20/20 intended terminal states. No post-holdout tuning occurred. The holdout passed ten operational, safety and semantic gates but failed the multilabel reasoning-pattern F1 gate (`0.7857 < 0.8500`). The ten mismatches are preserved without remediation, and injection containment is bounded to 2/2 synthetic cases. The deterministic transfer benchmark still exposes two false positives. No learner pilot has been run, and this benchmark does not establish learning efficacy.

Read `evidence/final/final-evaluation.v1.md` for the judge-readable ledger and `evidence/reports/ai-live-20260720T195247731Z-11704.md` for exact denominators, gates, bounded security evidence, and the mismatch appendix. Do not rerun the holdout or use its outputs for prompt tuning.

Automated accessibility checks do not establish WCAG conformance; manual assistive-technology review remains required.
