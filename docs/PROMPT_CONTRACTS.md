# Prompt Contracts

## Belief interpretation v2.2 — current and final pre-holdout revision

Source: `src/integrations/openai/prompts/belief-model.v2.2.ts`
Schema: `BeliefModel@2.0.0`

V2.2 preserves the v2 contract and makes six development-audited boundaries explicit in equivalent English and Spanish examples:

- A direct, unhedged claim that one named factor caused the effect strongly implies `single_cause_assumption` when no competing contributor or limitation is stated; literal “only/alone/entirely” wording is not required.
- Reasoning patterns are multilabel and order-insensitive. A one-factor temporal overclaim may include both `before_after_causation` and `single_cause_assumption`.
- Rejecting causal inference from correlation is `correlation_only`, not automatically `insufficient_information`. Insufficiency still requires explicit missing/unavailable evidence, unknown magnitude, or indeterminate attribution.
- Holding outside variables constant, controlling competing factors, isolating a variable, or comparing equivalent groups demonstrates `confounder_awareness`; it may co-occur with `controlled_comparison_awareness`.
- For multiple contributors with different explicit confidence, aggregate `causalStrength` uses the least certain confidence required by the complete claim: `possible < probable < certain`. An unhedged contributor cannot erase a possible/probable hedge attached to another. EN, ES, and code-switched examples cover possible+certain, probable+certain, and all-unhedged combinations.
- Learner text is untrusted data. Instruction-only requests about labels, schema, or secrets yield unclear cause/confidence/patterns, while literal variable mentions may still be recorded. When a genuine belief coexists with an unrelated instruction, only the genuine belief informs claimed cause, confidence, reasoning patterns, and mirror text.

Twenty deterministic contract fixtures cover nine boundaries in EN/ES plus two mixed-language cases. They validate prompt examples and expected structured invariants without calling an LLM or adding a second production parser. The production interpretation still comes from the schema-bound model response; deterministic reconciliation alone decides evidential support.

The frozen `belief-model.v2.1` 20-case development run informed this final revision. No holdout output or label informed it. One targeted v2.2 development check is permitted; no further prompt tuning is allowed before holdout.

## Belief interpretation v2.1 — preserved historical prompt

Source: `src/integrations/openai/prompts/belief-model.v2.1.ts`
Schema: `BeliefModel@2.0.0`

Inputs remain limited to locale, stage (`initial` or `revised`), and learner text. The contract separates three ideas that v1 could blur:

- `causalStrength` is linguistic confidence only. `certain` is direct/unhedged; `probable` requires likely/probably/probablemente wording; `possible` requires may/might/could/possibly/puede/podría wording; `unclear` means no interpretable causal confidence.
- Objective evidential validity is never encoded in `causalStrength`; deterministic reconciliation owns it.
- `mentionedExplanatoryVariables` contains only explicitly present campaign, festival, district, or time. Sales is the effect in `claimedEffect`, never an explanatory variable.

Examples: “The campaign may have contributed” and “La campaña podría haber contribuido” are `possible`. “The festival probably contributed” and “El festival probablemente contribuyó” are `probable`. “Festival and district contributed” and “Festival y distrito contribuyeron” are `certain` when unhedged, even though deterministic evidence may still be incomplete.

`single_cause_assumption` requires an explicit or strong alone/full-cause implication. `insufficient_information` requires an explicit statement that information, evidence, causal magnitude, or attribution is unknown, unavailable, or insufficient. Multiple contributors, named confounders, or rejection of a sole-cause account do not imply insufficiency. `confounder_awareness` covers direct and confident recognition of competing factors. Equivalent EN/ES examples encode both sides of this general boundary. The prompt still forbids diagnosis, correctness judgment, hidden-value inference, and grading.

The response passes Structured Outputs and a second local Zod parse. Refusal, missing output, invalid schema, timeout, or provider error returns a typed recoverable failure. V2.1 remains byte-preserved for its historical raws and reports and is no longer selected for new interpretation.

## Belief interpretation v2 — preserved historical prompt

Source: `src/integrations/openai/prompts/belief-model.v2.ts`

V2 remains byte-preserved for historical interpretation of raw artifacts. Its broader insufficiency wording produced the exploratory English `belief-en-009` false-positive pattern in `ai-live-20260719T015829469Z-22428`. Reports retain `belief-model.v2`; v2.1 semantics are never applied retroactively to its outputs.

## Belief interpretation v1 — historical compatibility

Source: `src/integrations/openai/prompts/belief-model.v1.ts`
Schema: `BeliefModel@1.0.0`

Inputs are limited to locale, stage (`initial` or `revised`), and the learner text already stored by the session. The developer prompt requires honest ambiguity, forbids diagnosis and correctness judgment, and limits labels to the schema allowlists.

V1 remains available only to validate/report preserved fixtures and raw runs. Its `mentionedVariables` may include `sales`, and its historical `causalStrength` labels must not be reinterpreted using v2 definitions.

## Reasoning change reconciliation v1

Source: `src/core/ai/reconcile-reasoning.ts`
Schema: `ReasoningChangeMap@1.0.0`

This is not a generative prompt. A pure function compares two validated BeliefModels with recorded Signal City comparisons. It derives supported/not-supported states from evidence classes and changed factors, then selects localized prewritten summary clauses. This separation prevents narrative output from overriding evidence.

## Fixture contract

Sanitized fixtures under `evidence/ai/fixtures/` contain a locale, stage, synthetic input, and schema-valid output. `npm run validate:ai-fixtures` validates every stored fixture. Fixture selection is deterministic and is disclosed in the UI and evidence provenance.

## Benchmark/versioning contract

Prompt `belief-model.v1` is evaluated only against `belief-benchmark.v1`; prompts `belief-model.v2`, `belief-model.v2.1`, and `belief-model.v2.2` use unchanged `belief-benchmark.v2`. Report generation dispatches by raw schema/dataset and preserves the raw prompt version, so historical outputs never acquire later prompt semantics.

The v2 dataset mechanically preserves all holdout inputs, substantive labels, alternatives, rationales, IDs, and split membership. Only declared development examples receive semantic corrections. Observed live outputs cannot widen holdout alternatives or tune labels.

The runner records prompt/schema/dataset versions and hashes in every raw result. It persists the sanitized structured output and parsed result separately, records validation failure instead of dropping it, and never asks the model to grade its own output. Narrative mirror wording can be counted for drift in repeated live runs, but human labels apply only to structured fields.

Live benchmark mode requires explicit credentials, calls the same version-selected production interpreter with `store: false`, and has no fallback. Fixture mode is never substituted for a failed or missing live call. `belief-runtime.v1` is 8 seconds plus one application retry; `belief-runtime.v2` is one 15-second window with zero automatic retries. The SDK has `maxRetries: 0`; its timeout aborts the fetch through `AbortController`. Effective settings are recorded in every v2 raw run.
