# Evidence schemas

The executable schemas live in [`src/core/benchmark/schemas.ts`](../../src/core/benchmark/schemas.ts). They validate every JSONL example and raw run before metrics are calculated. This directory records the stable artifact contract for non-TypeScript consumers.

- `evidence-benchmark.v1.schema.json` describes the shared raw-run envelope.
- `evidence-benchmark.v2.schema.json` describes clarified belief runs and requires contract, prompt, runtime profile, effective timeout/retry policy, dataset, exact requested IDs, model, and results.
- `evidence-report.v2.1.schema.json` describes clarified deterministic projections and requires report/metrics versions, source raw SHA-256, deterministic generation metadata, source contract/prompt/dataset/runtime, and publication status.
- Dataset-specific constraints, enums, refinements, and TypeScript types are authoritative in the Zod source.
- Report files are deterministic projections. Current v2 reports identify their raw run ID and byte hash; historical raw prompt versions remain explicit.

V1 remains immutable and reportable with v1 semantics. V2 changes are governed by ADR-017. Changing a frozen holdout example, acceptable alternative, prompt contract, or artifact shape requires the versioning process in ADR-016.
