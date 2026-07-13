# MVP Scope Lock

Status: **locked for OpenAI Build Week 2026**. Scope changes require the protocol in `PRODUCT_CONSTITUTION.md`.

## Required MVP outcomes

The MVP is one installable bilingual PWA containing one finished learning world and the minimum integration/evidence surface needed to demonstrate it.

### In scope

- One complete world: **Signal City**.
- English and Spanish learner experience.
- Immersive React Three Fiber view.
- Accessible equivalent 2D view.
- Belief Mapper.
- Pure, deterministic simulation engine.
- Reality Controls for valid interventions and comparisons.
- Fracture Engine using a fixed reveal catalog and deterministic eligibility.
- Reflection Mirror.
- One Transfer Challenge.
- Learning Evidence Card based on recorded actions.
- Installable PWA.
- Embeddable route.
- Versioned REST API.
- Basic read-only MCP server.
- Reproducible evidence pack.
- WCAG 2.2 AA design and test target.

### Explicitly out of scope

- A second complete world.
- Marketplace, social network, multiplayer, payments, or leaderboards.
- Native mobile or desktop applications.
- Complex teacher dashboard.
- Universal course generator.
- Fully AI-generated worlds or a persistent chatbot.
- Decorative multi-agent architecture.
- Full LMS integrations, including production xAPI or LTI 1.3 implementations.
- Invented educational scores or unsupported efficacy claims.
- Grades 9–11 product adaptation during the MVP.

## Acceptance boundary

“Done” means the golden path in `docs/golden-path.md` works in English and Spanish, in immersive and accessible modes; deterministic truth is tested; keyboard and screen-reader paths are viable; the embed, REST, and read-only MCP surfaces expose their documented minimum; and the evidence pack can reproduce every reported metric from raw artifacts.

Polish, content, or infrastructure work that does not directly support this boundary must not delay completion.

## Locked decisions

- Audience, thesis, and single-world strategy.
- Signal City question and competencies.
- Four-layer separation: Simulation Engine, Learning Engine, Experience UI, Integration Layer.
- Next.js, TypeScript, React, Tailwind CSS, React Three Fiber/Three.js, Zustand, Supabase PostgreSQL, Vitest, Playwright, axe-core, OpenAI Responses API, structured outputs, REST, TypeScript MCP, PWA, and English/Spanish localization.
- Deterministic engine as sole authority for mathematical truth.
- AI authority boundary defined in `PRODUCT_CONSTITUTION.md`.
- WCAG 2.2 AA target and equivalent accessible view.

## Reversible decisions

These may be refined without changing scope, provided the change is logged and tested:

- Component boundaries, file layout, naming, and styling tokens.
- Exact 3D art direction and asset pipeline within performance/accessibility budgets.
- Supabase table normalization and caching strategy.
- Hosting region/provider configuration supported by the selected stack.
- Prompt wording, model temperature, and reveal selection heuristics within schema and authority limits.
- Exact REST resource shapes before v1 is frozen.

## Future work—not backlog commitments

- Additional worlds and audiences.
- Teacher analytics.
- xAPI and LTI 1.3 adapters.
- Web component packaging beyond the MVP iframe route.
- LMS ecosystems, marketplaces, social features, native apps, and commercial systems.

## Scope triage

For every proposed task, answer in order:

1. Is it required by an in-scope item or the golden path?
2. Does it preserve all product invariants?
3. Can it be tested and evidenced during Build Week?
4. What required item would be displaced?

If question 1 is “no,” record it as future work. If question 2 is “no,” reject it. If questions 3 or 4 reveal delivery risk, defer it unless a human maintainer explicitly re-prioritizes an existing in-scope item without expanding scope.
