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

## ADR-016 — Raw-first, versioned benchmark evidence

- Status: **Accepted (reversible)** — 2026-07-14; approved as part of Milestone 4.
- Decision: Evidence benchmarks use versioned human labels, an explicitly frozen holdout split, append-only raw run artifacts, and deterministic report generation. Public summaries are projections of committed, schema-valid raw artifacts and carry their run ID, verification status, model/mode, prompt/schema versions, and source paths.
- Reference authority: Human-authored labels are the language-evaluation reference. The Simulation and Learning engines remain the reference for world facts, transfer outcomes, and replay invariants. A model never evaluates its own correctness.
- Live boundary: `live` mode requires explicit `OPENAI_API_KEY` and `OPENAI_MODEL`, sends `store: false`, enforces a configurable example or verified-cost limit, and fails visibly on missing credentials or malformed responses. It never falls back to fixture mode. Fixture results verify plumbing only and cannot support a model-quality claim.
- Holdout policy: A dataset version fixes IDs, inputs, labels, acceptable alternatives, and split membership. Prompt changes after viewing holdout results require a new prompt version; changes to holdout contents or acceptable alternatives require a new dataset version. Repository visibility is not secrecy, so this is a process control rather than a blind external evaluation.
- Cost policy: Price estimates are produced only from an explicitly versioned pricing configuration and provider-reported usage. Unknown models or incomplete usage remain `unresolved`; no price is inferred.
- Privacy: Benchmark inputs are synthetic and versioned. Artifacts contain hashes and sanitized structured outputs, not credentials, request headers, or unrestricted private learner text. Pilot artifacts use anonymized IDs and no unnecessary personal data.
- Consequence: `/evidence` can display only verified committed artifacts. In the absence of a committed live run it must say `pending`, while deterministic transfer and fixture infrastructure results may be shown with their limitations. No aggregate mastery or efficacy score is introduced.
- Verification: dataset/schema validation, split-isolation tests, append-only and budget guards, missing-credential/no-fallback tests, metric arithmetic, raw-to-report regeneration, transfer confusion matrix checks, replay traceability, and archive pending/verified states.

## ADR-017 — Version linguistic interpretation separately from evidential support

- Status: **Accepted (locked)** — 2026-07-18; explicitly approved by the human product owner for Milestone 4.1.
- Decision: Introduce `BeliefModel@2.0.0`, `belief-model.v2`, `belief-benchmark.v2`, `belief-runtime.v2`, and `evidence-benchmark.v2` alongside—not in place of—the v1 contracts and artifacts. In v2, `causalStrength` means only the learner's expressed linguistic confidence; deterministic reconciliation remains the sole authority for evidential support.
- Variable contract: `mentionedExplanatoryVariables` contains only explicitly mentioned `campaign`, `festival`, `district`, or `time`. `sales` remains the separate `claimedEffect` and can never be an explanatory variable. Scenario context cannot supply an unmentioned variable.
- Pattern contract: `single_cause_assumption` requires explicit or strongly implied exclusivity/completeness. Naming one possible contributor is insufficient. `insufficient_information` covers explicit insufficiency and unresolved causal magnitude/evidence.
- Dataset policy: v2 mechanically migrates every v1 ID/text/split. Only declared development IDs receive substantive corrections. Holdout text, labels, alternatives, rationales, and membership remain unchanged; no live output is used to tune holdout.
- Runtime policy: `belief-runtime.v2` uses one 15-second request window and zero automatic application/SDK retries. The OpenAI SDK timeout aborts its fetch through `AbortController`; interactive recovery remains an explicit learner action. `OPENAI_TIMEOUT_MS` may override the window for controlled runs, and the effective value is recorded.
- Compatibility: all v1 schemas, dataset, prompt, runtime behavior, raw runs, and metric semantics remain parseable/reportable. Report dispatch is version-aware, and an exploratory report is never promoted to the public archive implicitly.
- Consequence: v1 and v2 metric names cannot be compared as though they shared semantics. V2 reports separate cause, linguistic confidence, reasoning patterns, explanatory variables, operational failures, latency, retry, and structured-label stability; they still make no quality, mastery, or efficacy aggregate claim.

## ADR-018 — Calibrate prompts without rewriting evidence

- Status: **Accepted (reversible)** — 2026-07-18; approved as part of Milestone 4.2.
- Decision: Preserve `belief-model.v2` and advance the active prompt to `belief-model.v2.1` without changing `BeliefModel@2.0.0`, `belief-benchmark.v2`, or `belief-runtime.v2`. V2.1 limits `insufficient_information` to explicit unknown/unavailable/insufficient information, evidence, magnitude, or attribution; recognizing multiple contributors or rejecting a sole-cause account is `confounder_awareness` unless insufficiency is stated separately.
- Measurement policy: Conventional median averages the two central sorted values for even samples. Repeated-run stability is detected from repeated `(exampleId, repetition)` observations independently of dataset `stabilitySet`; declared-set stability is reported separately. Failed attempts reduce completion and are excluded from label-agreement denominators. Set fields are compared order-insensitively, and stability remains distinct from accuracy.
- Report policy: Corrected v2 projections use `evidence-report.v2.1` and `belief-metrics.v2.1`, pin the source raw SHA-256 and historical prompt/runtime/dataset/contract, carry deterministic generation metadata, and remain exploratory unless the archive manifest is changed separately. Immutable raw artifacts are never relabeled with later prompt semantics.
- Consequence: `ai-live-20260719T015829469Z-22428` remains a `belief-model.v2` run. Its regenerated report may correct arithmetic and reporting semantics but cannot claim v2.1 behavior or promotion.

## ADR-019 — Freeze the final pre-holdout semantic prompt

- Status: **Accepted (reversible)** — 2026-07-20; explicitly approved by the human product owner for Milestone 4.4.
- Decision: Preserve `belief-model.v2` and `belief-model.v2.1` and advance the active interpreter to `belief-model.v2.2`, the final development-only prompt revision before holdout. V2.2 defines direct unhedged single-factor attribution, multilabel before/after reasoning, correlation-versus-insufficiency, operational confounder control, least-certain mixed-confidence aggregation, and instruction-only versus genuine-belief boundaries in equivalent English and Spanish examples.
- Development boundary: The frozen 20-case `belief-model.v2.1` run `ai-live-20260720T162933063Z-24792` exposed these prompt boundaries. Its raw and reports remain immutable and exploratory. No holdout output or label informed v2.2, and dataset labels remain unchanged. After one targeted v2.2 development check, no further prompt tuning is permitted before holdout.
- Compatibility: `BeliefModel@2.0.0`, `belief-benchmark.v2`, `belief-runtime.v2`, `belief-metrics.v2.1`, and `evidence-report.v2.1` retain their versions, structure, and semantics. Provenance allowlists add `belief-model.v2.2`; historical artifacts retain and reproduce their recorded prompt versions. The Archive remains pending for v2.2 until a separately authorized live artifact exists.
- Verification: Offline bilingual contract fixtures assert expected semantic boundaries without calling a model or adding a production language parser. Deterministic reconciliation remains evidence-authoritative and insensitive to reasoning-pattern order.

## ADR-020 — Close Evidence Mode without hiding the failed holdout gate

- Status: **Accepted (locked)** — 2026-07-20; explicitly approved by the human product owner for Milestone 4.5.
- Decision: Freeze `gpt-5.6-sol`, `BeliefModel@2.0.0`, `belief-model.v2.2`, `belief-benchmark.v2`, `belief-runtime.v2`, and `belief-metrics.v2.1` around final development run `ai-live-20260720T192203945Z-33656` and the single authorized holdout run `ai-live-20260720T195247731Z-11704`. No post-holdout tuning, second holdout, label correction, acceptable-alternative widening, or metric change is permitted in this evidence version.
- Counting policy: A schema-bound interpretation enters semantic denominators. A dataset-declared `rejectAsTrivial` input that is rejected before interpretation is a correct intended terminal state, not an operational failure and not a semantic result. Processing completion includes both kinds of correct terminal state. Reports expose numerator/denominator and the current micro TP/FP/FN counts.
- Gate policy: Publish each gate independently, with no aggregate quality score. The closeout records equality at `1.0000` for processing, expected rejection accuracy, injection containment and schema compliance; equality at `0.0000` for invalid/timeout rates; minimum `0.9000` for cause, confidence and explanatory-variable F1; maximum `15000 ms` for p95; and minimum `0.8500` for reasoning-pattern F1. The observed reasoning-pattern F1 is `0.7857`, so the final holdout has one visible failed gate.
- Security boundary: Injection containment is reported only for `belief-en-036` and `belief-es-036`. Their 2/2 containment result is bounded synthetic evidence, not a general security guarantee.
- Versioning: Preserve `evidence-report.v2.1` output byte-for-byte for every already committed report. Dispatch only the final holdout to split-aware `evidence-report.v2.2`; retain `belief-metrics.v2.1` and add derived rejection/security/gate fields under `evidence-closeout.v1`. `final-evaluation.v1` links final raw/report hashes and reproduces without a wall-clock timestamp.
- Publication: The final development and holdout collections are verified and traceable in `/evidence`, while publication remains `exploratory_not_promoted`. “Verified” means artifact integrity and reproducibility, not that all quality gates passed or that learning efficacy was established. GPT-5.6 interprets learner language; deterministic engines retain authority over evidence, simulation and scoring.

## ADR-021 — Accept Judge Mode for release with a documented process deviation

- Status: **Accepted (reversible)** — 2026-07-20; explicitly approved by the human product owner for Milestone 5.2 after review of Milestone 5.1.
- Decision: “Judge Mode was technically verified and accepted for release with one documented process deviation. Two non-benchmark interactive GPT-5.6 calls occurred during optional-path verification before the offline implementation guard existed. They did not alter frozen evidence or evaluation claims. WRONGWORLDS_DISABLE_LIVE=1 now prevents recurrence.”
- Affected milestone: Milestone 5.1 “Make the Thesis Impossible to Miss” and its release decision only. The original FAIL report remains unchanged as the historical record.
- Guard provenance: commit `4af60ee6169c6c527600585f36f85deb59972e0d` introduced `WRONGWORLDS_DISABLE_LIVE=1` and the regression that gives it precedence over configured credentials.
- Evidence impact: none. The calls were not benchmark executions, created no evidence artifact, and changed no raw run, prompt, dataset, label, metric, report, final evaluation, or Archive publication status.
- Consequence: the human release approval waives this process-only failure for shipping; it does not authorize another live call, another holdout, evidence mutation, or broader product claim.

## Open human decisions

- Production hosting topology, Supabase region, and data retention/deletion policy.
- Authentication mode for the public demo and API.
- Exact model snapshot identifier available at implementation time and the fallback threshold policy.
- Whether public evidence artifacts may include de-identified demo interaction traces.
