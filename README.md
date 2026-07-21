# WrongWorlds

> **Your wrong answer becomes a world you must escape.**

**Don’t tell learners why they’re wrong. Let them enter a world where their wrong answer is right.** WrongWorlds is a Museum of Possible Realities for OpenAI Build Week 2026. The current exhibit, Signal City, turns an initial campaign explanation into a five-act causal investigation and then tests transfer at Bloom Station.

**GPT-5.6 interprets learner language. Deterministic engines retain authority over evidence, simulation and scoring.**

The curated judge experience takes approximately 60–90 seconds (a paced local rehearsal took 67 seconds), works without an OpenAI credential, and never invokes the live interpretation path.

## Public demo

The verified offline-first release is publicly deployed on Vercel. Live GPT interpretation remains disabled for this initial production release.

| Destination | URL |
|---|---|
| Public museum | [wrongworlds.vercel.app](https://wrongworlds.vercel.app/) |
| Judge Mode | [wrongworlds.vercel.app/?mode=judge](https://wrongworlds.vercel.app/?mode=judge) |
| Evidence Archive | [wrongworlds.vercel.app/evidence](https://wrongworlds.vercel.app/evidence) |

The deployed commit, environment policy, HTTP checks, and public Chromium results are recorded in [`docs/DEPLOYMENT_VERIFICATION.md`](docs/DEPLOYMENT_VERIFICATION.md).

## 67-second exhibit

Open `/?mode=judge`, select **Enter Signal City**, and follow five acts:

1. **Belief** — a preserved, verified GPT-5.6 interpretation mirrors the campaign-only belief.
2. **World** — that belief becomes the law of a synthetic city.
3. **Fracture** — controlled comparisons separate the observed `+70` into campaign `+10`, festival `+40`, and coastal district `+20`.
4. **Rebuild** — the initial and revised explanations remain visible in a deterministic ReasoningChangeMap.
5. **Transfer** — Bloom Station asks for the controlled comparison needed in a different surface story.

The final scorecard links to the reproducible Evidence Archive and keeps the failed holdout reasoning-pattern F1 gate (`0.7857 < 0.8500`) visible. The benchmark does not establish learning efficacy, mastery, fairness, general security, or bilingual equivalence.

## Run locally

Requirements: Node.js 24+ and npm 11+.

```bash
npm ci
npm run dev
```

Open:

- `http://localhost:3000/?mode=judge` — curated judge replay;
- `http://localhost:3000/evidence` — read-only Evidence Archive;
- `http://localhost:3000` — museum entrance.

### Reliable replay mode

The first public deployment and every automated release check use:

```bash
WRONGWORLDS_DISABLE_LIVE=1
```

The curated replay remains fully functional. **Try your own belief** explicitly says live interpretation is disabled; no GPT request or silent fixture fallback occurs. On PowerShell, set `$env:WRONGWORLDS_DISABLE_LIVE='1'` before starting Next.js. See [`.env.example`](.env.example).

### Optional live product mode

Live interpretation requires these server-only values and an explicit human decision to remove the offline guard:

```text
OPENAI_API_KEY=<server-only secret>
OPENAI_MODEL=gpt-5.6-sol
WRONGWORLDS_DISABLE_LIVE=<unset>
```

The secret is never passed to client code. The UI shows **Live GPT-5.6 interpretation**, preserves deterministic work on failure, and offers a manual retry. Interactive results are not written into benchmark evidence. Do not place secrets in committed files or command output.

## Architecture

```text
Experience UI
    ↓ typed intents/read models
Learning Engine ──→ deterministic Evidence Card
    ↓
Simulation Engine ← validated ScenarioManifest

Integration Layer: server-only GPT adapter + read-only evidence projection
```

- `src/core/simulation/` — pure manifest-driven mathematical truth.
- `src/core/learning/` — state machine, action log, reveal and rubric rules.
- `src/experience/` — bilingual immersive and accessible 2D projections of one state.
- `src/integrations/` — server-only AI adapter, contracts, and evidence readers.
- `src/scenarios/` — Signal City and Bloom Station data; no React-owned causal arithmetic.

Signal City uses `ScenarioManifest@1.0.0`; identical manifests, seeds, and actions produce identical output. The exact GPT replay is pinned to immutable final-development raw `ai-live-20260720T192203945Z-33656`. Live language interpretation is advisory and schema-bound; it cannot unlock Fracture or grade transfer.

## Evidence

Evidence Mode is closed. The single frozen holdout was executed once, reached 20/20 intended terminal states, and received no post-holdout tuning. Ten gates passed; multilabel reasoning-pattern F1 failed at `0.7857` against `0.8500`. Publication remains `exploratory_not_promoted`.

```bash
npm run evidence:verify
```

That offline command validates schemas and hashes, recalculates metrics, regenerates reports in memory, replays deterministic sessions, checks Archive references, and scans public artifacts for credential-like values. See [`evidence/README.md`](evidence/README.md), [`evidence/final/final-evaluation.v1.md`](evidence/final/final-evaluation.v1.md), and [`LIMITATIONS.md`](LIMITATIONS.md).

## Verify the release

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run evidence:verify
npm run verify
```

Playwright uses production Next.js, serialized Chromium, axe-core, keyboard operation, mobile width, reduced motion, and accessible 2D parity. Automated checks are not a WCAG conformance claim; manual assistive-technology and physical-device review remain outstanding.

## Codex collaboration

Codex implemented and verified the repository under the product constitution, scope lock, deterministic authority boundaries, human-reviewed milestones, and immutable evidence policy. GPT-5.6 served two distinct roles: schema-bound learner-language interpretation in the product and bounded language-contract evaluation in frozen evidence runs. It never owned simulation truth or scoring.

The hackathon form requires a human to capture the session identifier from the Codex session where most core work occurred:

1. Run `/feedback` in that same Codex session.
2. Copy the resulting Codex Session ID.
3. Add it to the final submission form.
4. Store it in a submission document only if it contains no sensitive information.

Current placeholder: `CODEX_SESSION_ID_PENDING_HUMAN_CAPTURE`.

## Submission and documentation

- [`JUDGES_START_HERE.md`](JUDGES_START_HERE.md) — exact seven-action judge path.
- [`docs/DEMO_RUNBOOK.md`](docs/DEMO_RUNBOOK.md) — presenter and recovery procedure.
- [`docs/DEPLOYMENT_VERIFICATION.md`](docs/DEPLOYMENT_VERIFICATION.md) — host blocker, environment policy, and release QA.
- [`submission/DEVPOST_SUBMISSION.md`](submission/DEVPOST_SUBMISSION.md) — prepared submission copy.
- [`submission/VIDEO_SCRIPT.md`](submission/VIDEO_SCRIPT.md) — 2:42 narrated script.
- [`submission/ASSET_INDEX.md`](submission/ASSET_INDEX.md) — evidence and media inventory.
- [`PRODUCT_CONSTITUTION.md`](PRODUCT_CONSTITUTION.md), [`SCOPE_LOCK.md`](SCOPE_LOCK.md), and [`ARCHITECTURE.md`](ARCHITECTURE.md) — binding boundaries.

## Current limitations

State is in-memory and resets on refresh; there is no authentication, persistence, telemetry, production privacy flow, PWA, public REST, embed, or MCP deployment. The immersive path is automated in Chromium on Windows; Safari, Firefox, physical-device, independent bilingual, and manual screen-reader review remain pending. These omissions and all evidence non-claims are detailed in [`LIMITATIONS.md`](LIMITATIONS.md).
