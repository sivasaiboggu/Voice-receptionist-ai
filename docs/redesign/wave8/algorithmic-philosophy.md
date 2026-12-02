# Algorithmic philosophy: Morning Lines

Movement name: Morning Lines.

The clinic front desk on a bright morning is the world. Before the
first patient arrives, light comes in low across the day's list and
the paper is still blank. This piece is that light, drawn as lines.

## Philosophy

A day at the desk is a slow current. Calls arrive one at a time,
each one bends the day a little, and by evening the list reads as
one continuous line from the first call to the last. The algorithm
draws that current: hundreds of thin lines that start at the left
edge of the band, where the morning starts, and flow across it,
bending gently as they go, never crossing in anger, never shouting.
The flow field is built from layered sine waves, a meticulously
crafted balance where every bend was tuned so the lines feel like
light across paper rather than like a chart. The result is the
product of deep computational expertise, refined through countless
iterations until the movement reads as calm on first sight. In the
rework the field gains a sun: a point at the top right of the band,
and lines near it bend around it, circling the morning sun the way
light bends around the sprig on the plate, while lines further
away keep flowing east.

Each line is born at a seeded point and follows the field until it
reaches the edge of the plate or runs out of length. Lines near each
other share the same bend, so the field reads as one weather system
instead of many stray marks. Colour comes from the desk itself:
clinic teal for most lines, leaf sage for the quiet ones, warm gold
for the few that catch the morning light. The palette never leaves
the Look Sheet, so the artwork always belongs to this desk.

Time moves slowly. The field drifts at a fraction of a degree per
second, so a visitor who watches sees the lines breathe rather than
race. On a phone the field thins out: fewer lines, same calm. When
the plate scrolls off screen the drawing pauses, and when the
visitor asks for reduced motion the field stops entirely and rests
as a single still drawing. The base state is the settled state.

## The quiet reference

The conceptual seed is the day's list itself. A receptionist's day
is not a set of separate appointments; it is one line of people,
each one handing the day to the next. The lines in the field hand
off the same way: each line ends where another begins, and the
whole plate reads as one morning. Someone who has worked a front
desk feels that handoff without being told. Everyone else just sees
calm lines in morning light.

## Parameters

- Seed: 20261202, the morning this round was built. The same seed
  always draws the same lines. Kept in the rework: the seed stays,
  the geometry changed around it.
- Speed: 0.6, slow. Range 0.2 to 2.
- Line count: 96 on a wide band, halved on a phone. Range 24 to
  160. Raised from 72 in the rework because the band is taller now.
- Colour: teal, sage, warm light, or mixed. Default mixed, mostly
  teal with sage and warm gold lines among them.

## Craft

The implementation is vanilla canvas in the repo's own stack, no
extra art library: a seeded mulberry32 generator, a sine flow
field with a radial bend around the sun point at the top right of
the band, pointer bend so lines lean away from the cursor, and a
single requestAnimationFrame loop that stops when the band is off
screen or motion is reduced. Every parameter is live in the small
Morning lines control on the morning band, and the chosen seed is
embedded as the default, so the hero always opens on the same
drawing.
