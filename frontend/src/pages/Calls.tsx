import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ChevronRight, Search, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { ActionLink, EmptyState, LoadError, LoadingRows, PageHeading } from '../components/Desk'
import { useDesk } from '../components/Layout'
import { parseTranscript, Transcript } from '../components/Transcript'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { api, type Call } from '../lib/api'
import { callDate, clockTime, formatDate, formatNumber, recordLabel } from '../lib/utils'

function CallFlags({ call }: { call: Call }) {
  return (
    <div className="call-flags">
      {call.urgency && <Badge tone={call.urgency === 'high' ? 'danger' : call.urgency === 'medium' ? 'warning' : 'default'}>{recordLabel(call.urgency)} urgency</Badge>}
      {call.sentiment && <Badge tone={call.sentiment === 'negative' ? 'danger' : call.sentiment === 'positive' ? 'success' : 'default'}>{recordLabel(call.sentiment)}</Badge>}
      {call.escalated ? <Badge tone="danger">Passed to the clinic</Badge> : null}
    </div>
  )
}

export default function Calls() {
  const { health } = useDesk()
  const zone = health?.timezone
  const [calls, setCalls] = useState<Call[] | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [params, setParams] = useSearchParams()
  const callId = params.get('call')
  const detail = useRef<HTMLElement>(null)
  const detailHeading = useRef<HTMLHeadingElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const lastSelection = useRef<HTMLAnchorElement | null>(null)
  const restoreLogFocus = useRef(false)
  const query = params.get('q') ?? ''
  const outcome = params.get('outcome') ?? 'all'
  const urgency = params.get('urgency') ?? 'all'
  const escalatedOnly = params.get('escalated') === '1'
  const filtersActive = Boolean(query.trim() || outcome !== 'all' || urgency !== 'all' || escalatedOnly)
  const queryText = query.trim().toLowerCase()
  const outcomes = [...new Set(calls?.map((call) => call.outcome))].sort()
  const filtered = calls?.filter((call) => (
    (outcome === 'all' || call.outcome === outcome) && (urgency === 'all' || call.urgency === urgency) &&
    (!escalatedOnly || call.escalated) &&
    (!queryText || `${call.caller} ${call.summary} ${call.transcript ?? ''}`.toLowerCase().includes(queryText))
  )) ?? []
  const activeCall = callId === null
    ? filtered[0]
    : (filtersActive ? filtered : calls)?.find((call) => String(call.id) === callId)
  const started = callDate(activeCall?.started_at)
  const mobileDetail = callId !== null && Boolean(activeCall)

  useEffect(() => {
    let current = true
    api.calls()
      .then((value) => { if (current) setCalls(value) })
      .catch((failure: Error) => { if (current) setError(failure.message) })
    return () => { current = false }
  }, [attempt])

  useEffect(() => {
    detail.current?.scrollTo(0, 0)
    if (mobileDetail && window.matchMedia('(max-width: 63.99rem)').matches) {
      detailHeading.current?.focus()
    } else if (restoreLogFocus.current) {
      restoreLogFocus.current = false
      const row = lastSelection.current
      if (row?.isConnected) row.focus()
      else search.current?.focus()
    }
  }, [mobileDetail, activeCall?.id])

  function updateFilters(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    setParams(next, { replace: true, preventScrollReset: true })
  }

  function clearFilters() {
    updateFilters({ q: null, outcome: null, urgency: null, escalated: null })
    search.current?.focus()
  }

  function returnToLog() {
    restoreLogFocus.current = true
    updateFilters({ call: null })
  }

  const heading = <PageHeading title="Calls" description="Find a call and read what the caller and receptionist said." />
  if (error) return <>{heading}<LoadError title="Could not load calls" message={error} retry={() => { setError(''); setAttempt(attempt + 1) }} /></>
  if (!calls) return <>{heading}<LoadingRows label="Loading calls…" /></>

  return (
    <div className={mobileDetail ? 'calls-page mobile-detail' : 'calls-page'}>
      {heading}
      <div className="call-filter-area desk-sheet">
        <div className="call-filters" role="search" aria-label="Filter calls">
          <label className="search-field">
            <span className="field-label">Search</span>
            <span><Search size={16} aria-hidden="true" /><input ref={search} type="search" value={query} onChange={(event) => updateFilters({ q: event.target.value })} placeholder="Search calls" /></span>
          </label>
          <div className="filter-field"><label htmlFor="call-outcome" className="field-label">Outcome</label>
            <select id="call-outcome" value={outcome} onChange={(event) => updateFilters({ outcome: event.target.value === 'all' ? null : event.target.value })}>
              <option value="all">All outcomes</option>
              {outcomes.map((value) => <option key={value} value={value}>{recordLabel(value)}</option>)}
            </select>
          </div>
          <div className="filter-field"><label htmlFor="call-urgency" className="field-label">Urgency</label>
            <select id="call-urgency" value={urgency} onChange={(event) => updateFilters({ urgency: event.target.value === 'all' ? null : event.target.value })}>
              <option value="all">Any urgency</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </select>
          </div>
          <label className="checkbox-field"><input type="checkbox" checked={escalatedOnly} onChange={(event) => updateFilters({ escalated: event.target.checked ? '1' : null })} />Passed to the clinic only</label>
          {filtersActive && <Button variant="ghost" onClick={clearFilters}><X size={16} aria-hidden="true" />Clear filters</Button>}
        </div>
      </div>

      <div className="calls-grid">
        <section className="call-register desk-sheet" aria-labelledby="call-log">
          <div className="section-heading">
            <h2 id="call-log">Call log</h2><span className="muted" role="status">{formatNumber(filtered.length)} of {formatNumber(calls.length)}</span>
          </div>
          {!calls.length ? (
            <EmptyState title="No calls yet" description="Completed calls and their transcripts appear here."><ActionLink to="/live">Run a practice call</ActionLink></EmptyState>
          ) : !filtered.length ? (
            <EmptyState title="No matching calls" description="Try a different search or clear the filters." />
          ) : (
            <ul className="register">
              {filtered.map((call) => {
                const time = callDate(call.started_at)
                const selected = activeCall?.id === call.id
                const selection = new URLSearchParams(params)
                selection.set('call', String(call.id))
                return (
                  <li key={call.id}>
                    <Link className={`register-row call-list-row${selected ? ' selected-row' : ''}${selected && callId === null ? ' auto-selected' : ''}${call.escalated ? ' call-escalated' : call.outcome === 'booked' ? ' call-booked' : ''}`} to={`?${selection}`}
                      onClick={(event) => { lastSelection.current = event.currentTarget }} aria-current={selected && callId !== null ? 'true' : undefined}>
                      <span className="register-mark data-text muted">{time && <time dateTime={time.toISOString()}>{clockTime(time, zone)}<small>{formatDate(time, { day: 'numeric', month: 'short' }, zone)}</small></time>}</span>
                      <div className="call-list-summary"><strong>{call.caller}</strong><p className="muted">{call.summary}</p><span className="call-list-outcome">{recordLabel(call.outcome)}</span><CallFlags call={call} /></div>
                      <ChevronRight size={16} className="row-arrow" aria-hidden="true" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className="call-detail desk-sheet" aria-label="Call transcript" ref={detail} tabIndex={0}>
          {mobileDetail && <Button variant="ghost" className="back-to-log" onClick={returnToLog}><ArrowLeft size={16} aria-hidden="true" />Back to calls</Button>}
          {activeCall ? (
            <>
              <header className="detail-heading">
                <h2 ref={detailHeading} tabIndex={-1}>{activeCall.caller}</h2>
                {started && <p className="data-text muted"><time dateTime={started.toISOString()}>{formatDate(started, { day: 'numeric', month: 'long', year: 'numeric' }, zone)} at {clockTime(started, zone)}</time></p>}
                {activeCall.summary && <p className="reading">{activeCall.summary}</p>}
                <CallFlags call={activeCall} />
              </header>
              <dl className="detail-outcome"><dt>Outcome</dt><dd>{recordLabel(activeCall.outcome)}</dd></dl>
              <h3 className="transcript-title">Transcript</h3>
              {activeCall.transcript ? <Transcript turns={parseTranscript(activeCall.transcript)} /> : <p className="muted">There’s no transcript for this call.</p>}
            </>
          ) : (
            <EmptyState title={callId && !filtersActive ? 'Call unavailable' : 'No transcript selected'} description={callId && !filtersActive ? 'Choose an entry from the call log.' : 'Select a call to read its transcript.'} />
          )}
        </section>
      </div>
      {callId !== null && !activeCall && !filtersActive && <p className="mobile-unavailable" role="status">This call is unavailable. Choose a call from the log.</p>}
    </div>
  )
}
