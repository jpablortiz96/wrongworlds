# Design Principles

These principles govern product, content, interaction, and visual decisions. Locked principles require the constitution change protocol; execution details remain reversible.

## 1. Commitment before correction — locked

Ask the learner for a claim, explanation, and confidence before exposing corrective evidence. Do not manufacture a false commitment from casual clicks, and do not shame the initial belief.

## 2. Productive plausibility, never deception — locked

The opening view may be incomplete and persuasive, but every displayed datum must be true within the versioned world. Label observational data as observational. Reveal omissions through investigation, not retcons.

## 3. Agency produces the fracture — locked

The learner should compare, intervene, and inspect. A narration that simply announces the answer is a fallback, not the intended path. Require meaningful actions defined in the world spec; do not equate clicks or dwell time with inquiry.

## 4. Evidence is more important than spectacle — locked

Animation and 3D staging clarify relationships but never carry required information alone. The world remains comprehensible in the accessible 2D view and under reduced motion. Prefer a legible comparison to an impressive but ambiguous effect.

## 5. Separate fact, interpretation, and feedback — locked

Visually and semantically distinguish:

- **World fact:** deterministic value or relationship.
- **Learner claim:** what the learner currently believes.
- **AI interpretation:** a fallible mapping that can be corrected.
- **Feedback:** guidance tied to inspected evidence.

Never style AI prose as ground truth.

## 6. Progressive disclosure with recoverable context

Show only the controls and evidence meaningful to the current phase, while keeping the question, current claim, data provenance, and an accessible history available. New revelations must announce themselves without stealing focus.

## 7. Equivalent paths, not a reduced accessible mode — locked

Both views operate on the same commands, state machine, evidence, and completion criteria. The accessible view is not a transcript of an experience that can only be completed in 3D.

## 8. Bilingual by contract

No learner-facing string is embedded in simulation logic. English and Spanish content share stable message keys, variables, facts, and action semantics. Test for text expansion, language switching, and correct `lang` metadata.

## 9. Explainable completion

The final Evidence Card says what was directly observed: the learner committed, tested specific alternatives, inspected particular evidence, reconstructed a claim, and attempted transfer. It does not assign an opaque intelligence, mastery, or causal-reasoning score.

## 10. Calm, respectful challenge

Use curiosity rather than gotchas: “What else changed?” and “What comparison would separate these explanations?” Avoid “wrong,” ridicule, manipulative urgency, celebratory confetti tied to correctness, and anthropomorphized AI authority.

## Interaction heuristics

- One primary decision per screen state.
- Every control has a visible label, keyboard operation, programmatic name, current value, and consequence preview when useful.
- Comparisons keep baselines visible and identify exactly what changed.
- Errors explain recovery without discarding learner text.
- State survives refresh/resume where persistence is available.
- View and language switches preserve learning state.
- On small screens, prioritize evidence and controls over decorative world chrome.

## Visual semantics

- Use redundant encodings: color plus label, shape, pattern, or position.
- Maintain a consistent legend and units.
- Avoid implying causation with arrow animation before causal evidence exists.
- Mark synthetic data and distinguish observed from interventional scenarios.
- Never use motion, sound, or spatial position as the sole carrier of a reveal.

## Design review questions

Before accepting a learner-facing change:

1. What learning action does it enable?
2. Which fact or claim does it display, and who owns that truth?
3. Is the same action and information available in both views and locales?
4. Can it be completed with keyboard, screen reader, reduced motion, zoom, and high contrast?
5. Could a learner mistake association, AI output, or decoration for authoritative causal evidence?
6. What event proves the action occurred without pretending it proves learning?
