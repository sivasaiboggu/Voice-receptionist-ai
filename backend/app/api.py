"""FastAPI backend: chat/call simulation, bookings, calls, dashboard data."""
import os
import sys
from datetime import date, datetime, timezone
from threading import Lock
from typing import Annotated
from uuid import UUID

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", ".."))

from fastapi import Depends, FastAPI, Form, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel, Field, StringConstraints

from backend.app import agent as voice_agent
from backend.app import booking
from backend.app.db import db, init_db
from backend.app.voice import twilio_voice

app = FastAPI(title="Voice Receptionist Agent")


def _env_flag(name, default=True):
    return os.environ.get(name, str(default)).strip().lower() in ("1", "true", "yes", "on")


def _cors_origins():
    """Allowed browser origins for the dashboard.

    Set CORS_ORIGINS (comma-separated) in production to the deployed
    frontend origin, e.g. https://voice-receptionist.vercel.app.
    Defaults are the local Vite dev servers only — without this, a
    Vercel-hosted dashboard calling this API from another origin is
    blocked by the browser even though curl works.
    """
    raw = os.environ.get("CORS_ORIGINS", "").strip()
    if raw:
        return [o.strip() for o in raw.split(",") if o.strip()]
    return [
        "http://localhost:5174",
        "http://localhost:5173",
        "http://localhost:4173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:4173",
    ]


app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins(),
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)
init_db()
booking.seed_slots()

_sessions = {}
_voice_sessions = {}
_session_lock = Lock()
_MAX_SESSIONS = 100
_simulations = {}
_finished_simulations = {}
_simulation_lock = Lock()
_SIMULATOR_CALLER = "+12025550101"


def _end_abandoned(ag):
    """Log an abandoned session's call, if the caller said anything.

    Sessions are dropped in two places — a new call from the same
    number, and eviction when the session table is full — and both
    used to silently lose the transcript. A greeting-only session
    logs nothing.
    """
    if ag is not None and any(line.startswith("Caller:") for line in ag.transcript):
        ag.end_call()


def _get_session(caller):
    ag = _sessions.get(caller)
    if ag is None:
        ag = voice_agent.VoiceAgent(caller=caller)
        if len(_sessions) >= _MAX_SESSIONS:
            oldest = next(iter(_sessions))
            _end_abandoned(_sessions[oldest])
            del _sessions[oldest]
        _sessions[caller] = ag
    return ag


class Turn(BaseModel):
    caller: str = "+919573719115"
    text: str = Field(default="", max_length=2000)


class BookRequest(BaseModel):
    patient_name: str = Field(min_length=1, max_length=100)
    phone: str = "+919573719115"
    service: str = Field(min_length=1, max_length=100)
    slot: str = Field(min_length=1, max_length=20)


class CancelRequest(BaseModel):
    slot: str = Field(min_length=1, max_length=20)
    patient_name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]
    phone: str = "+919573719115"


class DemoRequest(BaseModel):
    caller: str = "+919573719115"
    turns: list[str] | None = Field(default=None, max_length=20)


class SmsRequest(BaseModel):
    to: str = Field(min_length=7, max_length=20)
    body: str = Field(min_length=1, max_length=1000)


@app.get("/health")
def health():
    # demo_mode is read per-request (not at import) so tests and
    # redeploys can flip DEMO_MODE without restarting the process.
    # The DB check makes this a real health check: "ok" must mean the
    # API can actually serve dashboard data, not just that it booted.
    try:
        with db() as conn:
            conn.execute("SELECT 1").fetchone()
        db_status = "ok"
    except Exception:
        db_status = "error"
    return {
        "ok": db_status == "ok",
        "service": "voice-receptionist-agent",
        "version": "0.3.7",
        "demo_mode": _env_flag("DEMO_MODE", True),
        "database": db_status,
        # Clinic timezone slot times are shown in, e.g. "Asia/Kolkata".
        "timezone": booking.clinic_tz_name(),
    }


@app.post("/call/start")
def call_start(caller: str = "+919573719115"):
    with _session_lock:
        prev = _sessions.get(caller)
        _end_abandoned(prev)
        _sessions.pop(caller, None)
        return {"reply": _get_session(caller).greet()}


@app.post("/call/turn")
def call_turn(turn: Turn):
    with _session_lock:
        return _turn_reply(_get_session(turn.caller), turn.text)


def _turn_reply(agent, text):
    reply = agent.handle(text)
    return {"reply": reply, "intent": agent.intent, "state": agent.state, "slots": agent.offered_slots}


@app.post("/simulation/{session_id}/start")
def start_simulation(session_id: UUID):
    if not _env_flag("DEMO_MODE"):
        raise HTTPException(status_code=403, detail="Practice calls are available in demo mode.")
    with _simulation_lock:
        if session_id in _finished_simulations:
            raise HTTPException(status_code=409, detail="This simulation has ended. Start a new call.")
        if session_id not in _simulations:
            if len(_simulations) >= _MAX_SESSIONS:
                oldest = next(iter(_simulations))
                _end_abandoned(_simulations[oldest][0])
                del _simulations[oldest]
            agent = voice_agent.VoiceAgent(caller=_SIMULATOR_CALLER, practice=True)
            _simulations[session_id] = (agent, agent.greet())
        return {"reply": _simulations[session_id][1], "caller": _SIMULATOR_CALLER}


@app.post("/simulation/{session_id}/turn")
def simulation_turn(session_id: UUID, turn: Turn):
    with _simulation_lock:
        session = _simulations.get(session_id)
        if session is None:
            raise HTTPException(status_code=404, detail="This simulation has ended or expired.")
        agent = session[0]
        if agent.escalated:
            raise HTTPException(status_code=409, detail="The caller has been handed off. End the call to finish.")
        return _turn_reply(agent, turn.text)


@app.post("/simulation/{session_id}/end")
def end_simulation(session_id: UUID):
    with _simulation_lock:
        if session_id in _finished_simulations:
            return _finished_simulations[session_id]
        session = _simulations.get(session_id)
        if session is None:
            raise HTTPException(status_code=404, detail="This simulation is no longer active.")
        result = {"ok": True, **session[0].end_call()}
        del _simulations[session_id]
        if len(_finished_simulations) >= _MAX_SESSIONS:
            del _finished_simulations[next(iter(_finished_simulations))]
        _finished_simulations[session_id] = result
        return result


@app.post("/call/book")
def call_book(req: BookRequest):
    with _session_lock:
        ag = _get_session(req.phone)
        ok, msg = ag.book(req.patient_name.strip(), req.service, req.slot.strip())
        return {"ok": ok, "message": msg, "follow_up_sms": ag.follow_up_sms}


@app.post("/call/cancel")
def call_cancel(req: CancelRequest):
    with _session_lock:
        ag = _sessions.get(req.phone)
        cancel = ag.cancel_booking if ag is not None else booking.cancel
        ok, msg = cancel(req.slot.strip(), patient_name=req.patient_name)
        return {"ok": ok, "message": msg}


@app.post("/call/end")
def call_end(caller: str = "+919573719115"):
    with _session_lock:
        ag = _sessions.get(caller)
        if ag is None:
            return {"ok": False, "message": "No active call for this caller."}
        result = ag.end_call()
        del _sessions[caller]
        return {"ok": True, **result}


@app.post("/call/demo")
def call_demo(req: DemoRequest | None = None):
    """Full simulated call end-to-end, no keys needed.

    Accepts optional custom turns, e.g. {"turns": ["I am in terrible pain"]}
    to demo an escalation instead of the default booking flow.
    """
    caller = req.caller if req else "+919573719115"
    turns = req.turns if req and req.turns else None
    return voice_agent.run_demo_call(caller=caller, turns=turns)


@app.get("/appointments")
def appointments():
    return booking.list_appointments()


@app.post("/appointments")
def create_appointment(req: BookRequest):
    booking.seed_slots()
    ok, message = booking.book(req.patient_name, req.phone, req.service, req.slot, confirmation_expected=False)
    if not ok:
        raise HTTPException(status_code=409, detail=message)
    return {"ok": True, "message": "Appointment booked."}


@app.get("/services")
def services():
    return [{"name": name, **details} for name, details in booking.SERVICES.items()]


@app.get("/slots")
def slots(service: str | None = Query(default=None), limit: int = Query(default=20, ge=1, le=100), day: date | None = None):
    # `timezone` names the zone the slot strings are in, so a dashboard
    # in another timezone can label them instead of guessing.
    # `service` (optional) filters to slots the whole service fits in —
    # the first free slot overall can be 19:30, which a 45-minute
    # cleaning would run past closing.
    if service is not None and booking.normalise_service(service) is None:
        raise HTTPException(status_code=422, detail="Unknown service.")
    return {"available": booking.available_slots(service=service, limit=limit, day=day), "timezone": booking.clinic_tz_name()}


@app.get("/calls")
def calls():
    with db() as conn:
        rows = conn.execute("SELECT * FROM calls ORDER BY id DESC LIMIT 50").fetchall()
    return [dict(r) for r in rows]


@app.get("/messages")
def messages():
    with db() as conn:
        rows = conn.execute("SELECT * FROM messages ORDER BY id DESC LIMIT 50").fetchall()
    return [dict(r) for r in rows]


@app.get("/analytics")
def analytics():
    with db() as conn:
        total = conn.execute("SELECT COUNT(*) c FROM calls").fetchone()["c"]
        booked = conn.execute("SELECT COUNT(*) c FROM appointments WHERE status='booked'").fetchone()["c"]
        esc = conn.execute("SELECT COUNT(*) c FROM calls WHERE escalated=1").fetchone()["c"]
        msgs = conn.execute("SELECT COUNT(*) c FROM messages WHERE handled=0").fetchone()["c"]
        # Calls logged today in the CLINIC timezone, from the real log —
        # the old `answer_rate: 1.0` was a constant, not a measurement:
        # every logged call was answered by definition, so it always
        # read 100% and told the dashboard nothing.
        today = booking.now_clinic().date()
        calls_today = 0
        for r in conn.execute("SELECT started_at FROM calls").fetchall():
            try:
                started = datetime.fromisoformat(r["started_at"])
            except (TypeError, ValueError):
                continue
            if started.tzinfo is None:
                started = started.replace(tzinfo=timezone.utc)
            if started.astimezone(booking.CLINIC_TZ).date() == today:
                calls_today += 1
    return {
        "calls_answered": total,
        "appointments_booked": booked,
        "escalations": esc,
        "unhandled_messages": msgs,
        "calls_today": calls_today,
    }


async def _validate_twilio(request: Request):
    if not twilio_voice.TWILIO_TOKEN:
        return
    from twilio.request_validator import RequestValidator

    signature = request.headers.get("X-Twilio-Signature", "")
    validator = RequestValidator(twilio_voice.TWILIO_TOKEN)
    if not validator.validate(str(request.url), await request.form(), signature):
        raise HTTPException(status_code=403, detail="Invalid Twilio signature.")


def _voice_xml(content):
    return Response(content=content, media_type="application/xml")


@app.post("/voice/incoming", dependencies=[Depends(_validate_twilio)])
def voice_incoming(CallSid: str = Form(...), From: str = Form(...)):
    with _session_lock:
        if CallSid not in _voice_sessions:
            if len(_voice_sessions) >= _MAX_SESSIONS:
                oldest = next(iter(_voice_sessions))
                _voice_sessions[oldest][0].end_call()
                del _voice_sessions[oldest]
            ag = voice_agent.VoiceAgent(caller=From, send_confirmation=twilio_voice.send_sms)
            _voice_sessions[CallSid] = (ag, ag.greet())
        return _voice_xml(twilio_voice.twiml_gather(_voice_sessions[CallSid][1]))


@app.post("/voice/gather", dependencies=[Depends(_validate_twilio)])
def voice_gather(CallSid: str = Form(...), SpeechResult: str = Form("")):
    with _session_lock:
        session = _voice_sessions.get(CallSid)
        if session is None:
            return _voice_xml(twilio_voice.twiml_say("This call has ended. Please call again."))
        ag = session[0]
        if not SpeechResult.strip():
            return _voice_xml(twilio_voice.twiml_say("Sorry, I didn't hear you. Goodbye."))
        reply = ag.handle(SpeechResult)
        return _voice_xml(twilio_voice.twiml_say(reply) if ag.escalated else twilio_voice.twiml_gather(reply))


@app.post("/voice/status", dependencies=[Depends(_validate_twilio)], status_code=204)
def voice_status(CallSid: str = Form(...), CallStatus: str = Form(...)):
    # The phone number's Voice status callback, separate from the Gather action.
    if CallStatus in {"completed", "busy", "failed", "no-answer", "canceled"}:
        with _session_lock:
            session = _voice_sessions.get(CallSid)
            if session is not None:
                session[0].end_call()
                del _voice_sessions[CallSid]
    return Response(status_code=204)


@app.post("/notify/sms")
def notify_sms(req: SmsRequest):
    # Demo mode returns a draft record; nothing is sent without Twilio keys.
    return twilio_voice.send_sms(req.to, req.body)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8001)
