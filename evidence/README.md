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
npm run benchmark:ai -- --mode live --split holdout
npm run benchmark:ai -- --mode live --repeat 3 --ids selected-stability-set
npm run benchmark:transfer
```

Live mode requires explicit `OPENAI_API_KEY` and `OPENAI_MODEL`. It has no fixture fallback. The safe default limits a live invocation to 20 evaluated results; use `--max-examples N` to select another bound. `--max-cost USD` is accepted only when `evidence/pricing/pricing.v1.json` has a verified entry for the exact model. Every run creates a new file in `evidence/runs/` and refuses to overwrite an existing run ID.

The holdout contains 20 examples, so the documented holdout command makes at most 20 provider requests. The stability-eligible pool contains 26 examples; the exact repeat command remains capped at 20 results unless an operator explicitly supplies `--max-examples 78` after reviewing expected usage.

The Responses API call is server-side, uses Structured Outputs and `store: false`, and records prompt/schema version, configured and returned model context, latency, explicit retries, provider usage when available, hashes, parsed output, and sanitized structured raw output. It records no key or request header. See the [Structured Outputs guide](https://developers.openai.com/api/docs/guides/structured-outputs) and [Responses create reference](https://developers.openai.com/api/reference/resources/responses/methods/create).

## Current committed evidence

- `ai-fixture-baseline-v1`: 80 fixture evaluations. This verifies plumbing only and is not a GPT quality result.
- Live belief benchmark: **pending** because no live credentials/run were available at implementation time.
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
