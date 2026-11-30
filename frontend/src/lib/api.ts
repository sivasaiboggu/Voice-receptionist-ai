// The backend URL resolves in this order:
// 1. VITE_API_URL when set (blank counts as unset; trailing slashes stripped).
// 2. Local dev: the backend on http://localhost:8001.
// 3. Production with no VITE_API_URL: requests report a configuration error.
//    A visitor’s browser cannot reach the developer’s localhost.
const rawApiUrl = import.meta.env.VITE_API_URL?.trim()
export const API: string = rawApiUrl
  ? rawApiUrl.replace(/\/+$/, '')
  : import.meta.env.DEV
    ? 'http://localhost:8001'
    : ''

/** True when the dashboard knows where the backend is (always in dev). */
export const isApiConfigured = import.meta.env.DEV || Boolean(rawApiUrl)

export type Health = { ok: boolean; service: string; version: string; demo_mode: boolean; database: string; timezone: string }
export type Call = { id: number; caller: string; summary: string; sentiment: string; urgency: string; outcome: string; escalated: number; started_at?: string; transcript?: string }
export type Appt = { id: number; patient_name: string; phone?: string; service: string; slot: string; status: string; created_at?: string }
export type Stats = { calls_answered: number; appointments_booked: number; escalations: number; unhandled_messages: number; calls_today: number }
export type EndCallResult = { ok: boolean; call_id: number; caller: string; outcome: string; escalated: boolean; sentiment: string; urgency: string; summary: string; transcript: string; follow_up_sms: string | null }
export type Service = { name: string; minutes: number; price: number }
export type CallTurn = { reply: string; intent: string; state: string; slots: string[] }

const TIMEOUT_MS = 10_000

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
  }
}

function configError(): Error {
  return new Error(
    'Set VITE_API_URL to the backend URL in your deployment environment, ' +
    'e.g. https://voice-receptionist-api.onrender.com (no trailing slash), then redeploy the frontend.',
  )
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!isApiConfigured) throw configError()
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const r = await fetch(`${API}${path}`, { ...init, signal: ctrl.signal })
    // Read as text once: a misconfigured API base (e.g. pointing at the
    // frontend itself) returns the SPA's index.html with a 200, and
    // r.json() on HTML throws a bare SyntaxError that hides the cause.
    const text = await r.text()
    let body: unknown = null
    try { body = text ? JSON.parse(text) : null } catch { body = null }
    if (!r.ok) {
      const detail = (body as { detail?: unknown; message?: unknown } | null)?.detail
        ?? (body as { detail?: unknown; message?: unknown } | null)?.message
      throw new ApiError(typeof detail === 'string' ? detail : `API ${r.status}`, r.status)
    }
    if (body === null) {
      throw new Error(
        `API at ${API || 'this site'} returned a response the dashboard could not read. Set VITE_API_URL to the backend URL.`,
      )
    }
    return body as T
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') {
      throw new Error(`API at ${API} timed out. Check that the backend is running and try again.`)
    }
    if (e instanceof TypeError) {
      throw new Error(`Could not reach the API at ${API}. Check that the backend is running and allows requests from this site.`)
    }
    throw e
  } finally {
    clearTimeout(timer)
  }
}

async function get<T>(path: string): Promise<T> {
  return request<T>(path)
}
async function post<T>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
}

export const api = {
  health: () => get<Health>('/health'),
  calls: () => get<Call[]>('/calls'),
  appointments: () => get<Appt[]>('/appointments'),
  services: () => get<Service[]>('/services'),
  slots: (service: string, day: string) => get<{ available: string[]; timezone: string }>(`/slots?${new URLSearchParams({ service, day })}`),
  analytics: () => get<Stats>('/analytics'),
  startSimulation: (id: string) => post<{ reply: string; caller: string }>(`/simulation/${id}/start`),
  simulationTurn: (id: string, text: string) => post<CallTurn>(`/simulation/${id}/turn`, { text }),
  endSimulation: (id: string) => post<EndCallResult>(`/simulation/${id}/end`),
  bookAppointment: (patient_name: string, service: string, slot: string, phone: string) =>
    post<{ ok: boolean; message: string }>('/appointments', { patient_name, service, slot, phone }),
  cancelAppointment: (slot: string, patient_name?: string) =>
    post<{ ok: boolean; message: string }>('/call/cancel', { slot, patient_name }),
}
