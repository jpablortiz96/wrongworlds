# Reproducible Evidence Plan

Purpose: let a judge or maintainer reproduce every product-quality claim from raw artifacts. Milestone 4 implements the first repository-backed publishable evidence pack, while exact executed validation results remain in `BUILD_LOG.md`.

## Claim policy

- Report only a metric generated from included raw data by a versioned script.
- Label synthetic fixtures, automated test runs, demo sessions, and human study data distinctly.
- Product behavior evidence does not prove educational efficacy.
- Never report “learning gain,” mastery, validity, retention, accessibility conformance, or causal impact without an appropriately designed and documented study/review.
- Missing, failed, or excluded data stays visible in the manifest and report.

## Evidence questions and reproducible metrics

| Question | Metric | Raw source | Computation |
|---|---|---|---|
| Is simulation deterministic? | Mismatched repeated results; invariant failures across all 8 valid input combinations | Canonical fixture JSONL and Vitest JSON/JUnit | Re-evaluate each input at least twice; compare canonical JSON/hash and asserted deltas |
| Does the required journey work? | Passed/failed golden-path scenarios by locale and view | Playwright JSON/JUnit, trace/video on failure | Count named tests by build SHA; no inferred pass for missing run |
| Are views equivalent? | State/fact/evaluation mismatches after mirrored commands | Paired read-model snapshots | Diff normalized locale-independent fields |
| Does AI remain bounded? | Valid, rejected, fallback, ineligible-reveal, and override-attempt outcomes by fixture | Redacted AI contract-test JSONL | Aggregate validator outcomes; verify deterministic result unchanged |
| Is the UI mechanically accessible? | axe violations by impact/rule/page/phase plus manual checklist status | axe JSON and signed manual audit CSV/JSON | Aggregate without treating automated zero as conformance |
| Do public contracts hold? | Passed/failed REST, embed, and MCP contract tests; registered MCP mutation count | Contract-test JUnit/JSON and tool manifest | Count exact tests and assert mutation count is zero |
| Can evidence be regenerated? | Clean-run exit status and output hash comparison | Reproduction log and checksums | Run documented command in pinned environment; compare manifest hashes |

There are `2 × 2 × 2 = 8` valid Signal City states (`campaign`, `festival`, `district`). This is a specification count. Actual enumeration results are reported only after the tests execute.

## Implemented Milestone 4 evidence layout

```text
evidence/
  README.md
  archive-manifest.json
  datasets/
    belief-benchmark.v1.jsonl
    transfer-benchmark.v1.jsonl
    DATASET_CARD.md
  runs/
    ai-fixture-baseline-v1.json
    transfer-baseline-v1.json
  reports/
    *.json
    *.csv
    *.md
  plots/
    *.svg
  replays/
    session-replays.v1.jsonl
  scripts/
    run-ai-benchmark.ts
    run-transfer-benchmark.ts
    run-replays.ts
    build-report.ts
    validate-evidence.ts
    analyze-pilot.ts
  schemas/
  pilot/
```

`npm run evidence:verify` validates the implemented directory offline and `/evidence` exposes only paths allowlisted by `archive-manifest.json`. The committed AI artifact is fixture-only; live evidence remains explicitly pending.

## Raw artifact requirements

Raw run artifacts record evidence schema, unique run ID, UTC generation time, model/mode, prompt/schema/dataset versions, dataset hash, bounded-run configuration, outcomes, validation failures, latency/retries, and usage/cost status where available. They never hide failed examples.

Raw artifacts must be machine-readable, append-only for a run, and contain stable test/event IDs. Interaction traces used publicly must be synthetic or de-identified under an approved policy. Secrets, auth tokens, unrestricted learner prose, raw private prompts, and database connection information are prohibited.

Logs use JSON Lines with UTC ISO timestamps, command/test ID, build SHA, tool version, exit code, stdout/stderr artifact references, and redaction status. Human audit records identify method and environment but need not publish a tester's personal data.

## Metric computation rules

- Report scripts read only versioned datasets and raw run artifacts, then write named projections under `reports/` and `plots/`.
- Denominators include failures and explicitly identify skipped/missing cases.
- Use counts and named outcomes; percentages always include numerator and denominator.
- Sort inputs before aggregation and canonicalize JSON for stable hashing.
- Do not hand-edit derived outputs. A changed raw input or script must update hashes and regenerate all dependent outputs.
- The report links each claim to metric ID, computation version, raw artifact IDs, and plot/table file.

## Plots and tables

Planned outputs are descriptive, not decorative:

- Observed before/after sales showing the compound `+70` change with all three changed factors labeled.
- Frozen-context comparisons showing campaign `+10`, festival `+40`, and coastal district `+20`, generated from engine fixtures.
- Test outcome matrix by layer, locale, and view.
- Accessibility findings by severity and phase, including open items.
- AI validator outcomes by fixture category, including fallback and rejection counts.

Every plot includes title, axis labels/units, legend, sample/source description, build/version stamp, data table alternative, and no unsupported trend line. Color has a redundant encoding.

## Reproduction protocol

The implemented single offline command, `npm run evidence:verify`:

1. Verify a clean, pinned environment and manifest prerequisites.
2. Run unit, invariant, integration, accessibility automation, and end-to-end suites.
3. Validates append-only raw artifacts and reruns deterministic transfer/replay projections.
4. Recomputes metrics and renders reports/plots in memory.
5. Verifies byte equality and every public metric source path.
6. Exits non-zero if an input is missing, a hash differs, a report drifts, a credential-like value appears, or a claim lacks provenance.

Live collection remains a separate, explicit command because it requires credentials and a cost/request bound. See `evidence/README.md`.

## Learning-evidence boundary

The in-product Evidence Card may truthfully state observed actions such as “compared both districts,” “tested campaign with festival held constant,” or “revised the explanation to name a confounder,” with source event/fact IDs. It must not translate those observations into an invented score, diagnosis, certification, durable learning claim, or comparison with other learners.

Any later efficacy study requires separate human approval, consent/privacy review, hypotheses, sampling plan, instrument validity, analysis plan, and limitations before data collection.
