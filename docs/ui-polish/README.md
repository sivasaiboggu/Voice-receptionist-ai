# Front desk browser comparison

Chromium rendered both production builds with identical demo fixtures at 1440, 768 and 390 px. Each viewport is 800 px tall. The screenshots use demo records and show no patient data.

The wide call log opens the first transcript by default. The narrow layout opens the transcript when you select a call.

| Screen | 1440 px | 768 px | 390 px |
| --- | --- | --- | --- |
| Front desk | [Before](before/1440-overview.webp) / [After](after/1440-overview.webp) | [Before](before/768-overview.webp) / [After](after/768-overview.webp) | [Before](before/390-overview.webp) / [After](after/390-overview.webp) |
| Call log | [Before](before/1440-calls.webp) / [After](after/1440-calls.webp) | [Before](before/768-calls.webp) / [After](after/768-calls.webp) | [Before](before/390-calls.webp) / [After](after/390-calls.webp) |
| Call detail with sources | [Before](before/1440-citation.webp) / [After](after/1440-citation.webp) | [Before](before/768-citation.webp) / [After](after/768-citation.webp) | [Before](before/390-citation.webp) / [After](after/390-citation.webp) |
| Escalated call | [Before](before/1440-escalation.webp) / [After](after/1440-escalation.webp) | [Before](before/768-escalation.webp) / [After](after/768-escalation.webp) | [Before](before/390-escalation.webp) / [After](after/390-escalation.webp) |
| Appointments calendar | [Before](before/1440-appointments.webp) / [After](after/1440-appointments.webp) | [Before](before/768-appointments.webp) / [After](after/768-appointments.webp) | [Before](before/390-appointments.webp) / [After](after/390-appointments.webp) |
| Booking dialog | [Before](before/1440-booking.webp) / [After](after/1440-booking.webp) | [Before](before/768-booking.webp) / [After](after/768-booking.webp) | [Before](before/390-booking.webp) / [After](after/390-booking.webp) |
| Practice call and summary | [Before](before/1440-live-call.webp) / [After](after/1440-live-call.webp) | [Before](before/768-live-call.webp) / [After](after/768-live-call.webp) | [Before](before/390-live-call.webp) / [After](after/390-live-call.webp) |
| Settings | [Before](before/1440-settings.webp) / [After](after/1440-settings.webp) | [Before](before/768-settings.webp) / [After](after/768-settings.webp) | [Before](before/390-settings.webp) / [After](after/390-settings.webp) |
| Settings in dark mode | [Before](before/1440-settings-dark.webp) / [After](after/1440-settings-dark.webp) | [Before](before/768-settings-dark.webp) / [After](after/768-settings-dark.webp) | [Before](before/390-settings-dark.webp) / [After](after/390-settings-dark.webp) |
| Call log error | [Before](before/1440-error.webp) / [After](after/1440-error.webp) | [Before](before/768-error.webp) / [After](after/768-error.webp) | [Before](before/390-error.webp) / [After](after/390-error.webp) |
| Call log loading | [Before](before/1440-loading.webp) / [After](after/1440-loading.webp) | [Before](before/768-loading.webp) / [After](after/768-loading.webp) | [Before](before/390-loading.webp) / [After](after/390-loading.webp) |
| Empty call log | [Before](before/1440-empty.webp) / [After](after/1440-empty.webp) | [Before](before/768-empty.webp) / [After](after/768-empty.webp) | [Before](before/390-empty.webp) / [After](after/390-empty.webp) |

## Run the comparison

Build and preview the two revisions separately. Use port 4176 for the baseline and 4175 for the updated branch.

```sh
cd frontend
npm ci
VITE_API_URL=/reception-api npm run build
npm run preview -- --host 127.0.0.1 --port 4175
```

From the repository root, install the capture runner in a scratch directory. The script uses Chromium at `/usr/bin/chromium` and writes PNGs to `work/proof`.

```sh
mkdir -p work
cp docs/ui-polish/capture.mjs work/capture.mjs
npm install --prefix work playwright-core@1.65.1
RECEPTION_URL=http://127.0.0.1:4176 node work/capture.mjs before
RECEPTION_URL=http://127.0.0.1:4175 node work/capture.mjs after
```
## Check against FastAPI

With the updated preview running, start a demo API against a fresh SQLite file from the repository root.

```sh
DEMO_MODE=true DATABASE_URL=sqlite:///./work/reception-ui-smoke.db .venv/bin/uvicorn backend.app.api:app --host 127.0.0.1 --port 8017
```

Run the browser check from another terminal.

```sh
cp docs/ui-polish/smoke.mjs work/smoke.mjs
node work/smoke.mjs
```
