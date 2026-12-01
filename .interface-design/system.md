# Clinic ledger

Reception staff work from the clinic day’s appointments, then check phone activity and transcripts.

## Master

The core palette is ink `#23211e`, muted `#6f6a61`, paper `#fcfaf6`, surface `#ffffff`, tint `#f0efe8`, rule `#e8e2d6`, and clinic teal `#0f766e`. Use teal for the primary action and the today marker only. Red and amber express named failure, urgency, or destructive states. Warm greys in both themes; the dark theme warms the same ramp instead of reversing it. The CSS variables in `frontend/src/tokens.css` supply the theme values.

Use Sora for all roles, with Newsreader as the display face for the day plate date only and Pinyon Script for the weekday word inside it, both self-hosted. Set headings at 1.1 line height, body at 1.5, and tabular numbers for times and counts. Keep reading measure at 68 characters. Use Lucide, with 1.5px strokes beside regular text and 2px beside controls. One easing curve, cubic-bezier(0.22, 1, 0.36, 1), for all motion.

Use a 4px unit. Keep related items 4 to 12px apart and major groups at least 24px apart. Use 8px controls, 12px control groups, 16px sheets and pill status labels. Insets subtract the parent border. Borders define structure. Dialogs and toasts can use elevation. Give touch controls 44px targets and show focus immediately. Keep frequent interactions still. Use the existing short button feedback and reduced-motion fallback.

## Overrides

- Front desk gives the appointment ledger the broad column. Call totals use the narrow column. Recent calls and distributions follow. The day plate carries the date in large serif with the weekday in script and a small code-drawn cosmos sprig at its top right; the sprig hides below 40rem. "How callers felt" is a ranked list, not a second bar chart.
- Appointments uses a warm tint heading for the selected day, a 14-day strip above it, and the existing list view for status filtering.
- Calls pairs the searchable register with its transcript. Narrow viewports use the existing URL-selected transcript page.
- Settings groups appearance, clinic details and connection in one sheet.
- Live call and the fallback route use the shared chrome and tokens.

On phones the navigation remains visible, the ledger stacks in reading order, and the date strip wraps. Cap and center the shell at 1504px.
