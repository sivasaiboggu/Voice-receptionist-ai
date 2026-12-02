import { lazy, Suspense, useEffect, useState } from 'react'
import { CalendarDays, ChevronRight, Headphones } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api, type Appt, type Call, type Stats } from '../lib/api'
import { callDate, clockTime, dateKey, formatDate, formatNumber, recordLabel, tzAbbreviation } from '../lib/utils'
import { EmptyState, LoadError, LoadingRows, PageHeading, SectionHeading } from '../components/Desk'
import { useDesk } from '../components/Layout'
import { Badge } from '../components/ui/badge'
import MorningLines from '../components/MorningLines'

const DeskOrb = lazy(() => import('../components/DeskOrb'))

type OverviewData = { calls: Call[]; stats: Stats; appointments: Appt[] }

function countBy(calls: Call[], field: 'outcome' | 'sentiment') {
  const counts = new Map<string, number>()
  for (const call of calls) {
    const label = call[field] || (field === 'sentiment' ? 'neutral' : 'unknown')
    counts.set(label, (counts.get(label) ?? 0) + 1)
  }
  return [...counts.entries()].sort(([a, first], [b, second]) => second - first || a.localeCompare(b))
}

function Distribution({ calls, field }: { calls: Call[]; field: 'outcome' | 'sentiment' }) {
  const counts = countBy(calls, field)
  if (!counts.length) return <p className="muted chart-empty">No calls to count yet.</p>
  return (
    <ul className="distribution">
      {counts.map(([label, count]) => {
        const color = label === 'negative' || label.startsWith('escalated') ? 'danger' : label === 'positive' ? 'success' : 'chart'
        return (
          <li key={label}>
            <div><span>{recordLabel(label)}</span><span className="data-text">{formatNumber(count)}</span></div>
            <div className="chart-track" aria-hidden="true"><span style={{ '--chart-value': count / calls.length, backgroundColor: `var(--${color})` } as React.CSSProperties} /></div>
          </li>
        )
      })}
    </ul>
  )
}

function ShareList({ calls, field }: { calls: Call[]; field: 'outcome' | 'sentiment' }) {
  const counts = countBy(calls, field)
  if (!counts.length) return <p className="muted chart-empty">No calls to count yet.</p>
  return (
    <ul className="share-list">
      {counts.map(([label, count]) => (
        <li key={label}>
          <span className="share-label">{recordLabel(label)}</span>
          <span className="data-text">{formatNumber(count)}</span>
        </li>
      ))}
    </ul>
  )
}

export default function Overview() {
  const { health, now } = useDesk()
  const zone = health?.timezone
  const [data, setData] = useState<OverviewData | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let current = true
    Promise.all([api.calls(), api.analytics(), api.appointments()])
      .then(([calls, stats, appointments]) => { if (current) setData({ calls, stats, appointments }) })
      .catch((failure: Error) => { if (current) setError(failure.message) })
    return () => { current = false }
  }, [attempt])

  const heading = (
    <PageHeading title="Front desk" description="Review today’s appointments and recent calls.">
      <Link className="desk-button button-outline" to="/live"><Headphones size={16} aria-hidden="true" />Run a practice call</Link>
    </PageHeading>
  )

  if (error) return <>{heading}<LoadError title="Could not load the front desk" message={error} retry={() => { setError(''); setAttempt(attempt + 1) }} /></>
  if (!data) return <>{heading}<LoadingRows label="Loading the front desk…" /></>

  const { calls, stats, appointments } = data
  const today = dateKey(now, zone)
  const todayAppointments = appointments
    .filter((booking) => booking.status === 'booked' && booking.slot.slice(0, 10) === today)
    .sort((a, b) => a.slot.localeCompare(b.slot))
  const time = clockTime(now, zone)
  const next = todayAppointments.find((booking) => booking.slot.slice(11, 16) >= time)
  const chartNote = calls.length ? `Latest ${calls.length} call${calls.length === 1 ? '' : 's'}` : undefined
  const figures = [
    { label: 'Appointments', value: stats.appointments_booked, note: 'Booked in' },
    { label: 'With the clinic', value: stats.escalations, note: 'Passed to the clinic' },
  ]

  return (
    <>
      {heading}
      <div className="overview-grid">
        <section className="ruled-section schedule-section">
          <div className="morning-band">
            <MorningLines />
            <div className="band-copy">
              <p className="ledger-kicker">Today's appointments</p>
              <h2 className="ledger-date"><span className="ledger-weekday">{formatDate(now, { weekday: 'long' }, zone)}</span>{formatDate(now, { day: 'numeric', month: 'long' }, zone)}</h2>
              <p className="band-meta"><span>{formatNumber(todayAppointments.length)} booked</span><span>{zone ? tzAbbreviation(zone) : 'Clinic local time'}</span></p>
              <Link className="desk-button ledger-link" to="/appointments"><CalendarDays size={16} aria-hidden="true" />View appointments</Link>
            </div>
            <svg className="desk-sprig" viewBox="0 0 120 96" aria-hidden="true">
              <defs>
                <g id="cosmos">
                  <g fill="var(--bloom)">
                    <ellipse cx="0" cy="-10" rx="5" ry="10" />
                    <ellipse cx="0" cy="-10" rx="5" ry="10" transform="rotate(45)" />
                    <ellipse cx="0" cy="-10" rx="5" ry="10" transform="rotate(90)" />
                    <ellipse cx="0" cy="-10" rx="5" ry="10" transform="rotate(135)" />
                    <ellipse cx="0" cy="-10" rx="5" ry="10" transform="rotate(180)" />
                    <ellipse cx="0" cy="-10" rx="5" ry="10" transform="rotate(225)" />
                    <ellipse cx="0" cy="-10" rx="5" ry="10" transform="rotate(270)" />
                    <ellipse cx="0" cy="-10" rx="5" ry="10" transform="rotate(315)" />
                  </g>
                  <circle r="4" fill="var(--warning)" />
                </g>
              </defs>
              <path d="M56 96 C54 72 44 54 34 40" fill="none" stroke="var(--leaf)" strokeWidth="2" />
              <path d="M62 96 C64 68 72 48 82 36" fill="none" stroke="var(--leaf)" strokeWidth="2" />
              <path d="M60 96 C62 78 76 66 96 58" fill="none" stroke="var(--leaf)" strokeWidth="2" />
              <path d="M58 96 C56 82 42 74 28 66" fill="none" stroke="var(--leaf)" strokeWidth="2" />
              <ellipse cx="46" cy="70" rx="9" ry="4" fill="var(--leaf)" transform="rotate(-32 46 70)" />
              <ellipse cx="76" cy="72" rx="9" ry="4" fill="var(--leaf)" transform="rotate(28 76 72)" />
              <ellipse cx="40" cy="80" rx="8" ry="4" fill="var(--leaf)" transform="rotate(-18 40 80)" />
              <use href="#cosmos" transform="translate(32 28) scale(0.9)" />
              <use href="#cosmos" transform="translate(82 24)" />
              <use href="#cosmos" transform="translate(98 48) scale(0.75)" />
              <use href="#cosmos" transform="translate(24 56) scale(0.65)" />
            </svg>
          </div>
          <div className="day-ledger">
          {todayAppointments.length ? (
            <ul className="register time-rail">
              {todayAppointments.map((booking) => (
                <li key={booking.id} className={`register-row appointment-line${booking.id === next?.id ? ' current-row' : ''}`}>
                  <span className="time-rail-dot" aria-hidden="true" />
                  <div className="register-mark"><time className="data-text" dateTime={booking.slot.replace(' ', 'T')}>{booking.slot.slice(11, 16)}</time>{booking.id === next?.id && <span>Next</span>}</div>
                  <div><strong>{booking.patient_name}</strong><div className="muted">{booking.service}</div></div>
                  {booking.phone && <span className="appointment-phone muted">{booking.phone}</span>}
                </li>
              ))}
            </ul>
          ) : <EmptyState title="Nothing booked today" description="New bookings for today will appear here." />}
          </div>
        </section>

        <section className="overview-figures desk-sheet" aria-labelledby="desk-totals">
          <h2 id="desk-totals">Today at the desk</h2>
          <dl>
            <div className="support-figure calls-figure">
              <dt>Calls answered today</dt>
              <dd className="figure-value">{formatNumber(stats.calls_today)}</dd>
              <dd><Link className="action-link" to="/calls">View all calls ({formatNumber(stats.calls_answered)})</Link></dd>
            </div>
            {figures.map(({ label, value, note }) => (
              <div key={label} className="support-figure"><dt>{label}</dt><dd className="figure-value">{formatNumber(value)}</dd><dd className="muted">{note}</dd></div>
            ))}
          </dl>
        </section>

        <section className="ruled-section recent-section">
          <SectionHeading title="Recent calls" />
          {calls.length ? (
            <ul className="register">
              {calls.slice(0, 5).map((call) => {
                const started = callDate(call.started_at)
                return (
                  <li key={call.id}>
                    <Link className="register-row recent-line" to={`/calls?call=${call.id}`}>
                      <span className="register-mark data-text muted">{started && <time dateTime={started.toISOString()}>{clockTime(started, zone)}<small>{formatDate(started, { day: 'numeric', month: 'short' }, zone)}</small></time>}</span>
                      <span className="recent-summary"><strong>{call.caller}</strong><span className="muted">{call.summary}</span></span>
                      <span className="recent-status">
                        {call.urgency && <Badge tone={call.urgency === 'high' ? 'danger' : call.urgency === 'medium' ? 'warning' : 'default'}>{recordLabel(call.urgency)} urgency</Badge>}
                        <span className={!call.escalated ? 'muted' : 'text-danger'}>{call.escalated ? 'Passed to the clinic' : recordLabel(call.outcome)}</span>
                      </span>
                      <ChevronRight size={16} className="row-arrow" aria-hidden="true" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          ) : <EmptyState title="No calls logged yet" description="Completed calls and their transcripts appear here." />}
        </section>

        <section className="ruled-section outcome-section">
          <SectionHeading title="How calls ended" note={chartNote} />
          <Distribution calls={calls} field="outcome" />
        </section>

        <section className="ruled-section sentiment-section">
          <SectionHeading title="How callers felt" note={chartNote} />
          <ShareList calls={calls} field="sentiment" />
        </section>
      </div>
      <Suspense fallback={<section className="orb-section" aria-labelledby="orb-heading"><h2 id="orb-heading">How a call becomes a booking</h2><p className="muted reading">The morning sun loads here.</p></section>}>
        <DeskOrb />
      </Suspense>
    </>
  )
}
