# WrongWorlds Asset Index

The repository files below are the canonical judge-facing visual package. Their future public form is `https://wrongworlds.vercel.app/submission/v1/<filename>` after human approval and deployment; no current-publication claim is made for this branch.

| Asset | Dimensions | Canonical repository file | Intended use / future public form |
|---|---:|---|---|
| Hero fracture | 1600×900 | [`wrongworlds-hero-fracture.webp`](../public/submission/v1/wrongworlds-hero-fracture.webp) | README/Devpost hero · `/submission/v1/wrongworlds-hero-fracture.webp` |
| Portal of Belief | 1600×900 | [`01-portal-of-belief.webp`](../public/submission/v1/01-portal-of-belief.webp) | Act 1 gallery · `/submission/v1/01-portal-of-belief.webp` |
| Signal City investigation | 1600×900 | [`02-signal-city-investigation.webp`](../public/submission/v1/02-signal-city-investigation.webp) | Act 2 overview · `/submission/v1/02-signal-city-investigation.webp` |
| Evidence collected | 1600×900 | [`03-evidence-collected.webp`](../public/submission/v1/03-evidence-collected.webp) | Act 2 progress · `/submission/v1/03-evidence-collected.webp` |
| Reality fracture | 1600×900 | [`04-reality-fracture.webp`](../public/submission/v1/04-reality-fracture.webp) | Act 3 climax · `/submission/v1/04-reality-fracture.webp` |
| Rebuild constellation | 1600×900 | [`05-rebuild-constellation.webp`](../public/submission/v1/05-rebuild-constellation.webp) | Act 4 puzzle · `/submission/v1/05-rebuild-constellation.webp` |
| Bloom Station transfer | 1600×900 | [`06-bloom-station-transfer.webp`](../public/submission/v1/06-bloom-station-transfer.webp) | Act 5 transfer · `/submission/v1/06-bloom-station-transfer.webp` |
| World escaped | 1600×900 | [`07-world-escaped.webp`](../public/submission/v1/07-world-escaped.webp) | Finale and scorecard · `/submission/v1/07-world-escaped.webp` |
| Mobile gamefront | 390×844 | [`08-mobile-gamefront.webp`](../public/submission/v1/08-mobile-gamefront.webp) | Responsive proof · `/submission/v1/08-mobile-gamefront.webp` |
| Three-panel journey | 2400×800 | [`wrongworlds-journey.webp`](../public/submission/v1/wrongworlds-journey.webp) | README narrative strip · `/submission/v1/wrongworlds-journey.webp` |
| Package manifest | — | [`manifest.json`](../public/submission/v1/manifest.json) | Deterministic inventory · `/submission/v1/manifest.json` |
| Open Graph image | 1200×630 | [`wrongworlds-og.png`](../public/wrongworlds-og.png) | OG/Twitter card · `/wrongworlds-og.png` |

The review-only labeled contact sheet is [`test-results/gamefront-final/wrongworlds-submission-contact-sheet.png`](../test-results/gamefront-final/wrongworlds-submission-contact-sheet.png). It is deliberately outside `public/`.

## Existing public and evidence destinations

| Destination | URL |
|---|---|
| Public museum | `https://wrongworlds.vercel.app/` |
| Public Judge Mode | `https://wrongworlds.vercel.app/?mode=judge` |
| Public Evidence Archive | `https://wrongworlds.vercel.app/evidence` |
| Final evaluation | `https://wrongworlds.vercel.app/evidence/artifacts/final/final-evaluation.v1.md` |
| Video | `VIDEO_URL_PENDING_HUMAN_UPLOAD` |

## Handling notes

- These images are presentation artifacts, not metric sources or efficacy evidence.
- Generate them only with `npm run submission:capture`; the pipeline forces live mode off and rejects POST requests.
- Validate them with `npm run submission:verify`; dimensions, format, decodability, entropy, opacity, size bounds, and manifest alignment are checked.
- Do not edit or replace frozen evidence artifacts to improve presentation.
- Before upload, inspect every image for browser chrome, notifications, credentials, personal information, loading states, and unrelated project names.
