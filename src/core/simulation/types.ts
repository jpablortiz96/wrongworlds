export type ComparisonClassification =
  | "temporal"
  | "controlled"
  | "population"
  | "confounder_isolation";

export interface FactorLevelDefinition {
  readonly id: string;
  readonly labelKey: string;
  readonly outcomeDelta: number;
}

export interface FactorDefinition {
  readonly id: string;
  readonly labelKey: string;
  readonly defaultLevelId: string;
  readonly levels: readonly FactorLevelDefinition[];
}

export interface PopulationDefinition {
  readonly id: string;
  readonly labelKey: string;
  readonly assignments: Readonly<Record<string, string>>;
}

export interface ScenarioFrameDefinition {
  readonly id: string;
  readonly labelKey: string;
  readonly state: ScenarioState;
}

export interface InterventionDefinition {
  readonly id: string;
  readonly labelKey: string;
  readonly factorId: string;
  readonly classification: Exclude<ComparisonClassification, "temporal">;
}

export interface ScenarioManifest {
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

export type ScenarioState = Readonly<Record<string, string>>;

export interface FactorContribution {
  readonly factorId: string;
  readonly levelId: string;
  readonly outcomeDelta: number;
}

export interface ScenarioObservation {
  readonly observationId: string;
  readonly scenarioId: string;
  readonly scenarioVersion: string;
  readonly seed: string;
  readonly state: ScenarioState;
  readonly outcome: {
    readonly id: string;
    readonly unitKey: string;
    readonly value: number;
  };
  readonly contributions: readonly FactorContribution[];
}

export interface ScenarioComparison {
  readonly comparisonId: string;
  readonly sourceId: string;
  readonly classification: ComparisonClassification;
  readonly left: ScenarioObservation;
  readonly right: ScenarioObservation;
  readonly changedFactors: readonly string[];
  readonly heldConstantFactors: readonly string[];
  readonly outcomeDelta: number;
}

export interface InterventionRequest {
  readonly interventionId: string;
  readonly toLevelId: string;
}

export interface InterventionResult {
  readonly previousState: ScenarioState;
  readonly nextState: ScenarioState;
  readonly observation: ScenarioObservation;
  readonly comparison: ScenarioComparison;
}
