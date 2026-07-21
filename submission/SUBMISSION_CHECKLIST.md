# WrongWorlds Submission Checklist

## Release and URLs

- [x] Human waiver recorded without rewriting the Milestone 5.1 FAIL history.
- [x] First deployment policy requires `WRONGWORLDS_DISABLE_LIVE=1`.
- [x] Human completed Vercel authentication for the repository.
- [x] Created the authorized `jpablortiz96s-projects/wrongworlds` Vercel project.
- [x] Configured the offline guard for Preview and Production; no OpenAI variable was added.
- [x] Deployed Production directly from the already verified commit and ran the 12-item public smoke test.
- [x] Replaced every public deployment URL placeholder.
- [ ] Add the real repository URL after a human publishes/selects the remote.

## Judge experience

- [x] Museum entrance and thesis above fold.
- [x] One-action curated entry, five acts, seven activations.
- [x] Verified replay remains independent of GPT credentials.
- [x] Signal City fracture, rebuild, Bloom transfer, and scorecard are real deterministic paths.
- [x] Failed `0.7857 < 0.8500` reasoning-pattern gate remains visible.
- [x] Restart, refresh, mobile, reduced motion, and accessible 2D have production-equivalent coverage.
- [x] Repeated the same checks on `https://wrongworlds.vercel.app`.

## Environment and security

- [x] `.env*` ignored except `.env.example`; local `.env.local` is untracked.
- [x] `OPENAI_API_KEY` remains server-only; no `NEXT_PUBLIC_OPENAI*` variable exists.
- [x] Curated Judge Mode has zero POST requests in offline QA.
- [x] Evidence artifacts are read-only and allowlisted.
- [x] Verified the host environment contains only the offline guard for Preview and Production.
- [ ] If live is later approved, add server-only values and run exactly one synthetic interactive smoke test.
- [ ] Restore the offline guard unless continued live availability is explicitly approved.

## Evidence integrity

- [x] Evidence Mode remains closed; no development or holdout rerun authorized.
- [x] Raw, prompt, dataset, label, metric, report, final-evaluation, and publication claims unchanged.
- [x] `npm run evidence:verify` included in the release gate.
- [x] Confirmed the final post-deploy evidence hashes in `docs/DEPLOYMENT_VERIFICATION.md`.

## Video

- [x] 2:42 audio script and exact shot list prepared.
- [x] Replaced the pending Judge URL before recording.
- [ ] Record curated replay with live disabled and verify zero POST requests.
- [ ] Add narration and readable captions.
- [ ] Confirm runtime is 2:20–2:45 and under three minutes.
- [ ] Review for truthful replay/live/deterministic/evidence distinctions.
- [ ] Upload video through the human-owned account.
- [ ] Replace `VIDEO_URL_PENDING_HUMAN_UPLOAD`.

## Devpost content

- [x] Problem, solution, workflow, GPT role, Codex role, architecture, decisions, challenges, accomplishments, learning, future work, technologies, and limitations drafted.
- [ ] Human confirms exact track name.
- [ ] Human confirms project/repository visibility and license expectations.
- [ ] Human reviews screenshots, thumbnail, spelling, links, and non-claims.
- [ ] Human pastes final content into Devpost; automation must not submit it.

## Codex Session ID

- [ ] In the Codex session where most core functionality was built, run `/feedback`.
- [ ] Copy the resulting Codex Session ID.
- [ ] Add it to the final submission form.
- [ ] Store it in a submission document only if it contains no sensitive information.

Placeholder: `CODEX_SESSION_ID_PENDING_HUMAN_CAPTURE`

The current process exposes an internal environment-variable name `CODEX_THREAD_ID`, but it is not documented or verified as the user-facing Session ID returned by `/feedback`. It is therefore not copied, guessed, or used in the submission.

## Final human go/no-go

- [x] Public base, Judge, and Evidence URLs return HTTP 200.
- [x] Public curated path completes with zero POST requests and live disabled.
- [x] Public mobile/2D/reduced-motion/restart/refresh checks pass.
- [x] No credentials appear in the repository, page source, network log, or artifacts.
- [ ] Video and Devpost links are real and reviewed.
- [ ] `git status --short` is empty at the submitted commit.
- [ ] Submission owner approves publication and clicks Submit.
