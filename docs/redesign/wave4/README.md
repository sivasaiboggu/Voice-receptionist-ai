# Wave 4 redesign: Voice Receptionist, the reception desk in morning light

Wave 4 applied 1 Dec 2026 on main at 9a60a075 (wave 3 head). A strict redesign from scratch, not a tightening pass: the wave 3 look (clinical white, dark green ledger plate, Source Sans 3) is replaced by the brief's new plan, a reception desk in morning light. Voice Receptionist is a clinic day book: calls come in, appointments get booked, the day fills up in order. The interface should feel like a calm morning at the front desk: warm white, soft teal, the day laid out as a clear list, nothing urgent unless it really is.

## Identity seed, in one line

A reception desk in morning light: warm white paper, soft charcoal ink, one clinic teal as the single accent, Sora, the day as a single clear list with a time rail down the side, each appointment a card with a name, a time and one line about why they are coming. The booking form asks one thing at a time. No decoration, no dashboard clutter.

## Palette, exact colors

One accent hue only: clinic teal. One warm grey family. No second accent, no gradients, no glow, no purple, violet or indigo anywhere, including charts, badges and empty states.

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| Paper | `#FCFAF6` | `#1D1B18` | Page background, warm white / warm dark |
| Surface | `#FFFFFF` | `#26231F` | Sheets and panels |
| Tint | `#F0EFE8` | `#322E28` | Quiet fills, day heading plate |
| Ink | `#23211E` | `#F5F1E8` | Body text |
| Muted | `#6F6A61` | `#B3AA9C` | Secondary text only |
| Hairline | `#E8E2D6` | `#3E3A32` | Rules and card borders |
| Primary teal | `#0F766E` | `#5EEAD4` | The one action color |
| Primary hover | `#0B5E57` | `#99F6E4` | Hover on the primary action |
| Primary soft | `#E3F0EE` | `#123F3A` | Current slot highlight, selected row |
| Day plate | `#F0EFE8` | `#2E2A24` | Day heading plate, both themes |
| Danger | `#9C3D34` | `#F0A8A0` | Cancel, passed to the clinic, high urgency |
| Warning | `#7A5A12` | `#E8C87A` | Medium urgency |
| Chart | `#0F766E` | `#5EEAD4` | Distribution bars |

Status meaning never rides on color alone: every status carries a text label and, where it fits, a Lucide icon. Danger and warning keep their soft backgrounds. The dark theme warms the same ramp instead of reversing the light palette mechanically.

Contrast, measured on the rendered pairs (all pass 4.5:1): ink on paper 15.40, muted on paper 5.15, teal on paper 5.25, teal on tint 4.75, muted on tint 4.66, ink on tint 13.93, white on teal 5.47, white on teal hover 7.63, danger on paper 6.43, warning on paper 6.11, dark ink on dark paper 15.24, dark muted on dark paper 7.48, dark teal on dark paper 11.61, dark teal ink on teal 9.90, dark danger on dark paper 8.85.

## Typeface

One family: Sora Variable, self-hosted as woff2 with `font-display: swap`, weights 100 to 800. No display face, no second family. Hierarchy comes from size and weight only. The type scale is unchanged from wave 3 (title, ledger, figure, total, section, subhead, intro, body, label, small, data, caption, all tokenized). All numerals use `font-variant-numeric: tabular-nums`. Times, counts and prices never shift the layout when they change. Headings use `text-wrap: balance`, body copy `text-wrap: pretty`, measure capped at 68ch.

## Layout language

- Shell: left rail 224px (176px under 64rem, top bar under 53rem), content max 1320px, gutters clamp 20px to 48px. One container width below the shell, one column gap below the heading, no centred heading groups.
- Sheets: one radius scale only. Panels 16px, groups 12px, controls 8px, pills 999px, inset 15px. Concentric radii: an inset element inside a 16px panel uses 15px. No card inside a card. One deliberate 0 radius on the flat progress divider, which is a rule, not a card.
- Rules, not shadows: ledger rows separated by 1px rules in `--border`. One shadow exists, the dialog scrim shadow `--depth-notice`, used for the booking dialog and toasts only. No other shadows, no glass, no glow.
- The day list: appointment rows are a register. Time rail on the left (64px, tabular, 650 weight), patient and service in the middle, phone and actions on the right. The current slot only gets the soft teal wash, a teal time and a "Next" mark. No other row is highlighted. Selected rows in the call log get the same wash plus a 3px teal left edge.
- The day heading plate: warm tint `#F0EFE8`, ink text, the date set large, the count and timezone in a muted strip below it. This plate replaces the wave 3 dark green plate. It is the signature element, used on Overview and on the selected day in Appointments, nowhere else.
- Booking dialog: plain paper form, fields in two columns on desktop, one column on mobile, slot chips as a grid of 44px targets. The confirmation toast and the booked row read like a receipt line: time, name, service, status badge.
- Icons: Lucide only, 1.5px stroke beside regular text, 2px beside semibold labels. One icon set, no emoji anywhere, no decorative symbols.
- Buttons: one primary style (filled teal), one outline, one ghost, one destructive. One label per action across the whole app ("Book appointment", "Cancel appointment", "Keep appointment", "Run scenario", "End call"). Destructive actions confirm first and keep an undo path where the API allows it.

## Theme factory run

The brief pins the palette and the font, so theme-factory was run as a check against its 10 presets plus its custom theme path, not as a free choice. No preset fits a clinic app as is: Forest Canopy has the ivory paper idea (`#FAF9F6`) but a forest green accent and serif headers; Ocean Depths has the teal accent discipline but a navy base; Golden Hour is warm but mustard and terracotta. The custom theme generated from the brief's inputs is "Morning Desk": paper `#FCFAF6`, ink `#23211E`, one clinic teal `#0F766E`, Sora for headings and body. Changes the run produced:

- Pruned 12 unused ramp steps from `tokens.css` and `tokens.json` (teal 200, 300, 500, 850, 900; grey 700, 800, 950; red 200, 900; amber 200, 900). Every remaining step has a job. The dark primary `#5EEAD4` stays as the lightened teal step for dark mode, where the teal ramp itself is too dark to read.
- Font pairing considered and kept as one font: the presets pair a header face with a body face, but the brief pins one strong font, and Sora's 100 to 800 weight range carries the hierarchy. No second face was added.
- The preset discipline of naming a dark anchor color is kept: ink `#23211E` is warm charcoal, never pure black.

## Copy changes

Plain human words, sentence case, active voice, second person where the reader is addressed. Technical and AI content removed from user-facing screens. The full list:

| Screen | Before | After |
| --- | --- | --- |
| Rail | API connected / API unavailable | Connected / Not connected |
| Rail | Demo mode / Demo | Practice mode / Practice |
| Front desk | Front desk activity | Today at the desk |
| Front desk | Escalations, "Handed off to the clinic" | With the clinic, "Passed to the clinic" |
| Front desk | Call outcomes | How calls ended |
| Front desk | Caller sentiment | How callers felt |
| Front desk | Escalated (recent call line) | Passed to the clinic |
| Calls | Escalated (badge) | Passed to the clinic |
| Calls | Escalated only | Passed to the clinic only |
| Calls | Emergency handoff / Human handoff (labels) | Emergency / Asked for a person |
| Appointments | Appointment booked (toast) | You are booked in |
| Appointments | Appointment cancelled (toast) | That visit is cancelled |
| Live call | Greet / Understand / Log call (steps) | Say hello / Find out what they need / Save the call |
| Live call | Call logged / Call logged and escalated (toast) | Call saved / Call saved and passed to the clinic |
| Live call | Call log pending (status) | Call not saved yet |
| Live call | Practice line (number) | Practice number |
| Live call | SMS preview | Text preview |
| Live call | Show stored transcript | Show the full call |
| Live call | "hands off a caller in severe pain" | "passes a caller in severe pain to the clinic" |
| Live call | "Practice calls are available in demo mode." | "Practice calls are available in practice mode." |
| Live call | "The receptionist handed this call off to the clinic." | "The receptionist passed this call to the clinic." |
| Live call | "My name is Demo Patient" (scripted line) | "My name is Sam Patel" |
| Transcript | Speaker "Agent" | Speaker "Receptionist" (parsing still reads `Agent:` from the API) |
| Settings | "Change your theme or check the clinic's API connection." | "Change how the screen looks, or check the connection." |
| Settings | Appearance note "Your theme applies in this browser." | "Applies in this browser only." |
| Settings | API status / API version / Demo / Production | Connection / Version / Practice / Live |

Kept deliberately: "API connection" as the Settings section title, because settings is the one place the brief allows technical terms and the section shows the API version and mode. Error strings that name the API stay, because they name the fix ("Check that the backend is running").

## Motion and animation plan

Motion identity (Corporate archetype, calm amplitude, from motion-design): signature easing is `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` for 80 percent of motion; duration palette is quick 100 to 160ms for press feedback, standard 140 to 220ms for state changes, slow 300ms for data bars; entrance pattern is one fade plus a small rise, always in the same direction. No overshoot, no stagger, transform and opacity only. `prefers-reduced-motion: reduce` switches every animation off and shows content at rest. Every animation answers a state change. Nothing decorative-only, nothing that moves because the page scrolled, no staggered entrances, no shimmer, no floating elements.

| Screen | Animation | Duration | Purpose |
| --- | --- | --- | --- |
| All | Page change fade (`.desk-view`, opacity only) | 180ms ease-out | Shows the view changed when the route changes |
| All | Button press `scale(0.97)` on `:active` | 100 to 160ms | Confirms the press landed |
| All | Button and link hover, background color only | 140ms ease-out | Shows what is interactive |
| All | Toast in and out, slide up 8px plus fade, same direction both ways | 200ms ease-out in, 160ms out | Spatial consistency for dismiss |
| Front desk | Current slot wash fades in, time turns teal | 200ms ease-out | Shows which slot is next now, moving as the day moves (clock ticks every 15s) |
| Front desk | Distribution bars `scaleX` from 0 to value, origin left | 300ms ease-out, once on load | Shows the share, not decoration |
| Calls | Row hover background to `--primary-soft` | 140ms ease-out | Shows the row is a link |
| Calls | Selected row wash plus 3px teal left edge | 140ms ease-out | Shows the open call |
| Appointments | Newly booked row slides in 6px plus fade (`.row-added`, only the booked slot) | 220ms ease-out, once | Shows the booking landed in the list |
| Appointments | Selected day cross-fades when the date changes | 180ms ease-out | Shows the day changed |
| Appointments | Calendar day select, day cell fills teal | 140ms ease-out | Shows the open day |
| Appointments | View switch list/calendar, content cross-fades | 180ms ease-out | Shows the view changed |
| Appointments | Slot select, chip fills teal, label turns white | 140ms ease-out | Shows the chosen time |
| Booking dialog | Dialog open, fade plus `scale(0.98)` from centre | 200ms ease-out | Modal enters from its trigger context |
| Booking dialog | Dialog close, fade plus `scale(0.98)` | 160ms ease-out | Softer exit than enter |
| Booking dialog | Field focus, outline plus soft 3px teal halo, instant | 0ms | Keyboard and pointer users see focus at once, calmly |
| Live call | Transcript turn arrives, fade plus `translateY(4px)` | 180ms ease-out | New turn is visible as it lands |
| Live call | Typing dots, opacity pulse only, `ease-in-out` | 1.2s loop | Shows the receptionist is replying |
| Live call | Call progress bar `scaleX` to the current step | 300ms ease-out | Shows progress through the call |
| Live call | Progress step complete, check icon cross-fades in, scale 0.25 to 1, blur 4px to 0 | 200ms ease-out | State indication |
| Live call | Line signal icon opacity 0.75 to 1 when active | 200ms ease-out | Line state, not decoration |
| Settings | Theme switch holds transitions off for one frame | 0ms | Page snaps to the new theme instead of smearing |
| 404 | Page change fade only | 180ms ease-out | Same as every screen |

No animation runs on page load except the distribution bars and progress bar, which render the data itself. No animation repeats except the typing dots, which mean a reply is coming. All interactive motion is interruptible: transitions, not keyframes, for anything triggered by the user.

## Detail states, every screen

Screens: Front desk (Overview), Calls, Appointments (list and calendar), Live call, Settings, 404.

- Empty: each empty state says what the place is and what to do next, with one action. "Nothing booked today. New bookings for today will appear here." "No calls yet. Run a practice call." No sparkle, no joke copy.
- Error: load errors name the screen and offer retry in place ("Could not load the front desk", retry button). Field errors sit under the field, focus moves to the first invalid field, `aria-invalid` and `aria-describedby` set. Toast errors name the fix ("Could not cancel the appointment. Try again in a moment.").
- Loading: skeleton rows match the final layout (three bars, widths 90, 72, 52 percent). The booking dialog shows "Opening booking…" as plain status text. No spinner that spins for its own sake; the typing indicator is the only loop, and it means a reply is coming.
- Forms: every input has a visible label, `autocomplete` and a meaningful `name`, correct `type` and `inputmode`, 16px text on mobile so iOS does not zoom, placeholders show an example pattern only. Submit stays enabled until the request starts, then shows its label with a spinner and disables. Paste is never blocked.
- Tables and registers: rows wrap, long names break with `overflow-wrap: anywhere`, flex children get `min-width: 0`, truncation keeps the full value reachable. Numbers right-align in their column and stay tabular. Times never split mid-number (`white-space: nowrap` on appointment and booking times; time rail widened to 64px under 74rem after Sora made 52px too narrow).
- Buttons: 44px minimum height (40px on fine pointers), 8px or more between adjacent controls, hover and focus states more prominent than rest, disabled at 0.63 opacity with `cursor: not-allowed`. Icon-only buttons carry `aria-label`.
- Focus: `:focus-visible` ring on every interactive element, instant, 2px teal with 3px offset, plus a soft 3px teal halo on text inputs and selects. Skip link first in tab order. The native dialog traps focus and returns it to the trigger on close.
- Toasts: bottom right on desktop, full width with safe-area insets on mobile, `role="status"` for success, `role="alert"` for errors, dismiss button 44px, action toasts stay until dismissed.
- Live call: scenario radio cards show the selected state with the soft teal fill. The progress list marks the current step with `aria-current="step"` and a filled ring. The transcript is a `role="log"`, auto-scrolls to the newest turn, and the composer focuses when an interactive call starts on desktop only. The text preview shows real character and segment counts from the actual draft text. The result section appears only after a real call ends.
- Settings: rows split label and control, theme choice is a radio group with visible selection, connection details are plain definition rows. No invented values; every value shown comes from the health endpoint or the build.
- 404: "Page not found. Check the address or go back to the front desk." with one link home.
- Mobile 390px: one column, full-width buttons, rail becomes a top bar with five icon tabs, calendar becomes 4 columns under 23rem, transcript speaker labels stack above the text, toasts sit above the safe area. No horizontal scroll at 320px, no content under a fixed bar. The day list does not need horizontal scroll at 390px.

## What changed in code

- `frontend/src/tokens.css`: warm paper palette, clinic teal accent, warm dark theme, Sora, 12 unused ramp steps pruned.
- `frontend/src/tokens.json`: same token values, kept in sync with `tokens.css`.
- `frontend/src/index.css`: Sora font face, tint day plate, page fade, booked-row slide-in, current-slot teal time, calm input focus halo, mobile-native touch fixes (tap highlight off, `touch-action: manipulation`, no text selection on buttons), Hallmark stamp line 1, disabled `cursor: not-allowed`, spacing fixed to the 4px scale (6px gaps to 8px, 10px and 14px paddings to 12px and 16px, typing dots gap 3px to 4px), time rail 52px to 64px under 74rem, times never split, nav labels never wrap at 390px, calendar cells break words cleanly.
- `frontend/index.html`: Sora font preload.
- `frontend/package.json`, `frontend/package-lock.json`: added `@fontsource-variable/sora`, removed unused `@fontsource-variable/source-sans-3` and `@fontsource/ibm-plex-mono`.
- `frontend/src/pages/Overview.tsx`: copy changes, figure label "With the clinic".
- `frontend/src/pages/Calls.tsx`: copy changes.
- `frontend/src/pages/Appointments.tsx`: copy changes, booked-row slide-in wired to the booked slot.
- `frontend/src/components/BookingDialog.tsx`: passes the booked slot back so the right row slides in.
- `frontend/src/pages/LiveCall.tsx`: copy changes, plain step names and statuses.
- `frontend/src/components/Layout.tsx`: "Connected" / "Not connected", "Practice mode".
- `frontend/src/pages/Settings.tsx`: plain copy, Practice / Live mode.
- `frontend/src/components/Transcript.tsx`: displays "Receptionist" for the Agent speaker.
- `frontend/src/lib/utils.ts`: plain record labels ("Emergency", "Asked for a person").
- `.interface-design/system.md`: Master palette updated to wave 4 (warm paper, clinic teal, Sora).
- `frontend/tsconfig.app.tsbuildinfo` was regenerated by the build; the committed copy still listed components deleted before waves 1 and 2 and missed the current ones. (Same note as wave 3; the file is build output checked into the repo.)

## Skills applied, and rules not applied

Applied strictly: design playbook workflow and slop checklist; skills-rules sections 1 to 16, plus section 17 (124 skills, see below); Uizze slop counts; Anthropic frontend-design; Hallmark floor; boraoztunc better-* rules; UI UX Pro Max pre-delivery checklist; Taste house rules; Emil animation framework; Vercel web and writing guidelines; BenjaminUIX additions; Dionis additions; Unslop Anything 33 rules; better-interface review in order (accessibility, layout, writing, typography, colors, UI); interface-design system file updated.

New skills from section 17 used for this project:

- theme-factory: ran against the pinned palette and font, generated the custom "Morning Desk" theme, pruned 12 unused ramp steps, kept the one-font rule. Applied on every screen (palette and type are shared).
- motion-design: timing, easing and choreography. Corporate archetype with calm amplitude; duration palette quick 100 to 160ms, standard 140 to 220ms, slow 300ms; signature easing `--ease-out`; typing dots changed from `linear` to `ease-in-out` for the looping ambient rule. Applied on every screen.
- animate, review-animations, improve-animations, find-animation-opportunities: the motion audit behind the animation table; review-animations findings are listed below. Applied on every screen.
- animation-performance, 60fps-animation, optimize-web-animations: composite-only properties verified (transform and opacity only, no `transition: all`, no width or height animation, no animated box-shadow; the focus halo appears instantly, it is not transitioned). Applied on every screen.
- accessible-animation: reduced-motion handling reviewed against its tiers; the kill-all block stays because it is the established, safest rule for this app, and the typing dots freeze as static dots beside their text label under reduced motion. Applied on every screen.
- micro-interaction, interaction-design, dxe-ui-motion-polish: press feedback 0.97 at 100 to 160ms, exits before unmount (toast and dialog 160ms leaving states), no ease-in curves anywhere. Applied on every screen.
- page-transition-animation: route fade checked against its pattern (ease-out entrance, 0.2 to 0.4s band, reduced motion drops to a crossfade); the 180ms opacity-only fade is the short crossfade the skill prescribes under reduced motion, used here for every route change because this is a working app, not a marketing page. Applied on every screen.
- mobile-native: tap highlight removed, `touch-action: manipulation` on buttons and links, `user-select: none` on buttons, 100dvh shell already in place, inputs at 16px so iOS does not zoom, safe-area insets on toasts. Applied on every screen; verified at 390px.
- break-ui: worst-case data seeded for the screenshot run (a 40-character patient name, a 47-character service, a long caller name and a long summary). No overflow, no clipping, no horizontal scroll at 390px. Applied on Front desk, Calls and Appointments.
- minimalist-ui, visual-style-presets: warm monochrome editorial direction and the warm-paper surface ladder (paper, tint, surface) with one accent and one signature motif, the day list with its time rail. Applied on every screen.
- framed-grid-layout: one border color, one spacing scale, strict shared edges. Applied on every screen.
- frontend-ui-engineering, make-interfaces-feel-better: production-quality, accessible, responsive checks behind the detail states above. Applied on every screen.
- wcag-audit-patterns: contrast audit method; all 15 measured pairs pass 4.5:1. Applied on every screen.
- vercel-react-view-transitions: read; not used as a library (React 18 has no ViewTransition component), the CSS fade covers the same need. Recorded below.
- oklch-skill: read; not used. The system is hex by the better-colors rule that a consistent hex system beats hex with oklch scattered through it. Recorded below.
- learn-taste: Siva's corrections from this wave (warm paper, plain words, real motion) are written into this record and into `.interface-design/system.md` so the next session keeps them.

Not applied, with reason:

- ThinkUI: needs Siva's account key. Not connected.
- Stitch MCP: not configured. Not used.
- scroll-world: paid backends, needs Siva's approval and budget. Not run.
- Uizze $9 reference library: not bought, Siva's call. Only the free anti-ui-slop skill was used.
- framer-motion-core, framer-motion-variants, framer-motion-gestures, framer-motion-layout, framer-motion-react, framer-motion-scroll: read; the dependency was NOT added. This app animates with CSS transitions, which are interruptible, dependency-free and already meet the motion table. Adding Framer Motion for fades and slides would add a large dependency for no new motion. Its principles (ease-out entrances, 100 to 250ms micro-interactions, press scale 0.96 to 0.97, exit before unmount) are applied through the CSS instead.
- gsap-core, gsap-performance, gsap-react, gsap-scrolltrigger, gsap-timeline, cinematic-gsap-lenis-motion-system: no timelines, no scroll-driven animation, no scroll jacking in this app. Not used.
- animation-on-scroll, masked-reveal, staggered-word-reveal, progressive-blur, lottie-animation: scroll reveals, staggered word reveals, blur overlays and Lottie files are decoration this brief bans. The copy guard test fails the build on staggered entrances. Not used.
- container-lines: layout guide lines are a presentation device, not part of the shipped UI. Not used.
- canvas-design: poster and art skill, not a product UI skill. Not used.
- swiss-design, industrial-brutalist-ui, high-end-visual-design: style skills for marketing and brutalist directions; the brief pins the calm clinic desk. Considered, not used.
- tailwind-v4, tailwindcss: the project is Tailwind v3.4; no migration in a redesign pass. Not used.
- vercel-composition-patterns: no description recorded in section 17; nothing to apply. Not used.
- prototype: builds several versions behind a picker; the brief pins one direction. Not used.
- pick-ui-library, animation-vocabulary, gestures, choreograph, apple-design: read; no new library, no gesture surface, no multi-element choreography (the brief bans stagger), no spring library. Principles applied where they fit (interruptible transitions, ease-out, momentum-free state changes); no code added under these names.
- Taste shader and WebGL moments: this is a service app, not a tech showcase. Taste rules say services get photo- and type-led moments and zero WebGL. No shader, no scene.
- Hallmark hero rules about a 7-word headline and 1280x800 fold: this is an Operate-mode app, not a landing page. The front desk heading is one sentence and one action, which keeps the intent while fitting the app.

## Detector results

### Uizze slop count, per screen

Scale stated first: pills 999px, panels 16px, groups 12px, controls 8px, inset 15px. One icon set (Lucide). One accent (clinic teal).

| Screen | Accent hues | Radii outside scale | Emoji | Gradients | Glass | Same action, different labels | Raw hex in components | `transition: all` |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Front desk | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Calls | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Appointments | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Live call | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Settings | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 404 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

Notes: the 50% radius appears only on circular dots and rings, and the single 0 radius only on the flat progress divider, neither a card or control. Danger red and warning amber are status-only, never primary actions.

### Impeccable detect

- Source scan of `frontend/src` (21 files, regex only): 0 findings.
- Rendered-page scan of the dev server (all five routes, via a no-sandbox Chromium wrapper because Impeccable finds no browser on this VM): 1 finding on every route, rule `cream-palette`, warm cream page background `rgb(252, 250, 246)`. Reviewed and kept. The warm paper is pinned by the wave 4 brief ("The reception desk, morning light", human-chosen, Siva's direction), and Impeccable's own rule says the brief wins over a saturated-pattern warning. This is not the cream, serif and terracotta default cluster: the face is Sora, not a serif, and the accent is clinic teal, not terracotta. No P0 or P1 findings.

### Unslop detector (33 rules)

`detect --list-rules` shows exactly 33 rules. Run on `frontend/src` with `--platform web`: 1 finding, rule `status-dot`, minor, on the typing dots in `index.css`. Reviewed and kept, same waiver as wave 3. The rule itself says to keep dots that show a real status with a text label: these three dots sit beside the words "Waiting for the receptionist", use the text color rather than a status color, pulse only while a reply is genuinely being produced, and stop when the reply lands. Nothing else flagged. The Unslop output was compared against Impeccable before using both on the same screen: both agree the only flags are the typing dots (Unslop) and the pinned warm paper (Impeccable); neither flags the other detector's item, and no finding appears in both.

### Hallmark sloplint

Run on `frontend/src`: 0 FAIL, 0 REFLEX, 4 WARN, after fixes. The fixes made in this wave: Hallmark stamp added as line 1 of `index.css` (shape app screen, restrained, warm paper with clinic teal, pinned by brief); focus halo no longer transitions box-shadow and no longer sets border color on focus (outline plus instant halo instead); disabled buttons now carry `cursor: not-allowed` alongside opacity, and the `:not(:disabled)` guards were removed from hover rules so the disabled rule wins; seven spacing reflexes fixed to the 4px scale. The 4 WARNs were reviewed and kept: gate 41 (three token-pair similarity notes; `--primary-ink` white is only ever used on the teal primary fill, never on a surface) and F24 (the booking dialog keeps both its hairline border and its soft shadow, because the border defines the edge in light mode and the shadow lifts it above the scrim).

### better-interface review, applied in order

- Accessibility: native elements throughout, visible focus on every control, 44px targets, labels on every field, errors announced under their field with focus moved to the first invalid field, status never carried by color alone, reduced-motion kill-all, skip link first, one h1 per page. No HIGH findings.
- Layout: one spacing scale, shared edges, most important content first, 390px single column with no horizontal scroll, calendar 4 columns under 23rem. One MEDIUM note: the shell caps at 1504px while the content caps at 1320px (Hallmark F15); kept deliberately, the rail needs the wider cap and the reading area the narrower.
- Writing: plain human words per the copy table above; one label per action; empty states point forward; errors name the fix. One MEDIUM note: "API connection" stays as the Settings section title, the one place the brief allows technical terms.
- Typography: one family, tokenized scale, tabular numerals, balance and pretty wrapping, 16px inputs on mobile. No findings.
- Colors: one accent, status-only red and amber, all 15 measured pairs pass 4.5:1, no gradients, no violet or indigo. No findings.
- UI: one button set, one radius scale, toasts slide the same way in and out, loading, empty and error states on every screen, no dead controls. No findings.

### review-animations findings

- Typing dots ran on `linear`; changed to `ease-in-out` per motion-design (looping ambient uses a sine-based ease). Fixed.
- Exits use ease-out, not the ease-in motion-design prescribes. Kept: Emil and better-ui say ease-out for both enter and exit, the exits are 160ms, and the project rule stays consistent.
- Page fade is 180ms against motion-design's 400 to 600ms page-transition band. Kept: the band assumes a spatial context switch; this is an opacity-only crossfade with zero travel, and Emil caps UI motion under 300ms.
- Dialog is 200ms in and 160ms out against motion-design's 300 to 400ms modal band. Kept: inside Emil's 200 to 500ms modal range.
- Motion-design's three motion layers (primary, secondary, ambient) are not applied: the brief and Emil require motion only for state changes, and extra layers would decorate a working desk.
- Opacity-only view fade against motion-design's "never opacity-only" rule. Kept: a route crossfade is the standard pattern, and the content itself changes completely underneath it.

### Overflow and console audit

22 states (6 screens plus calendar, list view, booking dialog and dark overview, at 1440, 390 and 768) before and after: 0 states with horizontal scroll, 0 console errors. Full results in `docs/redesign/wave4/screenshots/audit.json` files under `before/` and `after/` (local only). The day list does not need horizontal scroll at 390px. Worst-case data (break-ui) was seeded for the after run: a 40-character patient name, a 47-character service, a long caller name and a long summary. No overflow, no clipping.

### Screenshots

Local only, under `docs/redesign/wave4/screenshots/`, never pushed (snapshot pushes are text only). 22 PNGs before and 22 after, every screen at 1440 and 390 in light, overview also at 1440 dark, plus the calendar view, the list view and the booking dialog. Before shots were taken on the wave 3 code with the same seeded data, so the comparison is like for like.

## Logic

Logic stays intact. Sunday hours conflict is Siva's decision and is left as is: docs say Sunday 10:00 to 14:00 emergencies only, booking code allows ordinary Sunday appointments. Twilio escalation behaviour is unchanged. No knowledge-base screen is invented. No logic defect was found, so no regression test was added for logic.

## Actuals (filled in after the build)

- Base head: 9a60a075 (verified after clone).
- New head: 8a556f04b2ac4c407506f2ba1c4754eb4057c18b (remote main after the snapshot push).
- Tests before: backend 141 passed, 3 skipped; frontend 1 passed; build green.
- Tests after: backend 141 passed, 3 skipped; frontend 1 passed; build green (Sora woff2 bundled, 33.65 kB).
- Secret scan: 0 hits (see Push below).
- Push: snapshot-push flow only, direct to main, no pull request. Commit message is a natural human-written message with no em-dashes.

## Push

- Remote head after push: 8a556f04b2ac4c407506f2ba1c4754eb4057c18b.
- Manifest: `~/workspace/push-helper/manifests/voice-receptionist-ai-wave4.paths` (NUL-delimited; screenshots, the scratch database, `.venv`, `node_modules` and `dist` are not in it).
