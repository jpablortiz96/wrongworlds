# WrongWorlds

> Don’t tell learners why they’re wrong. Let them explore a world where their wrong answer is right.

WrongWorlds is a gamified Data & AI Literacy platform for OpenAI Build Week 2026. **Milestone 3: Make the World Think Back** is executable: learner explanations become a bilingual Belief Constellation, deterministic evidence reshapes it, and Bloom Station tests transfer without giving AI authority over causal truth.

## Run locally

Requirements: Node.js 24+ and npm 11+.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

By default the app visibly uses deterministic fixture interpretation. To enable the server-only OpenAI Responses integration, set both variables before starting; the configured model is never silently replaced:

```bash
OPENAI_API_KEY=...
OPENAI_MODEL=gpt-5.6
```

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

## Implemented through Milestone 3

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
- Strict `BeliefModel@1.0.0` Structured Outputs through the server-only Responses API, Zod validation, bounded retry/timeout, hashes, and model/prompt provenance.
- Explicit deterministic fixture mode, recoverable live-provider errors, and no silent model fallback or loss of deterministic work.
- Shared DOM/SVG and 3D orbital Belief Constellation with deterministic `ReasoningChangeMap` reconciliation.
- Bloom Station `ScenarioManifest@1.0.0`: growth `80→142`, with irrigation `+12`, rainfall `+32`, and glasshouse zone `+18`; transfer success is a pure action-based rubric.
- Protocol-neutral Integration Layer contracts without public endpoints.
- Vitest unit/invariant/boundary tests and Playwright E2E/axe checks.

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

**Milestone 4: Accessibility, privacy, and live-model evaluation hardening.** Run manual screen-reader/zoom/forced-colors/device checks, bilingual human review, prompt-injection and privacy review, and a labeled live GPT-5.6 evaluation set. Do not start persistence or broad platform features in that pass.
