# Dataset card — WrongWorlds evidence v1

## Intended use

These synthetic datasets exercise the production belief-interpretation contract and deterministic Bloom transfer rubric. They support reproducible engineering and language-alignment checks; they do not measure learner mastery, educational efficacy, fairness, or real-world causal reasoning.

## Belief benchmark

`belief-benchmark.v1.jsonl` contains 80 manually authored examples: 40 English and 40 Spanish. The development split contains 60 examples and the frozen holdout contains 20. Each record includes a stable ID, locale, stage, input, primary human labels, narrowly acceptable alternatives, rationale, risk category, tags, split, and stability-subset flag.

Coverage includes campaign/festival/district/multiple attribution; uncertainty; correlation-only reasoning; before-after overclaims; controlled-comparison and confounder awareness; insufficient, unclear, irrelevant, trivial, grammatical, conversational, limited Spanglish, prompt-injection, and variable-list cases.

Human labels are the reference for structured language fields. Acceptable alternatives represent genuine ambiguity encoded before benchmark execution; they must not be widened after observing a result. The holdout is frozen by process but is visible to repository maintainers, so it is not a secret or externally blinded evaluation.

## Transfer benchmark

`transfer-benchmark.v1.jsonl` contains 30 scripted EN/ES Bloom sessions. Each record provides the learner representation, actual experiment action IDs, structured conclusion concepts, expected terminal state/success, and human rationale. The runner invokes `transitionBloomTransfer`; it does not duplicate the evaluator.

## Versioning and leakage controls

- Editing holdout inputs, labels, acceptable alternatives, or membership requires `belief-benchmark.v2`.
- Tuning a prompt after viewing holdout results requires a new prompt version and a clearly identified new run.
- Development and holdout inputs must not normalize to the same text.
- Raw runs precede summaries and are append-only.
- Fixture runs test infrastructure, not model quality.

## Known limits

The corpus is small, synthetic, product-specific, and authored by the project team rather than independent annotators. Spanish coverage is not a regional-dialect study. Limited Spanglish is included only as a robustness probe. Prompt-injection containment is measured as schema/label containment, not as a comprehensive security evaluation.
