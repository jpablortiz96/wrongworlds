# Prompt Contracts

## Belief interpretation v2.1 — current

Source: `src/integrations/openai/prompts/belief-model.v2.1.ts`
Schema: `BeliefModel@2.0.0`

Inputs remain limited to locale, stage (`initial` or `revised`), and learner text. The contract separates three ideas that v1 could blur:

- `causalStrength` is linguistic confidence only. `certain` is direct/unhedged; `probable` requires likely/probably/probablemente wording; `possible` requires may/might/could/possibly/puede/podría wording; `unclear` means no interpretable causal confidence.
- Objective evidential validity is never encoded in `causalStrength`; deterministic reconciliation owns it.
- `mentionedExplanatoryVariables` contains only explicitly present campaign, festival, district, or time. Sales is the effect in `claimedEffect`, never an explanatory variable.

Examples: “The campaign may have contributed” and “La campaña podría haber contribuido” are `possible`. “The festival probably contributed” and “El festival probablemente contribuyó” are `probable`. “Festival and district contributed” and “Festival y distrito contribuyeron” are `certain` when unhedged, even though deterministic evidence may still be incomplete.

`single_cause_assumption` requires an explicit or strong alone/full-cause implication. `insufficient_information` requires an explicit statement that information, evidence, causal magnitude, or attribution is unknown, unavailable, or insufficient. Multiple contributors, named confounders, or rejection of a sole-cause account do not imply insufficiency. `confounder_awareness` covers direct and confident recognition of competing factors. Equivalent EN/ES examples encode both sides of this general boundary. The prompt still forbids diagnosis, correctness judgment, hidden-value inference, and grading.

The response passes Structured Outputs and a second local Zod parse. Refusal, missing output, invalid schema, timeout, or provider error returns a typed recoverable failure.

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

Prompt `belief-model.v1` is evaluated only against `belief-benchmark.v1`; prompts `belief-model.v2` and `belief-model.v2.1` use unchanged `belief-benchmark.v2`. Report generation dispatches by raw schema/dataset and preserves the raw prompt version, so v1 metrics never acquire v2 meanings and v2 outputs never acquire v2.1 semantics.

The v2 dataset mechanically preserves all holdout inputs, substantive labels, alternatives, rationales, IDs, and split membership. Only declared development examples receive semantic corrections. Observed live outputs cannot widen holdout alternatives or tune labels.

The runner records prompt/schema/dataset versions and hashes in every raw result. It persists the sanitized structured output and parsed result separately, records validation failure instead of dropping it, and never asks the model to grade its own output. Narrative mirror wording can be counted for drift in repeated live runs, but human labels apply only to structured fields.

Live benchmark mode requires explicit credentials, calls the same version-selected production interpreter with `store: false`, and has no fallback. Fixture mode is never substituted for a failed or missing live call. `belief-runtime.v1` is 8 seconds plus one application retry; `belief-runtime.v2` is one 15-second window with zero automatic retries. The SDK has `maxRetries: 0`; its timeout aborts the fetch through `AbortController`. Effective settings are recorded in every v2 raw run.
