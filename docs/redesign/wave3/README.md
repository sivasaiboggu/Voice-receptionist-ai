# Wave 3 redesign: Voice Receptionist, clinic day-book

Wave 3 applied 1 Dec 2026 on main at ab91777. A tightening pass plus purposeful motion, not a restart: waves 1 and 2 already built the day-book identity, so this wave added the motion table below, the toast exit and dialog close states, the typing indicator, the theme-switch guard and the selection color, and verified everything against the detectors, tests and renders listed in Actuals.

## Identity seed, in one line

A clinic day-book: clinical white paper, teal ink, tabular numerals, an appointment ledger with a time rail, a gentle highlight on the current slot only, print-like receipt styling for bookings.

## What waves 1 and 2 already built

Main at ab91777 already carries the day-book direction: clinical white `#edf2f0` page, teal ink `#155b47`, Source Sans 3 Variable, tabular numerals everywhere, a register of appointment rows with a time rail, a dark green ledger heading plate, receipt-like booking dialog, dark mode tokens, visible focus rings, 44px targets, reduced-motion handling. Wave 3 does not restart that. It tightens it into an identity no other of Siva's 11 projects shares, and adds real purposeful motion on every screen.

## Palette, exact colors

One accent hue only: teal. One grey family: the cool green-grey ramp already in `tokens.css`. No second accent, no gradients, no glow.

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| Page | `#edf2f0` | `#182521` | Day-book paper |
| Surface | `#ffffff` | `#22302a` | Sheets and panels |
| Muted | `#e3ebe7` | `#2a3933` | Quiet fills, skeleton rows |
| Ink | `#182521` | `#edf2f0` | Body text |
| Secondary | `#53635e` | `#cbd7d2` | Captions, metadata |
| Border | `#cbd7d2` | `#3b4944` | Rules between ledger rows |
| Primary | `#155b47` | `#9bd3c3` | The one action color |
| Primary hover | `#104b3b` | `#c1e4da` | Hover on the primary action |
| Primary soft | `#e2efeb` | `#294842` | Current slot highlight, selected row |
| Ledger plate | `#124a3a` | `#124a3a` | Dark green ledger heading, both themes |
| Desk ink | `#edf2f0` | `#edf2f0` | Text on the ledger plate |
| Danger | `#9d3534` | `#f6b9b4` | Cancel, escalated, high urgency |
| Warning | `#76531b` | `#ebce95` | Medium urgency |
| Chart | `#397c6d` | `#9bd3c3` | Distribution bars |

Status meaning never rides on color alone: every status carries a text label and, where it fits, a Lucide icon. Danger and warning keep their existing soft backgrounds.

## Typeface

One family: Source Sans 3 Variable, already self-hosted as woff2 with `font-display: swap`. No display face, no second family. Hierarchy comes from size and weight only.

Type scale (tokens already in `tokens.css`, keep them, do not add sizes):

| Role | Size | Weight | Use |
| --- | --- | --- | --- |
| Title | clamp 2rem to 3rem | 680 | Page heading, one per screen |
| Ledger | clamp 1.75rem to 2.75rem | 680 | Ledger heading date line |
| Figure | clamp 1.75rem to 2.5rem | 650 | Call and appointment counts |
| Total | clamp 2.75rem to 4rem | 650 | Calls answered today |
| Section | clamp 1.25rem to 1.5rem | 680 | Section headings |
| Subhead | 1.125rem | 680 | Card titles |
| Intro | clamp 1rem to 1.125rem | 400 | Page heading description |
| Body | 1rem | 400 | Body copy, line-height 1.5 |
| Label | 0.9375rem | 650 | Field labels |
| Small | 0.875rem | 400 | Metadata |
| Data | 0.8125rem | 400 | Times, counts, tabular numerals |
| Caption | 0.75rem | 400 | Smallest metadata |

All numerals use `font-variant-numeric: tabular-nums` (already on `body`). Times, counts and prices never shift the layout when they change. Headings use `text-wrap: balance`, body copy `text-wrap: pretty`, measure capped at 68ch.

## Layout language

- Shell: left rail 224px (176px under 64rem, top bar under 53rem), content max 1320px, gutters clamp 20px to 48px. One container width, one column gap below the hero, no centred heading groups.
- Sheets: one radius scale only. Panels 16px, groups 12px, controls 8px, pills 999px. Concentric radii: an inset element inside a 16px panel uses 15px. No card inside a card.
- Rules, not shadows: ledger rows separated by 1px rules in `--border`. One shadow exists, the dialog scrim shadow `--depth-notice`, used for the booking dialog and toasts only. No other shadows, no glass, no glow.
- The ledger: appointment rows are a register. Time rail on the left (64px, tabular, 650 weight), patient and service in the middle, phone and actions on the right. The current slot only gets the soft teal wash plus a "Next" mark. No other row is highlighted. Selected rows in the call log get the same wash plus a 3px teal left edge.
- The ledger heading plate: dark green `#124a3a`, white ink, the date set large, the count and timezone in a muted strip below it. This plate is the signature element, used on Overview and on the selected day in Appointments, nowhere else.
- Receipt styling for bookings: the booking dialog keeps a plain paper form, fields in two columns on desktop, one column on mobile, slot chips as a grid of 44px targets. The confirmation toast and the booked row read like a receipt line: time, name, service, status badge.
- Icons: Lucide only, 1.5px stroke beside regular text, 2px beside semibold labels. One icon set, no emoji anywhere, no decorative symbols.
- Buttons: one primary style (filled teal), one outline, one ghost, one destructive. One label per action across the whole app ("Book appointment", "Cancel appointment", "Keep appointment", "Run scenario", "End call"). Destructive actions confirm first and keep an undo path where the API allows it.

## Motion and animation plan

Every animation answers a state change. Nothing decorative-only, nothing that moves because the page scrolled, no staggered entrances, no shimmer, no floating elements. All motion uses `transform` and `opacity` only, never `width`, `height`, `top` or `left`, never `transition: all`. Easing is `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` for entering and exiting, ease-in-out only for on-screen movement. `prefers-reduced-motion: reduce` kills every animation and shows content at rest; the existing global reduced-motion block stays and every new animation gets a fallback.

| Moment | Animation | Duration | Purpose |
| --- | --- | --- | --- |
| Button press | `scale(0.97)` on `:active` | 100 to 160ms | Confirms the press landed |
| Button and link hover | Background color only | 140ms ease-out | Shows what is interactive |
| Row hover | Background to `--primary-soft` | 140ms ease-out | Shows the row is a link |
| Current slot change | Soft wash fades in on the new row | 200ms ease-out | Shows which slot is next now |
| Toast in and out | Slide up 8px plus fade, same direction both ways | 200ms ease-out in, 160ms out | Spatial consistency for dismiss |
| Dialog open | Fade plus `scale(0.98)` from centre | 200ms ease-out | Modal enters from its trigger context |
| Dialog close | Fade plus `scale(0.98)` | 160ms ease-out | Softer exit than enter |
| Loading rows | Static skeleton bars matching the final layout | None | Loading state matches the loaded layout, no shimmer |
| Distribution bars | `scaleX` from 0 to value, origin left | 300ms ease-out, once on load | Shows the share, not decoration |
| Call progress bar | `scaleX` to the current step | 300ms ease-out | Shows progress through the call |
| Progress step complete | Check icon cross-fades in, scale 0.25 to 1, blur 4px to 0 | 200ms ease-out | State indication |
| Transcript turn arrives | Fade plus `translateY(4px)` | 180ms ease-out | New turn is visible as it lands |
| Typing indicator | Three dots, opacity pulse only | 1.2s linear loop | Shows the receptionist is replying |
| Live signal icon | Opacity 0.75 to 1 when active | 200ms ease-out | Line state, not decoration |
| Slot select | Chip fills teal, label turns white | 140ms ease-out | Shows the chosen time |
| Calendar day select | Day cell fills teal | 140ms ease-out | Shows the open day |
| View switch list/calendar | Content cross-fades | 180ms ease-out | Shows the view changed |
| Filter result count | Number updates in place, tabular | None | Count changes without layout shift |
| Focus ring | Appears instantly, 2px teal, 3px offset | 0ms | Keyboard users see focus at once |

No animation runs on page load except the distribution bars and progress bar, which render the data itself. No animation repeats. Anything moving past 5 seconds gets a pause control; nothing here should need one. All interactive motion is interruptible: transitions, not keyframes, for anything triggered by the user.

## Detail states, every screen

Screens: Front desk (Overview), Calls, Appointments (list and calendar), Live call, Settings, 404.

- Empty: each empty state says what the place is and what to do next, with one action. "Nothing booked today. New bookings for today will appear here." "No calls yet. Run a practice call." No sparkle, no joke copy.
- Error: load errors name the screen and offer retry in place ("Could not load the front desk", retry button). Field errors sit under the field, focus moves to the first invalid field, `aria-invalid` and `aria-describedby` set. Toast errors name the fix ("Could not cancel the appointment. Try again in a moment.").
- Loading: skeleton rows match the final layout (three bars, widths 90, 72, 52 percent). The booking dialog shows "Opening booking…" as plain status text. No spinner that spins for its own sake; the typing indicator is the only loop, and it means a reply is coming.
- Forms: every input has a visible label, `autocomplete` and a meaningful `name`, correct `type` and `inputmode`, 16px text on mobile so iOS does not zoom, placeholders show an example pattern only. Submit stays enabled until the request starts, then shows its label with a spinner and disables. Paste is never blocked.
- Tables and registers: rows wrap, long names break with `overflow-wrap: anywhere`, flex children get `min-width: 0`, truncation keeps the full value reachable. Numbers right-align in their column and stay tabular.
- Buttons: 44px minimum height (40px on fine pointers), 8px or more between adjacent controls, hover and focus states more prominent than rest, disabled at 0.63 opacity with no hover. Icon-only buttons carry `aria-label`.
- Focus: `:focus-visible` ring on every interactive element, instant, 2px teal with 3px offset. Skip link first in tab order. Modals trap focus and return it to the trigger on close.
- Toasts: bottom right on desktop, full width with safe-area insets on mobile, `role="status"` for success, `role="alert"` for errors, dismiss button 44px, action toasts stay until dismissed.
- Live call: scenario radio cards show the selected state with the soft teal fill. The progress list marks the current step with `aria-current="step"` and a filled ring. The transcript is a `role="log"`, auto-scrolls to the newest turn, and the composer focuses when an interactive call starts on desktop only. The SMS preview shows real character and segment counts from the actual draft text. The result section appears only after a real call ends.
- Settings: rows split label and control, theme choice is a radio group with visible selection, connection details are plain definition rows. No invented values; every value shown comes from the health endpoint or the build.
- 404: "Page not found. Check the address or go back to the front desk." with one link home.
- Mobile 390px: one column, full-width buttons, rail becomes a top bar with five icon tabs, calendar becomes 4 columns under 23rem, transcript speaker labels stack above the text, toasts sit above the safe area. No horizontal scroll at 320px, no content under a fixed bar.

## Copy rules

Plain human words, sentence case, active voice, second person where the reader is addressed. Buttons start with a verb naming the exact action. No banned words: seamless, supercharge, elevate, unlock, revolutionize, easy, simple, quick, just, really, very. No "AI-powered" headline, no invented stats, no fake testimonials. Numbers come from the API only.

## Rules applied, and rules not applied

Applied strictly: design playbook workflow and slop checklist; skills-rules sections 1 to 16, including Uizze slop counts, Anthropic frontend-design, Hallmark floor, boraoztunc better-* rules, UI UX Pro Max pre-delivery checklist, Taste house rules, Emil animation framework, Vercel web and writing guidelines, BenjaminUIX additions, Dionis additions, Unslop Anything 33 rules. Impeccable `detect` and `critique` on every screen, P0 and P1 findings cleared. Interface-design `design-review` on each screen.

Not applied, with reason:

- scroll-world: paid backends, needs Siva's approval and budget. Not run.
- ThinkUI: needs Siva's account key. Not connected.
- Stitch MCP: not configured. Not used.
- Uizze $9 reference library: not bought, Siva's call. Only the free anti-ui-slop skill was used.
- Taste shader and WebGL moments: this is a service app, not a tech showcase. Taste rules say services get photo- and type-led moments and zero WebGL. No shader, no scene.
- Hallmark hero rules about a 7-word headline and 1280x800 fold: this is an Operate-mode app, not a landing page. The front desk heading is one sentence and one action, which keeps the intent while fitting the app.

## Logic

Logic stays intact. Sunday hours conflict is Siva's decision and is left as is: docs say Sunday 10:00 to 14:00 emergencies only, booking code allows ordinary Sunday appointments. No knowledge-base screen is invented. Any logic defect found during the pass gets a regression test that fails on the base before the fix lands.

## Actuals (filled in after the build)

- Base head: ab91777 (verified after clone).
- New head: 280911a4c405cbd5bb1b913474610526c193a512, verified live via the GitHub connector ("Polish the front desk with motion that follows state changes", 1 Dec 2026 06:46:32 UTC).
- Tests: backend 141 passed, 3 skipped; frontend 1 passed. Full suite green. One failure appeared mid-pass and was fixed in the work, not the test: the typing dots first used `animation-delay` for a wave effect, which tripped the copy guard `test_no_staggered_entrances`. The delays were removed, the dots now pulse in sync, and the suite is green.
- Impeccable detect on `frontend/src`: 0 findings. The rendered-page check (`detect` on a URL) could not run on this VM: this Chrome build blocks DevTools-initiated navigation to localhost, so no browser can open the dev server that way. The rendered page was checked instead with axe plus an overflow audit (below).
- Unslop detector (33 rules, `--platform web`): 1 minor finding, rule `status-dot` on the typing dots, reviewed and kept. The rule itself says to keep dots that show a real status with a text label: these three dots sit beside the words "Waiting for the receptionist", use the text color rather than a status color, pulse only while a reply is genuinely being produced, and stop when the reply lands. Nothing else flagged.
- Slop counts per screen, all six screens: distinct accent hues 1 (teal), corner radii outside the scale 0, emoji 0, gradients 0, glass effects 0, different labels for the same action 0, raw hex in components 0, `transition: all` 0.
- Axe plus overflow audit: 64 states (6 screens plus calendar, booking dialog and call detail, at 1440/390/768/320, light and dark), 0 states with a finding. Full results in `docs/redesign/wave3/screenshots/axe-and-overflow.json` (local only).
- Screenshots (local only, under `docs/redesign/wave3/screenshots/`): 17 PNGs, every screen at 1440 and 390 in light, overview and live call also at 1440 dark, plus the calendar view, the booking dialog and a completed live call at 1440. Layout did not change in this wave (motion only, plus the typing indicator text), so no before shots were taken; the one visible copy change is the typing line, which now reads "Waiting for the receptionist" followed by three pulsing dots instead of ending in an ellipsis.
- What changed in code: `frontend/src/index.css` (enter states via `@starting-style`, hover and selection transitions, toast and dialog states, typing dots, `::selection` in the palette), `frontend/src/lib/useToast.ts` and `frontend/src/components/ui/toast.tsx` (160 ms exit state before removal), `frontend/src/components/BookingDialog.tsx` (160 ms close state before unmount), `frontend/src/components/ThemeProvider.tsx` (transitions held off for one frame on theme switch so the page snaps instead of smearing), `frontend/src/pages/LiveCall.tsx` (typing dots) and `frontend/src/pages/Appointments.tsx` (toast leaving state). `frontend/tsconfig.app.tsbuildinfo` was regenerated by the build; the committed copy still listed components deleted before waves 1 and 2 and missed the current ones.
- Rules not applied, beyond the list above: the Hallmark CSS stamp (rule 15) is for Hallmark-authored files; this wave refines an existing design rather than running a Hallmark redesign, so no stamp was added. The craft floor refuses a bar down one side of a rounded box, but the pinned brief keeps the 3px teal left edge on the selected call row, and a pinned brief wins over that default, so the edge stays.
- Sunday hours: unchanged, Siva's decision. No logic defect was found, so no regression test was added for logic.
