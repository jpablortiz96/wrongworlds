# AI Role and Authority

Status: **Milestone 3 contract**. This document supplements the binding authority boundaries in `PRODUCT_CONSTITUTION.md` and ADR-015.

## What GPT-5.6 does

- Interprets an English or Spanish explanation into `BeliefModel@1.0.0`.
- Mirrors the learner's claim without diagnosis, insult, or correctness judgment.
- Identifies stated variables, omitted relevant variables, uncertainty language, and bounded reasoning-pattern labels.
- May phrase a concise, non-leading narrative summary.

## What GPT-5.6 does not do

- Calculate Signal City or Bloom Station values.
- Decide whether a comparison is controlled or successful.
- Unlock Fracture or advance the state machine.
- Mark a claim supported, contradicted, or correct without deterministic evidence reconciliation.
- Decide Bloom Station transfer success.
- Replace the configured model with another model.

## Runtime modes

`AI enabled` requires both `OPENAI_API_KEY` and `OPENAI_MODEL`. Calls occur only in a server action, use the Responses API with Structured Outputs, request `store: false`, have a bounded timeout and at most one SDK retry, and validate the parsed result again with Zod.

If either variable is missing, the application uses visibly labeled deterministic fixture mode. Fixture mode is intended for tests, offline demos, and reproducible judging. An API error in enabled mode is shown as recoverable and does not silently switch modes or erase deterministic work.

## Privacy and provenance

The existing `LearningSession` stores the original belief and reflection because those are learner artifacts. AI records do not duplicate raw text. They store the parsed model, mode, prompt version, configured model, latency, and deterministic SHA-256 input/output hashes. API keys are never sent to the browser or written to evidence artifacts.

## Deterministic reconciliation

The BeliefModel is an interpretation, not ground truth. `ReasoningChangeMap` combines initial/revised models with experiment records. Only recorded controlled comparisons can support isolated-effect claims. Missing comparisons remain `not_yet_tested` or `unresolved`; model confidence cannot promote them.

Official implementation references: [Structured model outputs](https://developers.openai.com/api/docs/guides/structured-outputs) and [GPT-5.6 Sol](https://developers.openai.com/api/docs/models/gpt-5.6-sol).
