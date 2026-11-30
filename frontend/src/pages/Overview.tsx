import { useEffect, useState } from 'react'
import { CalendarDays, ChevronRight, Headphones } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api, type Appt, type Call, type Stats } from '../lib/api'
import { callDate, clockTime, dateKey, formatDate, formatNumber, recordLabel, tzAbbreviation } from '../lib/utils'
import { EmptyState, LoadError, LoadingRows, PageHeading, SectionHeading } from '../components/Desk'
import { useDesk } from '../components/Layout'
import { Badge } from '../components/ui/badge'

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
      <Link className="desk-button button-default" to="/live"><Headphones size={17} aria-hidden="true" />Run a practice call</Link>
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
    { label: 'Appointments', value: stats.appointments_booked, note: 'Currently booked' },
    { label: 'Escalations', value: stats.escalations, note: 'Handed off to the clinic' },
    { label: 'Messages to return', value: stats.unhandled_messages, note: 'Awaiting a callback' },
  ]

  return (
    <>
      {heading}
      <div className="overview-lead">
        <section className="desk-plate" aria-labelledby="calls-today">
          <h2 id="calls-today"><span className="desk-lamp" aria-hidden="true" />Calls answered today</h2>
          <strong className="desk-total">{formatNumber(stats.calls_today)}</strong>
          <Link to="/calls">View all calls <span className="data-text">({formatNumber(stats.calls_answered)})</span></Link>
        </section>
        <section className="overview-figures desk-sheet" aria-labelledby="desk-totals">
          <h2 id="desk-totals">Activity totals</h2>
          <dl>{figures.map(({ label, value, note }) => (
            <div key={label} className="support-figure"><dt>{label}</dt><dd className="figure-value">{formatNumber(value)}</dd><dd className="muted">{note}</dd></div>
          ))}</dl>
        </section>
      </div>

      <div className="overview-grid">
        <section className="ruled-section schedule-section">
          <SectionHeading title="Today’s appointments" note={`${formatNumber(todayAppointments.length)} booked${zone ? ` (${tzAbbreviation(zone)})` : ''}`}>
            <Link className="action-link" to="/appointments"><CalendarDays size={17} aria-hidden="true" />View schedule</Link>
          </SectionHeading>
          {todayAppointments.length ? (
            <ul className="register">
              {todayAppointments.map((booking) => (
                <li key={booking.id} className={`register-row appointment-line${booking.id === next?.id ? ' current-row' : ''}`}>
                  <div className="register-mark"><time className="data-text" dateTime={booking.slot.replace(' ', 'T')}>{booking.slot.slice(11, 16)}</time>{booking.id === next?.id && <span>Next</span>}</div>
                  <div><strong>{booking.patient_name}</strong><div className="muted">{booking.service}</div></div>
                  {booking.phone && <span className="appointment-phone muted">{booking.phone}</span>}
                </li>
              ))}
            </ul>
          ) : <EmptyState title="Nothing booked today" description="New bookings for today will appear here." />}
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
                        <span className={!call.escalated ? 'muted' : 'text-danger'}>{call.escalated ? 'Escalated' : recordLabel(call.outcome)}</span>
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
          <SectionHeading title="Call outcomes" note={chartNote} />
          <Distribution calls={calls} field="outcome" />
        </section>

        <section className="ruled-section sentiment-section">
          <SectionHeading title="Caller sentiment" note={chartNote} />
          <Distribution calls={calls} field="sentiment" />
        </section>
      </div>
    </>
  )
}
