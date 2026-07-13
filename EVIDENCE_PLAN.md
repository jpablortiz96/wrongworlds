# Reproducible Evidence Plan

Purpose: let a judge or maintainer reproduce every product-quality claim from raw artifacts. Milestone 1 implements a versioned in-product evidence manifest and automated test outputs; a publishable immutable evidence pack remains future work. Exact executed results belong in `BUILD_LOG.md`.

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

## Planned evidence pack layout

```text
evidence/
  README.md
  manifest.json
  environment.json
  raw/
    simulation-fixtures.jsonl
    unit-tests.xml
    playwright-results.json
    accessibility-axe.json
    accessibility-manual.json
    api-contract-results.json
    ai-validation-fixtures.jsonl
  scripts/
    verify-manifest.ts
    compute-metrics.ts
    render-plots.ts
  derived/
    metrics.json
    tables/
    plots/
  logs/
    reproduce.log
    commands.jsonl
```

This publishable directory is planned and not yet created. Milestone 1 already exposes the `EvidenceManifest@1.0.0` contract in `src/core/evidence/` and Playwright writes ignored local JSON results under `test-results/`.

## Raw artifact requirements

`manifest.json` records evidence schema version, repository commit, dirty-worktree flag, UTC generation time, world/engine/learning-policy/schema versions, runtime/package manager versions, commands, file SHA-256 hashes, and declared exclusions. It never hides failed commands.

Raw artifacts must be machine-readable, append-only for a run, and contain stable test/event IDs. Interaction traces used publicly must be synthetic or de-identified under an approved policy. Secrets, auth tokens, unrestricted learner prose, raw private prompts, and database connection information are prohibited.

Logs use JSON Lines with UTC ISO timestamps, command/test ID, build SHA, tool version, exit code, stdout/stderr artifact references, and redaction status. Human audit records identify method and environment but need not publish a tester's personal data.

## Metric computation rules

- Scripts read only `raw/` plus the manifest and write only `derived/` and reproduction logs.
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

After implementation, a single documented command should:

1. Verify a clean, pinned environment and manifest prerequisites.
2. Run unit, invariant, integration, accessibility automation, and end-to-end suites.
3. Export raw results without overwriting prior published packs.
4. Compute metrics and render plots/tables.
5. Hash all artifacts and verify cross-references.
6. Exit non-zero if a command fails, an input is missing, a hash differs, or a derived claim lacks provenance.

The exact command is selected during implementation and recorded in `evidence/README.md`; this document does not pretend it exists yet.

## Learning-evidence boundary

The in-product Evidence Card may truthfully state observed actions such as “compared both districts,” “tested campaign with festival held constant,” or “revised the explanation to name a confounder,” with source event/fact IDs. It must not translate those observations into an invented score, diagnosis, certification, durable learning claim, or comparison with other learners.

Any later efficacy study requires separate human approval, consent/privacy review, hypotheses, sampling plan, instrument validity, analysis plan, and limitations before data collection.
