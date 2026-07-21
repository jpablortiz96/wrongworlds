# Deployment Verification

Status: **BLOCKED — deployment authorization required.** Repository preparation and production-equivalent QA can complete without a live GPT request; no public deployment or URL is claimed here.

## Deployment target

| Field | Value |
|---|---|
| Selected host | Vercel |
| Project | Not created or linked |
| Public base URL | `PUBLIC_BASE_URL_PENDING_DEPLOYMENT_AUTHORIZATION` |
| Public Judge Mode URL | `PUBLIC_JUDGE_URL_PENDING_DEPLOYMENT_AUTHORIZATION` |
| Public Evidence Archive URL | `PUBLIC_EVIDENCE_URL_PENDING_DEPLOYMENT_AUTHORIZATION` |
| Deployed commit | Not available; deployment has not occurred |
| Initial live status | Disabled with `WRONGWORLDS_DISABLE_LIVE=1` |
| Deployment metadata time | Not available; no deployment exists |

Vercel is the shortest compatible path because the application uses Next.js App Router, server actions, server-rendered evidence projections, and allowlisted Node.js artifact reads. No Vercel CLI installation, login, linked project, Git remote, or existing web deployment was found. Azure CLI is authenticated, but no existing Static Web App or App Service exists; creating one could incur cost and was not authorized.

### Single authorization action

Run this interactive command once from `D:\wrongworlds`:

```powershell
npx vercel@latest login
```

This is the exact human blocker. Do not paste a token into chat or commit it. After login, a release operator may link/create the project and deploy; those state-changing steps are intentionally not run before authorization.

## Environment policy

### Offline / reliable replay — required first deployment

```text
WRONGWORLDS_DISABLE_LIVE=1
```

- The curated Judge Mode replay completes without credentials or GPT traffic.
- **Try your own belief** visibly reports that live interpretation is disabled.
- The server action rejects live use even if a local or host credential also exists.
- No deterministic fixture is silently substituted.

### Optional live product mode — human enablement only

```text
OPENAI_API_KEY=<server-only secret>
OPENAI_MODEL=gpt-5.6-sol
WRONGWORLDS_DISABLE_LIVE=<unset>
```

The key must be configured in server-side host settings, never in a `NEXT_PUBLIC_*` variable, client bundle, repository file, deployment log, or command argument. The curated replay remains independent. A successful optional interpretation displays **Live GPT-5.6 interpretation**; a timeout/provider failure preserves deterministic work and offers an explicit manual retry. Product interactions never write to `evidence/`.

## Safe deployment sequence after authorization

1. Run `npx vercel@latest link` and select a new or explicitly authorized WrongWorlds project; do not attach an unrelated domain.
2. Add `WRONGWORLDS_DISABLE_LIVE=1` to Preview and Production through Vercel environment settings. Do not add `OPENAI_API_KEY` for the initial deployment.
3. Run `npx vercel@latest deploy` for Preview.
4. Run the 12-item public replay smoke test below against the returned HTTPS URL.
5. Only after a clean Preview, run `npx vercel@latest deploy --prod` and repeat the smoke test.
6. Replace the three pending URL placeholders and prepared commit in README, judge guide, submission documents, and this file with returned deployment data. Commit that metadata separately.

Vercel’s documented CLI flow returns the deployment URL; no URL should be inferred before that response.

## Public replay smoke test

With live still disabled, verify:

1. Museum entrance renders.
2. **Enter Signal City** opens Judge Mode in one action.
3. All five acts complete through the exact seven activations.
4. Provenance says **Verified GPT-5.6 replay / Demo replay**.
5. The curated route produces zero POST requests.
6. Bloom Station’s controlled comparison reaches deterministic transfer support.
7. The final scorecard shows the failed `0.7857 < 0.8500` reasoning-pattern gate.
8. `/evidence` and one allowlisted Markdown artifact return HTTP 200.
9. Restart returns a clean entrance.
10. A 390×844 viewport has no horizontal overflow or broken image.
11. Accessible 2D completes with the same values and state.
12. Refreshing `/?mode=judge` keeps the direct URL and returns a clean entrance.

Also confirm reduced-motion behavior, no path-blocking console error, no benchmark mutation, and no credential-like content in tracked/public artifacts.

## Production-equivalent local QA

The targeted command is:

```powershell
$env:WRONGWORLDS_E2E_OFFLINE='1'
$env:WRONGWORLDS_E2E_PORT='PORT_SELECTED_AFTER_VALIDATION'
npx playwright test tests/e2e/deployment-readiness.spec.ts
```

| Check | Result |
|---|---|
| Offline replay / zero curated POST | PASS — targeted Chromium profile |
| Five acts and scorecard | PASS — exact seven activations |
| Evidence Archive and artifact | PASS — `/evidence` plus allowlisted Markdown returned 200 |
| Mobile / no overflow | PASS — 390×844 viewport |
| Accessible 2D / reduced motion | PASS |
| Live mode | Disabled; no live smoke test authorized |

Final targeted execution on validated free port 3221: `2 passed` in 33.9 seconds. The command built and served production Next.js with `WRONGWORLDS_DISABLE_LIVE=1`, then verified the final evaluation and release screenshot allowlist over HTTP. Output traces contained the final-evaluation source for `/`, the Archive inputs for `/evidence`, and the evidence bundle for the strict artifact route. This is production-equivalent local QA, not public-host QA.

## Optional one-call production smoke test

This is a future human-controlled action, not part of automated deployment:

1. Obtain explicit approval for one interactive, non-benchmark production request.
2. Add `OPENAI_API_KEY` and `OPENAI_MODEL=gpt-5.6-sol` as server-only Production variables.
3. Remove `WRONGWORLDS_DISABLE_LIVE` only from the intended environment and redeploy.
4. Open **Try your own belief**, submit one synthetic belief, and confirm **Live GPT-5.6 interpretation** provenance or the visible recoverable error.
5. Confirm no file under `evidence/` changed and no benchmark command ran.
6. Restore `WRONGWORLDS_DISABLE_LIVE=1` unless the human release owner explicitly approves continued live availability.

Do not run that smoke test from automation and do not reuse holdout text.

## Known limitations

No public-host QA, uptime, latency, CDN behavior, cold-start behavior, Safari/WebKit, Firefox, physical-device, manual screen-reader, or production security claim exists until those checks are actually performed. The evidence files are repository-backed immutable inputs, not mutable runtime state; in-memory learner state resets on refresh.

## Integrity snapshot

The release-preparation verification preserved these source hashes:

| Artifact | SHA-256 |
|---|---|
| Final v2.2 development raw | `c30159f55dfe088a05cfca997f6fda37677a0f21abb54d805b1b6e3da7002e1f` |
| Single frozen holdout raw | `d752bb5b10e5893f44ce21be9d2c3ca1fef9f14173f594a24afe79676d30339d` |
| Calibrated v2.1 raw | `940de840c360a3ceeacf90393cd25aa18d6ab2dc4739dc153668f55688b071b4` |
| Final evaluation JSON | `183bf696b2e2429e8ca37e4fdafef31411cf8346b06cd7f581db943cb03c69c8` |
| Final evaluation Markdown | `719fb2493ab1aea55978fd54db8614caafc57d7df485896c08515137aee3c797` |

`git diff` was empty for raw runs, datasets, generated reports/plots, final evaluation, Archive manifest, and prompts. Publication remained `exploratory_not_promoted`. Repository-wide credential-pattern scanning found zero likely secrets; `.env.local` remained ignored and untracked. Two Judge Mode entrance screenshots changed only to capture the new truthful runtime-status notice; screenshots are presentation assets, not metric sources.
