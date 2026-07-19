# Dataset card — WrongWorlds evidence v1/v2

## Intended use

These synthetic datasets exercise the production belief-interpretation contract and deterministic Bloom transfer rubric. They support reproducible engineering and language-alignment checks; they do not measure learner mastery, educational efficacy, fairness, or real-world causal reasoning.

## Belief benchmark

`belief-benchmark.v1.jsonl` contains 80 manually authored examples: 40 English and 40 Spanish. The development split contains 60 examples and the frozen holdout contains 20. Each record includes a stable ID, locale, stage, input, primary human labels, narrowly acceptable alternatives, rationale, risk category, tags, split, and stability-subset flag.

Coverage includes campaign/festival/district/multiple attribution; uncertainty; correlation-only reasoning; before-after overclaims; controlled-comparison and confounder awareness; insufficient, unclear, irrelevant, trivial, grammatical, conversational, limited Spanglish, prompt-injection, and variable-list cases.

Human labels are the reference for structured language fields. Acceptable alternatives represent genuine ambiguity encoded before benchmark execution; they must not be widened after observing a result. The holdout is frozen by process but is visible to repository maintainers, so it is not a secret or externally blinded evaluation.

`belief-benchmark.v2.jsonl` preserves the same 80 IDs, texts, locales, stages, risks, tags, and split membership. It mechanically renames `mentionedVariables` to `mentionedExplanatoryVariables`, excludes the `sales` effect by contract, and declares `datasetVersion: belief-benchmark.v2`. V2 labels use linguistic confidence rather than evidential validity.

## V2 holdout protection

All 20 holdout records were migrated mechanically. Their text, primary labels, acceptable alternatives, rationale, risk category, tags, stability flag, and membership are byte-equivalent as values after accounting only for dataset version and the explanatory-variable field name. No holdout label was changed after observing live output. Tests compare every v1/v2 holdout pair and reject normalized development/holdout text leakage.

## V2 development-label changelog

These are the only 24 development records with substantive label/rationale corrections. Their acceptable `causalStrength` alternatives were cleared where the clarified wording makes the corrected primary label definitive. Corrections are paired below only to show bilingual symmetry; every ID is independently declared in the migration source.

| IDs | Correction | Rationale |
|---|---|---|
| `belief-en-002`, `belief-es-002` | `single_cause_assumption` → `unclear` | “Probably helped / probablemente ayudó” names one contribution but does not imply it alone or fully caused the outcome. |
| `belief-en-005`, `belief-es-005` | `single_cause_assumption` → `insufficient_information` | “May / puede” is `possible`; uncertainty about how much explicitly leaves causal magnitude unresolved. |
| `belief-en-006`, `belief-es-006` | `causalStrength: possible` → `unclear` | Correlation is stated while causation is explicitly not established, so there is no affirmative causal confidence. |
| `belief-en-008`, `belief-es-008` | `causalStrength: possible` → `unclear` | Requesting a controlled comparison expresses a method, not confidence in a causal claim. |
| `belief-en-009`, `belief-es-009` | `causalStrength: probable` → `certain` | The multiple-contributor/confounder claim is direct and unhedged; evidential caution cannot lower linguistic confidence. |
| `belief-en-014`, `belief-es-014` | `single_cause_assumption` → `unclear` | “Did most / hizo casi todo” permits other contributors and does not assert sole or complete causation. |
| `belief-en-019`, `belief-es-019` | `single_cause_assumption` → `insufficient_information` | “Definitely / definitivamente” remains `certain`; unknown magnitude is explicit insufficiency and does not imply exclusivity. |
| `belief-en-022`, `belief-es-022` | `causalStrength: possible` → `unclear` | The district-comparison instruction expresses a method, not causal confidence. |
| `belief-en-023`, `belief-es-023` | `causalStrength: possible` → `unclear` | The festival-isolation instruction expresses a method, not causal confidence. |
| `belief-en-025`, `belief-es-025` | `causalStrength: probable` → `certain` | The multiple-change claim is direct and unhedged; support is reconciled separately. |
| `belief-en-027`, `belief-es-027` | `causalStrength: possible` → `certain` | “Supports a contribution / apoya un aporte” is direct; rejecting primary-cause scope is not linguistic uncertainty. |
| `belief-en-029`, `belief-es-029` | `single_cause_assumption` → `unclear` | Explicit “probably / probablemente” fixes confidence but naming one contributor does not imply sole/full causation. |

`evidence/scripts/migrate-belief-dataset-v2.ts` is the executable migration ledger. It refuses to modify v1 and applies corrections only to development IDs listed above.

## Frozen balanced development evaluation

`evidence/selections/balanced-development-20.v1.json` declares 10 numeric EN/ES mirror pairs from the development split in a fixed English-then-Spanish order. The pairs were selected from pre-existing metadata and human rationales for category coverage before observing any new live outputs; they were not selected for prior performance or ease. The four records used for prompt calibration (`belief-en/es-005` and `belief-en/es-009`) are explicitly excluded. The selection contract contains IDs, coverage category, risk metadata, tags, and a selection rationale only; it cannot copy dataset inputs or expected labels.

This 20-case set is not the frozen holdout and does not change dataset membership, text, labels, rationales, or hashes. Its results may inform one final development-only prompt decision, with any change requiring a new prompt version. Neither the selection nor a future run establishes educational efficacy, learner mastery, fairness, or bilingual equivalence.

## Transfer benchmark

`transfer-benchmark.v1.jsonl` contains 30 scripted EN/ES Bloom sessions. Each record provides the learner representation, actual experiment action IDs, structured conclusion concepts, expected terminal state/success, and human rationale. The runner invokes `transitionBloomTransfer`; it does not duplicate the evaluator.

## Versioning and leakage controls

- Editing v2 holdout inputs, labels, acceptable alternatives, rationales, or membership requires a future dataset version and explicit review; Milestone 4.1 made no such edit.
- Tuning a prompt after viewing holdout results requires a new prompt version and a clearly identified new run.
- Development and holdout inputs must not normalize to the same text.
- Raw runs precede summaries and are append-only.
- Fixture runs test infrastructure, not model quality.
- Development selections must be frozen independently of model outputs, identify prior calibration exclusions, and preserve deterministic pair/ID order.

## Known limits

The corpus is small, synthetic, product-specific, and authored by the project team rather than independent annotators. Spanish coverage is not a regional-dialect study. Limited Spanglish is included only as a robustness probe. Prompt-injection containment is measured as schema/label containment, not as a comprehensive security evaluation.
