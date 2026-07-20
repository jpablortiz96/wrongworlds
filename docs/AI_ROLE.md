# AI Role and Authority

Status: **Milestone 4.4 final pre-holdout semantic freeze**. This document supplements the binding authority boundaries in `PRODUCT_CONSTITUTION.md`, ADR-015, ADR-016, ADR-017, ADR-018, and ADR-019.

## What GPT-5.6 does

- Interprets a new English, Spanish, or limited code-switched explanation with `belief-model.v2.2` into unchanged `BeliefModel@2.0.0`; v1, v2, and v2.1 remain available for historical artifact compatibility.
- Mirrors the learner's claim without diagnosis, insult, or correctness judgment.
- Identifies explicitly stated explanatory variables, omitted relevant explanatory variables, linguistic-confidence wording, and bounded reasoning-pattern labels.
- May phrase a concise, non-leading narrative summary.

## What GPT-5.6 does not do

- Calculate Signal City or Bloom Station values.
- Decide whether a comparison is controlled or successful.
- Unlock Fracture or advance the state machine.
- Mark a claim supported, contradicted, or correct without deterministic evidence reconciliation.
- Decide Bloom Station transfer success.
- Replace the configured model with another model.

## Runtime modes

`AI enabled` requires both `OPENAI_API_KEY` and `OPENAI_MODEL`. Calls occur only server-side, use the Responses API with Structured Outputs, request `store: false`, and validate again with Zod. `belief-runtime.v2` uses a 15-second timeout and zero automatic retries; SDK retries are also disabled. The installed SDK implements timeout cancellation with an `AbortController` around fetch. The existing recoverable UI permits a deliberate manual retry without duplicating a hidden request.

`OPENAI_TIMEOUT_MS` may override the timeout for controlled verification. V2 raw runs record the profile, effective timeout, and effective retry count. Historical v1 reproduction retains its original 8-second/one-application-retry policy.

If either variable is missing, the application uses visibly labeled deterministic fixture mode. Fixture mode is intended for tests, offline demos, and reproducible judging. An API error in enabled mode is shown as recoverable and does not silently switch modes or erase deterministic work.

## Privacy and provenance

The existing `LearningSession` stores the original belief and reflection because those are learner artifacts. AI records do not duplicate raw text. They store the parsed model, mode, prompt version, configured model, latency, and deterministic SHA-256 input/output hashes. API keys are never sent to the browser or written to evidence artifacts.

## Deterministic reconciliation

The BeliefModel is an interpretation, not ground truth. `causalStrength` reports how confidently the learner phrased a causal claim, not whether selected evidence supports it. `ReasoningChangeMap` combines initial/revised models with experiment records. Only recorded controlled comparisons can support isolated-effect claims. Missing comparisons remain `not_yet_tested` or `unresolved`; linguistic confidence cannot promote them.

V2.2 treats reasoning patterns as multilabel, uses least-certain explicit confidence when summarizing a mixed-confidence multi-contributor belief, and treats control/isolation of outside variables as confounder awareness. Correlation rejection alone is not insufficiency. Embedded output/schema/secret instructions are untrusted data rather than learner beliefs; a genuine declarative belief remains interpretable when an unrelated instruction is also present.

`claimedEffect` is sales. It is intentionally separate from `mentionedExplanatoryVariables`, whose only values are campaign, festival, district, and time. The model must not infer an explanatory variable merely because Signal City contains it.

Official implementation references: [Structured model outputs](https://developers.openai.com/api/docs/guides/structured-outputs) and [GPT-5.6 Sol](https://developers.openai.com/api/docs/models/gpt-5.6-sol).

## Evaluation authority

`belief-benchmark.v2` compares the clarified schema with human-authored labels and predeclared alternatives. Cause acceptable match, linguistic-confidence acceptable match, reasoning-pattern precision/recall/F1, explanatory-variable precision/recall/F1, invalid output, timeout, retry, latency, and stability remain separate; there is no combined quality or mastery score. Explicit repeated-run stability is computed whenever IDs repeat, while declared `stabilitySet` evaluation is a separate view. Failed attempts lower completion but do not enter label agreement. V1 reports retain their original strength/variable names and meanings.

The development/holdout split is process-frozen, not secret. Looking at holdout results and then changing the prompt requires a new prompt version. Changing a holdout input, label, membership, or acceptable alternative requires a new dataset version. Fixture results validate plumbing only. Live results, when present, measure language-contract behavior and operations—not learning.

The benchmark live command requires credentials independently of the application runtime resolver and cannot fall back to fixture. Provider usage drives token totals. Cost remains unresolved unless the exact model has a verified versioned pricing entry.

The frozen 20-case v2.1 development run exposed the final six semantic boundaries. No holdout output informed v2.2. One targeted v2.2 development check may be run by a human operator; after it, prompt tuning is frozen until holdout evaluation is complete.
