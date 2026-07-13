# Repository Instructions for Coding Agents

These instructions apply to the entire repository. More specific `AGENTS.md` files may add constraints but may not weaken this file, `PRODUCT_CONSTITUTION.md`, or `SCOPE_LOCK.md`.

## Mandatory reading order

Before changing anything, read:

1. `PRODUCT_CONSTITUTION.md`
2. `SCOPE_LOCK.md`
3. `DECISIONS.md`
4. `ARCHITECTURE.md`
5. The relevant file under `docs/`
6. `BUILD_LOG.md` and `LIMITATIONS.md`

Inspect the repository, current branch/status, nearby code, tests, and existing user changes before editing. Preserve unrelated and user-authored work.

## Scope and authority rules

- Build only an item explicitly listed in the MVP scope and needed by the current request/golden path.
- Never implement an out-of-scope or future-work item without a recorded human-approved scope change.
- Do not add a second world, universal framework, speculative abstraction, decorative agent, or integration merely because it may be useful later.
- Simulation equations, causal truth, output facts, reveal prerequisites, and rubric correctness are deterministic. Never delegate them to a model or duplicate them in UI/integration code.
- Treat model output as untrusted, schema-bound, and advisory. Validate it; preserve deterministic fallback; log provenance.
- Do not invent metrics, test results, study findings, scores, citations, compatibility, or completion claims.
- Do not silently resolve an open human decision that changes security, privacy, product scope, or public behavior. Record and escalate it.

## Working protocol

1. State the in-scope acceptance criterion the change satisfies.
2. Inspect before modifying; search for the existing source of truth and reuse it.
3. Make the smallest coherent change that preserves the four architectural layers.
4. Add/update tests with the change. Simulation changes require fixtures, invariants, and deterministic replay tests.
5. Test both locales and both view modes when learner-visible state or behavior changes.
6. Run the narrow relevant tests first, then the repository-required validation suite. For learner-visible journeys include Playwright and axe-core; for public contracts include contract tests.
7. Do not claim a test passed unless you ran it and retained its actual result. If a test cannot run, report why.
8. Review `git diff` for unintended files, secrets, generated noise, scope drift, and contradictions.
9. Append a dated entry to `BUILD_LOG.md` with files changed, reason, tests/commands and actual outcomes, decisions affected, and remaining limitations.
10. Update `DECISIONS.md`, `LIMITATIONS.md`, specifications, and evidence schemas when the change materially affects them.

## Change control

A proposed change to audience, in/out scope, core technology, four-layer boundary, accessible equivalence, Signal City causal truth, AI authority, or evidence non-claims must stop before implementation. Draft an ADR describing context, alternatives, consequences, migrations, and affected documents; obtain explicit human approval; then update the governance baseline atomically.

Reversible choices may proceed inside the approved request if they preserve public/domain contracts and are logged. Future ideas belong in documentation, not the active build.

## Quality and safety gates

- TypeScript remains strict; avoid unsafe casts at trust boundaries.
- Pure simulation modules perform no I/O, model call, localization, random generation, or clock access.
- UI and integrations consume application contracts; no duplicated formulas or grading logic.
- All public inputs and AI outputs receive runtime validation.
- MCP remains read-only by allowlist and contract test.
- Accessibility is part of definition of done: semantic HTML, keyboard/focus, reduced motion, non-color alternatives, accessible-view parity, localization, automated plus manual checks as applicable.
- Never commit credentials, personal data, raw private prompts, unrestricted learner text in evidence, or local environment files.
- Avoid destructive Git operations. Do not discard uncommitted changes you did not create.

## Completion report

Report the outcome, files changed, tests actually run with pass/fail/skip counts, unresolved risks, and any human decision required. A change is incomplete if required tests or `BUILD_LOG.md` updates are missing.
