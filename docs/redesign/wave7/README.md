# Wave 7 redesign: Voice Receptionist, the clinic front desk in morning light

Wave 7 applied 2 Dec 2026, on local commit be585ff (remote wave-6 head
e75d2a4f). Signature Studio redesign, picking up after the previous worker
stopped in a runtime restart. The wave-6 character stays: a clinic front
desk on a bright morning, warm paper, soft charcoal ink, one clinic teal,
Sora, the day as a single clear list with a time rail down the side, the
day plate with its serif date, script weekday and code-drawn cosmos sprig.
Wave 7 deepens the one Signature Moment instead of replacing it.

## Signature Idea

This product feels like a clinic front desk on a bright morning, so
everything looks and moves like warm paper, soft charcoal ink and slow
morning light across the day's list.

## Direction

- Product: A voice receptionist for a clinic front desk. It answers calls,
  books appointments, and lays the day out as one list.
- Character: calm, warm, exact.
- World: A reception desk in morning light. Warm paper, soft charcoal ink,
  one clinic teal, the day as a ledger.
- Moments: The day plate, where slow morning light drifts across the serif
  date and settles by the cosmos sprig. The current slot washed in soft
  teal with a teal time and a Next mark.
- Signature: The time rail down the side of the day list. Each appointment
  is a ledger line with time, name, and one line about why the person is
  coming.

## What changed

### The day plate (the Signature Moment, deepened)

- The weekday stands on its own line above the serif date, larger
  (clamp 1.5rem to 1.875rem), so the script word reads as a display word
  instead of a flourish beside the date.
- The cosmos sprig is larger, 96 by 76 (was 80 by 64), with a fourth bloom
  and a fourth leaf, so the corner of the plate carries more of the scene.
- The plate is taller to hold the stacked weekday and date: min-height
  172px (was 144px).
- The morning light wash is wider (140% 120% at 85% 0%, fading to
  transparent at 72%), so the warm corner reads in the settled state, not
  only while it moves. The drift travels further, from translateX(-56px)
  (was -28px), so the once-only movement reads while it runs.
- The live call conversation header carries the same light, settling by
  the line signal. That is the same moment carried, not a second moment.
  It uses the same wash, the same animation, the same 2400ms timing.

### Contrast script

- The three rail rows measured a dark desk rail this design does not have.
  They now measure the rail as built: foreground and secondary text on the
  surface, and the selected icon in teal on its soft fill. The measured
  values are unchanged in kind and every pair still passes its minimum.

### Repairs found while verifying (Step 9)

- The small "Practice" label in the top bar broke across two lines at
  390px on a long weekday ("Practic" / "e"), because it inherits
  overflow-wrap anywhere from the muted role. It now stays whole
  (no wrap, flex none) and the date wraps instead. The 390px rail fix
  from wave 6 is untouched and still holds.
- The browser check script had four labels the interface no longer says,
  so the --flows run timed out on the first one. It now waits for "Start
  a practice call" (was "Talk to the agent"), "Retry saving the call"
  (was "Retry call log"), "You are booked in" (was "Appointment booked")
  and the second "Cancel appointment" (was "Yes, cancel"). This is the
  same class of fix as wave 6 correcting "API connected" to "Connected".
  No interface copy changed; only the check was stale.

### What did not change

- No feature, content, section order, backend logic or stack changed.
- No word changed anywhere in the interface.
- Palette, type, corners, spacing rhythm and the one easing curve are
  unchanged. The Sunday-hours conflict is untouched, exactly as decided.

## Palette, exact colors

Wave-6 palette unchanged. Paper #FCFAF6, ink #23211E, muted #6F6A61,
hairline #E8E2D6, tint #F0EFE8, clinic teal #0F766E, teal hover #0B5E57,
teal soft #E3F0EE, danger #9C3D34, warning #7A5A12. Dark theme warms the
same ramp. Bloom rose #8A4A3E light and #D69A8A dark, leaf sage #5F6F4E
light and #9AA98A dark, used only in the day plate. Morning light
rgb(255 238 196 / .55) light, rgb(255 214 140 / .16) dark, decorative
only, inside the plate headers.

Contrast, measured by scripts/contrast-desk.mjs, exit 0. Every text pair
is 4.5:1 or better, every boundary 3:1 or better. Full table in
look-sheet.md. Day plate pairs, measured on the rendered plate: script
bloom on the plate 5.82:1 light and 6.01:1 dark, serif ink on the plate
13.93:1 light and 12.65:1 dark, secondary text on the plate 4.66:1 light
and 6.21:1 dark, teal link on the plate 4.75:1 light.

## Typeface

Sora Variable for the interface, self-hosted woff2 (33.65 kB). Newsreader
Variable for the day plate date only, Pinyon Script for the weekday word
only, both self-hosted woff2 and bundled. Weights 400 to 600, no weight
above 600 anywhere. All numerals use tabular figures. Headings use
text-wrap balance, body copy text-wrap pretty, measure capped at 68ch.

## Motion timings

One easing curve cubic-bezier(0.22, 1, 0.36, 1), kept from wave 6.
Hover 140ms, press 100 to 160ms, menus and dialogs 160 to 220ms, page
fade 180ms, toast in 200ms and out 160ms, distribution bars 300ms,
transcript turns 180ms, morning light 2400ms once with a 150ms delay.
Reduced motion switches every animation off, and the base styles are the
settled state.

The morning light was measured live with motion on, on both plate
headers: opacity 0 and translateX(-56px) at load, about 0.94 and -3px at
1.2s, settled at opacity 1 and translateX 0 by 3.7s, iteration count 1.
It never loops.

## Tests

- Before: backend 141 passed, 3 skipped; frontend node --test 1 passed;
  build green; contrast exit 0.
- After: backend 141 passed, 3 skipped; frontend node --test 1 passed;
  build green (Sora woff2 33.65 kB, Newsreader and Pinyon Script woff2
  bundled); contrast exit 0.
- verify-desk.mjs --screenshots --audit --flows, against a fresh seeded
  database: browser flows passed (interactive booking, end retry, call
  log, desk booking, slot conflict, cancellation); 66 states, 0 states
  with a finding (4 widths x 2 themes x 8 states plus the 2 flow states,
  axe violations 0). The first --flows attempt failed on the stale "Talk
  to the agent" label; after the four label fixes above, the full run
  passed on a fresh seed.
- Sunday hours behaviour untouched. No logic changed. No regression test
  added, because no logic defect was found.

## Screenshots

Local only, under docs/redesign/wave7/screenshots/, never pushed.
19 PNGs, the same routes and widths as the wave-6 set: every route at
1440 and 390 in light, overview also dark at 1440, plus the calendar
view, the booking dialog, the live-complete state and the cancelled
filter, and the 1280 light set. Taken against a fresh seeded database
(scripts/seed-desk-audit.py) with the same seed as waves 5 and 6, so the
comparison is like for like. The scratch database sits outside the repo
at ~/workspace/work/wave7/voice-scratch/after.db and is local only.
The axe and overflow report for the 66 states sits beside the shots as
axe-and-overflow.json, also local only.

## Step 9 self-tests

1. Cover test. Hide the logo and the name. The day plate, the time rail,
   the appointment ledger and the call log still say clinic front desk.
   Pass.
2. Swap test. Could this page belong to a different product by changing
   the words? No. The day plate with script weekday, serif date and
   cosmos sprig, plus the time rail, belongs to this desk only. Pass.
3. Squint test. One clear thing per screen: the day plate on the front
   desk, the call list and transcript on Calls, the calendar on
   Appointments, the conversation on Live call. Pass.
4. Five-second test. "Front desk", today's appointments, recent calls,
   one clear next step. Pass.
5. Memory test. The day plate, with the script weekday above the serif
   date and the light settling by the sprig. Pass.
6. Neighbor test. Next to secureflow (teal audit office, heavy), atlas
   (map room, khaki) and resumefit (print shop, red thread), this one
   reads as its own clinic desk. Pass.
7. Honesty test. Every number is real seeded data. No invented quotes,
   logos or reviews. Pass.

Scores out of 10: Idea 9, Hero 9, Look 9, Movement 9, Words 9, Ease of
use 9, Phone feel 9. Nothing below 8.

Floor checklist: text easy to read everywhere (contrast exit 0); every
button and link reachable by keyboard with a visible focus mark (focus
ring 5.25:1 light, 11.61:1 dark on canvas); tap targets comfortably
large on phones (rail links 52px tall at 390px); the sprig is a
decorative code-drawn SVG marked aria-hidden; the page never scrolls
sideways (0 overflow at 320, 390, 768 and 1440 in both themes); the
reduced-motion fallback exists and the settled state is the base style;
loads fast (one 33.65 kB interface font, no heavy effect on first
screen); every color and font comes from the Look Sheet, nothing
improvised.

## Unslop checklist (final cleanup pass, after Step 9)

- Direction written, every pass follows it.
- Every spacing value on the 4px scale, equal things equal sizes.
- Icons, labels and numbers each in one aligned column.
- One tinted neutral ramp, three text roles, one accent with enough
  contrast.
- No hue gradients, gradient text, glows, colored shadows or color
  blobs. The morning light is a single warm radial wash inside the two
  plate headers, decorative, carrying the one Signature Moment.
- No emoji in the interface.
- One icon set at one size for label icons, stroke 1.5, 2 beside
  semibold labels.
- Type chosen for the character, weights 400 to 600, no uppercase
  tracked labels, no italic for emphasis (the script weekday is a
  display accent in the day plate headline, not emphasised body text),
  no negative tracking on small text.
- No exclamation marks, no trailing periods on short strings, no
  greeting headline, no unverified claims.
- Numbers in one format with tabular figures.
- Nested radii add up.
- Buttons share the control radius.
- The first screen is composed as a whole with no dead empty band.
- No looping or bouncy motion, one easing curve, no animated layout
  properties. The morning light runs once and settles.
- Template check: the day plate with its serif date, script weekday,
  cosmos sprig and settling morning light belongs to this clinic desk
  only.

The pass found nothing to change. No file was edited for unslop; the
Signature Idea is untouched.

## What could not be verified, and known issues left as is

- The Sunday-hours conflict (knowledge base says Sunday 10:00 to 14:00
  emergencies only, booking engine books ordinary Sunday slots) is
  Siva's decision and is left exactly as is.
- The Hatch browser on this VM blocks navigation to localhost, and the
  egress proxy blocks external HTTPS for headless Chrome. Screenshots
  and measurements were taken with the Playwright bundled Chromium
  (chromium-1255), which loads localhost fine. There is no `chromium`
  binary on PATH; the bundled path was passed as CHROME_PATH.
- The audit tools (playwright-core, axe-core) live outside the repo at
  /tmp/voice-audit, and the verify script was pointed at them with
  RECEPTION_AUDIT_TOOLS. No work/ directory was created inside the repo.
- The "API connection" heading on Settings names the connection check in
  technical words. It is pre-existing, functional copy that wave 6 also
  left alone, and no word was changed in this wave.
- Suggestion, not a change: a pointer-driven shimmer on the day plate
  (the light following the pointer a few pixels while the pointer is
  over the plate) would deepen the scene further. It was left out to
  keep this wave to the one settling drift; it fits the character and
  the unslop motion rules if it ever gets built.

## Credit

Unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY
4.0. Method and tokens from https://github.com/heydamir/unslop. The
scrolltide direction came from Siva via the @amananimates post linking
scrolltide.co. The card language comes from the samuelbushii "figma is
optional now" video (bold tabular numerals, pill segmented controls,
restrained color, generous white space).

## Actuals

- Base head: be585ff (verified after pickup; local tree equalled the
  remote wave-6 tree e75d2a4f).
- New head: to be recorded by the coordinator after the push.
- Tests before: backend 141 passed, 3 skipped; frontend 1 passed; build
  green; contrast exit 0.
- Tests after: backend 141 passed, 3 skipped; frontend 1 passed; build
  green; contrast exit 0; verify-desk 66 states, 0 findings; browser
  flows passed.
- Secret scan: 0 hits (see Push below).
- Push: snapshot-push flow only, direct to main, no pull request. Do not
  push from this worker.

## Push

- Manifest: ~/workspace/push-helper/manifests/voice-receptionist-ai-wave7.paths (NUL-delimited; screenshots, the axe report, the scratch database, .venv, node_modules and dist are not in it).
- Look sheet: look-sheet.md at the repo root (untracked before this wave, added in this commit).

## Handover (plain words, under 120 words)

This feels like a clinic front desk on a bright morning, so everything
looks and moves like warm paper, soft ink and slow morning light across
the day's list. What makes it different from your other projects is the
day plate: a big serif date with the weekday in script above it and a
small cosmos sprig, instead of a plain calendar. The one moment to
remember is the morning light drifting across that plate once and
settling by the sprig, on the front desk and again on the live call
screen. I assumed the Sunday hours question is still yours to decide,
so I left that exactly as it is.
