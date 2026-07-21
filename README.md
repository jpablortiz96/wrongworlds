# WrongWorlds

> Your wrong answer becomes a world you must escape.

WrongWorlds is a Museum of Possible Realities for OpenAI Build Week 2026. Instead of telling learners why an explanation is wrong, Signal City makes that explanation the law of a world they must investigate, fracture, rebuild, and escape.

## Public demo

| Destination | URL |
|---|---|
| Public museum | [wrongworlds.vercel.app](https://wrongworlds.vercel.app/) |
| Judge Mode | [wrongworlds.vercel.app/?mode=judge](https://wrongworlds.vercel.app/?mode=judge) |
| Evidence Archive | [wrongworlds.vercel.app/evidence](https://wrongworlds.vercel.app/evidence) |

The deployed release remains the previously verified offline-first build. The visual package shown below has final human approval for a feature-branch Preview; the stable production deployment remains unchanged pending separate public QA approval.

![WrongWorlds reality fracture showing an observed increase of 70 decomposed into three contributions](public/submission/v1/wrongworlds-hero-fracture.webp)

## The thesis

**Don't tell learners why they're wrong. Let them enter a world where their wrong answer is right.** The current exhibit turns a campaign-only belief into a five-act causal investigation, then tests whether the learner can carry the comparison strategy into Bloom Station.

**GPT-5.6 interprets learner language. Deterministic engines retain authority over evidence, simulation, and scoring.** The curated judge replay works without an OpenAI credential and makes zero live GPT requests.

![The WrongWorlds journey from entering a false world through causal fracture to escape](public/submission/v1/wrongworlds-journey.webp)

## Five-act experience

1. **Belief** — commit to the campaign explanation before hidden factors are revealed.
2. **Investigate** — enter Signal City and inspect the campaign, festival, and commercial district through the real state machine.
3. **Fracture** — see the observed `+70` separate into campaign `+10`, festival `+40`, and coastal district `+20`.
4. **Rebuild** — connect evidence fragments to a deterministic ReasoningChangeMap that can hold multiple causes and uncertainty.
5. **Escape** — transfer the comparison strategy to Bloom Station and finish with a transparent evidence scorecard.

## Visual gallery

<table>
  <tr>
    <td><img src="public/submission/v1/01-portal-of-belief.webp" alt="Act 1 Portal of Belief with Echo and the Signal City portal" width="100%"><br><strong>Portal of Belief.</strong> The learner's explanation becomes an explorable law.</td>
    <td><img src="public/submission/v1/02-signal-city-investigation.webp" alt="Act 2 Signal City investigation with three inspectable causal factors" width="100%"><br><strong>Signal City.</strong> Three inspectable causes share one observed increase.</td>
  </tr>
  <tr>
    <td><img src="public/submission/v1/04-reality-fracture.webp" alt="Act 3 fracture revealing campaign, festival, and district contributions" width="100%"><br><strong>Reality fracture.</strong> The apparent cause breaks into three contributions.</td>
    <td><img src="public/submission/v1/05-rebuild-constellation.webp" alt="Act 4 rebuild scene with the ReasoningChangeMap constellation" width="100%"><br><strong>Rebuild.</strong> Evidence fragments form a more defensible explanation.</td>
  </tr>
  <tr>
    <td><img src="public/submission/v1/06-bloom-station-transfer.webp" alt="Act 5 Bloom Station transfer challenge" width="100%"><br><strong>Bloom Station.</strong> A different surface story tests the same reasoning move.</td>
    <td><img src="public/submission/v1/07-world-escaped.webp" alt="World Escaped finale with portal and evidence scorecard" width="100%"><br><strong>World escaped.</strong> The learner leaves with evidence, not a memorized answer.</td>
  </tr>
</table>

## Architecture

```text
Experience UI
    -> typed intents and read models
Learning Engine ---> deterministic Evidence Card
    ->
Simulation Engine <- validated ScenarioManifest

Integration Layer: server-only GPT adapter + read-only evidence projection
```

- `src/core/simulation/` owns pure, manifest-driven mathematical truth.
- `src/core/learning/` owns the state machine, action log, reveal rules, and deterministic rubrics.
- `src/experience/` renders bilingual immersive and accessible 2D projections of the same state.
- `src/integrations/` contains the server-only AI adapter, schemas, and evidence readers.
- `src/scenarios/` contains Signal City and Bloom Station data; React owns no causal arithmetic.

Signal City uses `ScenarioManifest@1.0.0`; identical manifests, seeds, and actions produce identical output. Live language interpretation is advisory and schema-bound. It cannot unlock Fracture or grade transfer.

## Evidence and limitations

Evidence Mode is closed. The single frozen holdout reached 20/20 intended terminal states; ten gates passed and multilabel reasoning-pattern F1 failed at `0.7857` against its `0.8500` gate. Publication remains `exploratory_not_promoted`. The benchmark does not establish mastery, learning efficacy, fairness, general security, or bilingual equivalence.

```bash
npm run evidence:verify
```

This offline command validates schemas and frozen hashes, recalculates metrics, regenerates reports in memory, replays deterministic sessions, checks Archive references, and scans public artifacts for credential-like values. See [evidence/README.md](evidence/README.md), [the final evaluation](evidence/final/final-evaluation.v1.md), and [LIMITATIONS.md](LIMITATIONS.md).

State is in memory and resets on refresh. There is no authentication, persistence, telemetry, production privacy flow, PWA, public REST API, embed, or MCP deployment. Safari, Firefox, physical-device, independent bilingual, and manual screen-reader review remain pending.

## Run locally

Requirements: Node.js 24+ and npm 11+.

```bash
npm ci
$env:WRONGWORLDS_DISABLE_LIVE='1' # PowerShell
npm run dev
```

Open `http://localhost:3000/?mode=judge` for the curated replay, `/evidence` for the read-only Evidence Archive, or `/` for the museum entrance. On a POSIX shell, use `WRONGWORLDS_DISABLE_LIVE=1 npm run dev`.

The optional live path additionally requires a server-only `OPENAI_API_KEY`, `OPENAI_MODEL=gpt-5.6-sol`, and an explicit human decision to remove the guard. It is not used by the curated replay or submission capture.

```bash
npm run submission:capture
npm run submission:verify
npm run verify
```

The submission capture runs against production Next.js with live interpretation disabled, checks zero POST requests, and regenerates the deterministic package at `public/submission/v1/`.

## Built with Codex

Codex implemented and verified the repository under the product constitution, scope lock, deterministic authority boundaries, human-reviewed milestones, and immutable evidence policy. GPT-5.6 served two bounded roles: schema-bound learner-language interpretation and language-contract evaluation in frozen evidence runs. It never owned simulation truth or scoring.

The hackathon form still requires a human to run `/feedback` in the Codex session where most core work occurred and copy the resulting session ID. Current placeholder: `CODEX_SESSION_ID_PENDING_HUMAN_CAPTURE`.

## Judge and submission documents

- [JUDGES_START_HERE.md](JUDGES_START_HERE.md) — shortest verified product path.
- [docs/DEMO_RUNBOOK.md](docs/DEMO_RUNBOOK.md) — presenter and recovery procedure.
- [docs/DEPLOYMENT_VERIFICATION.md](docs/DEPLOYMENT_VERIFICATION.md) — deployed environment and public QA record.
- [submission/DEVPOST_SUBMISSION.md](submission/DEVPOST_SUBMISSION.md) — prepared submission copy.
- [submission/VIDEO_SCRIPT.md](submission/VIDEO_SCRIPT.md) and [shot list](submission/VIDEO_SHOT_LIST.md) — final video plan.
- [submission/ASSET_INDEX.md](submission/ASSET_INDEX.md) — canonical media inventory and publication status.
- [PRODUCT_CONSTITUTION.md](PRODUCT_CONSTITUTION.md), [SCOPE_LOCK.md](SCOPE_LOCK.md), and [ARCHITECTURE.md](ARCHITECTURE.md) — binding boundaries.
