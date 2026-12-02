# Wave 8 rework plan: Voice Receptionist, four skills only

Siva, 2 Dec 2026 17:05 IST: use only the four skills kept recently,
change the UI completely, best and perfect. This rework replaces the
first wave 8 attempt (local head 7ec6875), which only added Morning
Lines and the orb on top of the wave 7 desk. Same brief, same world:
a clinic front desk on a bright morning. Same palette, fonts,
content, section order, backend logic and stack. The look itself is
new from the shell down.

The four skills, only these: Taste Skill (design-taste-frontend),
Algorithmic Art, Meng To Three.js and GSAP, Scrolltide AI Studio.
No Signature Studio, no broad toolbox, no unslop.

## Step 1. Baseline

Local head 7ec6875. Backend 141 passed, 3 skipped; frontend node
test 1 passed; build green. Before shots in
screenshots/rework/before/ (overview, appointments, calls, live,
settings at 1440, plus 768 and 390, and orb states), same seeded
data as the first attempt.

## Step 2. Taste Skill

Kind: software. The buyer is the person at a clinic front desk and
the caller on the phone. The product's own live interface leads, not
a photograph and not a marketing hero. Colours are the client's own,
through the brand route: paper #FCFAF6, ink #23211E, clinic teal
#0F766E as the one accent, bloom rose and leaf sage only on the
sprig, morning light as one warm radial wash. Type pairing Sora,
Newsreader for the date, Pinyon Script for the weekday. Corners
now 20px panels, 12px groups, 8px controls, 999px pills; buttons
are pills now, the one visible shape change the whole desk shares.

What changes completely:

- The shell: the left rail goes away. A top bar carries the brand,
  the nav as pills, the date, the connection mark and the theme
  switch. The desk reads as one wide page, not a sidebar app.
- The front desk: the day plate and the day list sit side by side
  in one wide section. The plate is a tall morning band with a
  bigger serif date; the list is a ledger with a time rail down its
  left edge, dots on the rail for each booking, the next booking
  washed in soft teal.
- The figures become a strip of three big numbers with teal rules
  between them, under the desk section.
- Appointments: the 14 day calendar becomes one horizontal strip
  of tall day cards; the chosen day opens as a ledger with a big
  serif date. List groups get serif day headings.
- Calls: the log rows carry a status edge on the left, and the
  transcript panel opens with a plate header.
- Live call: the conversation comes first, wide on the left; the
  scenario and progress sit in a quiet rail on the right.
- Settings rows become separate cards.

What does not change: every heading, label, button word and number
stays exactly as it was. No copy is rewritten. No logic changes.
The Sunday hours behaviour is untouched.

## Step 3. Algorithmic Art

Morning Lines keeps its seed, 20261202, and its live controls. The
drawing changes: the lines now arc around a morning sun point at
the top right of the band, like light bending around the sun over
the desk, instead of flowing straight across. Same seeded
mulberry32 generator, same sine field underneath, plus a radial
bend around the sun point. Default line count rises to 96 on a wide
band (the band is taller now), still halved on phones. Philosophy
updated in algorithmic-philosophy.md.

## Step 4. Meng To Three.js and GSAP, with Scrolltide

Starting build: SELENE, from the Scrolltide library index: layered
scene that parts, then a route that draws itself. Re-dressed for
this desk, with no SELENE assets: the scroll moment is one
sentence. Scrolling lifts the morning sun over the desk, the day's
paper parts to show the route a call takes, and the route draws
itself from the phone to the booked slot.

- The stage grows to 400svh, one pinned sticky. Two paper panels
  part left and right over the first third of the scroll, revealing
  the sun behind them.
- The camera rises and draws in as the sun climbs, and the orb
  keeps its three chapter morphs: round sun, sage swell, calm flat
  disc that does not spin, with the thin teal ring.
- A route draws itself across the bottom of the stage in three
  legs, one per chapter, with a rider dot riding the line, from the
  drawn pattern: ghost dashed route underneath, each leg
  pathLength 1, dash offset driven by scroll progress.
- The stage hands off cleanly to paper below it. Under reduced
  motion the panels are gone, the route is fully drawn, all three
  steps show at once, and the orb is one still frame. Without
  WebGL the still disc shows with the full route and all steps.
- Checked at scroll checkpoints on desktop and phone, per
  checks.md: early, mid and late at 1440 and 390, plus 768 mid.

## Step 5. Stack, with the four fixes

1. Fewer lines on phones: the count halves below 640px, and the
   drawing pauses when the band scrolls off screen.
2. No 3D spin on calm sections: the orb stops spinning entirely in
   the Booked in chapter, and no 3D motion touches the ledger,
   figures, or any other section.
3. Reduce motion is respected everywhere, including the new panels
   and route.
4. Every section checked at mobile, tablet and desktop widths,
   with no horizontal overflow at any width.

## Step 6. Brand skill

Update the existing brand skill at
~/.agents/skills/voice-receptionist-ai-brand/ to the new complete
design: top bar shell, pill buttons, 20px panels, morning band,
time rail ledger, figures strip, day strip calendar, sun arc
lines (seed 20261202 kept, count 96), the SELENE scroll film
(panels part, route draws, camera rises, 400svh), and the never
do list. Test it by rebuilding the short About page with it:
docs/redesign/wave8/about-test.html, shot at 1440 and 390.
