# Limitations and Non-Claims

Status: Milestone 2 build limitations. These are not release claims for the full MVP.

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

- State is local in memory under a deterministic session ID. Refresh resets the journey; there is no resume, storage, deletion workflow, or multi-user isolation.
- Immersive and accessible views share tested commands and state, but the diorama has been automated only with Playwright Chromium/SwiftShader on one Windows environment. No representative low-end GPU, Safari/WebKit, Firefox, battery, thermal, or memory profile has been measured.
- WebGL absence falls back automatically to 2D. Context loss after successful startup and dynamic-chunk failure do not yet have dedicated recovery UI beyond browser/runtime failure behavior.
- There is no PWA installation/offline behavior, embed route, REST API, or MCP server.
- There is no OpenAI/model call. Free text is stored but not interpreted or graded; reconstruction and transfer use explicit structured selections.
- Signal City values, narrative, bilingual copy, and the school transfer fixture still require human subject-matter and fluent-language review.
- Automated Playwright/axe checks ran in Chromium only. No manual NVDA, VoiceOver, forced-colors, 400% zoom, touch-device, or full WCAG 2.2 AA conformance audit has been completed.
- Responsive CSS exists, but the mobile layout has not received a documented physical-device review.
- The limited orbit camera is optional and progression uses DOM controls; pointer/touch camera ergonomics and canvas contrast still require manual review. Screenshot baselines are platform-specific (`chromium-win32`).
- The in-app Evidence Manifest exists as a projection contract, but no immutable publishable evidence pack, checksummed raw artifact bundle, or one-command report renderer exists yet.
- Hosting topology, authentication, Supabase, row-level security, rate limits, privacy notice, consent, telemetry, retention/deletion, and threat model remain unimplemented and undecided.
- Deterministic FNV-1a IDs support replay/traceability but are not cryptographic integrity proofs and must not be used for security.
- There has been no learner research, controlled study, psychometric validation, production deployment, or production security assessment.

## Model-related limitations

No model is used through Milestone 2. A later natural-language interpreter may fail on ambiguity, code-switching, spelling, dialect, indirect reasoning, prompt injection, or model drift. Structured Outputs constrain shape, not truth. The current editable structured selections must remain the deterministic completion path.

## Data and evidence limitations

Signal City data is synthetic and deterministic. It deliberately removes noise and many real-world complications to isolate a concept; it is not a realistic estimator of campaign effectiveness. Future demo traces are not automatically representative of learners. Evidence artifacts may demonstrate that software followed rules, not that those rules are educationally valid.

## Release disclosure checklist

Before a public demo, replace or extend this baseline with the tested build SHA, supported browsers/devices, known accessibility defects, network/model dependencies, persistence/offline behavior, privacy notice, data deletion path, API/MCP authentication limits, and evidence-pack link. Unverified capabilities must be described as planned, not complete.
