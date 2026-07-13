# WrongWorlds Product Constitution

Status: **binding for the Build Week MVP**. Last reviewed: 2026-07-13.

## Mission

WrongWorlds helps learners revise misconceptions by letting them investigate a coherent world in which their initial explanation appears plausible, then encounter decisive evidence and rebuild their reasoning.

Product thesis: **“Don’t tell learners why they’re wrong. Let them explore a world where their wrong answer is right.”**

The initial audience is university students, bootcamp learners, and professionals building Data & AI Literacy. Grades 9–11 are a possible later audience, not an MVP audience.

## Non-negotiable product invariants

1. The learner commits to an explanation before receiving corrective evidence.
2. The world initially makes that explanation plausible without lying about the underlying data.
3. The learner can manipulate variables, compare scenarios, and inspect evidence.
4. A deterministic simulation owns mathematical truth, causal relationships, scenario outputs, and correctness constraints.
5. AI may interpret language, choose among pre-authorized revelations, and provide formative feedback. It may not alter simulation truth, fabricate evidence, or independently declare a conclusion correct.
6. Every consequential AI output is schema-constrained, logged with provenance, and validated against deterministic state.
7. The immersive and accessible views expose equivalent learning state, controls, evidence, and completion paths.
8. The product never invents educational efficacy claims, assessment validity, or learning scores.
9. The Build Week deliverable prioritizes one complete world—Signal City—over breadth.
10. A completed run must be reproducible from versioned inputs, deterministic engine version, reveal policy version, and relevant model metadata.

## Authority boundaries

| Concern | Authority | AI allowed role |
|---|---|---|
| Causal graph and equations | Versioned Signal City specification and simulation engine | None |
| Scenario outputs | Deterministic simulation engine | Explain an output already computed |
| Allowed evidence/revelations | Versioned reveal catalog and prerequisite rules | Select from currently eligible IDs |
| Natural-language interpretation | Learning Engine | Produce schema-bound labels with confidence and rationale |
| Correctness | Deterministic rubric over claims and inspected evidence | Suggest feedback; never override rubric |
| Product scope | Human maintainers and `SCOPE_LOCK.md` | Recommend only |
| Releases and public claims | Human maintainers | Draft only |

## Change protocol

- A change to a non-negotiable invariant, MVP in/out list, causal truth, target audience, or core technology is a **locked decision change**. It requires a new ADR in `DECISIONS.md`, explicit human approval recorded there, and updates to every affected document before implementation.
- A reversible implementation choice may proceed if it remains inside the locked boundaries, is documented in `BUILD_LOG.md`, and has tests appropriate to its risk.
- Future ideas go to the future-work sections; they do not silently become requirements.
- When documents conflict, this constitution and `SCOPE_LOCK.md` take precedence. A conflict must be fixed before feature work continues.

## Definition of product integrity

A build is constitution-compliant only when a reviewer can trace what the learner saw and did, reproduce deterministic outputs, distinguish AI interpretation from ground truth, complete the experience without the immersive view, and find no feature outside the scope lock.
