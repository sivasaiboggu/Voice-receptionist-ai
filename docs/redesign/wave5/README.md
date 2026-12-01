# Wave 5 redesign: Voice Receptionist, the reception desk in morning light

Wave 5 applied 1 Dec 2026, on main at 0b8c4e34e910df02fee07c3fc766b6c19f1d23f2 (the wave 4 remote head). Polish mode under the unslop skill only, plus Siva's scrolltide direction from the same evening. The wave 4 character stays: a reception desk in morning light, warm white paper, soft charcoal ink, one clinic teal, Sora, the day as a single clear list with a time rail down the side. Wave 5 deepens it instead of replacing it.

## Direction

- Product: A voice receptionist for a clinic front desk. It answers calls, books appointments, and lays the day out as one list.
- Character: calm, warm, exact.
- World: A reception desk in morning light. Warm paper, soft charcoal ink, one clinic teal, the day as a ledger.
- Moments: The day plate with the date set large and the count below it. The current slot washed in soft teal with a teal time and a Next mark.
- Signature: The time rail down the side of the day list. Each appointment is a ledger line with time, name, and one line about why the person is coming.
- Scrolltide layer (Siva, 1 Dec 2026 21:02 IST, X post by @amananimates linking scrolltide.co, "Like this i want"): the botanical template, cream and light, a serif headline with an italic script accent, a scenic ground from the product's own world, quiet real chrome. Applied here as the day plate date in large serif with the weekday in script, and a small code-drawn cosmos sprig in the plate corner, the flowers a clinic front desk would have in a vase. No generated image, no new template forced onto the app: the screens stay the working desk, only the day plate carries the editorial moment.

## Audit summary (wave 5, code plus render)

Light slop, polish mode. Wave 4 had already removed the worst slop. Found: heading and label weights 650 to 700 over the unslop cap of 600; negative tracking on h1 to h3, on figures, and on the brand mark; icon size 17 in 7 places against the unslop 16 or 18; grid gaps differing across screens (overview 24px, calls and live 20px); sibling card padding differing (ruled sections clamp 16 to 24px, overview figures fixed 24px); 17px checkbox and radio controls; the odd --text-status .84375rem; one raw hex outside the ramp (--desk-hover #e7e2d3); twin equal distribution cards on Overview ("How calls ended", "How callers felt") with the same chart form; a wordy Calls search placeholder ("Caller, summary or transcript"); easing cubic-bezier(0.23, 1, 0.32, 1) against the unslop cubic-bezier(0.22, 1, 0.36, 1). Zero gradients, zero glows, zero glass, zero emoji, zero exclamation marks, zero em-dashes, zero hype words in frontend/src. The Sunday hours conflict (knowledge base says Sunday 10:00 to 14:00 emergencies only, booking engine books ordinary Sunday slots) is Siva's decision and is left exactly as is.

## What changed, per pass

### 1. Spacing

- Checkbox and radio controls 17px to 16px in index.css.
- Calls grid and live grid gaps 20px to 24px, matching the overview grid.
- Overview figures padding fixed 24px to clamp(16px, 2vw, 24px), matching the ruled sections and the call detail card.
- Everything else was already on the 4px scale and was left alone.

### 2. Color

- --desk-hover now comes from the ramp instead of a raw hex: light var(--grey-100) #f0efe8, dark var(--muted) #322e28. The first light choice, var(--grey-200) #e8e2d6, measured teal on it at 4.24:1, below the 4.5:1 bar for the teal ledger link text on hover, so it was changed to the tint step, where teal measures 4.75:1.
- New moment tokens only, confined to the day plate: --bloom (dusty rose, light #8a4a3e, dark #d69a8a) for the script weekday and the sprig petals, --leaf (sage, light #5f6f4e, dark #9aa98a) for the sprig stems and leaves. The flower centres reuse the existing warning amber. No other surface changed colour.

### 3. Icons

- The 7 size 17 icons are now size 16: BookingDialog confirm, Layout nav, Appointments book, Calls search, Overview practice call and view appointments, Settings theme check.
- Left deliberately at their own sizes, noted here: brand mark phone 19, toast and dialog close 20, live line signal 22, appointments empty state 24, live progress check 15. These are marks and illustration-scale glyphs, not label icons, and the audit flagged only the 17s.

### 4. Copy

- One change: the Calls search placeholder "Caller, summary or transcript" is now "Search calls".
- Nothing else changed. No exclamation marks, no trailing periods on short strings, no greeting headline, no hype words anywhere.

### 5. Type

- Every weight above 600 is now 600: strong, h1 to h3, brand mark, field labels, buttons, action links, status tags, figure values, ledger meta, appointment times, call outcomes, detail labels, citations, scenario labels, progress current step, slot legend, result summary, settings labels.
- Negative tracking removed everywhere: h1 to h3, brand mark, figure values, ledger heading. All letter spacing is now 0 except the body default.
- --text-status .84375rem to .875rem, the same as --text-small.
- Scrolltide type: Newsreader Variable added as the display face for the day plate date only, Pinyon Script for the weekday word inside it. Both self-hosted as woff2 through @fontsource, bundled by the build, no external font references. Sora stays the interface face everywhere else. The date line is now a small sans kicker ("Today's appointments") over the large serif date, with the weekday in script rose. The display face is used in exactly one place.

### 6. Layout

- "How callers felt" is no longer a second bar chart. It is a ranked list of labels and counts, with the leading feeling in teal, while "How calls ended" keeps the distribution bars as the one chart. The grid already gave the two sections different widths (2fr and 1fr); now they also differ in kind.
- No section moved, no flow changed, no content reordered.

### 7. Details

- Radii were already on scale (panels 16, groups 12, controls 8, pills 999, inset 15) and are unchanged. The 0 radius on the live progress divider stays as the deliberate rule it was in wave 4.
- Status tags stay quiet pills, counts stay quiet text. The day plate keeps its tint and the current slot keeps its soft teal wash.

### 8. Visuals

- No generated image, no paid image service. The scenic moment is drawn in code: an inline SVG cosmos sprig (three flowers, sage stems and leaves, amber centres) in the top right corner of the day plate, 80 by 64px, hidden below 40rem. The first version was 120 by 96px and its stems crossed the "View appointments" button, so it was shrunk until it clears the button.
- No other visual added. The moments stay the day plate and the current slot wash.

### 9. Motion

- The one easing curve is now cubic-bezier(0.22, 1, 0.36, 1), the unslop token, in tokens.css and tokens.json.
- Kept with reasons recorded: page fade 180ms against the unslop 300 to 500ms entrance band, because it is an opacity-only crossfade with zero travel on a working app, not a marketing entrance; exits ease-out, matching the one-curve rule; typing dots loop 1.2s with opacity only, live only with a text label; overview bars render data with one scaleX entrance. No transition-all, no hover scale on cards, press scale 0.97, no stagger, named transitions only.

## Palette, exact colors

Wave 4 palette unchanged except the two additions and the desk hover fix above. Paper #FCFAF6, ink #23211E, muted #6F6A61, hairline #E8E2D6, tint #F0EFE8, clinic teal #0F766E, teal hover #0B5E57, teal soft #E3F0EE, danger #9C3D34, warning #7A5A12. Dark theme warms the same ramp. Bloom rose #8A4A3E light and #D69A8A dark, leaf sage #5F6F4E light and #9AA98A dark, used only in the day plate.

Contrast, measured on the rendered pairs (all text pairs pass 4.5:1): wave 4 pairs unchanged (ink on paper 15.40, muted on paper 5.15, teal on paper 5.25, teal on tint 4.75, muted on tint 4.66, ink on tint 13.93, white on teal 5.47, white on teal hover 7.63, danger on paper 6.43, warning on paper 6.11, dark ink on dark paper 15.24, dark muted on dark paper 7.48, dark teal on dark paper 11.61, dark teal ink on teal 9.90, dark danger on dark paper 8.85). New in wave 5: script bloom on light plate 5.82, script bloom on dark plate 6.01, teal on light desk hover 4.75, teal on dark desk hover 9.12, serif ink on light plate 13.93. The rejected light desk hover step measured 4.24 and was not shipped.

## Typeface

Sora Variable for the interface, self-hosted woff2 (33.65 kB). Newsreader Variable for the day plate date only, Pinyon Script for the weekday word only, both self-hosted woff2 and bundled. Weights 400 to 600, no weight above 600 anywhere. All numerals use tabular-nums. Headings use text-wrap balance, body copy text-wrap pretty, measure capped at 68ch.

## Motion timings

One easing curve cubic-bezier(0.22, 1, 0.36, 1). Hover 140ms, press 100 to 160ms, menus and dialogs 160 to 220ms, page fade 180ms, toast in 200ms and out 160ms, distribution bars 300ms, transcript turns 180ms. Reduced motion switches every animation off.

## Tests

- Before: backend 141 passed, 3 skipped; frontend node --test 1 passed; build green.
- After: backend 141 passed, 3 skipped; frontend node --test 1 passed; build green (Sora woff2 33.65 kB, Newsreader and Pinyon Script woff2 bundled).
- Sunday hours behaviour untouched. No logic changed. No regression test added, because no logic defect was found.

## Screenshots

Local only, under docs/redesign/wave5/screenshots/, never pushed. 19 PNGs before and 19 after: every route at 1440 and 390 in light, overview also dark at 1440, plus the calendar view and the cancelled filter. Before shots were taken on the wave 4 code with the same seeded data, so the comparison is like for like. The scratch database before.db sits beside them and is local only.

## Wave 4 follow-up, folded in

The wave 4 design record at the wave 4 remote head still records the wrong new head, 8a556f04, and has no cleanup note. The correction, made locally in wave 4 as commit 6fa9561 and still unpushed, is recorded here instead: the correct wave 4 remote head is 0b8c4e34e910df02fee07c3fc766b6c19f1d23f2, and the follow-up push notes the pytest cache cleanup.

Files needing deletion on remote main (do not delete them from the working tree here, they are cache files already removed locally by the follow-up; list them for the coordinator to delete remotely):

- .pytest_cache/.gitignore
- .pytest_cache/CACHEDIR.TAG
- .pytest_cache/README.md
- .pytest_cache/v/cache/lastfailed
- .pytest_cache/v/cache/nodeids

## Unslop checklist

- Direction written, every pass follows it.
- Every spacing value on the 4px scale, equal things equal sizes.
- Icons, labels and numbers each in one aligned column.
- One tinted neutral ramp, three text roles, one accent with enough contrast.
- No hue gradients, gradient text, glows, colored shadows or color blobs.
- No emoji in the interface.
- One icon set at one size for label icons, stroke 1.5, 2 beside semibold labels.
- Type chosen for the character, weights 400 to 600, no uppercase tracked labels, no italic for emphasis (the script weekday is a display accent in the day plate headline, not emphasised body text), no negative tracking on small text.
- No exclamation marks, no trailing periods on short strings, no greeting headline, no unverified claims.
- Numbers in one format with tabular figures.
- Nested radii add up.
- Buttons share the control radius.
- The first screen is composed as a whole with no dead empty band.
- No looping or bouncy motion, one easing curve, no animated layout properties.
- Template check: the day plate with its serif date, script weekday and cosmos sprig belongs to this clinic desk only.

## What could not be verified, and known issues left as is

- The mobile rail at 390px crowds the "Front desk" and "Appointments" labels together. This is pre-existing wave 4 state, visible in the before shots too, and outside the wave 5 audit, so it was left as is.
- The transcript speaker label "Receptionist" wraps to two lines in the 4.75rem speaker column on the Calls page. Pre-existing, left as is.
- scripts/verify-desk.mjs still waits for the text "API connected", but the rail has said "Connected" since wave 4. The script was not changed in this wave; screenshots were taken with scripts/shots.mjs plus two small Playwright scripts in the workspace tmp dir instead. The stale wait is worth fixing in a later pass.
- The Hatch browser on this VM blocks navigation to localhost with ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS, and the egress proxy blocks external HTTPS for headless Chrome. Screenshots were taken with the Playwright bundled Chromium instead, which loads localhost fine. The Hatch browser was used only to confirm it starts with the WebGL policy file.
- /tmp on this VM was full (another worker's venv and a mongo dir), so pip and npm caches were pointed at ~/workspace/tmp instead. Nothing belonging to another worker was deleted.
- No image prompt was written, because no generated image was needed: the scenic moment is drawn in code.

## Credit

Unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0. Method and tokens from https://github.com/heydamir/unslop. The scrolltide direction came from Siva via the @amananimates post linking scrolltide.co.

## Actuals

- Base head: 0b8c4e34e910df02fee07c3fc766b6c19f1d23f2 (verified after clone).
- New head: to be recorded by the coordinator after the push.
- Tests before: backend 141 passed, 3 skipped; frontend 1 passed; build green.
- Tests after: backend 141 passed, 3 skipped; frontend 1 passed; build green.
- Secret scan: 0 hits (see Push below).
- Push: snapshot-push flow only, direct to main, no pull request.

## Push

- Manifest: ~/workspace/push-helper/manifests/voice-receptionist-ai-wave5.paths (NUL-delimited; screenshots, the scratch database, .venv, node_modules and dist are not in it).
