# Evidence schemas

The executable schemas live in [`src/core/benchmark/schemas.ts`](../../src/core/benchmark/schemas.ts). They validate every JSONL example and raw run before metrics are calculated. This directory records the stable artifact contract for non-TypeScript consumers.

- `evidence-benchmark.v1.schema.json` describes the shared raw-run envelope.
- Dataset-specific constraints, enums, refinements, and TypeScript types are authoritative in the Zod source.
- Report files are deterministic projections and identify their raw `generatedFromRunId`.

Changing a frozen holdout example, acceptable alternative, prompt contract, or artifact shape requires the versioning process in ADR-016.
