# The switchboard line

Reception staff work from the clinic day's appointments, then check phone activity and transcripts.

## Master

The core palette is warm paper `#faf5ec`, surface `#fffdf8`, muted fill `#f1ead9`, hairline `#e7ddcb`, ink `#26211a`, secondary `#6e675a`, and walnut `#6e4a2f`. Use walnut for the primary action, the today marker, the call line and the film line only. Red and amber express named failure, urgency, or destructive states. Warm browns in both themes; the dark theme warms the same ramp instead of reversing it. The CSS variables in `frontend/src/tokens.css` supply the theme values.

Use Fraunces for display and Archivo for the interface and body, both self-hosted. Set headings at 1.1 line height, body at 1.5, and tabular numbers for times and counts. Keep reading measure at 68 characters. Use Lucide, with 1.5px strokes beside regular text and 2px beside controls. Two easing curves: ease-out cubic-bezier(0.23, 1, 0.32, 1) for entrances and hovers, ease-in-out cubic-bezier(0.77, 0, 0.175, 1) for the wave settling back.

Use a 4px unit. Keep related items 4 to 12px apart and major groups at least 24px apart. Use 10px controls, 12px control groups, 18px sheets and pill status labels. Insets subtract the parent border. Borders define structure. Dialogs and toasts can use elevation. Give touch controls 44px targets and show focus immediately. Keep frequent interactions still. Use the existing short button feedback and reduced-motion fallback.

## Overrides

- Front desk gives the appointment ledger the broad column. Call totals use the narrow column. Recent calls and distributions follow. The day plate carries the date in large Fraunces with the weekday as a small caps walnut label above it; the plate tint itself divides the plate from the ledger below, with no side border. A call line strip sits on top of the schedule section, plotting today as 48 half hour bars with the next booking tallest. "How callers felt" is a ranked list, not a second bar chart. The scroll film sits at the bottom of the page: one walnut line draws itself as the page scrolls, a rider dot rides it, and three steps light up one at a time.
- Appointments uses a warm tint heading for the selected day, a 14-day strip above it, and the existing list view for status filtering.
- Calls pairs the searchable register with its transcript. Narrow viewports use the existing URL-selected transcript page.
- Settings groups appearance, clinic details and connection in one sheet.
- Live call and the fallback route use the shared chrome and tokens. The live call conversation header carries a tall call line that wakes while a call is on the line and settles back to the quiet line when the call ends.

On phones the navigation remains visible, the ledger stacks in reading order, and the date strip wraps. Cap and center the shell at 1504px.
