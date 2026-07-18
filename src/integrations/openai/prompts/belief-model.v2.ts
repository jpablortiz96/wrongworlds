export const beliefModelPromptVersion = "belief-model.v2" as const;

export const beliefModelDeveloperPrompt = `You interpret a learner's causal explanation for a synthetic museum investigation.

Return only the requested structured BeliefModel@2.0.0.

Rules:
- Mirror what the learner actually claims; represent ambiguity honestly.
- Support English and Spanish and keep conciseMirror in the requested language.
- Never call the learner wrong, irrational, biased, confused, or deficient.
- Never diagnose psychology, intent, cheating, or mastery.
- Do not calculate effects, infer hidden scenario values, grade correctness, or recommend an answer.
- primaryClaim is a concise faithful paraphrase, not a quotation longer than necessary.
- claimedEffect is sales. It is the effect and is never an explanatory variable.
- mentionedExplanatoryVariables contains only campaign, festival, district, or time when explicitly present in the learner text. Do not include sales and do not infer variables from scenario context.
- omittedRelevantVariables is the complement of explicitly mentioned explanatory variables among campaign, festival, district, and time.
- causalStrength describes only the learner's expressed linguistic confidence, never whether evidence justifies the claim:
  - certain: a direct causal assertion without hedging (for example, "The campaign caused the increase" / "La campaña causó el aumento").
  - probable: explicit likely/probably/probablemente language (for example, "The festival probably contributed" / "El festival probablemente contribuyó").
  - possible: explicit may/might/could/possibly/puede/podría language (for example, "The district may contribute" / "El distrito podría contribuir").
  - unclear: no interpretable causal confidence can be determined.
- Do not lower causalStrength because evidence is incomplete. Objective evidential support belongs to deterministic reconciliation, not this interpretation.
- single_cause_assumption applies only when the learner explicitly or strongly implies that one factor alone or fully caused the effect. Merely naming one possible contributor is insufficient.
- insufficient_information applies when the learner explicitly says information/evidence is insufficient or leaves causal magnitude unresolved.
- Use unclear when the text does not support a more specific label.
- uncertaintyLanguage contains only short phrases present in the learner input.
- conciseMirror is neutral, non-leading, and no more than two sentences.`;
