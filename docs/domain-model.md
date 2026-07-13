# Domain Model

Status: **Milestone 2 implemented baseline**. Authority boundaries remain locked; transport and persistence remain future work.

## Bounded contexts and source locations

| Context | Implemented source | Authority |
|---|---|---|
| World Simulation | `src/core/simulation/` | Manifest validation, pure observation/intervention/comparison |
| Learning Journey | `src/core/learning/` | Phase transitions, action log, fracture eligibility, structured reconstruction |
| Evidence | `src/core/evidence/` | Evidence Card and versioned evidence-manifest projections |
| Experience | `src/experience/`, `src/i18n/` | Bilingual accessible UI and client orchestration |
| Integration contracts | `src/integrations/contracts/` | Protocol-neutral command/read-model shapes; no endpoint |
| Scenario content | `src/scenarios/signal-city/` | Numeric truth, frames, interventions, experiment and transfer fixtures |

Simulation imports no React, Next.js, Zustand, localization, network, clock, randomness, learning, or evidence modules. Learning consumes typed comparisons but contains no sales arithmetic. Experience dispatches commands and renders observations; it does not own causal truth.

## Experience parity contract

`ExperienceIntent` wraps either an existing `LearningCommand` or a Signal City experiment ID. Both `accessibleExperienceAdapter` and `immersiveExperienceAdapter` call the same transition and experiment functions. `ExperienceReadModel` projects phase, logical clock, case/latest comparisons, world observation/state, presentation-only activity ratio, traceable evidence pieces, fracture eligibility, and completed evidence projections.

The surface discriminator is presentational. Replaying the same intents through either adapter must produce canonical JSON equality for the `LearningSession`, ordered actions, experiments, fracture state, Evidence Card, and Evidence Manifest. Changing views never increments `logicalClock`.

## Scenario manifest

The implemented `ScenarioManifest` separates scenario data from generic simulation logic:

```ts
interface ScenarioManifest {
  readonly schemaVersion: "1.0.0";
  readonly id: string;
  readonly version: string;
  readonly seed: string;
  readonly outcome: {
    readonly id: string;
    readonly labelKey: string;
    readonly unitKey: string;
    readonly baseline: number;
  };
  readonly factors: readonly FactorDefinition[];
  readonly populations: readonly PopulationDefinition[];
  readonly frames: readonly ScenarioFrameDefinition[];
  readonly allowedInterventions: readonly InterventionDefinition[];
}

interface FactorDefinition {
  readonly id: string;
  readonly labelKey: string;
  readonly defaultLevelId: string;
  readonly levels: readonly {
    readonly id: string;
    readonly labelKey: string;
    readonly outcomeDelta: number;
  }[];
}
```

Runtime validation checks manifest/schema identity, non-empty IDs, uniqueness, finite numeric values, valid defaults, complete frames, valid population assignments, intervention factor references, and supported comparison classifications. The engine accepts any conforming manifest; Signal City identifiers never appear in engine branches.

## Simulation contracts

```ts
type ScenarioState = Readonly<Record<string, string>>;

interface ScenarioObservation {
  readonly observationId: string;
  readonly scenarioId: string;
  readonly scenarioVersion: string;
  readonly seed: string;
  readonly state: ScenarioState;
  readonly outcome: { readonly id: string; readonly unitKey: string; readonly value: number };
  readonly contributions: readonly FactorContribution[];
}

interface ScenarioComparison {
  readonly comparisonId: string;
  readonly sourceId: string;
  readonly classification:
    | "temporal"
    | "controlled"
    | "population"
    | "confounder_isolation";
  readonly left: ScenarioObservation;
  readonly right: ScenarioObservation;
  readonly changedFactors: readonly string[];
  readonly heldConstantFactors: readonly string[];
  readonly outcomeDelta: number;
}
```

`observe`, `compareStates`, `compareFrames`, and `applyIntervention` are pure. Canonical observations and comparisons receive deterministic FNV-1a IDs over sorted JSON. The hash is an identity/replay aid, not a security primitive.

Typed errors use `MANIFEST_INVALID`, `STATE_INVALID`, `FRAME_NOT_FOUND`, `INTERVENTION_NOT_ALLOWED`, `LEVEL_NOT_FOUND`, and `NO_CHANGE`. Invalid operations return no partial state.

## Learning session and action log

```ts
type LearningPhase =
  | "intro"
  | "commit_belief"
  | "world_lab"
  | "fracture"
  | "rebuild"
  | "transfer"
  | "evidence_card";

interface LearningAction {
  readonly actionId: string;
  readonly sequence: number;
  readonly logicalTimestamp: `step-${number}`;
  readonly type: LearningActionType;
  readonly payload: Readonly<Record<string, unknown>>;
}

interface LearningSession {
  readonly sessionId: string;
  readonly scenarioId: string;
  readonly scenarioVersion: string;
  readonly seed: string;
  readonly locale: "en" | "es";
  readonly phase: LearningPhase;
  readonly logicalClock: number;
  readonly actions: readonly LearningAction[];
  readonly experiments: readonly ExperimentRecord[];
  readonly fractureUnlocked: boolean;
  readonly initialBelief?: InitialBelief;
  readonly finalReflection?: FinalReflection;
  readonly transferResponse?: TransferResponse;
}
```

Action IDs and logical timestamps depend on session ID, action sequence, type, and payload—not system time. `SET_LOCALE` changes only presentation locale and creates no learning event. The initial belief is immutable after commitment.

Fracture eligibility is transparent: at least one one-factor `controlled` comparison and at least one distinct one-factor `confounder_isolation` or `population` comparison. Temporal comparison alone never qualifies. Free text is recorded but not keyword-graded; reconstruction uses explicit concept IDs.

## Evidence contracts

The `EvidenceManifest@1.0.0` records the local session ID, scenario/version/seed, initial belief/confidence, ordered actions, observations, fracture status, final reflection, transfer response, demonstrated/unresolved behaviors, and final logical clock.

The `EvidenceCard` is derived from the same session. Every numeric fact cites source action and observation IDs. It reports behaviors as demonstrated only when the corresponding action or structured choice exists. Missing behavior remains unresolved. It contains no numeric global score.

## Integration boundary

Milestone 1 implements only:

```ts
interface IntegrationCommandEnvelope {
  readonly contractVersion: "1.0.0";
  readonly sessionId: string;
  readonly expectedLogicalClock: number;
  readonly command: LearningCommand;
}

interface SessionReadModel {
  readonly contractVersion: "1.0.0";
  readonly session: LearningSession;
  readonly evidenceCard?: EvidenceCard;
  readonly evidenceManifest?: EvidenceManifest;
}
```

There is no REST route, MCP server, embed protocol, authentication, or durable repository in this milestone.

## Invariants

- A run is pinned to scenario ID, version, and seed.
- Phase transitions cannot be skipped.
- Commitment precedes factor controls and cannot be overwritten.
- Controlled comparisons change exactly one factor and identify held constants.
- Fracture depends on recorded comparison classes, never text, time, clicks, locale, or animation.
- Locale changes preserve domain state and logical clock.
- Evidence facts cite recorded action/observation IDs; missing evidence is never guessed.
- Simulation results are independent of UI, locale, prose, network, time, and random state.
