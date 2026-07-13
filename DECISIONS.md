# Architecture Decision Records

Short ADRs record consequential decisions. Status values are `Accepted (locked)`, `Accepted (reversible)`, `Proposed`, or `Superseded`. Locked changes require explicit human approval.

## ADR-001 — Ship one complete world

- Status: **Accepted (locked)** — 2026-07-13
- Decision: Build Signal City completely; do not build a second world for the MVP.
- Rationale: Learning coherence and evidence quality matter more than catalog breadth.
- Consequence: Domain contracts may be extensible, but no work may be justified solely by a hypothetical second world.

## ADR-002 — Deterministic truth boundary

- Status: **Accepted (locked)** — 2026-07-13
- Decision: Pure functions compute world state, causal outcomes, valid interventions, and rubric truth. AI cannot write or override them.
- Rationale: Results must be testable, explainable, and reproducible.
- Consequence: AI outputs are advisory inputs to a validator, never authoritative outputs.

## ADR-003 — Four architectural layers

- Status: **Accepted (locked)** — 2026-07-13
- Decision: Separate Simulation Engine, Learning Engine, Experience UI, and Integration Layer with explicit contracts.
- Rationale: The same truth and learning progression must serve immersive, accessible, embed, REST, and MCP surfaces.
- Consequence: UI and integrations may not duplicate simulation formulas or progression rules.

## ADR-004 — Web-first TypeScript stack

- Status: **Accepted (locked)** — 2026-07-13
- Decision: Use Next.js, React, TypeScript, Tailwind CSS, React Three Fiber/Three.js, Zustand, Supabase PostgreSQL, Vitest, Playwright, axe-core, and a TypeScript MCP server.
- Rationale: One typed ecosystem supports the PWA, visual experience, APIs, tests, and integrations within Build Week.
- Consequence: Native apps and alternate application frameworks are out of scope.

## ADR-005 — Structured AI interactions

- Status: **Accepted (locked)** — 2026-07-13
- Decision: Use the OpenAI Responses API with GPT-5.6 Sol and JSON Schema Structured Outputs for scoped interpretation, reveal selection, and reflection feedback.
- Rationale: Schema validation and provenance constrain model behavior.
- Consequence: Model unavailability must degrade to deterministic, prewritten paths; model output is never rendered or acted upon before validation.

## ADR-006 — Equivalent accessible experience

- Status: **Accepted (locked)** — 2026-07-13
- Decision: Provide an accessible 2D view using the same state and commands as the immersive view, targeting WCAG 2.2 AA.
- Rationale: Accessibility cannot depend on making a 3D canvas semantically sufficient.
- Consequence: Every new immersive interaction needs an equivalent keyboard- and screen-reader-operable interaction before it is done.

## ADR-007 — Minimal integration surface

- Status: **Accepted (locked)** — 2026-07-13
- Decision: Ship an iframe-ready embed route, versioned REST API, and basic read-only MCP; design contract seams for future web component, xAPI, and LTI adapters without implementing them.
- Rationale: Demonstrate interoperability without sacrificing the core world.
- Consequence: Integrations use application services and read models; they do not access database internals or simulation formulas directly.

## ADR-008 — Event-derived learning evidence

- Status: **Accepted (locked)** — 2026-07-13
- Decision: Derive the Learning Evidence Card and evidence pack from timestamped learner actions, inspected evidence, deterministic evaluations, and version metadata—not opaque scores.
- Rationale: Claims should be auditable and reproducible.
- Consequence: Missing evidence is reported as missing, not inferred by AI.

## ADR-009 — Persistence minimization

- Status: **Accepted (reversible)** — 2026-07-13
- Decision: Persist runs, commitments, actions, reflections, evaluations, and provenance required for resume/evidence; avoid unrelated personal data.
- Rationale: Minimize privacy and operational risk.
- Consequence: Exact schema normalization and retention periods require a later human decision before deployment.

## ADR-010 — Signal City zero-effect reference truth

- Status: **Superseded by ADR-011** — 2026-07-13
- Decision: The initial governance baseline assigned campaign effect `0` and festival effect `40`.
- Reason superseded: Human product review determined that the core lesson should distinguish a contributing cause from the primary explanation of a compound observed change, rather than imply that the campaign had no effect.

## ADR-011 — Manifest-driven contributing-cause truth

- Status: **Accepted (locked)** — 2026-07-13; explicitly approved by the human product owner for Milestone 1.
- Decision: Signal City v1.1 defines campaign direct effect `+10`, festival effect `+40`, and coastal district effect `+20`. The observed before/after states move from baseline/inland/no campaign/no festival to coastal/campaign/festival, producing `+70`; a controlled campaign comparison attributes only `+10` directly to the campaign.
- Rationale: A cause may contribute without explaining the full observed change. Temporal co-occurrence alone is insufficient to estimate a causal effect or establish the campaign as the primary cause.
- Consequence: The supported conclusion is: “The campaign may have contributed, but the observed before-and-after increase is insufficient to estimate its causal effect or conclude that it was the primary cause.” Specifications, content, tests, and evidence must distinguish observed change from isolated effects.
- Implementation constraint: Numeric effects and allowed interventions live in a typed, runtime-validated `ScenarioManifest`; the generic Simulation Engine must accept other conforming manifests without code changes. React components, stores, translations, and learning rules may not contain causal arithmetic.

## ADR-012 — Milestone 1 layer-first module layout and plain CSS

- Status: **Accepted (reversible)** — 2026-07-13
- Decision: Organize the vertical slice under `src/core/{simulation,learning,evidence}`, `src/scenarios/signal-city`, `src/experience`, `src/i18n`, and `src/integrations/contracts`. Use contained global CSS for the museum visual language; defer Tailwind until it materially improves later component/token work.
- Rationale: The layout makes dependency direction visible and keeps scenario data outside generic engines. Plain CSS avoids an unnecessary milestone dependency while the visual system is still a single experience.
- Consequence: This differs from the illustrative folder layout and does not exercise Tailwind yet, but preserves the four locked boundaries. Any later move to Tailwind must not change behavior or duplicate causal/learning logic.

## ADR-013 — Logical action clock and deterministic local IDs

- Status: **Accepted (reversible)** — 2026-07-13
- Decision: Milestone 1 uses an in-memory Zustand session, sequential logical timestamps (`step-N`), canonical sorted JSON, and FNV-1a-based deterministic observation/action IDs.
- Rationale: Replay and evidence order must not depend on `Date.now()`, randomness, network, or persistence before a privacy/storage decision exists.
- Consequence: Refresh resets the session. FNV IDs are traceability aids, not cryptographic integrity or globally unique security identifiers.

## ADR-014 — Shared parity adapter and progressive immersive enhancement

- Status: **Accepted (reversible)** — 2026-07-13
- Decision: Both experience modes consume a typed `ExperienceReadModel` and send `ExperienceIntent` values through thin accessible/immersive adapters that delegate to the existing engines. Load Three.js/R3F dynamically, prefer immersive mode when WebGL is available, and fall back automatically to the complete 2D path when it is not.
- Rationale: The diorama can become the primary presentation without becoming a second source of simulation truth or a keyboard/accessibility dependency.
- Consequence: View mode, WebGL capability, camera state, animation progress, and skip state are presentation-only. They cannot enter `LearningSession`, affect the logical clock, decide fracture eligibility, or change evidence. Reduced motion uses demand rendering for stable, non-continuous canvas output.
- Layout note: the small procedural diorama remains in one scene module plus a dynamic stage wrapper instead of one file per visual layer. This keeps the milestone asset-free and the render boundary easy to scan; split layers only when independent assets or materially different lifecycle behavior justify it.
- Verification: adapter replay parity, visual-boundary scans, immersive DOM-control E2E, view-switch preservation, WebGL fallback, reduced-motion, and four screenshot states.

## ADR-015 — Schema-bound language interpretation with deterministic reconciliation

- Status: **Accepted (locked)** — 2026-07-13; explicitly approved by the human product owner for Milestone 3.
- Decision: Use the OpenAI Responses API with the environment-selected `OPENAI_MODEL` to interpret initial and revised learner explanations into versioned Zod schemas. AI output remains advisory and is reconciled with recorded deterministic evidence before any claim is labeled supported, contradicted, untested, or unresolved.
- Model boundary: The application never substitutes a different model. Missing `OPENAI_API_KEY` or `OPENAI_MODEL` selects a visible deterministic fixture mode. API errors remain recoverable errors and never silently become fixture responses.
- Privacy/provenance: Calls are server-only and request `store: false`. Records retain prompt version, configured model, mode, latency, and input/output hashes; the existing session remains the sole owner of raw learner text. API keys and raw prompts are not logged.
- Transfer boundary: Bloom Station is `Exhibit 02`, the single approved Transfer Challenge inside the Signal City learning run, not a second complete WrongWorlds world. Its values live in a separate validated manifest and its success rubric is pure and observable.
- Consequence: AI can mirror language and phrase non-leading summaries. It cannot calculate outcomes, choose successful comparisons, unlock fracture, mutate `LearningSession`, or decide transfer success. Both experience surfaces consume the same AI and transfer read models.
- Verification: schema/fixture validation, bilingual and ambiguous fixtures, provider failure/recovery, deterministic reconciliation, false-positive prevention, Bloom invariants/rubric tests, cross-view equality, and fixture-mode E2E.

## Open human decisions

- Production hosting topology, Supabase region, and data retention/deletion policy.
- Authentication mode for the public demo and API.
- Exact model snapshot identifier available at implementation time and the fallback threshold policy.
- Whether public evidence artifacts may include de-identified demo interaction traces.
