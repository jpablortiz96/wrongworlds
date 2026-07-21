# Judges: Start Here

WrongWorlds turns a misconception into an explorable world: **your wrong answer becomes a world you must escape.**

![Signal City reality fracture](public/submission/v1/wrongworlds-hero-fracture.webp)

## Open the experience

- Public Judge Mode: [https://wrongworlds.vercel.app/?mode=judge](https://wrongworlds.vercel.app/?mode=judge)
- Public Evidence Archive: [https://wrongworlds.vercel.app/evidence](https://wrongworlds.vercel.app/evidence)
- Local visual-release candidate: run `npm ci`, set `WRONGWORLDS_DISABLE_LIVE=1`, run `npm run dev`, and open `http://localhost:3000/?mode=judge`.

The public URL is the previously verified offline-first release. The judge-facing gamefront and visual package on this branch are not represented as deployed until a human approves and publishes them. Deployment history remains in [docs/DEPLOYMENT_VERIFICATION.md](docs/DEPLOYMENT_VERIFICATION.md).

## Curated path

1. Select **Enter Signal City** to commit the preserved campaign-only belief.
2. Select **Enter the wrong world** to make that belief Signal City's apparent law.
3. Inspect **Campaign transmitter**, **Festival stage**, and **Commercial district**. Each real action adds one evidence fragment; the third unlocks Fracture.
4. Select **Enter the fracture**. The observed `+70` separates into campaign `+10`, festival `+40`, and coastal district `+20`.
5. In Rebuild, connect each fragment to its matching reasoning node, then select **Open Bloom Station**.
6. At Bloom Station, choose **Toggle irrigation while holding rainfall and zone constant**, then select **Activate the exit portal**.
7. Inspect **World Escaped** and its final evidence scorecard. Use **Play again** or **Restart** to confirm a clean in-memory reset.

![Three-stage journey from investigation through fracture to escape](public/submission/v1/wrongworlds-journey.webp)

The route is an editorial replay, not an educational timing claim. Automated capture runs it against production Next.js with live mode disabled and fails on any POST request.

## What is replayed, live, and deterministic

- **Verified GPT-5.6 replay:** exact structured output preserved in final development run `ai-live-20260720T192203945Z-33656`. The curated route makes no GPT request.
- **Optional live GPT-5.6:** **Try your own belief** is separate, server-only, visibly attributed, and disabled for the submission capture. It has no silent fixture fallback.
- **Deterministic systems:** the Signal City manifest and pure Simulation Engine own `+10 / +40 / +20`; Learning rules own Fracture eligibility; the Bloom Station rubric owns transfer support.
- **Benchmark evidence:** the Archive reports bounded language-contract and software results. It is not proof of learning efficacy.

**GPT-5.6 interprets learner language. Deterministic engines retain authority over evidence, simulation, and scoring.**

## Evidence to inspect

Open the Evidence Archive and confirm:

- final development and the single frozen holdout are verified and `exploratory_not_promoted`;
- the holdout reached 20/20 intended terminal states;
- reasoning-pattern F1 is `0.7857`, below its `0.8500` gate;
- the failed gate remains visible instead of being averaged into a composite;
- artifacts resolve only to allowlisted raw, JSON, Markdown, and SVG files.

The synthetic benchmark does not establish mastery, learning efficacy, fairness, general security, or bilingual equivalence. Injection containment is bounded to 2/2 declared synthetic cases. No holdout rerun or post-holdout prompt tuning is authorized.

## Recovery and access

- **Restart** returns to a clean museum entrance; refresh intentionally starts a clean session.
- **Accessible 2D** uses the same state, controls, values, and completion path and activates automatically without WebGL.
- **Reduce motion** removes the fracture motion without removing its causal meaning.
- The release path is checked at a 390-pixel mobile viewport with keyboard operation, no horizontal overflow, and axe-core serious/critical checks.
- Chromium on Windows is the only browser covered by automated release evidence. Safari, Firefox, physical devices, and manual screen readers remain unverified.

## Visual package

Canonical repository files live under [`public/submission/v1/`](public/submission/v1/manifest.json). After a future approved deployment, the corresponding public form will be `https://wrongworlds.vercel.app/submission/v1/<filename>`. That future URL is documentation, not a claim that this branch has been deployed.
