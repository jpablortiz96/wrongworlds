# Integration Strategy

The MVP proves three narrow paths—embed, REST, and read-only MCP—while preserving future seams for web components, xAPI, and LTI 1.3. Integrations reuse application services and read models; they never reimplement truth.

## Principles

- Version public contracts independently from UI internals.
- Expose stable IDs, facts, provenance, and explicit capability metadata.
- Make mutations authenticated, validated, idempotent, and revision-aware.
- Make the MCP surface strictly read-only.
- Minimize learner data and never expose raw model prompts, secrets, or internal database rows.
- Treat host origins, API clients, and MCP clients as untrusted.

## MVP embed route

Target route: `/embed/signal-city`. The route renders the complete golden path in a constrained responsive shell and supports both views and locales. Query parameters are limited to documented presentation choices such as `locale=en|es`, `view=immersive|accessible`, and an opaque resume token if approved.

Use a versioned `postMessage` envelope:

```ts
interface EmbedMessage<T extends string, P> {
  namespace: "wrongworlds";
  protocolVersion: "1";
  type: T;
  runId?: string;
  payload: P;
}
```

Outbound MVP event types: `ready`, `run_started`, `phase_changed`, `run_completed`, and `error`. Inbound MVP types: `initialize`, `set_locale`, `set_view`, and `request_status`. The child validates `event.origin` against configuration; the host validates source, origin, namespace, version, type, and payload. No wildcard production origins.

## REST API v1

Proposed minimum resources:

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/v1/worlds` | List available world metadata (Signal City only) |
| `GET` | `/api/v1/worlds/signal-city` | Get localized public metadata and capability/version info |
| `POST` | `/api/v1/runs` | Start a run |
| `GET` | `/api/v1/runs/{runId}` | Read authorized run state |
| `POST` | `/api/v1/runs/{runId}/commands` | Submit a typed idempotent command |
| `GET` | `/api/v1/runs/{runId}/evidence-card` | Read the derived Evidence Card |

Command requests include `clientEventId`, `expectedRevision`, `type`, and `payload`. Successful mutations return the new revision and read model. Errors use a stable envelope with `code`, localized-safe `messageKey`, `details`, `requestId`, and current revision where relevant. Expected codes include `validation_failed`, `transition_not_allowed`, `revision_conflict`, `duplicate_command`, `not_found`, `unauthorized`, and `rate_limited`.

Do not expose an endpoint that accepts formulas, modifies a world definition, chooses correctness, or lets a client force a reveal.

## Basic read-only MCP

The MCP server exposes only bounded discovery/query operations:

- `list_worlds()` — public metadata.
- `get_world_spec(worldId, locale)` — learner-safe question, competencies, variables, and version; exclude answer keys.
- `get_run_status(runId)` — authorized phase, revision, and completed actions.
- `get_evidence_card(runId)` — authorized, action-derived card and provenance.

No tool name or handler may create, update, delete, submit, unlock, reveal, grade, or complete anything. Contract tests must assert that the registered tool set is an allowlist and that read handlers use query ports only.

Transport and authentication are reversible implementation decisions. Public deployment requires authentication/authorization, rate limiting, audit logs, and redaction.

## Future adapters—not MVP implementations

- **Web component:** wrap the embed contract without coupling host frameworks.
- **xAPI:** map immutable learning events to approved statements; never synthesize completion or success.
- **LTI 1.3:** launch/authentication and deep-linking adapter; grade return requires a later assessment-validity decision.

No production xAPI/LTI code, LMS-specific UI, roster sync, or grade passback is part of Build Week.

## Contract governance

- Publish machine-readable JSON Schemas/OpenAPI during implementation.
- Add consumer/provider contract fixtures for each surface.
- Additive fields are allowed within v1 when clients ignore unknown fields; semantic or breaking changes require a new version.
- Record schema, world, engine, and learning-policy versions in responses that contain derived facts.
- Update `DECISIONS.md`, `BUILD_LOG.md`, and evidence fixtures whenever a public contract or authority boundary changes.
