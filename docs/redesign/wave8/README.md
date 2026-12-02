# Wave 8 redesign: Voice Receptionist, the video method

Wave 8 applied 2 Dec 2026, on local commit cd6de21a. This round
follows the video method exactly (youtu.be/85Avki4ihNE): the same
brief run through six prompts in order, using only Taste Skill,
Algorithmic Art, Meng To Three.js and GSAP, and Skill Creator. No
Signature Studio process, no reconciled master prompt, no broad
skill toolbox. Work in the repo's own React and Vite stack, not as
single HTML files.

## The brief

A voice receptionist for a clinic front desk. Its world is a clinic
front desk on a bright morning. The Look Sheet in
~/workspace/work/wave7/voice-receptionist-ai/look-sheet.md stays the
brief: warm paper, soft charcoal ink, one clinic teal, Sora with a
Newsreader date and a Pinyon Script weekday, the day plate as the
hero. The three skills decide the look from that brief.

## Step 1. Baseline

Backend 141 passed, 3 skipped; frontend node test 1 passed; build
green. Baseline screenshots in docs/redesign/wave8/screenshots/
before/ (9 PNGs, the project shots script, same seeded data as
waves 5 to 7). The before state: a clean left aligned day plate
hero, no purple, no centred hero, no row of icon cards.

## Step 2. Taste Skill

Kind: software. The buyer is the person at a clinic front desk and
the caller on the phone. The page type and site kind are software,
so the product's own live interface leads, not a photograph and not
a marketing hero. The hero is the day plate, live HTML showing real
seeded appointments. Colours are the client's own, through the
skill's brand route: paper #FCFAF6, ink #23211E, clinic teal
#0F766E, bloom rose and leaf sage only on the sprig, morning light
as one warm radial wash. No photographs: a stock clinic photograph
would be someone else's clinic passed off as this one. Full plan in
taste-plan.md.

One change: the day plate action moves under the date, on the same
left edge as the kicker and the weekday. The baseline floated the
View appointments button at the right edge, away from the column it
belongs to. One strong left edge now carries the whole plate. The
cosmos sprig stays the only thing on the right. Nothing else on the
desk moves.

## Step 3. Algorithmic Art

Morning Lines, philosophy in algorithmic-philosophy.md. The day as
a slow current: thin seeded lines flowing left to right across the
day plate like light across the list, each line ending where another
begins. Implemented as vanilla canvas in
frontend/src/components/MorningLines.tsx, no extra art library.
Seeded mulberry32 generator, sine flow field, lines lean away from
the pointer.

Chosen seed 20261202, embedded as the default. Defaults: speed 0.6
(range 0.2 to 2), line count 72 on a wide plate (range 24 to 160),
colour mixed (mostly teal, with sage and warm gold lines among
them). Live controls sit in a small Morning lines panel on the
plate: seed with previous, next, random and jump, plus speed, line
count and colour. The panel opens downward. Settings persist in
this browser only.

Two rounds of looking: the first flow field fanned out like a burst
from the bottom centre, and the panel opened upward off the top of
the page. Both fixed: lines now flow eastward with a gentle wander,
most starting at the left edge; the panel opens downward. On phones
the Morning lines button moves to the top right of the plate, where
the hidden sprig was, after it overlapped the View appointments
button at the bottom right.

## Step 4. Meng To Three.js and GSAP

The morning sun, in frontend/src/components/DeskOrb.tsx, lazy
loaded so the first paint never waits for Three.js. Below the front
desk grid, one sticky section 300vh tall: a Three.js icosahedron in
clinic teal, breathing slowly, lit by warm key light, morphing per
step as the visitor scrolls, driven by GSAP ScrollTrigger with
scrub. Three steps in plain words: The phone rings (a round sun
that turns slowly), A time is offered (a sage orb that swells),
Booked in (a calm flat disc that does not spin, with a thin teal
ring around it). The active step reads at full strength; the others
rest at low opacity. Colours, type and the generative hero are
unchanged.

Two real bugs found by looking: the orb first rendered far too big
and nearly black, fixed by pulling the camera back and brightening
the lights; and a misplaced parenthesis clamped the scroll progress
to chapter 2, so the disc never fully flattened and the ring never
appeared. The ring renders correctly in isolation, which proved the
fault was the clamp, not the geometry. The morph easing is time
based, not per frame, so it lands at the same speed on a slow
software renderer as on a fast GPU.

If WebGL is unavailable, a still radial disc shows instead and all
three steps stay readable. Under reduced motion the orb renders one
still frame and all three steps show at once.

## Step 5. Stack, with the four fixes

1. Fewer lines on phones: the line count halves below 640px, and
   the drawing pauses when the plate scrolls off screen
   (IntersectionObserver), so phones do less work.
2. No 3D spin on calm sections: the orb stops spinning entirely in
   the Booked in chapter, and no 3D motion touches the ledger,
   figures, or any other section.
3. Reduce motion is respected: the lines rest as one still drawing,
   the orb renders one still frame with all steps visible, and the
   global reduced motion rule switches every CSS animation off.
4. Every section checked at mobile, tablet and desktop: overview
   and orb states shot at 1440, 768 and 390, with no horizontal
   overflow at any width.

## Step 6. Skill Creator

The finished design is captured as the brand skill at
~/.agents/skills/voice-receptionist-ai-brand/ (palette, fonts,
spacing, button styles, motion rules, generative settings including
the chosen seed, the 3D scroll section, never do list). Tested by
building a short About page with it:
docs/redesign/wave8/about-test.html, shot at 1440 and 390 in
screenshots/after/about-1440.png and about-390.png. The test caught
one real fault: the sprig CSS rule lost to a more specific selector
and the sprig landed at the bottom left. Fixed, and the page now
reads as the brand intends.

## Tests

- Before: backend 141 passed, 3 skipped; frontend node test
  1 passed; build green; contrast exit 0.
- After: backend 141 passed, 3 skipped; frontend node test
  1 passed; build green (DeskOrb code split into its own lazy
  chunk, 653 kB, gzip 179 kB, loaded only when the front desk
  scrolls to it); contrast exit 0.
- Browser checks: overview and orb states at 1440, 768 and 390,
  lines panel open at 1440 and 390, no horizontal overflow at any
  width. Headless Chrome here has no GPU WebGL, so the orb shots
  use SwiftShader software rendering; on a machine with a GPU the
  same code renders the same frames faster. Without WebGL at all
  the fallback disc shows instead.
- Sunday hours behaviour untouched. No logic changed.

## Rework, 2 Dec 2026 17:05 IST: four skills only, UI changed completely

Siva redirected the round: use only the four skills kept recently
(Taste Skill, Algorithmic Art, Meng To Three.js and GSAP, Scrolltide
AI Studio) and change the UI completely, best and perfect. The first
attempt above only added Morning Lines and the orb on top of the
wave 7 desk. This rework rebuilds the desk from the shell down.
Full plan in rework-plan.md. Same brief, palette, fonts, content,
section order, backend logic and stack.

What changed:

- Shell: the left rail is gone. A sticky top bar carries the brand,
  the nav as pills, the connection mark and the theme switch. The
  active nav pill is solid teal. On a phone the nav is one
  horizontal scroll row. At 1440 and below the top bar date and the
  theme label hide, so the nav stays on one row; the date still
  shows on the morning band.
- Front desk: the day plate and the day list sit side by side. The
  plate is a tall morning band with a bigger serif date (up to
  4.25rem), the sprig at 128px, and Morning Lines behind it. The
  list is a ledger with a time rail down its left edge, a teal
  ringed dot per booking. The figures are a strip of three big
  numbers with teal rules between them.
- Appointments: the 14 day calendar is one horizontal strip of
  tall day cards that scrolls sideways; the chosen day opens as a
  ledger with a big serif date. List groups get serif day headings.
- Calls: log rows carry a status edge, teal for booked, danger red
  for passed to the clinic. The transcript panel opens with a plate
  header.
- Live call: the conversation comes first, wide on the left; the
  scenario and progress sit in a quiet rail on the right.
- Settings rows are separate cards. Panels are 20px now, buttons
  are pills.
- Morning Lines keeps seed 20261202. The drawing changed: lines
  now arc around a morning sun point at the top right of the band.
  Default line count is 96 on a wide band, still halved on phones.
- The scroll film follows SELENE from the Scrolltide library: the
  stage is 400svh, two paper panels part over the first third of
  the scroll, the camera rises as the sun climbs, and a route draws
  itself across the bottom in three legs with a rider dot. Without
  WebGL the still disc shows, the route is fully drawn, and the
  steps still follow the scroll (that last part was a real fix
  found in the fallback shots: the first fallback build never
  advanced the active step).
- Brand skill updated in place at
  ~/.agents/skills/voice-receptionist-ai-brand/, and tested by
  rebuilding the About page with it (about-test.html, shot at 1440
  and 390).

Tests after the rework: backend 141 passed, 3 skipped; frontend
node test 1 passed; build green; contrast exit 0. Browser checks:
overview, appointments, calls, live and settings at 1440, overview
at 768 and 390, appointments at 390, orb early, mid and late at
1440 and mid and late at 390, dark overview at 1440, reduced
motion orb at 1440 (all three steps at full strength, route fully
drawn, no panels), and the Morning lines panel open at 1440. No
horizontal overflow at any width. Sunday hours behaviour untouched.
No logic changed.

Caveats from the round:

- WebGL does not initialise in the Playwright Chromium on this VM
  (context creation fails), so the orb shots show the designed
  still disc fallback, not the live 3D orb. With SwiftShader flags
  the compositor stalls under this cell's load and the page fade
  never completes, so those flags were dropped. The 3D path (orb
  morph, camera rise, panels, route) is exercised in code and the
  fallback is verified, but the live orb still needs one look on a
  machine with a GPU.
- The full verify-desk.mjs script could not run here: it needs
  work/reception-audit with playwright-core and axe-core, neither
  of which exists on this machine. Its checks were covered by the
  Playwright shot scripts instead (headings, Connected, no
  overflow, console errors, interactions).
- /tmp is shared and filled up during the round; Chrome profiles
  and scratch live under ~/workspace/work/wave8/voice-scratch/.

## Screenshots

Local only, under docs/redesign/wave8/screenshots/, never pushed.
Before: 9 PNGs from the project shots script. After: overview at
1440, 768 and 390, the lines panel at 1440 and 390, the orb at
early, mid and late scroll at 1440, mid and late at 390, mid at 768,
and the About test page at 1440 and 390. Taken against a fresh
seeded database (scripts/seed-desk-audit.py) with the same seed as
waves 5 to 7, so the comparison is like for like. The scratch
database sits outside the repo at
~/workspace/work/wave8/voice-scratch/before.db and is local only.

## What changed, file by file

- frontend/src/components/MorningLines.tsx (new): the generative
  hero canvas and its live controls.
- frontend/src/components/DeskOrb.tsx (new): the scroll driven
  morning sun, Three.js plus GSAP ScrollTrigger, lazy loaded.
- frontend/src/pages/Overview.tsx: MorningLines in the day plate,
  plate action under the date, DeskOrb section after the grid.
- frontend/src/index.css: plate title column, lines canvas and
  panel, orb section styles, mobile and reduced motion rules.
- frontend/package.json, frontend/package-lock.json: three and
  gsap, plus @types/three for the build.
- docs/redesign/wave8/taste-plan.md, algorithmic-philosophy.md,
  about-test.html, README.md (this file).

## Notes and caveats

- The repo venv arrived empty (only pip), so the baseline run
  installed the backend requirements first. The 141 tests then
  passed twice, before and after.
- The dev server transforms the Three.js graph slowly on this VM,
  so screenshots use the production build served on port 4173.
  The build bakes VITE_API_URL in, and 4173 is already in the
  backend CORS list.
- /tmp filled up during the round (512 MB tmpfs, shared with the
  other wave 8 workers). Chrome profiles for the later shots were
  pointed at workspace scratch instead. Nothing of theirs was
  deleted.
- The orb chunk is large (653 kB). It is lazy, so it costs nothing
  on first paint, but it is still a heavy dependency for one
  section. If the bundle budget tightens, the orb is the first
  thing to shrink.
- Nothing is pushed. The commit is local only, for Siva to tap.
