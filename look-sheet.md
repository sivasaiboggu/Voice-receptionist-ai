# Look Sheet: voice-receptionist-ai

Signature Studio, wave 7. This file is the design authority for this
project. Everything in the interface obeys it.

## Signature Idea

This product feels like a clinic front desk on a bright morning, so
everything looks and moves like warm paper, soft charcoal ink and slow
morning light across the day's list.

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

Three ideas were considered. The morning desk won because a stranger
could draw it: paper, ink, one teal, light across the list. The other
two, a call centre console and a plain calendar, could belong to any
product, so they were thrown away.

## Color

- Paper #FCFAF6, the page.
- Ink #23211E, the text.
- Clinic teal #0F766E, the one accent. Hover #0B5E57, soft wash #E3F0EE.
- Bloom rose #8A4A3E, used only for the script weekday and the cosmos
  blooms on the day plate. Dark theme #D69A8A.
- Leaf sage #5F6F4E, used only for the cosmos stems and leaves. Dark
  theme #9AA98A.
- Morning light rgb(255 238 196 / .55) in light, rgb(255 214 140 / .16)
  in dark. Decorative only, inside the plate headers.
- Muted text #6F6A61, hairline #E8E2D6, tint #F0EFE8, danger #9C3D34,
  warning #7A5A12. Dark theme warms the same ramp.
- No violet, no lavender, no purple to blue glow, no rainbow gradient.
  The morning light is one warm radial wash, not a gradient fill.

## Type

- Sora Variable for the interface, self hosted woff2.
- Newsreader Variable for the day plate date only.
- Pinyon Script for the weekday word only, set on its own line above
  the date so the script reads as a display word, not a flourish.
- Weights 400 to 600, no weight above 600. No negative tracking.
  All numerals use tabular figures. Body measure capped at 68ch.

## Shape

- Panels 16px, groups 12px, controls 8px, pills 999px, inset 15px.
  Nested radii add up. One line style, one shadow style, Lucide icons
  at 16px, stroke 1.5, stroke 2 beside semibold labels.
- Texture is paper: a flat warm tint on the plate headers, nothing else.

## Space

- Airy and slow. The day list is one ledger with a time rail down the
  side. Sections keep their order and their room.

## Movement personality

Calm and precise. Exactly one easing curve in the project:
cubic-bezier(0.22, 1, 0.36, 1). Hover 140ms, press 100 to 160ms,
menus and dialogs 160 to 220ms, page fade 180ms, toast in 200ms and
out 160ms, distribution bars 300ms, transcript turns 180ms, morning
light 2400ms once with a 150ms delay. Reduced motion switches every
animation off, and the base styles are the settled state.

## The Signature Moment

The day plate on the front desk: a large serif date, the weekday in
script on its own line above it, and a code drawn cosmos sprig in the
corner. Slow morning light drifts across the plate once, from the left,
and settles by the sprig. The same light settles in the conversation
header on the live call screen, by the line signal, because that header
is the same kind of plate. That is the same moment carried, not a
second moment. The supporting moment is the current appointment slot
washed in soft teal with a teal time and a Next mark. Nothing else
moves for show.

## Step 4. Check against the ledger

Read against ~/workspace/design-ledger.md. The teal accent family is
shared with secureflow only, and secureflow differs on font, corners,
movement and hero. Calm and precise is shared with atlas, resumefit
and leo, and each differs on accent, headline font, corners and hero.
Sora, the 16/12/8/999 corner set, and the day plate hero belong to
this project alone. No other row matches this sheet on 2 or more of
the five checked fields. The ledger row for this project already
records this idea, so no new row is needed.

## Contrast, measured

From scripts/contrast-desk.mjs, exit 0. Every text pair is 4.5:1 or
better. The three rail rows in that script were corrected in wave 7:
they measured a dark desk rail that this design does not have, so they
now measure the rail as built, foreground and secondary text on the
surface, and the selected icon in teal on its soft fill.

| Use | Light | Dark | Minimum |
| --- | ---: | ---: | ---: |
| Body text on canvas | 15.40:1 | 15.24:1 | 4.5:1 |
| Body text on panel | 16.06:1 | 13.88:1 | 4.5:1 |
| Body text on selected panel | 13.74:1 | 10.36:1 | 4.5:1 |
| Secondary text on canvas | 5.15:1 | 7.48:1 | 4.5:1 |
| Secondary text on panel | 5.37:1 | 6.81:1 | 4.5:1 |
| Secondary text on muted fill | 4.66:1 | 5.87:1 | 4.5:1 |
| Secondary text on selected panel | 4.59:1 | 5.09:1 | 4.5:1 |
| Primary link on panel | 5.47:1 | 10.57:1 | 4.5:1 |
| Primary link on selected panel | 4.68:1 | 7.90:1 | 4.5:1 |
| Primary button label | 5.47:1 | 9.90:1 | 4.5:1 |
| Hovered primary button label | 7.63:1 | 11.62:1 | 4.5:1 |
| Control boundary on canvas | 3.60:1 | 4.58:1 | 3:1 |
| Control boundary on panel | 3.75:1 | 4.17:1 | 3:1 |
| Focus ring on canvas | 5.25:1 | 11.61:1 | 3:1 |
| Schedule timezone accent | 5.25:1 | 11.61:1 | 4.5:1 |
| Positive status | 4.68:1 | 7.90:1 | 4.5:1 |
| Caution status | 5.50:1 | 8.12:1 | 4.5:1 |
| Urgent status | 5.62:1 | 7.41:1 | 4.5:1 |
| Inline error on panel | 6.71:1 | 8.05:1 | 4.5:1 |
| Destructive button label | 6.71:1 | 7.41:1 | 4.5:1 |
| Chart bar on track | 4.75:1 | 9.12:1 | 3:1 |
| Rail label | 16.06:1 | 13.88:1 | 4.5:1 |
| Rail secondary label | 5.37:1 | 6.81:1 | 4.5:1 |
| Selected rail icon | 4.68:1 | 7.90:1 | 3:1 |
| Call console and counter text | 13.93:1 | 12.65:1 | 4.5:1 |
| Call console secondary text | 4.66:1 | 6.21:1 | 4.5:1 |
| Call console signal | 4.75:1 | 9.64:1 | 3:1 |

Day plate pairs, measured on the rendered plate: script bloom on the
plate 5.82:1 light and 6.01:1 dark, serif ink on the plate 13.93:1
light and 12.65:1 dark, secondary text on the plate 4.66:1 light and
6.21:1 dark, teal link on the plate 4.75:1 light.

## Words

Plain human words only. Headings stay as the page names because the
verify script waits for them exactly, and the copy already passed
wave 6 with no exclamation marks, no em dashes, and no hype words.
No word was changed in wave 7.

## What wave 7 changed

- The weekday stands on its own line above the serif date, larger, so
  the script word is a display word.
- The cosmos sprig is larger, 96 by 76, with a fourth bloom and leaf.
- The morning light wash is wider, so the warm corner reads in the
  settled state, and the drift travels further, 56px, so the once only
  movement reads while it runs.
- The live call conversation header carries the same light, settling
  by the line signal.
- The contrast script rail rows now measure the rail as built.
- The small "Practice" label in the top bar no longer breaks across two
  lines on a long weekday at 390px. It stays whole and the date wraps
  instead.
- The browser check script had four labels the interface no longer says.
  It now waits for "Start a practice call", "Retry saving the call",
  "You are booked in" and the second "Cancel appointment".
