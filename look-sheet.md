# Look Sheet: voice-receptionist-ai

Wave 11, redesign with Emil. This file is the design authority for this
project. Everything in the interface obeys it.

## Signature Idea

This product feels like the switchboard on a clinic front desk: one
warm line runs through the day, a caller's voice draws itself along it
in walnut ink, and the desk answers back in plain words.

## Step 1. Know the product

- For the person at the clinic front desk, and for the caller on the phone.
- Before: the caller is unsure, maybe in pain, and wants a time that works.
- After: the caller has a time, and the desk has a clear list for the day.
- The product lives on a reception desk in a clinic, in the morning.
- When it works well it feels like a tidy paper list in warm light, with
  nothing shouting for attention.
- People would compare it to a booking app, a call log, and a paper diary.
  It looks like none of those: it looks like the desk itself.

## Step 2. Signature Idea

Three ideas were considered. The switchboard line won because a stranger
could draw it: warm paper, walnut ink, one line with the day on it. The
other two, a call centre console and a plain calendar, could belong to
any product, so they were thrown away.

## Color

- Paper #FAF5EC, the page. Surface #FFFDF8, the sheets. Muted fill
  #F1EAD9, the day plate and selected panels. Hairline #E7DDCB.
- Ink #26211A, the text. Secondary text #6E675A.
- Walnut #6E4A2F, the one accent. Hover #57391F, soft wash #F1E6D5,
  deep walnut #3A2A1C.
- Danger #9C3D34, warning #7A5A12. No other status colors.
- Dark theme: page #211A14, surface #2A221A, muted #382F24, text
  #F4EDE0, secondary #B8AC97, primary tan #D9A878, hover #E8BC8C,
  primary ink #3A2A1C, soft wash #3D2F1F.
- The line: quiet bars in hairline, live bars in walnut (tan in dark).
- No violet, no lavender, no purple to blue glow, no rainbow gradient.
  No photos in this wave.

## Type

- Fraunces Variable for display: the day plate date, page and section
  headings, the brand name, calendar dates. Self hosted woff2.
- Archivo Variable for the interface and body, self hosted woff2.
- Weights 400 to 600, no weight above 600. No negative tracking.
  All numerals use tabular figures. Body measure capped at 68ch.
- The weekday is a small caps Archivo label in walnut, on its own line
  above the date. No script font anywhere.

## Shape

- Panels 18px, groups 12px, controls 10px, pills 999px for status tags
  only. Buttons and nav items are 10px controls, not pills. Inset
  radii subtract the parent border. One line style, one shadow style,
  Lucide icons at 16px, stroke 1.5, stroke 2 beside semibold labels.
- Texture is paper: a flat warm tint on the plate headers, nothing else.
- The call line bars are 3px wide with 2px rounded ends. The film line
  is a 2px walnut stroke with a 14px rider dot.

## Space

- Airy and slow. The day list is one ledger with a time rail down the
  side. Sections keep their order and their room. The call line sits
  on top of the schedule section as a strip with its own caption.

## Movement personality

Warm and responsive. Two easing curves, both from Emil: ease-out
cubic-bezier(0.23, 1, 0.32, 1) for entrances and hovers, ease-in-out
cubic-bezier(0.77, 0, 0.175, 1) for the wave settling back. Press
scale(0.97) over 100 to 160ms. Hover 140ms, gated behind hover and
fine pointer. Page fade 180ms, toast in 200ms and out 160ms,
distribution bars 300ms, transcript turns 180ms, wave settle 240ms.
No 3D spin anywhere. Reduced motion switches every animation off,
and the base styles are the settled state.

## The Signature Moment

The CallLine. On the front desk it plots today as 48 half hour bars
on a quiet hairline, and the next booking stands tallest. On a live
call the same line wakes: the bars rise and fall in walnut while the
caller is on the line, in four phase variants so the wave reads as
one voice, and when the call ends the bars settle back to the quiet
line over 240ms. That settle is the dealt moment. The supporting
moment is the current appointment slot washed in soft walnut with a
walnut time and a Next mark. Nothing else moves for show.

## The Scroll Film

At the bottom of the front desk, one continuous walnut line draws
itself as the page scrolls, a rider dot rides it, and three steps
light up one at a time: The phone rings, A time is offered, Booked
in. Vanilla JavaScript and SVG only, no Three.js, no GSAP. The film
is 300svh tall with a sticky stage. The active step shows its heading
in ink with a filled walnut number; the resting steps keep their
headings in secondary text with hollow numbers, so every step stays
readable at 4.5:1 or better. With reduced motion the film rests fully
drawn with all steps shown. The copy is the same copy the DeskOrb
film carried, word for word.

## Step 4. Check against the ledger

Read against ~/workspace/design-ledger.md. The walnut accent family
is new: it is not one of the five reds, not teal, rose, plum or
oxblood. Fraunces is unused anywhere. The 18/12/10 corner set is
unused. Warm and responsive is unused. The hero, the call line over
a day plate and ledger, belongs to this project alone. No other row
matches this sheet on 2 or more of the five checked fields. The
ledger row for this project is updated to this wave.

## Contrast, measured

From scripts/contrast-desk.mjs, exit 0. Every text pair is 4.5:1 or
better. The tightest pair is secondary text on a selected panel,
4.54:1 light.

| Use | Light | Dark | Minimum |
| --- | ---: | ---: | ---: |
| Body text on canvas | 14.71:1 | 14.75:1 | 4.5:1 |
| Body text on panel | 15.71:1 | 13.44:1 | 4.5:1 |
| Body text on selected panel | 12.94:1 | 11.10:1 | 4.5:1 |
| Secondary text on canvas | 5.16:1 | 7.68:1 | 4.5:1 |
| Secondary text on panel | 5.51:1 | 6.99:1 | 4.5:1 |
| Secondary text on muted fill | 4.67:1 | 5.87:1 | 4.5:1 |
| Secondary text on selected panel | 4.54:1 | 5.78:1 | 4.5:1 |
| Primary link on panel | 7.70:1 | 7.32:1 | 4.5:1 |
| Primary link on selected panel | 6.34:1 | 6.05:1 | 4.5:1 |
| Primary button label | 7.70:1 | 6.43:1 | 4.5:1 |
| Hovered primary button label | 10.28:1 | 7.86:1 | 4.5:1 |
| Control boundary on canvas | 3.63:1 | 4.36:1 | 3:1 |
| Control boundary on panel | 3.87:1 | 3.97:1 | 3:1 |
| Focus ring on canvas | 7.21:1 | 8.03:1 | 3:1 |
| Schedule timezone accent | 7.21:1 | 8.03:1 | 4.5:1 |
| Positive status | 6.34:1 | 6.05:1 | 4.5:1 |
| Caution status | 5.50:1 | 8.12:1 | 4.5:1 |
| Urgent status | 5.62:1 | 7.41:1 | 4.5:1 |
| Inline error on panel | 6.60:1 | 8.06:1 | 4.5:1 |
| Destructive button label | 6.71:1 | 7.41:1 | 4.5:1 |
| Chart bar on track | 6.53:1 | 6.14:1 | 3:1 |
| Rail label | 15.71:1 | 13.44:1 | 4.5:1 |
| Rail secondary label | 5.51:1 | 6.99:1 | 4.5:1 |
| Selected rail icon | 6.34:1 | 6.05:1 | 3:1 |
| Call console and counter text | 13.32:1 | 12.75:1 | 4.5:1 |
| Call console secondary text | 4.67:1 | 6.64:1 | 4.5:1 |
| Call console signal | 6.53:1 | 6.95:1 | 3:1 |

Day plate pairs, measured on the rendered plate: walnut weekday on
the plate 6.53:1 light and 6.95:1 dark, serif ink on the plate
13.32:1 light and 12.75:1 dark, secondary text on the plate 4.67:1
light and 6.64:1 dark, walnut link on the plate 6.53:1 light. The
quiet line bars are decorative, 1.12:1 light and 1.33:1 dark on the
plate, and carry no text. The live line bars are walnut on the page,
7.21:1 light and 8.03:1 dark.

## Words

Plain human words only. Headings stay as the page names because the
verify script waits for them exactly, and the copy already passed
wave 6 with no exclamation marks, no em dashes, and no hype words.
No word was changed in wave 11.

## What wave 11 changed

- The morning desk becomes the switchboard line: warm paper, walnut
  ink, one line with the day on it.
- Fraunces replaces Newsreader for display; Archivo replaces Sora
  for the interface. Pinyon Script and the cosmos sprig are gone.
  The weekday is a small caps walnut label, not script.
- DeskOrb and MorningLines are deleted. The morning light wash is
  gone from the plate headers and the live call header.
- The CallLine replaces the orb: 48 half hour bars on the front desk,
  a live wave on the call screen that settles when the call ends.
- The CallLineFilm replaces the DeskOrb film: a vanilla scroll film
  with a rider dot and three steps, same copy, readable at rest.
- Corners move from 16/12/8 to 18/12/10. Buttons and nav items are
  10px controls, not pills.
- The day plate and ledger keep their split, and the divider between
  them is the plate tint itself, no side border.
- GSAP and Three.js are gone from the frontend. The bundle drops
  from about 656 kB to about 251 kB.
- Impeccable found a side tab divider and low contrast resting film
  steps; both were fixed. The cream page background finding is
  waived: the warm paper is a deliberate choice for this project,
  recorded here and in the ledger, not a reflex default. The live
  call column finding is waived: at a 1440 by 1000 viewport both
  columns fit, 44 percent and 67 percent, and the 151 percent
  reading came from the scanner resizing the viewport to 443px tall.
