# WrongWorlds Evidence Pack

This directory is the reproducible evidence boundary for Milestone 4. Public numbers are derived from committed raw artifacts; missing evidence is reported as missing.

## Reproduce offline

```bash
npm ci
npm run evidence:verify
```

The verifier validates datasets and runs, re-executes the deterministic transfer benchmark and 10 session replays, recalculates every metric, regenerates JSON/CSV/Markdown/SVG in memory, checks byte equality, resolves every archive metric to its source JSON path, and scans public artifacts for credential-like values.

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

Live mode requires explicit `OPENAI_API_KEY` and `OPENAI_MODEL`. It has no fixture fallback. The safe default limits a live invocation to 20 evaluated results; use `--max-examples N` to select another bound. `--max-cost USD` is accepted only when `evidence/pricing/pricing.v1.json` has a verified entry for the exact model. Every run creates a new file in `evidence/runs/` and refuses to overwrite an existing run ID. V2 is the default; `--contract v1 --dataset v1` remains available for historical reproduction.

`belief-runtime.v2` uses one 15-second provider request and zero automatic retries. `OPENAI_TIMEOUT_MS` may override that window for controlled testing. Raw v2 artifacts always record contract, dataset, exact prompt, runtime profile, effective timeout/retry count, exact requested IDs, model, usage, and latency. New runs use `belief-model.v2.1`; preserved v2 runs remain v2. The explicit report command reads the raw run and referenced dataset, writes source-hashed deterministic report artifacts, and never modifies the raw run or archive manifest.

Repeated-run stability groups results by example ID whenever at least two distinct repetition numbers are present, regardless of `stabilitySet`. For each ID with at least two successful parsed outputs, each field score is the modal canonical label share; set fields are sorted before comparison, and scores are averaged equally across eligible IDs. Failed attempts are excluded from agreement but remain in attempted/successful counts and lower completion. IDs with fewer than two successful outputs are not included in agreement and remain visible through `evaluatedExamples`. Declared stability-set evaluation applies the same calculation only to dataset members marked `stabilitySet`. With no repeated IDs, status is `not_applicable`. Stability never substitutes for label accuracy.

The holdout contains 20 examples, so the documented holdout command makes at most 20 provider requests. The stability-eligible pool contains 26 examples; the exact repeat command remains capped at 20 results unless an operator explicitly supplies `--max-examples 78` after reviewing expected usage.

The Responses API call is server-side, uses Structured Outputs and `store: false`, and records prompt/schema version, configured and returned model context, latency, explicit retries, provider usage when available, hashes, parsed output, and sanitized structured raw output. It records no key or request header. See the [Structured Outputs guide](https://developers.openai.com/api/docs/guides/structured-outputs) and [Responses create reference](https://developers.openai.com/api/reference/resources/responses/methods/create).

## Current committed evidence

- `ai-fixture-baseline-v1`: 80 historical v1 fixture evaluations. This verifies plumbing only and is not a GPT quality result.
- `ai-fixture-contract-v2`: 80 clarified-contract fixture evaluations and a version-aware report. It is exploratory infrastructure evidence and is not automatically promoted to `/evidence`.
- Three immutable GPT-5.6 Sol v1 development runs are preserved: `ai-live-20260718T212113029Z-34988`, `ai-live-20260718T220029707Z-12948`, and `ai-live-20260718T221430948Z-14512`. They exposed runtime and semantic-contract issues; they are not silently relabeled, merged, or published as a quality benchmark.
- `ai-live-20260719T015829469Z-22428`: immutable repeated v2 development run over four EN/ES IDs, three repetitions each. Its corrected `evidence-report.v2.1` projection retains prompt `belief-model.v2`, uses conventional median and explicit repeated-run stability, and remains exploratory/unpromoted.
- Live `belief-model.v2.1` development evaluation: **pending**. No live call was executed during Milestone 4.2 implementation.
- `transfer-baseline-v1`: 30 deterministic scripted sessions. The raw matrix retains two irrelevant-prose false positives as known failures.
- `session-replays-v1`: 10 deterministic session/card traceability journeys.

Open `/evidence` in the app for the read-only archive. It reads `archive-manifest.json` and serves only allowlisted committed artifacts.

## Evidence structure

- `datasets/`: manually labeled JSONL and dataset card.
- `runs/`: append-only raw benchmark artifacts.
- `reports/`: regenerated machine, tabular, and narrative projections.
- `plots/`: dependency-light SVG projections.
- `replays/`: deterministic full-session fixtures.
- `schemas/`: artifact contract documentation; executable Zod schemas live in `src/core/benchmark`.
- `scripts/`: bounded runners, report builder, pilot analysis, and offline verifier.
- `pilot/`: exploratory protocol and empty response template; no pilot results are present.
- `screenshots/`: reviewed desktop EN and mobile ES archive captures; these are presentation evidence, not metric sources.

## Claim boundary

Human labels are the language benchmark reference. Simulation and Learning engines are the causal/transfer reference. No model self-evaluation, aggregate mastery score, user-study result, or efficacy claim appears in this pack.

The v2 holdout is a mechanical migration of v1: text, labels, alternatives, rationale, IDs, and membership are unchanged. Only declared development labels may be corrected when the contract definition itself changes, and every such correction is listed in `datasets/DATASET_CARD.md`. Viewed holdout outputs may not be used to tune the prompt or labels.
