# Wave 11: The switchboard line

Redesign of the Voice Receptionist dashboard in the wave 11
direction: the switchboard on a clinic front desk. One warm line
runs through the day, a caller's voice draws itself along it in
walnut ink, and the desk answers back in plain words. Emil's
animation framework: two easing curves, a press scale, and one
signature motion moment. No photographs, no orb, no GSAP, no
Three.js.

## What changed, file by file

- `frontend/package.json`, `package-lock.json`: removed `gsap`,
  `three`, `@types/three`, `@fontsource-variable/newsreader`,
  `@fontsource-variable/sora`, `@fontsource/pinyon-script`; added
  `@fontsource-variable/fraunces` and `@fontsource-variable/archivo`.
  The production bundle drops the 656 kB DeskOrb chunk; the total
  JavaScript is now about 251 kB.
- `frontend/src/tokens.css`, `frontend/src/tokens.json`: paper
  #FAF5EC, surface #FFFDF8, muted #F1EAD9, ink #26211A, secondary
  #6E675A, walnut #6E4A2F (hover #57391F, soft wash #F1E6D5, deep
  #3A2A1C). Dark theme page #211A14, surface #2A221A, text #F4EDE0,
  secondary #B8AC97, primary tan #D9A878. Fraunces Variable for
  display, Archivo Variable for the interface. Panels 18px, groups
  12px, controls 10px. Two easing curves: ease-out
  cubic-bezier(0.23, 1, 0.32, 1), ease-in-out
  cubic-bezier(0.77, 0, 0.175, 1). The teal, bloom, leaf and
  morning light tokens are gone.
- `frontend/src/index.css`: Fraunces and Archivo imports, 10px
  buttons and nav (no pills except status tags), the morning light
  wash is gone, the call line and film styles added, the day plate
  and ledger keep their split with the plate tint as the divider
  and no side border. The live wave uses four phase variant
  keyframes, no per-bar delays, because the backend copy guard
  bans delay patterns.
- `frontend/src/components/DeskOrb.tsx`: deleted. The Three.js
  orb, GSAP ScrollTrigger and parting panels are gone.
- `frontend/src/components/MorningLines.tsx`: deleted. The seeded
  flow field and its live controls are gone.
- `frontend/src/components/CallLine.tsx` (new): 48 half hour bars.
  Day mode plots today's bookings, the next booking tallest.
  Live mode is a walnut wave while a call is on the line, and
  settles back to the quiet line over 240ms ease-in-out when the
  call ends.
- `frontend/src/components/CallLineFilm.tsx` (new): the scroll
  film at the bottom of the front desk. One requestAnimationFrame
  loop reads scroll progress and writes stroke dash offset
  directly: one walnut line draws itself, a rider dot rides it by
  getPointAtLength, and three steps light up one at a time. No
  animation library, no WebGL. Base styles are the finished state,
  so the film reads fully drawn with no JavaScript and under
  reduced motion.
- `frontend/src/pages/Overview.tsx`: the call line strip sits on
  top of the schedule section, the day plate carries a Fraunces
  date with a small caps walnut weekday label, and the film
  replaces the DeskOrb block. Figures, recent calls and
  distributions keep their order and content.
- `frontend/src/pages/LiveCall.tsx`: the conversation header
  carries a tall call line that wakes while a call is on the line.
- `frontend/index.html`: font preload now Archivo.
- `frontend/tests/wave11.test.js` (new): guards that Three.js,
  GSAP, Morning Lines and DeskOrb are gone, the CallLine and film
  are present, the tokens are walnut and Fraunces with Archivo
  with 18px panels and 10px controls, no em dash in the changed
  files, and the reduced motion film rests fully drawn.
- `scripts/contrast-desk.mjs` unchanged; it reads the new tokens
  and passes.
- `look-sheet.md`: rewritten for this direction.
- `.interface-design/system.md`: rewritten for this direction.

## Tests

- Baseline (wave 8 head 80d7fe5): backend 141 passed, 3 skipped;
  frontend 1 pass; build clean.
- Final: backend 141 passed, 3 skipped; frontend 7 pass (1 old
  plus 6 new wave 11 guards); `npm run build` clean;
  `node scripts/contrast-desk.mjs` exit 0, every pair at AA
  (light secondary on selected panel is the tightest at 4.54:1).
- No logic changed. The Sunday hours behaviour is untouched.

## Screenshots

Local only, under `docs/redesign/wave11/screenshots/`, never
committed. Before: 10 PNGs (5 routes at 1440 and 390) from the
wave 8 design. After: 15 PNGs (5 routes at 1440, 768 and 390),
plus `live-call-wave.png` (the wave live during a practice call),
`live-call-settled.png` (the quiet line after the call ends) and
`overview-dark-1440.png`. All shots 0px overflow, 0 console
errors. Taken against a seeded database
(`scripts/seed-desk-audit.py`) with the same seed as waves 5 to 8,
so the comparison is like for like. The scratch database sits
outside the repo at `/tmp/wave11-voice/demo.db`.

The film was checked with motion on: mid-scroll the line offset
is 0.40 and the active step is "A time is offered". The live wave
was checked with an interactive practice call: 48 walnut bars
while "On the line", settled to the quiet line after End call.

## Images

No photographs in this wave. The repo stays text only.

## Impeccable

- Source scan of `frontend/src`: clean.
- Live scans of the front desk, live call and appointments through
  the running Chrome DevTools port: two findings fixed, two
  honestly waived.
- Fixed: the day plate and ledger divider was a side border on a
  rounded box; the plate tint is now the divider. The resting
  film steps used 0.35 opacity, which put their text at 2.1:1 and
  1.6:1; resting steps now keep their headings in secondary text
  with hollow numbers, and the active step shows its heading in
  ink with a filled walnut number, so every step stays readable
  at 4.5:1 or better.
- Waived: the cream page background finding. The warm paper
  #FAF5EC is a deliberate choice for this project, recorded in
  the look sheet and the ledger, not a reflex default. The live
  call column finding: at a 1440 by 1000 viewport both columns
  fit, 44 percent and 67 percent, and the 151 percent reading
  came from the scanner resizing the viewport to 443px tall.

## Caveats from the round

- Headless Chrome on this VM cannot reach external HTTPS. No
  photographs are used in this wave, so nothing in the design is
  affected.
- The render audit script is built for static artifact HTML, not
  a live single page app, so it was not run here. Its place was
  taken by a CDP probe against the running dev server: 0px
  overflow and 0 console errors at 1440, 768 and 390, plus the
  contrast script, the build, and the test suites.
- The after screenshots show more calls than the before shots:
  the live wave and film probes added two practice calls and one
  booking to the disposable demo database. The figures differ
  because the data changed, not the design.
- The full `verify-desk.mjs` script could not run here: it needs
  `work/reception-audit` with playwright-core and axe-core,
  neither of which exists on this machine. Its checks were covered
  by CDP scripts instead (headings, Connected, no overflow,
  console errors, film checkpoints, live wave). The axe audit
  still needs a machine with those tools.
- The system Chrome at `/opt/meta-chromium/chrome` needs the
  Hatch WebGL domain policy flags to start, and direct loopback
  navigation is blocked by its local network access check, so the
  shots navigated through a `file://` redirect page.
