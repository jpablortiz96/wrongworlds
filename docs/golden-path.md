# Golden Path

Status: **Milestone 3 implemented acceptance path**. The immersive experience is primary when WebGL is available; accessible 2D remains a complete equivalent path.

## 1. Intro

The learner enters the Museum of Possible Realities, chooses English or Spanish, may enable reduced motion, reads the synthetic-data notice, and activates **Begin Investigation**.

Acceptance: semantic landmarks and one page `h1`; keyboard-operable language/motion controls; no corrective evidence; `investigation_started` becomes logical step 1.

## 2. Commit Belief

The case shows sales moving from 100 before to 170 after. Before seeing factor controls, the learner writes an explanation and selects low, medium, or high confidence.

Acceptance: free text and confidence are required; errors preserve input; commitment is immutable. The server-only interpreter produces a validated BeliefModel or a visible recoverable error; it never grades or changes progression.

In immersive mode, confidence changes the appearance of a glass Belief Core only. This visual response does not alter commitment validation or evidence.

## 3. World Lab

The accessible city map, textual state strip, experiment console, result panel, ordered history, and evidence notebook share deterministic state. The learner may run:

- Before vs. after: all three factors change, delta `+70`, classification `temporal`.
- Campaign off vs. on with festival/district fixed: delta `+10`, classification `controlled`.
- Festival off vs. on with campaign/district fixed: delta `+40`, classification `confounder_isolation`.
- Inland vs. coastal with campaign/festival fixed: delta `+20`, classification `population`.

Every result identifies the changed factor and held constants. Repeated experiments remain explicit events. A temporal comparison alone does not unlock fracture. Campaign isolation plus festival isolation, or campaign isolation plus district comparison, does.

The immersive diorama renders the current observation: campaign signage, festival lights, coast treatment, and commercial-window intensity. Its Evidence Tray lists recorded comparison fragments with factor, observed delta, comparison, and verified-record status. The same DOM experiment controls operate both views.

## 4. Fracture

After eligible evidence, the learner opens a coral contradiction state: the observed `+70` is a bundle of simultaneous changes, not an estimate of a single effect. The screen uses CSS/SVG motion only as reinforcement and disables the fracture animation under `prefers-reduced-motion` or the in-product motion toggle.

The experience does not hand the learner a final sentence; it asks them to rebuild from their experiment record.

In immersive mode, the Belief Core fractures into coral pieces and displays “Your claim was possible. Your evidence was incomplete.” / “Tu conclusión era posible. Tu evidencia estaba incompleta.” The sequence can be skipped; reduced motion renders the resolved state without continuous animation.

## 5. Rebuild

The immutable initial belief remains visible. The learner writes a new explanation and selects transparent concepts:

- Multiple causes may contribute.
- A controlled comparison is needed.
- Before/after does not establish the primary cause.
- Campaign may contribute without explaining the whole increase.

Free text is stored and parsed after a meaningful minimum check, but not keyword-scored. The structured concepts are deterministically recorded; selecting all four marks this reconstruction as supported without producing a global score. Initial and revised layers remain visible in the Belief Constellation and deterministic Reasoning Change Map.

## 6. Transfer

Bloom Station changes domains and silhouette: growth rises from 80 to 142 while irrigation, rainfall, and greenhouse zone change. The learner commits a hypothesis, chooses comparisons, inspects changed/held variables, and submits a structured conclusion. Before/after alone remains insufficient; irrigation isolation plus recognition of alternatives/uncertainty satisfies the deterministic rubric.

## 7. Evidence Card

The card reports initial/revised belief and model provenance, constellation/reasoning change, executed Signal City experiments/facts, Bloom actions/result, demonstrated and unresolved behaviors, limitations, and scenario/engine/policy versions.

Facts cite deterministic action and observation IDs. The card explicitly says it is not a grade, mastery score, or proof of lasting learning.

## Cross-cutting verification

- Playwright completes the full path through keyboard activation and text entry without pointer actions.
- A browser test switches EN→ES inside World Lab and confirms the phase and experiment history persist.
- English and Spanish dictionaries have identical non-empty keys.
- axe scans Intro and the completed Evidence Card for serious/critical WCAG A/AA findings.
- Reduced-motion browser emulation makes the fracture animation name `none`.
- Mobile/desktop layouts use the same semantics and state; manual device and assistive-technology review remains pending.

## Deterministic failure behavior

- Unknown/malformed manifest → `MANIFEST_INVALID`.
- Missing/unknown state factor → `STATE_INVALID`.
- Unknown frame/intervention/level → typed simulation error and no partial result.
- No-change intervention → `NO_CHANGE`.
- Illegal phase command → `INVALID_TRANSITION`.
- Fracture attempted without evidence → `EVIDENCE_INSUFFICIENT`.
- Missing required form content → accessible alert; authored content remains.

## Demo stopping rule

Do not add persistence, public integrations, PWA, authentication, teacher tooling, or additional worlds to this milestone. Correctness, bilingual parity, keyboard access, evidence traceability, and deterministic replay take precedence.
