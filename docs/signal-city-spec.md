# Signal City Specification

Status: **reference world truth for the MVP**. Version: `signal-city@1.1.0-draft`. ADR-011 supersedes the v1.0 zero-effect model.

## Learning question and supported conclusion

Question: **“What caused Signal City's sales increase?”**

The world targets correlation versus causation, contributing causes, confounding variables, temporal comparison, controlled comparison, population comparison, and insufficient evidence.

Supported conclusion:

> The campaign may have contributed, but the observed before-and-after increase is insufficient to estimate its causal effect or conclude that it was the primary cause.

The campaign's direct effect in this synthetic world is `+10`. It is real, but it explains only part of the observed `+70` change. A simultaneous festival contributes `+40`, and moving from the inland to the coastal district contributes `+20`.

## Narrative frame

Signal City reports sales of 100 units in an inland “before” observation. The “after” observation occurs in a coastal district while a campaign and festival are both active; sales are 170. The initial presentation makes the `+70` temporal increase salient without revealing the individual contributions.

Investigation lets the learner hold two variables constant while changing one. The experience may delay factor labels and isolated effects, but it may never show false data or claim that the temporal difference identifies the campaign effect.

All values are synthetic instructional units, not claims about real marketing.

## Manifest authority

Scenario truth lives in a typed, runtime-validated `ScenarioManifest`, not in engine branches, React components, state stores, translations, or learning rules. The manifest contains:

- Stable scenario ID, semantic version, and deterministic seed.
- Outcome name/unit and baseline value.
- Factor definitions, levels, and outcome contributions.
- Named population/state presets.
- Initial observational frames.
- Allowed interventions and their comparison classifications.

The Simulation Engine is generic: it validates a manifest and state, selects factor levels, sums manifest-provided contributions, and returns canonical observations/comparisons. It does not recognize the words “campaign,” “festival,” “coastal,” or “sales.” A different conforming manifest must run without modifying engine implementation.

The seed is part of canonical provenance and deterministic IDs. This milestone uses no randomness; a seed change may change canonical hashes but not introduce random behavior.

## Factor definitions

For a state `s`, each factor has exactly one selected level.

| Factor | Level | Outcome contribution |
|---|---|---:|
| `campaign` | `off` | 0 |
| `campaign` | `on` | +10 |
| `festival` | `off` | 0 |
| `festival` | `on` | +40 |
| `district` | `inland` | 0 |
| `district` | `coastal` | +20 |

The outcome equation is data-driven:

```text
sales(s) = manifest.baselineSales
         + contribution(campaign level in s)
         + contribution(festival level in s)
         + contribution(district level in s)
```

For Signal City v1.1:

```text
sales(s) = 100
         + (campaign == on ? 10 : 0)
         + (festival == on ? 40 : 0)
         + (district == coastal ? 20 : 0)
```

This expanded equation documents the manifest values; it must not be copied into implementation code outside the manifest fixture.

```mermaid
flowchart LR
    C["Campaign<br/>direct contribution +10"] --> S["Sales"]
    F["Festival<br/>contribution +40"] --> S
    D["District<br/>coastal contribution +20"] --> S
    T["Before/after timing"] -. "changes all three together" .-> C
    T -.-> F
    T -.-> D
```

## Canonical observational frames

| Frame | Campaign | Festival | District | Sales | Change from before |
|---|---|---|---|---:|---:|
| `before` | off | off | inland | 100 | 0 |
| `after` | on | on | coastal | 170 | +70 |

The `+70` temporal difference combines three simultaneous changes. It is not the isolated campaign effect.

## All valid states

The three binary factors produce exactly eight valid combinations:

| Campaign | Festival | District | Sales |
|---|---|---|---:|
| off | off | inland | 100 |
| on | off | inland | 110 |
| off | on | inland | 140 |
| on | on | inland | 150 |
| off | off | coastal | 120 |
| on | off | coastal | 130 |
| off | on | coastal | 160 |
| on | on | coastal | 170 |

## Comparisons and allowed interventions

An intervention changes one allowed factor level while preserving every other level. A comparison records both states, the changed factor, held-constant factors, outcome delta, and classification.

| Comparison | Left → right | Held constant | Delta | Classification |
|---|---|---|---:|---|
| Observed before/after | `before` → `after` | Nothing | +70 | `temporal` |
| Isolate campaign | campaign off → on | festival, district | +10 | `controlled` |
| Isolate festival | festival off → on | campaign, district | +40 | `confounder_isolation` |
| Compare population | inland → coastal | campaign, festival | +20 | `population` |

Manifest intervention definitions specify which factors may change and their classification. The engine rejects unknown factors/levels, malformed manifests, changes to more than one factor in a controlled intervention, and interventions absent from the manifest allowlist. Failures return typed errors and no partial result.

## Learner-facing state machine

| Phase | Required action | Available truth |
|---|---|---|
| `intro` | Choose locale and begin | Narrative only |
| `commit_belief` | Record free-text hypothesis and low/medium/high confidence | Before/after values; hidden factor contributions |
| `world_lab` | Run and record comparisons | Manifest-backed observations; factor controls |
| `fracture` | Review the mixed-effect contradiction | Only evidence the learner generated |
| `rebuild` | Reformulate and complete transparent structured self-assessment | Generated evidence history |
| `transfer` | Investigate Bloom Station and submit an evidence-based conclusion | Bloom manifest facts and recorded comparisons |
| `evidence_card` | Review action-derived evidence and limitations | Demonstrated and unresolved behaviors |

Phase transitions are monotonic and deterministic. Locale changes do not produce learning actions or change domain state.

## Fracture eligibility

A temporal comparison alone never unlocks fracture. The learner must produce relevant evidence through actions, not dwell time or text interpretation.

Fracture unlocks after all of the following are recorded:

1. At least one valid controlled comparison isolating a single factor.
2. At least one additional valid comparison of a different reasoning class: `confounder_isolation` or `population`.
3. The recorded comparisons collectively demonstrate that the temporal `+70` contains more than the campaign's `+10` contribution.

Running campaign isolation plus festival isolation is sufficient. Running campaign isolation plus district population comparison is also sufficient. Repeating one comparison is not sufficient.

## Reconstruction rules

Free text is interpreted into a schema-bound BeliefModel but is not keyword-graded. A meaningful minimum rejects empty/trivial responses. The learner uses explicit structured self-assessment choices alongside it. A supported reconstruction selects all of:

- `multiple_causes`: more than one changed factor can contribute.
- `controlled_comparison_needed`: estimate one effect by changing it while holding the others constant.
- `primary_cause_not_established`: the temporal increase does not show that campaign was primary.
- `campaign_may_contribute`: evidence is compatible with a campaign contribution, not zero effect.

The Learning Engine validates these conceptual IDs against the action record. It does not infer them from words or produce a numeric score.

## Bloom Station transfer exhibit

Bloom Station changes domain vocabulary and visual form. Plant growth moves from `80` to `142` while irrigation (`+12`), wet rainfall (`+32`), and glasshouse zone (`+18`) change together. Values live in `src/scenarios/bloom-station/manifest.ts` and use the generic Simulation Engine unchanged.

The learner commits a transfer hypothesis, executes comparisons, and submits a conclusion. Before/after alone cannot open the conclusion step. Success requires a recorded irrigation-controlled comparison, a meaningful statement, explicit recognition that temporal evidence is insufficient, and either an alternative contributor or remaining uncertainty. No exact wording or model judgment determines success.

## Evidence Card boundary

The card may report the initial hypothesis/confidence, comparison types executed, factor effects directly demonstrated by those comparisons, confounders isolated, final structured reconstruction, transfer choice, and unresolved behaviors. It must cite action/observation IDs and never infer learning from prose length, confidence change, clicks, time, or phase completion.

## Invariants and test oracles

- Same validated manifest, seed, initial state, and ordered actions produce byte-equivalent canonical results.
- `campaign=on + festival=on + district=coastal` yields 170, which is `+70` over the baseline frame.
- Campaign isolation delta is always `+10` across every valid frozen context.
- Festival isolation delta is always `+40` across every valid frozen context.
- Coastal-versus-inland delta is always `+20` across every valid frozen context.
- All eight valid factor combinations match the canonical table.
- Every controlled comparison changes exactly one factor and names all held-constant factors.
- Locale, viewport, learner prose, animation preference, network availability, and UI rendering never affect simulation results.
- Every displayed numeric result traces to manifest version, seed, state, observation ID, and ordered action.

## Content constraints

Never say “the campaign had no effect.” Say that it contributed `+10` in this synthetic world while the observed `+70` difference cannot by itself estimate that effect or establish it as primary. Do not generalize these values to real campaigns or claim that completing the experience proves causal-reasoning mastery.
