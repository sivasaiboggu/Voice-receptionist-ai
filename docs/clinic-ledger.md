# Clinic ledger redesign

Base commit `4d5ab6dd354a0029c83a1c8806fb0f7a5c15d301`. Staff open the front desk to see today’s bookings, then check the call register and transcripts.

## Starting inventory

| Route | Screen | Loading | Empty or unavailable | Error and recovery |
| --- | --- | --- | --- | --- |
| `/` | Front desk overview | Register placeholders | Separate appointment, recent-call and distribution states | Load error with Try again |
| `/appointments` | Calendar and appointment list | Register placeholders. Booking also loads services and times. | Selected day, empty list, unmatched status, no services and no open times | Load retry. Booking offers service and time reloads. Cancellation reports failures. |
| `/calls` | Call log and URL-selected transcript | Register placeholders | No calls, no matches, missing call, missing transcript | Load error with Try again |
| `/live` | Practice call and call summary | Connecting, reply pending and ending | Idle transcript before starting | Start, message and end errors. End failure offers Retry saving the call. |
| `/settings` | Appearance, clinic and connection | Connection checking | Unavailable clinic or server values while health data is missing | Inline error and Check connection |
| `*` | Page not found | Synchronous | Unknown address | Return to the front desk |

The dashboard and overview share `/`. The knowledge base lives in `docs/kb/` and the agent uses it to answer and cite. Main has no knowledge-base screen.

Main used primitive and semantic CSS variables, a JSON mirror, and Tailwind aliases. Source Sans 3 served text and IBM Plex Mono served data. Cool greys ran from `#f5f7f7` to `#172021`, with deep green `#206354` in light mode and `#9bd3c3` in dark mode for primary actions. Named statuses used red and amber. Spacing used 4px and 8px units, radii were 8px, 12px, 16px and pill, and Lucide supplied the icons. Both themes shared the same role names.

## References

- Calendly calendar date picker. Keep the current date and selection legible together. [Mobbin](https://mobbin.com/explore/screens/974ba92d-69d3-4b7f-9abb-39c4f7a6664f)
- Calendly calendar view switch. Put the two view choices next to each other. [Mobbin](https://mobbin.com/explore/screens/260f2a45-9d33-4b9b-a17e-dcdadaf6fca3)
- Calendly calendar time picker. Keep availability inside the booking dialog. [Mobbin](https://mobbin.com/explore/screens/45f6997d-d720-4adc-85df-b4ee0895fca0)
- Calendly settings toolbar. Keep controls together and the selected option distinct. [Mobbin](https://mobbin.com/explore/screens/3f9991d6-756e-4c76-89cf-deb95c8079b8)
- Calendly settings text field. Keep labels near the inputs they describe. [Mobbin](https://mobbin.com/explore/screens/112726fd-e3dd-4aa8-922f-155f77e056f0)
- Notion Calendar event creation. Keep the date and booking fields in the same workflow. [UI Sources / ScreensDesign, 01:52](https://screensdesign.com/apps/notion-calendar/)
- Notion Calendar view customization. Keep view choice separate from the schedule entries. [UI Sources / ScreensDesign, 07:08](https://screensdesign.com/apps/notion-calendar/)

## Design plan and revision

```text
Front desk    [Today’s appointments               ] [Call totals]
               [Recent calls and call distributions             ]
Appointments  [View and date choices                             ]
               [Selected day’s register                         ]
Calls         [Filters                                          ]
               [Call log                   ] [Transcript        ]
Settings      [Appearance | Clinic | API connection             ]
```

The first hierarchy put the call totals above the day. The revised layout gives the date and next visit the first, widest surface, with totals beside it. Calls keeps split-view reading on desktop and the explicit Back to calls action on phones. The appointment strip wraps into two rows at 390px so the day’s register stays visible. The [master and screen overrides](../.interface-design/system.md) record the six core colors, typography, spacing and depth.

## Review

The manual Uizze count uses one clinic-green accent, one green-grey family, control 8px, group 12px, sheet 16px, a border inset, pill statuses and square edges where adjoining rows meet. Red and amber carry named status roles. Lucide is the icon set.

| Screen | Brand accents | Off-scale radii | Emoji in controls/headings | Unjustified gradients | Duplicate action names | Glass/blur |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Front desk | 1 | 0 | 0 | 0 | 0 | 0 |
| Appointments and booking | 1 | 0 | 0 | 0 | 0 | 0 |
| Calls and transcript | 1 | 0 | 0 | 0 | 0 | 0 |
| Settings | 1 | 0 | 0 | 0 | 0 | 0 |
| Live call | 1 | 0 | 0 | 0 | 0 | 0 |
| Fallback | 1 | 0 | 0 | 0 | 0 | 0 |

### Ranked changes

1. **Contrast.** The initial dark control border measured 2.80:1 on paper. Lightening the token brought it to 3.14:1, and light mode still passes.
2. **Layout.** Compact the appointment date grid at phone widths so patients appear before staff need to scroll past a five-row picker.
3. **Writing and color.** Keep “booked” visible on every date. Remove decorative status dots and keep the labels that carry their meaning.
4. **Focus.** Keep the shared focus ring on the selected call heading, restore focus when booking closes and allow Escape to dismiss inline cancellation confirmation.
5. **Visual hierarchy.** Demote the practice-call shortcut and make the clinic date and appointments the prominent ledger surface. Group settings into one sheet. Give the call register and transcript separate sibling surfaces.

The better-interface review followed accessibility, layout, writing, typography, color, UI and motion. The Interface Design review checked the focus of each screen, depth, grouping and visual hierarchy. Its deslop pass removed decorative status indicators and the second font. Impeccable’s independent design critique found no P0 or P1 issues, scored 30/40 across the Nielsen heuristics and flagged ambiguous date counts before the visible label was restored. The date picker keeps 14 native keyboard targets and therefore adds tab stops. Settings keeps the existing API wording. Calls keeps the explicit escalation badge for scanning.

### Rules applied and exceptions

| Guidance | Applied | Exception |
| --- | --- | --- |
| Playbook and UI Skills | Collected references first. Read upstream Baseline UI and Fixing Accessibility. Used native controls, structural placeholders, clear labels and focused dialogs. | Registry CLI could not fetch the entries directly. Used the source files linked by the registry. Kept the existing inline cancellation confirmation and native booking dialog. |
| Hallmark | Tokenized UI colors and fonts, capped the layout, clipped page overflow, kept readable heading wraps and direct copy, removed decorative dots, and honored reduced motion. | The requested `sloplint.mjs` was absent. The app uses React for live business content and shows a visible message without JavaScript. Record counts and transcripts can exceed the 80-word target. |
| Anthropic and boraoztunc | Designed the appointment hierarchy before markup. Used one type family, controlled density, status-aware copy and a deliberate ledger header. | Product records carry the composition. The app needs no marketing hero, photo, background texture or third-party brand assets. |
| better-* and Emil Kowalski | Used native controls, focus rings, labeled forms, a 68ch measure, tabular numbers, concentric sheet headers, tokenized roles and explicit transition properties. | Retained the project’s 0.97 press feedback. No contextual icon morphs, timed entrances or new overlays. |
| Vercel and UI UX Pro Max | Retained URL-backed filters and selections, Intl dates and numbers, visible focus, theme contrast checks, and the master with route overrides. | Patient fields keep autocomplete off for shared-desk entry. |
| Taste | Checked the data-led composition in Chromium, measured responsive layouts and used real UI with an isolated, labeled demo database. | The working register can scroll with its records. No photographs serve this workflow. |
| Impeccable and Interface Design | Reviewed hierarchy, cognitive load, accessibility, states and edge cases. Ran detect on built files and rendered routes. Used the visual pass to refine the count label and date targets. | The newest upstream commands were available independently of the missing local library. |
| ThinkUI and BenjaminUIX | Skipped skills outside this dashboard change. | ThinkUI and Stitch lack account configuration. No diagrams, slides, cloning or scroll-world work. |
| Unslop Anything | Checked the specified installation path. | Unslop was unavailable. The manual Uizze count and Impeccable detector supplied separate checks. |
| stop-slop | Used short, specific labels and reviewed changed product copy and commit wording. | Existing records and unchanged clinic copy retain their wording. |

The supplied `skills-rules.md` and local skill bundle were unavailable in the execution environment. The pasted instructions and reachable upstream sources informed the review. The known Sunday-hours discrepancy remains a policy decision. The knowledge base limits Sunday to emergencies while booking can offer ordinary Sunday slots. The Twilio callback note remains outside this change.

## Verification and screenshots

The [before](clinic-ledger-screens/before/) and [after](clinic-ledger-screens/after/) directories contain 48 Chromium captures. Each set includes the six routes, a selected transcript, and the booking dialog at 1440, 768 and 390px. The app read the same disposable demo database for both sets. The visible Demo label identifies the sample records. The browser also checked routing and document width at 1024px and 375px.

| Command | Result |
| --- | --- |
| `npm ci --cache /workspace/.voice-receptionist-npm-cache --loglevel error` from `frontend` | Installed lockfile dependencies. The default cache location was unwritable. |
| `VITE_API_URL=http://127.0.0.1:18002 npm --prefix frontend run build` | TypeScript and Vite passed for production. |
| `npm --prefix frontend test` | 1 passed. |
| `docker run --rm -d --name clinic-ledger-postgres -p 127.0.0.1:15432:5432 -e POSTGRES_HOST_AUTH_METHOD=trust postgres:16-alpine` | Started disposable Postgres on loopback. |
| `VOICE_TEST_POSTGRES_URL=postgresql://postgres@127.0.0.1:15432/postgres /workspace/Voice-receptionist-ai/.venv/bin/python -m pytest tests/ -q` | 144 passed. FastAPI’s test client emitted an upstream Starlette/httpx deprecation warning. |
| `node scripts/contrast-desk.mjs` | All listed light and dark contrast pairs passed. |
| `node work/render.cjs` from `/workspace` | 60 route and width checks passed. Captured before and after PNGs, then converted to WebP with `magick input.png -quality 86 output.webp`. |
| `node work/states.cjs` from `/workspace` | Loaded, forced errors and retried Front desk, Appointments, Calls and Settings. Verified empty or unavailable listings, URL selection, filters, theme persistence and booking-dialog focus. |
| `CHROME_PATH=/usr/bin/chromium RECEPTION_AUDIT_TOOLS=/workspace/work/audit-tools RECEPTION_SCREENSHOT_URL=http://127.0.0.1:14174 RECEPTION_SCREENSHOT_DIR=/workspace/work/axe node scripts/verify-desk.mjs --audit` | 64 Chromium states, zero axe or overflow findings. |
| `CHROME_PATH=/usr/bin/chromium RECEPTION_AUDIT_TOOLS=/workspace/work/audit-tools RECEPTION_SCREENSHOT_URL=http://127.0.0.1:14174 RECEPTION_SCREENSHOT_DIR=/workspace/work/flow-audit RECEPTION_TEST_API=http://127.0.0.1:18002 node work/verify-flows.mjs --flows` from `/workspace` | Passed interactive booking, call-end retry, call log, desk booking, slot conflict and cancellation. The scratch copy of the existing harness uses current UI labels. The repository script’s older flow selectors predate this redesign. |
| `git diff --check` | Passed. |

I started the sample service from the base with the existing screenshot fixture and served each production build with Vite preview.

```bash
/workspace/Voice-receptionist-ai/.venv/bin/python scripts/seed-desk-audit.py /workspace/work/demo.db
CORS_ORIGINS=http://127.0.0.1:14173,http://127.0.0.1:14174 DEMO_MODE=1 DATABASE_URL=sqlite:////workspace/work/demo.db /workspace/Voice-receptionist-ai/.venv/bin/python -m uvicorn backend.app.api:app --host 127.0.0.1 --port 18002
npm --prefix frontend run preview -- --host 127.0.0.1 --port 14173 --outDir /workspace/work/before
npm --prefix frontend run preview -- --host 127.0.0.1 --port 14174
```

Impeccable 4.12.0’s first rendered pass found a clipped activity label at tablet width and nested panels and short final lines on mobile. I widened the tablet activity column, removed the outer scenario panel, shortened two headings’ descriptions and updated paragraph wrapping.

```bash
export CI=1 XDG_CONFIG_HOME=/workspace/work/chrome-config DO_NOT_TRACK=1 npm_config_cache=/workspace/.voice-receptionist-npm-cache
npx -y impeccable detect --json frontend/dist
for width in 1440x900 1024x900 768x844 390x844; do
  npx -y impeccable detect --json --viewport "$width" \
    http://127.0.0.1:14174/ http://127.0.0.1:14174/appointments \
    'http://127.0.0.1:14174/appointments?view=list' http://127.0.0.1:14174/calls \
    'http://127.0.0.1:14174/calls?call=5' http://127.0.0.1:14174/settings \
    http://127.0.0.1:14174/live http://127.0.0.1:14174/missing
done
```

The final built-file and rendered scans returned zero findings at all four widths.
