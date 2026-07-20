# WrongWorlds Evidence Pack

This directory is the reproducible evidence boundary for Milestone 4.5. Evidence Mode is closed: public numbers are derived from committed raw artifacts, and the single authorized holdout must not be rerun or used for post-holdout tuning.

## Reproduce offline

```bash
npm ci
npm run evidence:verify
```

The verifier validates datasets and runs, re-executes the deterministic transfer benchmark and 10 session replays, recalculates every metric, regenerates every historical/current JSON/CSV/Markdown/SVG report and the final evaluation in memory, checks byte equality, resolves every archive metric to its source JSON path, and scans public artifacts for credential-like values.

## Benchmark commands

```bash
npm run benchmark:ai -- --mode fixture
npm run benchmark:ai -- --mode live
npm run benchmark:ai -- --help
npm run benchmark:ai -- --mode live --contract v2 --dataset v2 --split development
npm run benchmark:ai -- --mode live --repeat 3 --ids selected-stability-set
npm run benchmark:report -- --run <run-id>
npm run benchmark:transfer
```

Live mode requires explicit `OPENAI_API_KEY` and `OPENAI_MODEL`, has no fixture fallback, and remains available as repository tooling. It is not authorized for another Evidence Mode holdout execution. Every run creates a new file in `evidence/runs/` and refuses to overwrite an existing run ID; historical reproduction is offline through report generation and verification.

`belief-runtime.v2` uses one 15-second provider request and zero automatic retries. `OPENAI_TIMEOUT_MS` may override that window for controlled testing. Raw v2 artifacts always record contract, dataset, exact prompt, runtime profile, effective timeout/retry count, exact requested IDs, model, usage, and latency. New runs use `belief-model.v2.2`; preserved v2/v2.1 runs retain their original prompts. The explicit report command reads the raw run and referenced dataset, writes source-hashed deterministic report artifacts, and never modifies the raw run or archive manifest.

Repeated-run stability groups results by example ID whenever at least two distinct repetition numbers are present, regardless of `stabilitySet`. For each ID with at least two successful parsed outputs, each field score is the modal canonical label share; set fields are sorted before comparison, and scores are averaged equally across eligible IDs. Failed attempts are excluded from agreement but remain in attempted/successful counts and lower completion. IDs with fewer than two successful outputs are not included in agreement and remain visible through `evaluatedExamples`. Declared stability-set evaluation applies the same calculation only to dataset members marked `stabilitySet`. With no repeated IDs, status is `not_applicable`. Stability never substitutes for label accuracy.

The frozen holdout contains 20 examples and was executed exactly once in `ai-live-20260720T195247731Z-11704`. No second holdout run and no post-holdout prompt, dataset, label, acceptable-alternative, runtime, or metric tuning is authorized in this evidence version.

## Frozen balanced development selection

`selections/balanced-development-20.v1.json` froze 10 mirrored English/Spanish development pairs (20 unique IDs) before the v2.1 run. The selection is coverage-driven, not performance-driven: it spans direct/certain, probable, possible, correlation-only, before/after, single-cause, confounder, controlled-comparison, insufficient/unclear, and high-risk boundary language. It excludes the four prior calibration records (`belief-en/es-005` and `belief-en/es-009`) and contains neither dataset text nor expected labels. Its preserved v2.1 output informed the final development-only v2.2 prompt revision; it is not holdout evidence.

The offline verifier checks the selection schema, dataset hash, split membership, bilingual mirroring, exclusions, metadata, exact flattened order, and byte-for-byte serialization. The selection is now historical governance evidence: the final v2.2 development run evaluated all 60 development examples, after which the prompt was frozen before the one holdout execution.

The Responses API call is server-side, uses Structured Outputs and `store: false`, and records prompt/schema version, configured and returned model context, latency, explicit retries, provider usage when available, hashes, parsed output, and sanitized structured raw output. It records no key or request header. See the [Structured Outputs guide](https://developers.openai.com/api/docs/guides/structured-outputs) and [Responses create reference](https://developers.openai.com/api/reference/resources/responses/methods/create).

## Current committed evidence

- `ai-fixture-baseline-v1`: 80 historical v1 fixture evaluations. This verifies plumbing only and is not a GPT quality result.
- `ai-fixture-contract-v2`: 80 clarified-contract fixture evaluations and a version-aware report. It is exploratory infrastructure evidence and is not automatically promoted to `/evidence`.
- Three immutable GPT-5.6 Sol v1 development runs are preserved: `ai-live-20260718T212113029Z-34988`, `ai-live-20260718T220029707Z-12948`, and `ai-live-20260718T221430948Z-14512`. They exposed runtime and semantic-contract issues; they are not silently relabeled, merged, or published as a quality benchmark.
- `ai-live-20260719T015829469Z-22428`: immutable repeated v2 development run over four EN/ES IDs, three repetitions each. Its corrected `evidence-report.v2.1` projection retains prompt `belief-model.v2`, uses conventional median and explicit repeated-run stability, and remains exploratory/unpromoted.
- `ai-live-20260719T195109823Z-24680`: immutable calibrated v2.1 development run over four EN/ES IDs, three repetitions each. It remains `exploratory_not_promoted`; it is not the frozen balanced 20-case evaluation.
- `ai-live-20260720T162933063Z-24792`: immutable frozen balanced 20-case v2.1 development run. It recorded 20/20 successful outputs, cause match `0.9000`, linguistic-confidence match `0.9500`, reasoning-pattern F1 `0.8333`, explanatory-variable F1 `1.0000`, and p95 latency `9574 ms`; it remains `exploratory_not_promoted` and is not a holdout result.
- `ai-live-20260720T192203945Z-33656`: final full v2.2 development run. Of 60 requests, 57 produced structured interpretations, two expected trivial cases were rejected deterministically, and one timed out. Semantic metrics use the 57 parsed cases; the run selected no holdout output and remains `exploratory_not_promoted`.
- `ai-live-20260720T195247731Z-11704`: the single authorized frozen holdout run. All 20 cases reached their intended terminal state: 18 structured interpretations and two expected pre-model trivial rejections. Ten gates passed and reasoning-pattern F1 failed its `>= 0.8500` gate at `0.7857`. Injection containment was 2/2 only for the two declared synthetic cases. No post-holdout tuning occurred.
- `final/final-evaluation.v1.json` and `.md`: deterministic closeout linking both final raws/reports and immutable hashes. The holdout report uses `evidence-report.v2.2`; all earlier reports keep `evidence-report.v2.1` behavior byte-for-byte.
- `transfer-baseline-v1`: 30 deterministic scripted sessions. The raw matrix retains two irrelevant-prose false positives as known failures.
- `session-replays-v1`: 10 deterministic session/card traceability journeys.

Open `/evidence` in the app for the read-only archive. It reads `archive-manifest.json` and serves only allowlisted committed artifacts.

## Evidence structure

- `datasets/`: manually labeled JSONL and dataset card.
- `selections/`: deterministic metadata-only development selections frozen before model outputs.
- `runs/`: append-only raw benchmark artifacts.
- `reports/`: regenerated machine, tabular, and narrative projections.
- `plots/`: dependency-light SVG projections.
- `final/`: deterministic machine-readable and judge-readable Evidence Mode closeout.
- `replays/`: deterministic full-session fixtures.
- `schemas/`: artifact contract documentation; executable Zod schemas live in `src/core/benchmark`.
- `scripts/`: bounded runners, report builder, pilot analysis, and offline verifier.
- `pilot/`: exploratory protocol and empty response template; no pilot results are present.
- `screenshots/`: reviewed desktop EN and mobile ES archive captures; these are presentation evidence, not metric sources.

## Claim boundary

GPT-5.6 interprets learner language; deterministic engines retain authority over evidence, simulation and scoring. Human labels are the language benchmark reference. No model self-evaluation, aggregate mastery score, user-study result, or efficacy claim appears in this pack.

The v2 holdout is a mechanical migration of v1: text, labels, alternatives, rationale, IDs, and membership are unchanged. The principal measured weakness is multilabel reasoning-pattern classification. The holdout outputs were used only for this immutable closeout and limitation appendix; they were not used to tune the prompt or labels. This benchmark does not establish learning efficacy.
