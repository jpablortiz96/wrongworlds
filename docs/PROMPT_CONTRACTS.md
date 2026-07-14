# Prompt Contracts

## Belief interpretation v1

Source: `src/integrations/openai/prompts/belief-model.v1.ts`
Schema: `BeliefModel@1.0.0`

Inputs are limited to locale, stage (`initial` or `revised`), and the learner text already stored by the session. The developer prompt requires honest ambiguity, forbids diagnosis and correctness judgment, and limits labels to the schema allowlists.

The response must parse through `zodTextFormat` and then pass a second local Zod parse. Refusal, missing parsed output, invalid schema, timeout, or provider error returns a typed recoverable failure.

## Reasoning change reconciliation v1

Source: `src/core/ai/reconcile-reasoning.ts`
Schema: `ReasoningChangeMap@1.0.0`

This is not a generative prompt. A pure function compares two validated BeliefModels with recorded Signal City comparisons. It derives supported/not-supported states from evidence classes and changed factors, then selects localized prewritten summary clauses. This separation prevents narrative output from overriding evidence.

## Fixture contract

Sanitized fixtures under `evidence/ai/fixtures/` contain a locale, stage, synthetic input, and schema-valid output. `npm run validate:ai-fixtures` validates every stored fixture. Fixture selection is deterministic and is disclosed in the UI and evidence provenance.

## Benchmark/versioning contract

Prompt `belief-model.v1` is evaluated against `belief-benchmark.v1`. Development examples may inform a future prompt revision. The frozen holdout may be evaluated, but once its result is viewed it may not be used to silently tune v1. Any prompt change becomes a new named prompt version and raw run; any change to holdout inputs, labels, alternatives, or split becomes a new dataset version.

The runner records prompt/schema/dataset versions and hashes in every raw result. It persists the sanitized structured output and parsed result separately, records validation failure instead of dropping it, and never asks the model to grade its own output. Narrative mirror wording can be counted for drift in repeated live runs, but human labels apply only to structured fields.

Live benchmark mode requires explicit credentials, calls the same production interpreter with `store: false`, and has no fallback. Fixture mode is never substituted for a failed or missing live call.
