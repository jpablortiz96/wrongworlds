# Build Log

This append-only log records meaningful repository changes, validation performed, decisions affected, and known follow-ups. Do not rewrite historical entries; add corrections as new entries.

## 2026-07-13 — Repository governance baseline

- Author: Codex, acting from a human-provided product brief.
- Added only the requested governance and specification documents; no application code, components, generated app, dependencies, or packages were created.
- Locked the MVP boundary, deterministic truth authority, four-layer architecture, accessible equivalence, evidence requirements, and Signal City reference causal model.
- Recorded reversible and open human decisions without resolving them implicitly.
- Validation: confirmed all 17 requested files exist, all 17 workspace files outside `.git` are Markdown, no Markdown fence is unbalanced, no trailing whitespace was found, and no application/dependency artifact exists. Independently enumerated all 48 Signal City inputs: campaign/festival/district invariants produced zero arithmetic errors and both observed district series matched the specified equations. Mermaid source, document cross-references, terminology, claims, and scope were reviewed manually.
- Follow-up: execute the proposed Milestone 1 in `README.md` only after human review and approval of this baseline.

## 2026-07-13 — Milestone 1 deterministic vertical foundation

- Author: Codex, implementing a human-approved milestone and explicit causal correction.
- Scope satisfied: executable Next.js/TypeScript vertical slice; four layer boundaries; runtime-validated `ScenarioManifest`; pure generic simulation; deterministic logical action log and state machine; bilingual accessible 2D golden path; Evidence Card/manifest; protocol-neutral integration contracts; unit, boundary, E2E, reduced-motion, and axe checks.
- Causal correction: ADR-011 supersedes ADR-010. Signal City v1.1 defines campaign `+10`, festival `+40`, coastal district `+20`, and compound before/after change `+70`. Numeric truth lives only in `src/scenarios/signal-city/manifest.ts`.
- Reversible decisions: layer-first `src/` layout, Zustand in-memory client session, plain contained CSS instead of Tailwind for this slice, logical `step-N` timestamps, and deterministic FNV-1a trace IDs (ADRs 012–013).
- Dependencies installed and pinned: Next 16.2.10, React/React DOM 19.2.7, Zustand 5.0.14; TypeScript 6.0.3, ESLint 9.39.5/Next config 16.2.10, Vitest/coverage 4.1.10, Playwright 1.61.1, and axe Playwright 4.12.1. ESLint 10/TypeScript 7 were initially resolved, produced peer warnings, and were replaced before implementation verification.
- Narrow simulation run: `npm test -- --reporter=verbose src/core/simulation` → 2 files passed, 15 tests passed.
- Full coverage run: `npm run test:coverage` → 6 files passed, 25 tests passed; statements 84.85% (269/317), branches 74.43% (131/176), functions 97.26% (71/73), lines 86.3% (252/292).
- Final gate: `npm run verify` exited 0. `npm run lint` exited 0 with no findings; `npm run typecheck` exited 0; `npm test` passed 6/6 files and 25/25 tests; `npm run build` compiled and statically generated `/`; `npm run test:e2e` passed 4/4 Chromium tests in 13.1 seconds.
- E2E coverage: full keyboard-operated golden path through Evidence Card, EN→ES state preservation, reduced-motion fracture animation disabled, and axe serious/critical A/AA scans on Intro and completed Evidence Card.
- Failed attempts retained for transparency: first Playwright run failed 4/4 before page execution because the Chromium headless-shell download had timed out; after installing that required binary, three tests timed out because an exact accessible-name locator included descriptive label text; after correcting the keyboard locator, one reduced-motion assertion failed only on CSS duration serialization. The implementation/test were corrected and the final complete run passed.
- Browser visual-inspection plugin could not bootstrap because the environment omitted required sandbox metadata. No alternate browser-control surface was added; Playwright/axe remained the executed browser evidence.
- Not implemented: OpenAI/GPT, Supabase, Three.js/R3F, PWA, REST, MCP, embed, authentication, analytics, generated assets, second world, dashboard, payments, or educational scores.
- Remaining verification: manual screen reader, zoom/reflow, forced-colors, physical mobile/touch, fluent bilingual, subject-matter, privacy/security, and production review. Automated accessibility checks are not a WCAG conformance claim.

## 2026-07-13 — Milestone 2 Make Signal City Feel Alive

- Author: Codex, implementing the human-approved immersive-parity milestone after commit `51f3f396fc3a605b9afa188b2fcd540a91e880ad`.
- Scope satisfied: dynamically loaded R3F/Three.js Signal City diorama; campaign/festival/coast/commerce representations; confidence-responsive Belief Core; traceable Evidence Tray; skippable and reduced-motion fracture treatment; reconstruction fragments; visible Immersive/Accessible 2D switch; automatic WebGL fallback; responsive layouts; typed parity adapters; and screenshot regression states.
- Authority preserved: no Simulation, Learning, Evidence, ScenarioManifest, or integration contract was changed. Visual components render `ExperienceReadModel` fields and contain no causal constants or imports of simulation/learning rule implementations. View, WebGL, camera, and animation state remain outside `LearningSession` and the logical action clock.
- Reversible decision: ADR-014 records the shared parity adapter, progressive WebGL enhancement, dynamic canvas loading, complete 2D fallback, and demand rendering under reduced motion.
- Dependencies added and pinned, and no others: `three@0.185.1`, `@react-three/fiber@9.6.1`, and `@react-three/drei@10.7.7`.
- Narrow immersive E2E: `npx playwright test tests/e2e/immersive-parity.spec.ts --update-snapshots --reporter=line` exited 0 with 4/4 passed. It covered immersive completion through DOM controls, view preservation, forced WebGL fallback, reduced motion, and four Windows Chromium screenshot baselines.
- Coverage: `npm run test:coverage` exited 0 with 8/8 files and 30/30 tests. Statements 84.9% (298/351), branches 73.09% (144/197), functions 96.38% (80/83), lines 87.26% (281/322). Coverage now includes the parity adapter and WebGL detector in addition to the existing core/scenario boundary.
- Final gate: `npm run verify` exited 0 in 98.2 seconds. `npm run lint` exited 0 with no findings; `npm run typecheck` exited 0; `npm test` passed 8/8 files and 30/30 tests; `npm run build` compiled and statically generated `/`; `npm run test:e2e` passed 8/8 Chromium tests in 59.9 seconds.
- Visual review: local PNG inspection confirmed a dormant inland entry state, active signage/festival/coast and increased commerce light after comparison, a readable partial Evidence Tray, and a focused coral fracture composition. The integrated browser-control connection remained unavailable because the environment omitted required sandbox metadata, so Playwright Chromium and local PNG inspection were used.
- Corrected during verification: fallback E2E originally used an ambiguous text locator; first canvas screenshots could not stabilize under continuous rendering; React lint rejected imperative camera mutation; and the temporal tray initially exposed a technical source ID. Locators, reduced-motion demand rendering, declarative phase camera position, and bilingual display copy were corrected before the final passing gate.
- Dependency audit: `npm audit --json` reported 2 moderate advisories (`next` through `postcss`); npm proposed an invalid major downgrade rather than a compatible patch. No forced audit mutation was applied. This requires dependency-owner review when an upstream compatible release is available.
- Remaining verification: manual NVDA/VoiceOver, 200%/400% zoom, forced colors, physical mobile/touch, representative GPU/browser performance and context-loss recovery, fluent bilingual review, and WCAG conformance review. Screenshot baselines are currently `chromium-win32` specific.
