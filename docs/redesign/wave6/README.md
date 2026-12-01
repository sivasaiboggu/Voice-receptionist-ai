# Wave 6 polish: Voice Receptionist, the reception desk in morning light

Wave 6 applied 1 Dec 2026, on main at wave-5 remote head 9a7fa3be. Polish mode under the unslop skill only, on top of the wave-5 base. The wave-5 character stays: a reception desk in morning light, warm paper, soft charcoal ink, one clinic teal, Sora, the day as a single clear list with a time rail down the side, the day plate with its serif date, script weekday and code-drawn cosmos sprig. Wave 6 deepens it instead of replacing it.

## Direction

- Product: A voice receptionist for a clinic front desk. It answers calls, books appointments, and lays the day out as one list.
- Character: calm, warm, exact.
- World: A reception desk in morning light. Warm paper, soft charcoal ink, one clinic teal, the day as a ledger.
- Moments: The day plate, where slow morning light drifts across the serif date and settles by the cosmos sprig. The current slot washed in soft teal with a teal time and a Next mark.
- Signature: The time rail down the side of the day list. Each appointment is a ledger line with time, name, and one line about why the person is coming.

## Audit summary (wave 6, code plus wave-5 after screenshots plus live measurement)

Light slop, polish mode. Found, one line per sign with where it lives:

- Surfaces and color: 0 gradients, 0 glows, 0 glass, 0 neon borders in frontend/src. One accent, clinic teal. The day plate was a flat tint; the morning light did not feel real yet, a still beige panel with a sprig. That is the visuals opening, not a defect.
- Type: weights capped at 600, no negative tracking anywhere. One contributor to the rail crowding: --text-nav-mobile was clamp(.75rem, 3.5vw, .875rem), so at 390px the rail labels rendered at .875rem, the largest size, in the narrowest columns.
- Icons: Lucide only, 16px label icons, stroke 1.5 (2 beside semibold labels). Nothing to change.
- Spacing: mobile rail at 390px, visible in the wave-5 after overview-mobile.png and measured live: the "Appointments" label span was 102px wide in an 87px column and overlapped the "Front desk" span by 3px. Transcript speaker column 4.75rem wrapped "Receptionist" to two lines in the Calls detail and live transcript (measured: 42px tall against 24px for "Caller"). The call stats card was tight: figures grid gap 16px, calls figure divider 12px under its link.
- Copy: plain human words throughout, 0 exclamation marks, 0 em-dashes, 0 hype words. Nothing to change.
- Components: the appointment-views segmented control (List / Calendar) used the teal primary fill for its selected segment; the samuelbushii card language wants the selected segment filled ink with light text.
- Layout: sections and order stay. The overview grid already varies widths (2fr / 1fr) and kinds (chart vs ranked list). The calls list reads like a reception desk book: time, caller, one summary line, outcome. Pass.
- Motion: one curve cubic-bezier(0.22, 1, 0.36, 1). Page fade 180ms is the recorded wave-4 deviation, kept. Typing dots loop 1.2s, live only with a text label, kept. No transition-all, no hover scale on cards, press scale 0.97. The day plate had no motion at all; wave 6 adds one settling drift.
- Stale check: scripts/verify-desk.mjs waited for the text "API connected" while the rail badge has said "Connected" since wave 4 (Layout.tsx:31). The rail is the real state; the check was stale.
- Footer: there is no footer or landing surface anywhere in the app (index.css header comment: "footer: none"). The light playful minimal footer treatment has nowhere to land; recorded, not forced.
- Template check: the day plate with serif date, script weekday and cosmos sprig, plus the time rail, belong to this clinic desk only. Pass.

## What changed, per pass

### 0. Carried caveat first

- scripts/verify-desk.mjs now waits for "Connected", matching the rail badge. Verified by running the check: `node scripts/verify-desk.mjs --screenshots --audit` completed, 12 screenshots, then a read-only `--audit` run reported 64 states, 0 states with a finding. The fix also surfaced two real overflows during verification (see Spacing), both fixed and re-verified.

### 1. Spacing

- Mobile rail at 390px: the "Appointments" column minimum is now 96px (was 76px) and the rail side padding at 40rem is 8px (was 12px). Measured after: "Front desk" span 65px in a 75px link, "Appointments" span 90px in a 96px link, 12px clear between the two labels. Also verified at 360px, where every label fits with room to spare ("Settings" 52px in 53px).
- 320px: the first fix narrowed the small columns there, which the audit caught (two nav links overflowing by 4 to 6px). A new 20rem rule drops the rail font to the 11px floor, widens the two long label minimums to 64px and 84px, and trims the rail padding to 4px and the nav gap to 2px. Measured after: zero overflow at 320px. The 320px overflow did not exist in wave 5; the fix returns it to zero rather than adding a new rule for its own sake.
- Sidebar at 768px: the audit caught a pre-existing 3px overflow on the "Appointments" nav row (scrollWidth 145 against clientWidth 142), present in wave 5. The rail padding at 63.99rem is now 8px (was 12px) and the nav link gap there is 8px (was 12px). Measured after: zero overflow at 768px.
- Transcript speaker column 4.75rem to 6.5rem in index.css. Measured after: "Receptionist" is one line, 24px tall, the same as "Caller". This was the carried caveat; the fix is small and fits, so it is fixed, not carried.
- Call stats whitespace (samuelbushii card language): the figures grid gap is 24px (was 16px), the calls figure divider sits 16px under its link (was 12px), and the ranked "How callers felt" rows have 12px block padding (was 8px). Bold tabular numerals were already in place and are unchanged.

### 2. Color

- One new token only, confined to the day plate: --morning-light, warm cream rgb(255 238 196 / .55) in light, warm amber rgb(255 214 140 / .16) in dark. No other surface changed colour.
- The appointment-views selected segment is now ink filled (see Details). Its text contrast is 15.40:1 in light and 15.24:1 in dark.

### 3. Icons

- No change. Lucide only, 16px label icons, one stroke rule. Nothing in the audit asked for an icon change.

### 4. Copy

- No change. Plain human words throughout, no exclamation marks, no trailing periods on short strings, no greeting headline, no hype words.

### 5. Type

- --text-nav-mobile is now a flat .75rem (was clamp(.75rem, 3.5vw, .875rem), which grew the rail labels to .875rem exactly where the columns are narrowest). The token is used in one place, the 40rem nav rule. At 320px and below the nav drops to .6875rem, the 11px floor, under the new 20rem rule.
- Nothing else changed. Weights stay 400 to 600, no negative tracking, numerals stay tabular.

### 6. Layout

- No section moved, no flow changed, no content reordered. The fixes are inside existing components.

### 7. Details

- Appointment-views segmented control: the selected segment is now filled ink (var(--foreground)) with light text (var(--background)), hover keeps the fill at .88 opacity. This is the samuelbushii pill segment language from the 1 Dec video: selected segment filled black with white text, restrained color. The calendar day selected state stays teal; only the view toggle changes.
- Day plate light layer: the ::before carries the plate's own top corner radii (var(--radius-inset) top, 0 bottom), matching the nested radius rule. The heading children sit above it (div, link and non-sprig svg at z-index 1; the sprig keeps z-index 1 on its own rule), so the wash never sits over text or the sprig. The same plate is reused for the selected-day header on the Appointments page, where the light appears too, consistent with the one hero moment rather than a second one.

### 8. Visuals

- No generated image, no paid image service. The shader idea is drawn in code: a radial morning light wash on the day plate (::before, warm cream fading to transparent toward the lower left, anchored top right by the sprig). In the settled state it is a faint warm glow in the plate corner, visible in light and dark screenshots. The PinUI arch was not built: the day plate is already the one hero moment, and an arch would be a second one.
- No other visual added. The moments stay the day plate and the current slot wash.

### 9. Motion

- One new animation, morning-light, on .ledger-heading::before: 2400ms, the one easing curve var(--ease-out), 150ms delay, fill both, runs once. It drifts from translateX(-28px) at opacity 0 to its settled state at opacity 1. Verified live with motion on: opacity 0 at load, 0.92 at 1.2s with translateX(-2.16px), settled at opacity 1 and translateX 0 by 3.7s, iteration count 1. Never loops.
- The base styles are the settled state, so reduced motion (which switches the animation off) and frozen screenshots still show the glow. No transition-all, no hover scale on cards, no animated layout properties. All other timings unchanged.

## Palette, exact colors

Wave-5 palette unchanged except the one addition. Paper #FCFAF6, ink #23211E, muted #6F6A61, hairline #E8E2D6, tint #F0EFE8, clinic teal #0F766E, teal hover #0B5E57, teal soft #E3F0EE, danger #9C3D34, warning #7A5A12. Dark theme warms the same ramp. Bloom rose #8A4A3E light and #D69A8A dark, leaf sage #5F6F4E light and #9AA98A dark, used only in the day plate. New: morning light rgb(255 238 196 / .55) light, rgb(255 214 140 / .16) dark, decorative only, no text sits on it except the plate text above it, whose pairs are unchanged.

Contrast, measured on the rendered pairs (all text pairs pass 4.5:1): wave-5 pairs unchanged (ink on paper 15.40, muted on paper 5.15, teal on paper 5.25, teal on tint 4.75, muted on tint 4.66, ink on tint 13.93, white on teal 5.47, white on teal hover 7.63, danger on paper 6.43, warning on paper 6.11, dark ink on dark paper 15.24, dark muted on dark paper 7.48, dark teal on dark paper 11.61, dark teal ink on teal 9.90, dark danger on dark paper 8.85, script bloom on light plate 5.82, script bloom on dark plate 6.01, teal on light desk hover 4.75, teal on dark desk hover 9.12, serif ink on light plate 13.93). New in wave 6: ink segment text on ink fill 15.40 in light, 15.24 in dark.

## Typeface

Sora Variable for the interface, self-hosted woff2 (33.65 kB). Newsreader Variable for the day plate date only, Pinyon Script for the weekday word only, both self-hosted woff2 and bundled. Weights 400 to 600, no weight above 600 anywhere. All numerals use tabular-nums. Headings use text-wrap balance, body copy text-wrap pretty, measure capped at 68ch.

## Motion timings

One easing curve cubic-bezier(0.22, 1, 0.36, 1). Hover 140ms, press 100 to 160ms, menus and dialogs 160 to 220ms, page fade 180ms, toast in 200ms and out 160ms, distribution bars 300ms, transcript turns 180ms, morning light 2400ms once with a 150ms delay. Reduced motion switches every animation off.

## Tests

- Before: backend 141 passed, 3 skipped; frontend node --test 1 passed; build green.
- After: backend 141 passed, 3 skipped; frontend node --test 1 passed; build green (Sora woff2 33.65 kB, Newsreader and Pinyon Script woff2 bundled).
- verify-desk.mjs with the fixed "Connected" wait: --screenshots --audit completed, 12 screenshots written; a separate read-only --audit run reported 64 states, 0 states with a finding (4 widths x 2 themes x 8 states, axe violations 0).
- Sunday hours behaviour untouched. No logic changed. No regression test added, because no logic defect was found.

## Screenshots

Local only, under docs/redesign/wave6/screenshots/, never pushed. 19 PNGs, the same routes and widths as the wave-5 after set: every route at 1440 and 390 in light, overview also dark at 1440, plus the calendar view and the cancelled filter, and the 1280 light set. Taken against a fresh seeded database (scripts/seed-desk-audit.py) with the same seed as wave 5, so the comparison is like for like. The scratch database sits outside the repo at ~/workspace/work/wave6/voice-scratch/after.db and is local only.

## Unslop checklist

- Direction written, every pass follows it.
- Every spacing value on the 4px scale, equal things equal sizes.
- Icons, labels and numbers each in one aligned column.
- One tinted neutral ramp, three text roles, one accent with enough contrast.
- No hue gradients, gradient text, glows, colored shadows or color blobs. The morning light is a single warm radial wash inside one plate, decorative, with no text on it.
- No emoji in the interface.
- One icon set at one size for label icons, stroke 1.5, 2 beside semibold labels.
- Type chosen for the character, weights 400 to 600, no uppercase tracked labels, no italic for emphasis (the script weekday is a display accent in the day plate headline, not emphasised body text), no negative tracking on small text.
- No exclamation marks, no trailing periods on short strings, no greeting headline, no unverified claims.
- Numbers in one format with tabular figures.
- Nested radii add up.
- Buttons share the control radius.
- The first screen is composed as a whole with no dead empty band.
- No looping or bouncy motion, one easing curve, no animated layout properties. The morning light runs once and settles.
- Template check: the day plate with its serif date, script weekday, cosmos sprig and settling morning light belongs to this clinic desk only.

## What could not be verified, and known issues left as is

- The Sunday-hours conflict (knowledge base says Sunday 10:00 to 14:00 emergencies only, booking engine books ordinary Sunday slots) is Siva's decision and is left exactly as is.
- The verify-desk --flows run (interactive booking, end retry, call log, desk booking, slot conflict, cancellation) was not run in this wave; the --screenshots and --audit runs exercise the fixed wait on every route, and the full pytest suite covers the flows at the API level. The flows are worth running if the coordinator wants the browser-level check too.
- The Hatch browser on this VM blocks navigation to localhost with ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS, and the egress proxy blocks external HTTPS for headless Chrome. Screenshots and measurements were taken with the Playwright bundled Chromium (chromium-1255), which loads localhost fine.
- /tmp on this VM was full (another worker's venv and a mongo dir), so pip and npm caches were pointed at ~/workspace/tmp instead. Nothing belonging to another worker was deleted.
- No image prompt was written, because no generated image was needed: the scenic moment is drawn in code.
- Suggestion, not a change: a pointer-driven shimmer on the day plate (the light following the pointer a few pixels while the pointer is over the plate) would deepen the shader idea further. It was left out to keep this wave to the one settling drift; it fits the character and the unslop motion rules if it ever gets built.

## Credit

Unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0. Method and tokens from https://github.com/heydamir/unslop. The scrolltide direction came from Siva via the @amananimates post linking scrolltide.co. The card language comes from the samuelbushii "figma is optional now" video (bold tabular numerals, pill segmented controls, restrained color, generous white space).

## Actuals

- Base head: 9a7fa3be (verified after clone).
- New head: to be recorded by the coordinator after the push.
- Tests before: backend 141 passed, 3 skipped; frontend 1 passed; build green.
- Tests after: backend 141 passed, 3 skipped; frontend 1 passed; build green.
- Secret scan: 0 hits (see Push below).
- Push: snapshot-push flow only, direct to main, no pull request.

## Push

- Manifest: ~/workspace/push-helper/manifests/voice-receptionist-ai-wave6.paths (NUL-delimited; screenshots, the scratch database, .venv, node_modules and dist are not in it).
