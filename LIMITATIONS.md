# Limitations and Non-Claims

Status: Milestone 5.2 deployment preparation over Judge Mode and the immutable Evidence Mode closeout. These are not release claims for the full MVP.

## What the product does not claim

WrongWorlds does **not** claim that:

- One run teaches, proves, certifies, or permanently improves causal reasoning.
- The Learning Evidence Card is a validated assessment, grade, diagnosis, psychometric score, credential, or measure of intelligence/mastery.
- Clicks, time-on-task, confidence change, reflection length, or completion demonstrate learning.
- AI interpretation is always accurate, unbiased, equivalent across languages, or suitable as the authority on correctness.
- Signal City's synthetic scenario represents every marketing campaign, business context, or causal-inference method.
- A campaign can never cause sales changes. The supported conclusion is limited to the versioned Signal City world.
- The synthetic before/after fixture or its isolated deltas establish a universal causal rule.
- Automated axe-core checks prove WCAG 2.2 AA conformance.
- The immersive view is accessible solely because an accessible 2D alternative exists; both require testing.
- English and Spanish experiences are equivalent until reviewed by fluent humans and tested.
- PWA installation implies full offline functionality.
- The MVP is a production LMS, research platform, analytics suite, or secure multi-tenant enterprise service.
- REST, embed, or MCP availability implies xAPI/LTI conformance.
- Reproducible software evidence establishes educational efficacy.

## Known limitations at this milestone

- State is local in memory under a deterministic session ID. Refresh and the visible Restart action reset the journey; there is no resume, storage, deletion workflow, or multi-user isolation.
- Immersive and accessible views share tested commands and state, but the diorama has been automated only with Playwright Chromium/SwiftShader on one Windows environment. No representative low-end GPU, Safari/WebKit, Firefox, battery, thermal, or memory profile has been measured.
- WebGL absence falls back automatically to 2D. Context loss after successful startup and dynamic-chunk failure do not yet have dedicated recovery UI beyond browser/runtime failure behavior.
- There is no PWA installation/offline behavior, embed route, REST API, or MCP server.
- OpenAI interpretation runs only when both environment variables are configured. The curated product path uses exact final-development outputs visibly labeled as a verified replay; the own-belief path reports provider unavailability instead of silently using a fixture. Historical v1, v2, and v2.1 runs plus the final v2.2 development and single holdout runs are preserved as exploratory evidence; they do not establish general GPT-5.6 quality, availability, fairness, bilingual equivalence, or learning efficacy.
- Signal City values, Bloom Station values, narrative, bilingual copy, fixture heuristics, and prompt behavior still require human subject-matter and fluent-language review.
- Automated Playwright/axe checks ran in Chromium only. No manual NVDA, VoiceOver, forced-colors, 400% zoom, touch-device, or full WCAG 2.2 AA conformance audit has been completed.
- Responsive Judge Mode is covered at 390 px by Playwright and deterministic screenshots, but it has not received a documented physical-device review.
- The replacement Judge Mode gamefront remains isolated on `feat/wrongworlds-gamefront`. All 13 supplied production-art slots pass decode, expected-dimension, and real-alpha gates. The versioned judge-facing package contains ten deterministic WebP images plus a root Open Graph PNG; its edge-cleanup comparisons, labeled contact sheet, and full-resolution outputs received final human visual approval on 2026-07-21 for a feature-branch commit and guarded Preview only. This does not replace color-managed display or physical-device review. Preview approval does not authorize merge or production promotion, and the stable public deployment is intentionally unchanged.
- The limited orbit camera is optional and progression uses DOM controls; pointer/touch camera ergonomics and canvas contrast still require manual review. Screenshot baselines are platform-specific (`chromium-win32`).
- Development-mode R3F currently reports upstream `THREE.Clock` and `PCFSoftShadowMap` deprecations. They did not appear in the production-build E2E gate and were not changed without a behavior-preserving dependency path; cleanup remains a focused follow-up.
- The evidence pack is local and repository-backed; it is not signed, independently hosted, externally audited, or protected by cryptographic attestations. The archive artifact route is a strict read-only allowlist, not a general public API.
- Hosting topology, authentication, Supabase, row-level security, rate limits, privacy notice, consent, telemetry, retention/deletion, and threat model remain unimplemented and undecided.
- Deterministic FNV-1a IDs support replay/traceability but are not cryptographic integrity proofs and must not be used for security.
- There has been no learner research, controlled study, psychometric validation, or production security assessment.
- The offline-first Vercel deployment at `https://wrongworlds.vercel.app` passed the documented public Chromium journey and artifact checks. That point-in-time smoke test is not an uptime, latency, CDN, cold-start, capacity, cross-browser, or security guarantee; no telemetry or operational SLO is claimed.
- Production is intentionally offline with `WRONGWORLDS_DISABLE_LIVE=1`. Optional live enablement requires a separate human decision, server-only credentials, redeployment, and one explicitly authorized synthetic smoke test; it was not executed during Milestone 5.2.

## Model-related limitations

The language interpreter may fail on ambiguity, code-switching, spelling, dialect, indirect reasoning, prompt injection, or model drift. Structured Outputs constrain shape, not truth. Fixture mode is intentionally simple phrase matching and is not a proxy evaluation of GPT-5.6. V2 uses one 15-second request with no automatic retry; repeated v1 timeouts show that this remains an operational hypothesis, not an availability guarantee. There is no circuit breaker, quota UI, moderation workflow, consent flow, retention policy, or production telemetry. Structured selections and recorded comparisons remain the deterministic completion path.

The final v2.2 development raw contains 57 structured interpretations, two expected deterministic trivial rejections, and one timeout across 60 requests. The holdout was executed once: 18 structured interpretations and two correct expected trivial rejections across 20 processed cases, with no timeout, invalid output, unexpected rejection, or automatic retry. No post-holdout tuning occurred. Its principal measured weakness is multilabel reasoning-pattern classification (F1 `0.7857`, below the `0.8500` gate); ten exact mismatches remain in the report appendix. The 2/2 injection result is bounded to two synthetic cases and is not a general security guarantee. Both corpora are small, synthetic, team-authored, and not independently annotated. Acceptable alternatives can create leakage if widened after results, so any future changes require a new dataset version and explicit review.

The deterministic transfer benchmark found two false positives (`transfer-017` and `transfer-018`): irrelevant but sufficiently long prose combined with correct structured choices and a controlled action passes the current observable rubric. This is preserved as a known semantic limitation, not hidden or repaired by keyword rules. The other 28 scripted expectations matched. The benchmark does not establish behavior on real learner language.

Input/output hashes prove only that the local code hashed particular serialized values; they are not signatures or provider attestations. Live calls request `store: false`, but a production privacy/legal review is still required before sending learner text externally.

## Data and evidence limitations

Signal City data is synthetic and deterministic. It deliberately removes noise and many real-world complications to isolate a concept; it is not a realistic estimator of campaign effectiveness. Future demo traces are not automatically representative of learners. Evidence artifacts may demonstrate that software followed rules, not that those rules are educationally valid.

The pilot folder contains protocol, consent/privacy language, an empty response template, and descriptive analysis code only. No participants were recruited, no response data exists, and no pilot or efficacy result is claimed. Ethics/privacy/legal and independent bilingual review remain required before recruitment or a live public study.

## Release disclosure checklist

Before a public demo, replace or extend this baseline with the tested build SHA, supported browsers/devices, known accessibility defects, network/model dependencies, persistence/offline behavior, privacy notice, data deletion path, API/MCP authentication limits, and evidence-pack link. Unverified capabilities must be described as planned, not complete.
