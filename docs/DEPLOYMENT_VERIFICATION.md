# Deployment Verification

Status: **PASS — public offline-first production deployment verified.** No live GPT request, benchmark, holdout, or evidence mutation occurred during deployment or public QA.

## Production deployment

| Field | Verified value |
|---|---|
| Host | Vercel |
| Project | `jpablortiz96s-projects/wrongworlds` |
| Public base URL | [https://wrongworlds.vercel.app/](https://wrongworlds.vercel.app/) |
| Public Judge Mode URL | [https://wrongworlds.vercel.app/?mode=judge](https://wrongworlds.vercel.app/?mode=judge) |
| Public Evidence Archive URL | [https://wrongworlds.vercel.app/evidence](https://wrongworlds.vercel.app/evidence) |
| Immutable deployment URL | `https://wrongworlds-ochpebcby-jpablortiz96s-projects.vercel.app` |
| Deployment ID | `dpl_2Nn76ULjmaN6ckdgWiEt4tvJUMuK` |
| Source commit at deployment | `9a235867d64664a7f9ea736d9813cdb265f83955` |
| Vercel status / target | `READY` / `production` |
| Deployment metadata time | `Mon Jul 20 2026 19:10:49 GMT-0500 (America/Bogota)` |
| Initial live status | Disabled with `WRONGWORLDS_DISABLE_LIVE=1` |

`npx vercel@latest whoami` returned `jpablortiz96`. Vercel created and linked only the project above. The deployment used the existing local repository at clean commit `9a23586`; there was no Git remote to infer or alter.

## Environment policy and observed configuration

### Offline / reliable replay — active production mode

```text
WRONGWORLDS_DISABLE_LIVE=1
```

`vercel env ls` showed exactly this encrypted variable in Preview and Production. No `OPENAI_API_KEY`, `OPENAI_MODEL`, `NEXT_PUBLIC_OPENAI_*`, or other application environment variable was configured in Vercel.

- The curated Judge Mode replay completes without credentials or GPT traffic.
- **Try your own belief** visibly reports that live interpretation is disabled.
- The server guard takes precedence even if a credential exists elsewhere.
- No deterministic fixture is silently substituted in production.

### Optional live product mode — not enabled

A later human-authorized release would require server-only:

```text
OPENAI_API_KEY=<server-only secret>
OPENAI_MODEL=gpt-5.6-sol
WRONGWORLDS_DISABLE_LIVE=<unset>
```

The key must never enter a `NEXT_PUBLIC_*` variable, client bundle, repository file, command output, or evidence artifact. A human must authorize one synthetic, non-benchmark production smoke request before describing live mode as production-verified. Product interactions never write to `evidence/`.

## Deployment sequence executed

1. Confirmed Vercel identity, clean Git state, and source commit.
2. Confirmed `.env.local` and credentials were untracked; only safe `.env.example` was versioned.
3. Created and linked `jpablortiz96s-projects/wrongworlds`.
4. Added only `WRONGWORLDS_DISABLE_LIVE=1` to Preview and Production.
5. Deployed Production from the already fully verified commit with `npx vercel@latest deploy --prod --yes`.
6. Vercel completed the Next.js 16.2.10 production build and returned READY plus the stable alias.
7. Ran direct HTTP, offline-profile, Judge Mode, Archive, mobile, reduced-motion, and accessibility checks against the public alias.

No Preview deployment was needed because the exact source commit had already passed production-equivalent local QA and the authorized task requested the first production release with the guard active.

## Public HTTP verification

| Public resource | Result |
|---|---|
| `/` | `200 text/html; charset=utf-8` |
| `/?mode=judge` | `200 text/html; charset=utf-8` |
| `/evidence` | `200 text/html; charset=utf-8` |
| Final evaluation Markdown | `200 text/markdown; charset=utf-8` |
| Museum entrance PNG | `200 image/png` |

## Public Chromium QA

The public-only Playwright configuration started no local server and targeted `https://wrongworlds.vercel.app` directly.

| Check | Result |
|---|---|
| Live mode status | PASS — DOM reports `disabled` |
| Museum entrance / one-click entry | PASS |
| Exactly five acts / seven activations | PASS |
| Verified replay provenance | PASS |
| Curated replay POST requests | PASS — zero |
| Controlled fracture and Bloom transfer | PASS |
| Final scorecard / visible failed gate | PASS |
| Evidence Archive and allowlisted artifacts | PASS |
| Restart / direct refresh | PASS |
| Mobile 390×844 / no horizontal overflow | PASS |
| Accessible 2D fallback | PASS |
| Reduced motion | PASS |
| Broken images / blocking console errors | PASS — none observed |
| English/Spanish critical Judge copy | PASS |
| axe serious/critical findings on tested state | PASS — zero |

Results:

- Public offline deployment suite: `2/2 passed` in 19.6 seconds.
- Public Judge Mode plus Evidence Archive suites: `9/9 passed` in 17.5 seconds.

The integrated in-app browser could not initialize because the host omitted required sandbox metadata. Per the documented fallback, standalone Playwright Chromium exercised the public HTTPS deployment; this tooling limitation did not affect the application or network assertions.

## Production-equivalent local baseline

Before public deployment, the same offline profile passed `2/2` on a local production server, and the full repository gate passed lint, strict typecheck, 4/4 fixtures, evidence verification, 136/136 Vitest tests, production build, and 21/21 ordinary Playwright tests. Public QA re-used those committed tests without changing product code.

## Optional one-call live smoke test — human action only

1. Obtain explicit approval for one interactive, non-benchmark production request.
2. Add `OPENAI_API_KEY` and `OPENAI_MODEL=gpt-5.6-sol` as server-only Production values.
3. Remove `WRONGWORLDS_DISABLE_LIVE` only from the intended environment and redeploy.
4. Open **Try your own belief**, submit one synthetic belief, and confirm **Live GPT-5.6 interpretation** or the visible recoverable error.
5. Confirm no file under `evidence/` changed and no benchmark command ran.
6. Restore `WRONGWORLDS_DISABLE_LIVE=1` unless continued live availability receives explicit human approval.

Do not reuse holdout text or run that smoke test through automated release QA.

## Known limitations

Public Chromium confirms the requested flow at one point in time; it is not an uptime, latency, CDN, cold-start, capacity, production-security, or browser-compatibility claim. Safari/WebKit, Firefox, physical devices, manual screen readers, and an independent bilingual review remain outstanding. In-memory learner state intentionally resets on refresh. Live GPT remains unverified and disabled.

## Integrity snapshot

| Artifact | SHA-256 before and after deployment |
|---|---|
| Final v2.2 development raw | `c30159f55dfe088a05cfca997f6fda37677a0f21abb54d805b1b6e3da7002e1f` |
| Single frozen holdout raw | `d752bb5b10e5893f44ce21be9d2c3ca1fef9f14173f594a24afe79676d30339d` |
| Calibrated v2.1 raw | `940de840c360a3ceeacf90393cd25aa18d6ab2dc4739dc153668f55688b071b4` |
| Final evaluation JSON | `183bf696b2e2429e8ca37e4fdafef31411cf8346b06cd7f581db943cb03c69c8` |
| Final evaluation Markdown | `719fb2493ab1aea55978fd54db8614caafc57d7df485896c08515137aee3c797` |

Protected evidence and prompt diff remained empty. Publication stayed `exploratory_not_promoted`. Repository and evidence credential-pattern scans found zero likely secrets; local `.env.local` and Vercel link metadata remained ignored and untracked.
