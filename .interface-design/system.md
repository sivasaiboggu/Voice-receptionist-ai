# Clinic ledger

Reception staff work from the clinic day’s appointments, then check phone activity and transcripts.

## Master

The core palette is ink `#182521`, slate `#53635e`, canvas `#edf2f0`, paper `#ffffff`, rule `#cbd7d2`, and clinic green `#155b47`. Use green for primary actions and selected dates. Red and amber express named failure, urgency, or destructive states. Use the same green-grey family in both themes. The CSS variables in `frontend/src/tokens.css` supply the theme values.

Use Source Sans 3 for all roles. Set headings at 1.1 line height, body at 1.5, and tabular numbers for times and counts. Keep reading measure at 68 characters. Use Lucide, with 1.5px strokes beside regular text and 2px beside controls.

Use a 4px unit. Keep related items 4 to 12px apart and major groups at least 24px apart. Use 8px controls, 12px control groups, 16px sheets and pill status labels. Insets subtract the parent border. Borders define structure. Dialogs and toasts can use elevation. Give touch controls 44px targets and show focus immediately. Keep frequent interactions still. Use the existing short button feedback and reduced-motion fallback.

## Overrides

- Front desk gives the appointment ledger the broad column. Call totals use the narrow column. Recent calls and distributions follow.
- Appointments uses the clinic-green heading for the selected day, a 14-day strip above it, and the existing list view for status filtering.
- Calls pairs the searchable register with its transcript. Narrow viewports use the existing URL-selected transcript page.
- Settings groups appearance, clinic details and connection in one sheet.
- Live call and the fallback route use the shared chrome and tokens.

On phones the navigation remains visible, the ledger stacks in reading order, and the date strip wraps. Cap and center the shell at 1504px.
