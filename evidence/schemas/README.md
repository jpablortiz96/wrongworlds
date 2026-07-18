# Evidence schemas

The executable schemas live in [`src/core/benchmark/schemas.ts`](../../src/core/benchmark/schemas.ts). They validate every JSONL example and raw run before metrics are calculated. This directory records the stable artifact contract for non-TypeScript consumers.

- `evidence-benchmark.v1.schema.json` describes the shared raw-run envelope.
- `evidence-benchmark.v2.schema.json` describes clarified belief runs and requires contract, prompt, runtime profile, effective timeout/retry policy, dataset, exact requested IDs, model, and results.
- Dataset-specific constraints, enums, refinements, and TypeScript types are authoritative in the Zod source.
- Report files are deterministic projections and identify their raw `generatedFromRunId`.

V1 remains immutable and reportable with v1 semantics. V2 changes are governed by ADR-017. Changing a frozen holdout example, acceptable alternative, prompt contract, or artifact shape requires the versioning process in ADR-016.
