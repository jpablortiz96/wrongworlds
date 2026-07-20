# WrongWorlds

> Don’t tell learners why they’re wrong. Let them explore a world where their wrong answer is right.

WrongWorlds is a Museum of Possible Realities for OpenAI Build Week 2026. **Milestone 5.1: Make the Thesis Impossible to Miss** adds a deterministic, judge-first five-act presentation over the existing Signal City and Bloom Station product flow. Evidence Mode remains closed and immutable; the final scorecard still exposes its failed reasoning-pattern gate without giving AI authority over causal truth.

## Run locally

Requirements: Node.js 24+ and npm 11+.

```bash
npm install
npm run dev
```

Open `http://localhost:3000/?mode=judge` for the stable curated demo or `http://localhost:3000` for the same museum entrance.

The primary demo uses exact preserved v2.2 outputs from final development run `ai-live-20260720T192203945Z-33656`, visibly labeled **Verified GPT-5.6 replay** and **Demo replay**. It performs no live call. “Try your own belief” uses the server-only OpenAI Responses integration only when both variables are set; otherwise it shows a recoverable unavailable state and never silently substitutes a fixture. The deterministic E2E fixture exists only under the explicit test flag.

```bash
OPENAI_API_KEY=...
OPENAI_MODEL=gpt-5.6
```

For an explicit offline development session even when `.env.local` contains credentials, start with `WRONGWORLDS_DISABLE_LIVE=1`. The curated replay never needs this guard because it does not invoke the server action.

Quality commands:

```bash
npm run lint
npm run typecheck
npm test
npm run test:coverage
npm run build
npx playwright install chromium chromium-headless-shell
npm run test:e2e
npm run evidence:verify
npm run verify
```

## Implemented through Milestone 5.1

Judge Mode now adds:

- A thesis-first museum entrance with one dominant “Enter Signal City” action, optional own-belief path, EN/ES control, and direct Evidence Archive link.
- A stable `/?mode=judge` replay that starts in one action and completes Belief, World, Fracture, Rebuild, and Transfer in seven activations including the transfer answer.
- Exact bilingual GPT-5.6 initial/revised replay interpretations anchored by tests to the immutable final-development raw hash.
- A compact `ReasoningChangeMap`, automatic accessible 2D/WebGL fallback parity, restart from every active act, responsive presentation, and deterministic screenshot suite.
- A final scorecard projected at runtime from `evidence/final/final-evaluation.v1.json`, including the failed `0.7857` reasoning-pattern F1 gate.

- Next.js App Router, React, strict TypeScript, CSS, and Zustand client orchestration.
- `ScenarioManifest@1.0.0` with runtime validation.
- Generic pure Simulation Engine independent of Signal City IDs and React.
- Signal City v1.1 truth: campaign `+10`, festival `+40`, coastal district `+20`, compound observed change `+70`.
- Deterministic comparisons, typed errors, canonical IDs, and eight-state invariant suite.
- Golden-path state machine with immutable belief, logical action clock, fracture eligibility, meaningful reconstruction, and a complete Bloom Station transfer investigation.
- English/Spanish accessible 2D museum interface with keyboard operation, visible focus, semantic landmarks, textual world values, live status, responsive layout, and reduced motion.
- React Three Fiber/Three.js isometric Signal City with campaign, festival, coast, commerce, Belief Core, Evidence Tray, and fracture/reconstruction treatments driven only by the shared read model.
- Typed accessible/immersive parity adapters, visible view switch, dynamic loading, limited camera, demand rendering under reduced motion, and automatic WebGL fallback.
- Deterministic Learning Evidence Card and `EvidenceManifest@1.0.0`; no numeric educational score.
- Strict `BeliefModel@2.0.0` Structured Outputs with frozen prompt `belief-model.v2.2`; historical v1/v2/v2.1 prompts and artifacts remain valid and reportable without reinterpretation.
- Explicit deterministic fixture mode, recoverable live-provider errors, and no silent model fallback or loss of deterministic work.
- Shared DOM/SVG and 3D orbital Belief Constellation with deterministic `ReasoningChangeMap` reconciliation.
- Bloom Station `ScenarioManifest@1.0.0`: growth `80→142`, with irrigation `+12`, rainfall `+32`, and glasshouse zone `+18`; transfer success is a pure action-based rubric.
- Protocol-neutral Integration Layer contracts without public endpoints.
- Vitest unit/invariant/boundary tests and Playwright E2E/axe checks.
- Versioned `belief-benchmark.v1` and clarified `v2` corpora with 80 synthetic examples each; v2 protects the mechanically migrated holdout and declares every development correction.
- Append-only fixture/live runners with explicit v1/v2 contract selection, live credential/request/cost guards, versioned runtime policy, raw provenance/usage capture, conventional median, separated repeated/declared stability, source-hashed deterministic reports, and offline verification.
- A 30-session deterministic transfer benchmark and 10 end-to-end session/card replays that call existing production rules rather than duplicate them.
- A bilingual `/evidence` museum archive with verified final development and single holdout records, immutable historical v1/v2/v2.1 evidence, exploratory publication status, and the failed reasoning-pattern F1 gate visibly disclosed.
- An exploratory 8–12 adult pilot protocol, privacy/consent text, empty response template, and descriptive analysis script; no pilot result is claimed.

Current source artifacts are [documented here](evidence/README.md). GPT-5.6 interprets learner language; deterministic engines retain authority over evidence, simulation and scoring. The holdout was executed once, two expected trivial inputs were rejected before model interpretation, and no post-holdout tuning occurred. The principal measured weakness is multilabel reasoning-pattern classification. This benchmark does not establish learning efficacy. Run `npm run evidence:verify` to reproduce every public metric from raw files.

## Intentionally not implemented

Supabase, PWA, public REST, MCP, embed route, authentication, external analytics, generated assets, arbitrary/additional worlds, teacher dashboard, and scores. See [`SCOPE_LOCK.md`](SCOPE_LOCK.md) and [`LIMITATIONS.md`](LIMITATIONS.md).

## Architecture

1. `src/core/simulation/` — pure, manifest-driven mathematical truth.
2. `src/core/learning/` — state machine, logical actions, transparent evidence rules.
3. `src/experience/adapters/` — shared intents/read model and accessible/immersive parity boundary.
4. `src/experience/immersive/`, `src/experience/components/`, and `src/i18n/` — dynamically loaded diorama plus bilingual accessible presentation.
5. `src/integrations/contracts/` — transport-neutral contracts only.
6. `src/core/evidence/` — deterministic card and manifest projections.
7. `src/scenarios/signal-city/` — all scenario-specific values and fixtures.

No causal arithmetic exists in React components or Zustand stores.

The AI and transfer additions preserve that direction: `src/core/ai/` performs pure validation/reconciliation, `src/integrations/openai/` is the server-only provider boundary, and `src/scenarios/bloom-station/` plus `src/core/transfer/` own transfer truth and success rules.

## Documentation map

| Start with | Purpose |
|---|---|
| [`JUDGES_START_HERE.md`](JUDGES_START_HERE.md) | Short evaluation route |
| [`docs/DEMO_RUNBOOK.md`](docs/DEMO_RUNBOOK.md) | Exact 60–90 second Judge Mode script and recovery |
| [`PRODUCT_CONSTITUTION.md`](PRODUCT_CONSTITUTION.md) | Product and AI invariants |
| [`SCOPE_LOCK.md`](SCOPE_LOCK.md) | Locked MVP boundaries |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | Layer responsibilities and dependency direction |
| [`docs/signal-city-spec.md`](docs/signal-city-spec.md) | Canonical manifest values, comparisons, and oracles |
| [`docs/domain-model.md`](docs/domain-model.md) | Implemented contracts and invariants |
| [`docs/golden-path.md`](docs/golden-path.md) | Implemented learner journey |
| [`ACCESSIBILITY.md`](ACCESSIBILITY.md) | WCAG 2.2 AA target and manual test requirements |
| [`EVIDENCE_PLAN.md`](EVIDENCE_PLAN.md) | Reproducible evidence policy |
| [`DECISIONS.md`](DECISIONS.md) | ADRs, including the causal correction |
| [`BUILD_LOG.md`](BUILD_LOG.md) | Actual commands and results |
| [`evidence/README.md`](evidence/README.md) | Raw runs, reproducible commands, datasets, reports, and non-claims |

## Recommended next step — not started

Deploy the verified commit to an approved host, configure no live credentials for the curated judge URL, and run the documented post-deploy smoke test. Public deployment is not part of this milestone. Do not rerun the holdout.
