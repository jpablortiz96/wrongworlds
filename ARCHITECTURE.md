# Architecture

Status: **MVP architecture baseline with Milestone 5.2 deployment preparation over Judge Mode and the frozen Evidence Mode stack**. Locked boundaries are identified below; internal module layout remains reversible.

## Architectural goals

- Make simulation truth deterministic, pure, versioned, and independent of UI, persistence, and AI.
- Make the learning sequence explicit and auditable.
- Let immersive, accessible, embed, REST, and MCP surfaces share commands and read models.
- Constrain every AI interaction with schemas, eligibility rules, and deterministic validation.
- Preserve a narrow path to a demonstrable, testable Build Week release.

## Milestone 1 implemented dependency direction

```mermaid
flowchart TB
    Learner["Learner"] --> Immersive["Immersive diorama<br/>R3F + Three.js"]
    Learner --> Accessible["Accessible 2D Experience<br/>Next.js + React"]
    Immersive --> Adapter["Typed parity adapter<br/>shared intents + read model"]
    Accessible --> Adapter
    Adapter --> Store["Zustand orchestration"]
    Store --> Learning["Learning Engine<br/>state machine + action rules"]
    Store --> Scenario["Signal City scenario adapter"]
    Scenario --> Simulation["Generic Simulation Engine<br/>pure manifest-driven functions"]
    Manifest["Validated ScenarioManifest<br/>+10 / +40 / +20"] --> Simulation
    Scenario --> Learning
    Learning --> Evidence["Evidence projector<br/>Card + Manifest"]
    Contracts["Integration contracts<br/>no transport"] -. "typed boundary" .-> Learning
```

Implemented paths:

- `src/core/simulation/` imports only simulation modules.
- `src/scenarios/signal-city/` owns manifest values and experiment/transfer fixtures.
- `src/core/learning/` consumes comparisons and observable actions, not sales formulas.
- `src/core/evidence/` projects recorded session state; it does not infer missing evidence.
- `src/experience/` and `src/i18n/` render/dispatch shared domain contracts.
- `src/experience/adapters/experience-parity-adapter.ts` is the UI-to-domain bridge for both views. It delegates existing commands and experiments, and projects presentation-only state without causal arithmetic.
- `src/experience/components/judge-experience.tsx` is a compressed presentation projection, not a parallel simulation. Its seven activations dispatch the existing learning/Bloom commands, use manifest-driven comparisons, and consume the same parity read model as the ordinary path.
- `src/experience/immersive/` is dynamically loaded, renders the adapter read model, and imports no simulation engine, manifest, state machine, or evidence rule implementation.
- `src/scenarios/signal-city/judge-replay.ts` contains exact bilingual interpretations preserved in the immutable final-development raw. A regression test pins the source raw SHA-256 and compares models, hashes, and latencies field-for-field; replay provenance is never labeled live.
- `src/integrations/evidence/load-final-evaluation-summary.ts` runtime-validates and projects the compact homepage scorecard from the frozen final evaluation. UI components do not own benchmark values.
- `src/integrations/contracts/` defines envelopes/read models without REST, MCP, or embed code.

## Target MVP system context and dependency direction

```mermaid
flowchart TB
    Learner["Learner"] --> Web["Experience UI<br/>Next.js + React"]
    Host["Embedding host"] --> Embed["Embed route"]
    Client["API client"] --> REST["REST API v1"]
    MCPClient["MCP client"] --> MCP["Read-only MCP server"]

    subgraph Experience["Experience UI"]
      Web --> Immersive["Immersive view<br/>React Three Fiber"]
      Web --> Accessible["Accessible 2D view"]
      Immersive --> Store["Session store / commands"]
      Accessible --> Store
    end

    subgraph Integration["Integration Layer"]
      Embed --> AppService["Application services"]
      REST --> AppService
      MCP --> ReadModels["Read models"]
    end

    Store --> AppService
    AppService --> Learning["Learning Engine<br/>state machine + rubrics"]
    Learning --> Simulation["Simulation Engine<br/>pure deterministic functions"]
    Learning --> AIGateway["AI adapter<br/>Responses API + schemas"]
    AIGateway --> OpenAI["GPT-5.6 Sol"]
    AppService --> Repo["Repository ports"]
    ReadModels --> Repo
    Repo --> Supabase["Supabase PostgreSQL"]
    AppService --> Events["Append-only learning events"]
    Events --> Repo
    Events --> Evidence["Evidence pack exporter"]
```

This second diagram is the target full-MVP shape, not a claim that its AI, persistence, immersive, REST, embed, MCP, or evidence-export nodes exist in Milestone 1. Arrows show allowed runtime dependency direction. Simulation imports nothing from Learning, UI, integrations, AI, or persistence. Integrations cannot bypass application services to mutate state. MCP will be read-only.

## Layer responsibilities

### 1. Simulation Engine — locked boundary

Owns:

- Versioned world definition and causal graph.
- Valid input ranges and intervention validation.
- Pure scenario evaluation and counterfactual comparison.
- Deterministic derived facts used by rubrics.

Does not own learner progression, prose feedback, rendering, database access, network calls, locale text, or model calls. Given the same validated manifest, seed, state, and action sequence, it returns byte-equivalent canonical JSON. Milestone 1 runtime-validates manifests and emits typed errors without partial results.

### 2. Learning Engine — locked boundary

Owns:

- Golden-path state machine.
- Evidence/reveal catalog, prerequisites, and eligibility.
- Belief and reflection interpretation contracts.
- Deterministic claim rubric and completion rules.
- Transfer Challenge definition/evaluation.
- Learning Evidence Card projection.

New interactive interpretations use frozen prompt `belief-model.v2.2` with unchanged `BeliefModel@2.0.0`, then deterministic reconciliation combines them with recorded comparisons. Prompts v1, v2, and v2.1 remain historical contracts for preserved fixtures and raw runs. Linguistic confidence is not evidential validity, explanatory variables exclude the `sales` effect, and structured selections/action rules still determine reconstruction and transfer; model output cannot unlock or grade. The own-belief server action accepts the explicitly configured live provider or returns a recoverable unavailable result; only deterministic E2E mode may use its clearly labeled fixture.

### 3. Experience UI — locked boundary

Owns:

- Bilingual presentation and local interaction state.
- Immersive and accessible projections of the same session read model.
- Keyboard, screen-reader, reduced-motion, captions/transcripts, contrast, focus, and error UX.
- PWA shell and offline-safe static content behavior in a later milestone.

It dispatches typed commands and renders typed read models. It does not calculate sales, causal effects, fracture eligibility, or correctness. Milestone 2 makes the dynamically loaded immersive view primary on WebGL-capable devices. Accessible 2D remains a complete keyboard path and automatic fallback. View selection and WebGL capability are presentation state and never enter the learning action log.

### 4. Integration Layer — locked boundary

Owns:

- Iframe-ready embed route and postMessage contract.
- Versioned REST resources and errors.
- Read-only MCP tools/resources.
- Authentication/authorization adapters and rate boundaries when selected.
- Future adapter seams for web components, xAPI, and LTI 1.3.

It translates protocols to application commands/queries. Milestone 1 implements protocol-neutral command/read-model contracts only; there are no public endpoints. No xAPI or LTI implementation belongs in the MVP.

## Application flow

1. A client creates or resumes a run through an application service.
2. Commands carry `runId`, expected `stateRevision`, a client event ID, and typed payload.
3. The service validates authorization, idempotency, transition legality, and payload.
4. Learning Engine applies progression rules and calls Simulation for world facts.
5. If interpretation is needed, the AI adapter receives minimal state and an explicit JSON Schema. Returned content is untrusted until validated.
6. The service atomically stores the resulting event(s), new revision, and provenance.
7. All clients receive the same read-model shape; presentation varies, meaning does not.

## State, persistence, and provenance

- Zustand holds the local client session and UI orchestration in Milestone 1, not simulation truth. There is no persistence yet.
- Supabase PostgreSQL is the durable system of record for runs and learning events.
- Optimistic concurrency uses a monotonically increasing `stateRevision`.
- Commands are idempotent by `(runId, clientEventId)`.
- Records that depend on content or logic include `worldVersion`, `engineVersion`, `learningPolicyVersion`, and `schemaVersion`.
- AI records include configured model, prompt-template version, schema version, latency, mode, and input/output hashes. Raw text remains only in the existing local session; keys and full provider payloads are not stored in evidence.
- V2 benchmark records additionally pin runtime-profile version, effective timeout/retry policy, exact requested IDs, and dataset/contract versions. These fields cannot be inferred later from current defaults.
- Timestamps support ordering and operations; they never affect simulation results.

## AI failure and safety behavior

- Missing `OPENAI_API_KEY` or `OPENAI_MODEL` selects visibly labeled deterministic fixture mode before a call. Once enabled, timeout, unavailable model, invalid output, or failed validation becomes a recoverable error; it never silently changes model or mode.
- `belief-runtime.v2` provides one 15-second provider window with zero automatic retries. The SDK's own retries are disabled, its timeout aborts the fetch, and any retry in the product is an explicit manual action. Historical v1 evaluation remains reproducible as 8 seconds plus at most one application retry.
- Free-form model text is not executable and cannot become database queries, simulation inputs, or HTML.
- Reveal selection is an intersection: `model suggestion ∩ deterministically eligible reveal IDs`.
- Correctness is computed by a rubric over structured claims, actions, and simulation facts. AI feedback cannot change the result.
- Learner text is treated as untrusted data and minimized before external transmission.

## Contracts and versioning

- Domain types are proposed in `docs/domain-model.md`.
- Signal City truth is specified in `docs/signal-city-spec.md`.
- Public REST lives under `/api/v1`; breaking changes require `/v2` or explicit pre-v1 migration.
- Embed messages use namespaced types and a protocol version.
- Evidence exports are immutable, manifest-driven bundles.

### Milestone 4 evidence pipeline

The evidence package is an offline evaluation and publication pipeline, not a fifth source of product truth:

1. Versioned JSONL datasets contain synthetic inputs and human-authored reference labels. Development and frozen holdout membership are explicit. V1 and v2 belief datasets are separate; v2 holdout is a mechanical migration while development corrections are declared.
2. Thin CLI runners call the production belief interpreter and Bloom transfer implementation. Live AI mode is opt-in, bounded, server-side, `store: false`, and has no fixture fallback.
3. Every invocation writes one new schema-valid raw artifact. Existing run files are never overwritten.
4. Pure metric functions dispatch by raw contract. V1 retains its original strength/variable semantics; v2 separately derives cause acceptable match, linguistic-confidence acceptable match, reasoning/explanatory-variable precision/recall/F1, invalid-output/timeout/retry rates, conventional latency median, nearest-rank tail percentiles, explicit repeated-run stability, and declared stability-set evaluation. Accuracy and stability remain separate; no opaque combined score is computed.
5. Reports, CSV tables, and SVG plots are regenerated from immutable raw artifacts. V2 reports pin their report/metrics versions, source raw SHA-256, deterministic generation metadata, contract, historical prompt, dataset, runtime, and publication status. `evidence:verify` recalculates them offline and rejects drift, common mojibake, or untraceable public references.
6. The server-rendered `/evidence` archive reads a committed manifest that points only to verified raw/report artifacts. Missing live evidence is rendered as pending.

Benchmark code may observe integration diagnostics, but it cannot mutate a learning session or replace deterministic reconciliation. Replays rebuild session/card projections from recorded actions and verify provenance; they do not manufacture learner events.

## Quality gates

| Boundary | Required verification |
|---|---|
| Simulation | Unit, property, invariant, fixture/snapshot, and same-input/same-output tests |
| Learning Engine | State-transition, rubric, reveal eligibility, AI-validation, and fallback tests |
| UI | Component behavior, localization, keyboard, reduced-motion, and automated accessibility tests |
| End to end | Golden path across both views and locales with Playwright; axe-core scans |
| Integration | Contract tests, invalid-input tests, idempotency, read-only MCP enforcement |
| Evidence | Clean-environment reproduction of metrics and plots from included raw inputs |

## Security and privacy baseline

- Default-deny mutation authorization; MCP exposes no mutation tools.
- Validate all input at protocol and domain boundaries.
- Apply content security policy, iframe origin allowlist, secure postMessage origin checks, rate limits, and database row-level security before public deployment.
- Do not place service credentials in browser bundles, logs, or evidence packs.
- Collect no demographic or sensitive learner data for the MVP unless a later approved requirement and policy demand it.

## Deployment shape (reversible)

A single Next.js web deployment may host UI and REST routes; a separate TypeScript process may host MCP where transport requirements demand it. Both consume shared application/domain packages. Supabase provides PostgreSQL. Exact hosting, regions, authentication, retention, and topology remain open human decisions.

Milestone 5.2 prepares the existing single Next.js application for an initial Vercel deployment without introducing persistence or infrastructure code. `outputFileTracingIncludes` packages the immutable final-evaluation input, Archive manifest, and allowlisted evidence files read by server-rendered routes. They are read-only deployment inputs, not mutable runtime state. The homepage projects only `enabled`, `disabled`, or `unavailable` live-mode status to the client; API keys remain inside the server action/provider boundary.

The production deployment at `https://wrongworlds.vercel.app` uses `WRONGWORLDS_DISABLE_LIVE=1` in Vercel Preview and Production. The guard takes precedence over configured credentials, keeps the curated replay independent, and makes optional live unavailability explicit. A later human-authorized live profile requires server-only `OPENAI_API_KEY` and `OPENAI_MODEL=gpt-5.6-sol`; interactive results still cannot write benchmark evidence. Public deployment does not resolve the still-open authentication, persistence, retention, privacy, telemetry, or production-security decisions.

### Gamefront presentation branch

The `feat/wrongworlds-gamefront` branch replaces only the curated Judge Mode presentation with a full-viewport, five-act game shell. A presentation-only controller projects the existing `ExperienceReadModel`; real learning commands still collect the three Signal City comparisons, unlock the deterministic fracture, reconcile the existing `ReasoningChangeMap`, and submit the existing Bloom Station rubric. React components do not own scenario arithmetic, unlock rules, scoring, or benchmark facts.

The gamefront art contract is an exact, typed 13-slot manifest under `/public/gamefront/v1/`. A server-only loader reports which slots are present; an unavailable slot renders no broken image, while `npm run gamefront:assets` independently blocks release unless every required file decodes at its expected dimensions with both transparent and visible pixels. The supplied final set uses two 1672×941 world masters, one 1672×941 RGBA fracture overlay, five consistently framed 1086×1448 Echo poses, and five 1254×1254 compositing objects. A deterministic source-edge pass replaces green-dominant matte pixels from neighboring foreground colors while preserving alpha and dimensions; the intentional fracture-effect overlay is excluded. All assets retain real alpha channels, and localized text, values, controls, state styling, and causal revelation remain HTML/CSS layers. The human product owner granted final visual approval on 2026-07-21 for one focused gamefront commit, feature-branch push, and guarded Vercel Preview. The stable public deployment remains on its previously released commit; merge, production promotion, live GPT, benchmark, holdout, and frozen-evidence changes remain unauthorized.

The judge-facing presentation package is a deterministic projection of real production states, not a parallel demo implementation. `npm run submission:capture` forces the offline public profile, clears only Next/Image's generated derivative cache, drives the same state machine with Playwright, normalizes pointer/focus state, rejects POST requests and incomplete assets, and writes the versioned `public/submission/v1/` inventory plus the root Open Graph image. `npm run submission:verify` checks the exact manifest, dimensions, formats, decodability, opacity, entropy, and byte-size bounds. A labeled contact sheet remains review-only under ignored `test-results/`; no presentation artifact is treated as educational or benchmark evidence.
