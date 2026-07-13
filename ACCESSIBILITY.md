# Accessibility Standard

Target: **WCAG 2.2 Level AA** for the PWA, embed route, immersive controls, accessible view, and generated Evidence Card. Compliance is a release criterion, not a claim until verified on the deployed artifact.

## Equivalent experience contract

The immersive and accessible views must share the same run, phases, commands, deterministic results, reveals, reflection fields, Transfer Challenge, and completion rules. A learner may switch views at any point without losing state.

Every 3D object or gesture required for progression must have an equivalent ordinary HTML control. The accessible view presents data as headings, summaries, tables, forms, and comparisons with meaningful reading order. Canvas accessibility metadata may supplement this path but may not replace it.

## Required behaviors

### Structure and screen readers

- One descriptive page title and one `<h1>`; headings follow a meaningful hierarchy.
- Use landmarks and semantic HTML before ARIA.
- Associate every input with a persistent label, instructions, error, units, and current value.
- Data tables include captions and header associations; chart equivalents provide the same values and takeaway-neutral descriptions.
- Announce phase changes, new evidence availability, calculation completion, and recoverable errors through controlled live regions.
- Do not announce continuous animation or every value while a slider moves; announce the committed value/result.
- Set page and content language correctly for English and Spanish, including language changes inside content.

### Keyboard and focus

- All actions work without a pointer; no keyboard traps.
- Logical focus order follows visual/reading order.
- Visible focus indication meets WCAG 2.2 focus appearance expectations and is not obscured by sticky UI.
- Dialogs move focus to a meaningful element, contain focus, close with documented behavior, and restore focus to the trigger.
- Route/phase changes place focus intentionally at a heading or error summary; background reveals do not steal focus.
- Provide a skip link to the primary learning task.
- Do not require drag, path gestures, or simultaneous pointer actions; provide click/button and keyboard alternatives.

### Visual access

- Text contrast is at least 4.5:1, large text at least 3:1, and meaningful non-text UI/focus graphics at least 3:1.
- Support 200% browser zoom and reflow at 320 CSS px without loss of content or horizontal scrolling except intrinsically two-dimensional data.
- Do not communicate status or series only with color. Add labels, patterns, markers, and text.
- Preserve usability under forced-colors/high-contrast modes; do not suppress system focus outlines without a conforming replacement.
- Touch/click targets target at least 24 by 24 CSS px and adequate spacing, with larger targets preferred.

### Motion, audio, and time

- Honor `prefers-reduced-motion`; provide a persistent in-product motion control.
- Reduced mode removes parallax, camera travel, flashing transitions, and nonessential animation. Essential changes become immediate or use a subtle crossfade.
- No content flashes more than three times per second.
- Sound is never required. Any narration/video has synchronized captions and a transcript; ambient audio is off by default or independently controllable.
- No learning action has a time limit. Session expiration warnings, if introduced, allow extension and preserve work.

### Cognitive and language access

- Keep the central question visible or easy to recover.
- Use plain language, stable labels, explicit units, and examples for unfamiliar controls.
- Preserve learner input after validation failure.
- Summarize what changed in every comparison.
- AI interpretation must be reviewable and correctable through structured choices.

## 3D-specific safeguards

- A “Switch to accessible view” control is available before the canvas and within settings.
- Camera movement never gates content and can be paused/reset.
- Pointer picking has named control equivalents.
- Spatial audio and object location are redundant with text.
- Performance degradation or WebGL failure automatically offers the accessible view without losing the run.

## Testing matrix and release gate

Automated tests support, but do not establish, conformance.

| Method | Minimum coverage |
|---|---|
| axe-core | Every golden-path phase in both views and locales; zero serious or critical violations accepted |
| Playwright keyboard runs | Full golden path, view/language switch, dialogs, errors, no pointer APIs |
| Screen reader manual | NVDA + current Chrome/Firefox on Windows; VoiceOver + Safari on macOS/iOS when available |
| Visual/manual | 200% and 400% zoom, 320 CSS px reflow, forced colors, contrast, text spacing, focus not obscured |
| Motion/media | OS reduced motion, product motion toggle, captions/transcripts, no essential audio |
| Mobile/touch | Target sizing, orientation, responsive tables/controls |

Before release, record browser, assistive technology, OS, build SHA, test date, tester, steps, result, defects, and retest evidence. Any blocker that prevents completion in either view or locale stops release. A known non-blocking gap must be documented in `LIMITATIONS.md` with owner and mitigation.

## Definition of done for each interaction

An interaction is not done until its semantics, keyboard behavior, focus behavior, reduced-motion behavior, accessible equivalent, English and Spanish labels, automated checks, and relevant manual test notes are present.

## Milestone 2 verification status

Implemented: semantic header/navigation/main/footer landmarks, one page `h1`, phase-heading focus, skip link, ordinary labeled form controls, keyboard-only completion path, visible focus, textual values for the visual city, redundant labels beyond color, live status/error regions, responsive layout, English/Spanish `lang` switching, OS and in-product reduced-motion controls, and forced-colors safeguards.

Immersive additions: a visible mode switch precedes the main task; the canvas is presentation-only and backed by the same textual state and DOM controls; WebGL failure selects 2D without adding a learning action; reduced motion stops continuous canvas rendering and presents the fracture in its resolved state.

Additional automated evidence: Playwright completes the full journey through immersive DOM controls, preserves state and evidence across Immersive/Accessible 2D changes, verifies automatic WebGL fallback, and asserts four reduced-motion screenshot states. These checks do not replace the manual matrix above.

Automated evidence: Playwright completes the full journey using keyboard activation/text input; browser tests preserve state across EN→ES; axe checks Intro and completed Evidence Card for serious/critical WCAG A/AA violations; reduced-motion emulation disables the fracture animation. Exact executed results are in `BUILD_LOG.md`.

Not yet verified: manual screen-reader testing, focus order with multiple assistive technologies, 200%/400% zoom and 320 CSS px manual review, physical mobile/touch testing, text-spacing overrides, forced-colors manual review, Spanish review by a fluent human, and WCAG 2.2 AA conformance. Automated passes are not a conformance claim.
