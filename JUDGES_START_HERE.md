# Judges: Start Here

WrongWorlds turns a misconception into an explorable world: **your wrong answer becomes a world you must escape.**

## Judge URL

- Public Judge Mode: [https://wrongworlds.vercel.app/?mode=judge](https://wrongworlds.vercel.app/?mode=judge)
- Public Evidence Archive: [https://wrongworlds.vercel.app/evidence](https://wrongworlds.vercel.app/evidence)
- Deployment status: Vercel Production READY from commit `9a235867d64664a7f9ea736d9813cdb265f83955`, with live interpretation disabled and public Chromium QA complete. See [`docs/DEPLOYMENT_VERIFICATION.md`](docs/DEPLOYMENT_VERIFICATION.md).

For a local equivalent, run `npm ci`, set `WRONGWORLDS_DISABLE_LIVE=1`, run `npm run dev`, and open `http://localhost:3000/?mode=judge`.

## Exact seven-action flow — approximately 67 seconds

| Action | Expected visual state |
|---:|---|
| 1. Select **Enter Signal City** | **Act 1 · Belief.** A campaign-only belief and **Verified GPT-5.6 replay / Demo replay** provenance appear. |
| 2. Select **Enter the wrong world** | **Act 2 · World.** Campaign is ON, festival is OFF, district is inland, and sales are 110; the belief has become the world’s law. |
| 3. Select **Run the controlled fracture** | **Act 3 · Fracture.** The observed `+70` separates into campaign `+10`, festival `+40`, and district `+20`; reduced motion removes the fracture animation without removing its meaning. |
| 4. Select **Rebuild with the evidence** | **Act 4 · Rebuild.** The original campaign-only explanation remains beside a deterministic ReasoningChangeMap and revised multi-cause explanation. |
| 5. Select **Carry this reasoning to Bloom Station** | **Act 5 · Transfer.** The city is replaced by a distinct plant-growth exhibit with the same causal reasoning test. |
| 6. Choose **Turn irrigation off and on while holding rainfall and zone constant** | The controlled-comparison choice is visibly selected; no score is assigned yet. |
| 7. Select **Test the transfer** | **Escape + scorecard.** Deterministic transfer support appears, followed by the immutable holdout summary and the visible failed reasoning-pattern gate. |

This is seven activations including the radio choice. The 67-second figure is one paced local presenter rehearsal, not an educational metric or performance guarantee.

## What is replayed, live, and deterministic

- **Verified GPT-5.6 replay:** exact bilingual structured output preserved in final development run `ai-live-20260720T192203945Z-33656`. The curated route makes no GPT request and Playwright verifies zero POST requests.
- **Optional live GPT-5.6:** **Try your own belief** is separate. It requires server-only `OPENAI_API_KEY` plus `OPENAI_MODEL=gpt-5.6-sol`, displays live provenance, and fails visibly without a fixture fallback. The initial public deployment keeps it disabled.
- **Deterministic systems:** the Signal City manifest and pure Simulation Engine own `+10 / +40 / +20`; Learning rules own Fracture eligibility; the Bloom Station rubric owns transfer support.
- **Benchmark evidence:** the Archive reports bounded language-contract and software results. It is not proof of learning efficacy.

**GPT-5.6 interprets learner language. Deterministic engines retain authority over evidence, simulation and scoring.**

## Evidence to inspect

Open the Evidence Archive and confirm:

- the final development and single frozen holdout records are verified and `exploratory_not_promoted`;
- the holdout reached 20/20 intended terminal states;
- reasoning-pattern F1 is `0.7857`, below its `0.8500` gate;
- the failed gate is visible rather than averaged into a composite score;
- artifacts resolve to allowlisted raw, JSON, Markdown, and SVG files.

The small synthetic benchmark does not establish mastery, learning efficacy, fairness, general security, or bilingual equivalence. Injection containment is bounded to 2/2 declared synthetic cases. No holdout rerun or post-holdout prompt tuning is authorized.

## Recovery and restart

- **Restart** is visible after entry and returns to a clean in-memory museum entrance.
- Refreshing `/?mode=judge` preserves the direct Judge Mode URL and intentionally starts a clean session.
- If WebGL is unavailable, **Accessible 2D** activates automatically with identical state, controls, values, and completion path. It can also be selected manually.
- If optional live interpretation fails, deterministic work remains intact. Retry is manual only when live mode is enabled; otherwise use **Restart** and the curated replay.
- If the local port is occupied, run `npm run dev -- -p 3100` and use `http://localhost:3100/?mode=judge`.

## Browser note

The automated release path passed in desktop and 390-pixel mobile Chromium on Windows, including keyboard operation, reduced motion, accessible 2D, no horizontal overflow, and axe-core serious/critical checks. Chromium is therefore the only browser recommendation supported by actual release testing. Safari/WebKit, Firefox, physical devices, and manual screen readers remain unverified.
