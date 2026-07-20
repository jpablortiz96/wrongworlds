# Judge Mode Demo Runbook

Status: Milestone 5.1 local presentation procedure. Evidence Mode is frozen; this runbook does not authorize a benchmark run, deployment, or evidence mutation.

## Start

Requirements: Node.js 24+, npm 11+, Chromium installed for optional automated checks.

```powershell
npm ci
npm run dev
```

Open the stable URL:

```text
http://localhost:3000/?mode=judge
```

The curated path needs no OpenAI credential and must display **Verified GPT-5.6 replay** plus **Demo replay**. Do not configure live credentials for a replay-only judge presentation.

If the local workspace already contains live credentials, set `$env:WRONGWORLDS_DISABLE_LIVE='1'` before `npm run dev` to force every own-belief request into the visible provider-unavailable state. Do not rely on assigning an empty Windows environment variable: PowerShell removes it and Next may then load the value from `.env.local`.

## 60–90 second click path

| Activation | Expected state | Presenter line |
|---:|---|---|
| 1. Enter Signal City | Act 1 — Belief | GPT-5.6 interpreted the learner’s language; the replay label says this is preserved, not live. |
| 2. Enter the wrong world | Act 2 — World | The campaign-only belief becomes the law: campaign on, festival off, inland district, sales 110. |
| 3. Run the controlled fracture | Act 3 — Fracture | The observed +70 separates into campaign +10, festival +40, and district +20. |
| 4. Rebuild with the evidence | Act 4 — Rebuild | The first explanation remains visible beside the revised one and its deterministic ReasoningChangeMap. |
| 5. Carry this reasoning to Bloom Station | Act 5 — Transfer | The surface story changes from sales to plant growth. |
| 6. Select the irrigation controlled comparison | Act 5 answer | The learner chooses evidence that changes irrigation while holding rainfall and zone constant. |
| 7. Test the transfer | Escape + scorecard | The deterministic rubric records transfer support; the scorecard keeps the failed reasoning-pattern gate visible. |

Pause briefly at each heading and evidence change. A natural walkthrough targets 60–90 seconds; timing is a presentation measure, not an educational metric.

## Provenance and authority

- **Verified GPT-5.6 replay**: exact bilingual output preserved in final development run `ai-live-20260720T192203945Z-33656`; no model request occurs.
- **Live GPT-5.6 interpretation**: available only from **Try your own belief** when `OPENAI_API_KEY` and `OPENAI_MODEL` are set server-side.
- Missing live credentials produce a clear recoverable failure. There is no silent fixture fallback.
- **Deterministic evidence**: the Signal City manifest and pure simulation own `+10 / +40 / +20` and the action record.
- **Deterministic transfer score**: the Bloom Station action rubric, not GPT narration, owns the supported/gap result.

## Recovery and reset

- Select **Restart** from any active act to clear the session and return to the entrance without refreshing.
- Refreshing `/?mode=judge` also returns to a clean entrance; the app does not depend on local storage.
- If WebGL is unavailable, **Accessible 2D** activates automatically with the same state and causal values. It may also be selected manually at any time.
- If a live own-belief request times out or fails, use the visible manual retry or select **Restart** and return to the curated replay. Do not describe the replay as a retry result.
- If the development port is occupied, start on a chosen free port: `npm run dev -- -p 3100`, then open `http://localhost:3100/?mode=judge`.

## Evidence and known limitation

Evidence Archive: `http://localhost:3000/evidence`

The compact scorecard is projected from `evidence/final/final-evaluation.v1.json`. The single authorized holdout processed 20/20, but reasoning-pattern F1 was `0.7857` and did not meet its `0.8500` gate. The synthetic evidence does not establish learning efficacy, mastery, general security, fairness, or bilingual equivalence. Manual screen-reader, physical-device, and independent bilingual review remain outstanding.
