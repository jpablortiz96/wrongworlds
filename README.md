# WrongWorlds

> Don’t tell learners why they’re wrong. Let them explore a world where their wrong answer is right.

WrongWorlds is a gamified Data & AI Literacy platform for OpenAI Build Week 2026. **Milestone 1: Deterministic Vertical Foundation** is now executable: one bilingual, accessible 2D journey through Signal City with a manifest-driven simulation, action-based learning progression, and reproducible evidence projection.

## Run locally

Requirements: Node.js 24+ and npm 11+.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Quality commands:

```bash
npm run lint
npm run typecheck
npm test
npm run test:coverage
npm run build
npx playwright install chromium chromium-headless-shell
npm run test:e2e
npm run verify
```

## Implemented in Milestone 1

- Next.js App Router, React, strict TypeScript, CSS, and Zustand client orchestration.
- `ScenarioManifest@1.0.0` with runtime validation.
- Generic pure Simulation Engine independent of Signal City IDs and React.
- Signal City v1.1 truth: campaign `+10`, festival `+40`, coastal district `+20`, compound observed change `+70`.
- Deterministic comparisons, typed errors, canonical IDs, and eight-state invariant suite.
- Golden-path state machine with immutable belief, logical action clock, fracture eligibility, structured reconstruction, and school transfer fixture.
- English/Spanish accessible 2D museum interface with keyboard operation, visible focus, semantic landmarks, textual world values, live status, responsive layout, and reduced motion.
- Deterministic Learning Evidence Card and `EvidenceManifest@1.0.0`; no numeric educational score.
- Protocol-neutral Integration Layer contracts without public endpoints.
- Vitest unit/invariant/boundary tests and Playwright E2E/axe checks.

## Intentionally not implemented

OpenAI/GPT, Supabase, Three.js/React Three Fiber, PWA, public REST, MCP, embed route, authentication, external analytics, generated assets, a second world, teacher dashboard, and scores. See [`SCOPE_LOCK.md`](SCOPE_LOCK.md) and [`LIMITATIONS.md`](LIMITATIONS.md).

## Architecture

1. `src/core/simulation/` — pure, manifest-driven mathematical truth.
2. `src/core/learning/` — state machine, logical actions, transparent evidence rules.
3. `src/experience/` and `src/i18n/` — bilingual accessible presentation and client state.
4. `src/integrations/contracts/` — transport-neutral contracts only.
5. `src/core/evidence/` — deterministic card and manifest projections.
6. `src/scenarios/signal-city/` — all scenario-specific values and fixtures.

No causal arithmetic exists in React components or Zustand stores.

## Documentation map

| Start with | Purpose |
|---|---|
| [`JUDGES_START_HERE.md`](JUDGES_START_HERE.md) | Short evaluation route |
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

## Recommended next milestone — not started

**Milestone 2: Immersive Parity Adapter.** Add a React Three Fiber view that consumes the existing session read model and dispatches the same commands, with no new causal or learning logic. Preserve the 2D view as the complete accessible path. Add parity tests that replay identical commands through both view adapters and compare locale-independent state/evidence. Do not add AI, persistence, public integrations, or a second world until parity and accessibility are reviewed.
