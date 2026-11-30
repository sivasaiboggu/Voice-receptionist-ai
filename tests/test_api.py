"""API tests: validation, TwiML content type, cancel + demo endpoints.

Uses FastAPI's TestClient against a scratch SQLite file (the app reads
the DB path dynamically, so the fixture redirect applies to requests).
No real calls or SMS are made — /notify/sms stays in demo mode.
"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import pytest
from fastapi.testclient import TestClient

from backend.app.db import init_db

TEST_DB = "/tmp/test_receptionist_api.db"


@pytest.fixture(autouse=True)
def fresh_db(monkeypatch):
    if os.path.exists(TEST_DB):
        os.remove(TEST_DB)
    init_db(TEST_DB)
    import backend.app.db as dbmod

    monkeypatch.setattr(dbmod, "DB_PATH", TEST_DB)
    from backend.app import booking

    booking.seed_slots()
    yield


@pytest.fixture()
def client():
    from backend.app.api import app

    return TestClient(app)


def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["ok"] is True


def test_health_reports_demo_mode_and_db(client):
    body = client.get("/health").json()
    assert body["demo_mode"] is True
    assert body["database"] == "ok"
    assert body["service"] == "voice-receptionist-agent"


def test_health_demo_mode_follows_env(client, monkeypatch):
    monkeypatch.setenv("DEMO_MODE", "false")
    assert client.get("/health").json()["demo_mode"] is False


def test_cors_preflight_allows_local_dashboard(client):
    r = client.options("/health", headers={
        "Origin": "http://localhost:5174",
        "Access-Control-Request-Method": "GET",
    })
    assert r.status_code == 200
    assert r.headers.get("access-control-allow-origin") == "http://localhost:5174"


def test_cors_preflight_rejects_unlisted_origin(client):
    r = client.options("/health", headers={
        "Origin": "https://untrusted.example",
        "Access-Control-Request-Method": "GET",
    })
    assert r.headers.get("access-control-allow-origin") is None


def test_db_path_honours_sqlite_database_url(monkeypatch):
    from backend.app.db import _resolve_db_path

    monkeypatch.setenv("DATABASE_URL", "sqlite:////tmp/voice-test.db")
    assert _resolve_db_path() == "/tmp/voice-test.db"
    # A non-sqlite URL (e.g. Postgres) is not supported: fall back to the
    # default SQLite file instead of pointing at the wrong database.
    monkeypatch.setenv("DATABASE_URL", "postgresql://user:pass@host/db")
    assert _resolve_db_path().endswith("receptionist.db")


def test_demo_call_books(client):
    r = client.post("/call/demo", json={})
    assert r.status_code == 200
    assert r.json()["outcome"] == "booked"


def test_demo_custom_turns_escalate(client):
    r = client.post("/call/demo", json={"turns": ["I am in terrible pain"]})
    assert r.status_code == 200
    assert r.json()["escalated"] is True


def test_book_empty_name_is_422(client):
    r = client.post("/call/book", json={
        "patient_name": "", "phone": "+91 90000 00001",
        "service": "Teeth cleaning", "slot": "2026-11-21 10:00",
    })
    assert r.status_code == 422


def test_book_unknown_service_is_not_ok(client):
    slots = client.get("/slots").json()["available"]
    assert slots
    r = client.post("/call/book", json={
        "patient_name": "Asha", "phone": "+91 90000 00001",
        "service": "Brain surgery", "slot": slots[0],
    })
    assert r.status_code == 200
    assert r.json()["ok"] is False


def test_slots_limit_clamped(client):
    r = client.get("/slots?limit=500")
    assert r.status_code == 422  # Query(ge=1, le=100)
    r = client.get("/slots?limit=5")
    assert len(r.json()["available"]) <= 5


def test_cancel_invalid_slot(client):
    r = client.post("/call/cancel", json={"slot": "not-a-slot", "patient_name": "Asha"})
    assert r.status_code == 200
    assert r.json()["ok"] is False


def test_voice_incoming_returns_xml(client):
    r = client.post("/voice/incoming", data={"CallSid": "CA-incoming", "From": "+919999999999"})
    assert r.status_code == 200
    assert "application/xml" in r.headers["content-type"]
    assert r.text.startswith("<?xml")


def test_voice_gather_reads_twilio_form_data(client):
    """Twilio posts urlencoded FORM data, not query params: the spoken
    result must reach the agent, or every Twilio caller hears the
    'I don't have that information' fallback for a question the KB
    answers (regression: the old query-param signature dropped it)."""
    client.post("/voice/incoming", data={"CallSid": "CA-form", "From": "+919999999999"})
    r = client.post("/voice/gather", data={
        "SpeechResult": "What are your opening hours?",
        "CallSid": "CA-form",
    })
    assert r.status_code == 200
    assert "application/xml" in r.headers["content-type"]
    assert "9:00 AM" in r.text
    assert "don't have that information" not in r.text


def test_notify_sms_stays_in_demo_mode(client):
    r = client.post("/notify/sms", json={"to": "+919573719115", "body": "hello"})
    assert r.status_code == 200
    assert r.json()["sent"] is False
    assert r.json()["mode"] == "demo"


def test_live_call_session_start_turn_end(client):
    """The turn-by-turn session flow the Live Call page drives: start greets,
    each turn returns the agent reply with intent/state, end logs the call
    and returns the transcript, summary and outcome."""
    r = client.post("/call/start", params={"caller": "+919999999999"})
    assert r.status_code == 200
    assert "Sunrise Dental Clinic" in r.json()["reply"]

    r = client.post("/call/turn", json={"caller": "+919999999999", "text": "What are your opening hours?"})
    assert r.status_code == 200
    body = r.json()
    assert body["intent"] in ("hours", "faq")
    assert body["state"] == "confirm"
    assert body["reply"]

    r = client.post("/call/end", params={"caller": "+919999999999"})
    assert r.status_code == 200
    body = r.json()
    assert body["ok"] is True
    assert body["outcome"] == "answered"
    assert "Agent: Hello" in body["transcript"]
    assert "opening hours" in body["transcript"].lower()
    assert body["summary"]


def test_live_call_turn_escalates_and_end_reports_it(client):
    client.post("/call/start", params={"caller": "+918888888888"})
    r = client.post("/call/turn", json={"caller": "+918888888888", "text": "I am in terrible pain and bleeding"})
    assert r.json()["intent"] == "emergency"
    assert r.json()["state"] == "escalate"
    body = client.post("/call/end", params={"caller": "+918888888888"}).json()
    assert body["escalated"] is True
    assert body["outcome"] == "escalated-emergency"


def test_call_end_without_active_call_is_not_ok(client):
    r = client.post("/call/end", params={"caller": "+917777777777"})
    assert r.status_code == 200
    assert r.json()["ok"] is False


def test_call_turn_empty_text_is_handled_not_a_crash(client):
    client.post("/call/start", params={"caller": "+916666666666"})
    r = client.post("/call/turn", json={"caller": "+916666666666", "text": ""})
    assert r.status_code == 200
    assert r.json()["intent"] == "unknown"
    assert "didn't quite catch" in r.json()["reply"]


def test_call_start_logs_abandoned_call(client):
    """Starting a second call for the same number used to silently drop
    the first session — its transcript and outcome were never logged."""
    caller = "+915555555555"
    client.post("/call/start", params={"caller": caller})
    client.post("/call/turn", json={"caller": caller, "text": "What are your opening hours?"})
    client.post("/call/start", params={"caller": caller})
    calls = [c for c in client.get("/calls").json() if c["caller"] == caller]
    assert len(calls) == 1
    assert calls[0]["outcome"] == "answered"
    assert "opening hours" in calls[0]["transcript"].lower()
    # The new session is still live and endable.
    r = client.post("/call/end", params={"caller": caller})
    assert r.json()["ok"] is True


def test_call_start_with_no_caller_turn_logs_nothing(client):
    """A session that never got past the greeting is not worth a log row:
    starting over before the caller speaks must not create an empty call."""
    caller = "+915444444444"
    client.post("/call/start", params={"caller": caller})
    client.post("/call/start", params={"caller": caller})
    calls = [c for c in client.get("/calls").json() if c["caller"] == caller]
    assert calls == []
    client.post("/call/end", params={"caller": caller})


def test_session_eviction_logs_abandoned_call(client, monkeypatch):
    """Round 8: when the session table is full, evicting the oldest
    session used to drop it without logging — its transcript was lost
    even though /call/start already logged abandoned same-number
    sessions. The evicted call must now be in the log."""
    import backend.app.api as api_mod

    api_mod._sessions.clear()
    monkeypatch.setattr(api_mod, "_MAX_SESSIONS", 2)
    try:
        victim = "+915666666666"
        client.post("/call/start", params={"caller": victim})
        client.post("/call/turn", json={"caller": victim, "text": "What are your opening hours?"})
        client.post("/call/start", params={"caller": "+915666666667"})
        client.post("/call/start", params={"caller": "+915666666668"})
        calls = [c for c in client.get("/calls").json() if c["caller"] == victim]
        assert len(calls) == 1
        assert "opening hours" in calls[0]["transcript"].lower()
    finally:
        api_mod._sessions.clear()
        client.post("/call/end", params={"caller": "+915666666667"})
        client.post("/call/end", params={"caller": "+915666666668"})


def test_notify_sms_twilio_api_error_is_demo_record_not_500(client, monkeypatch):
    """Twilio keys set but the API call itself fails (bad number, bad
    credentials, outage): /notify/sms used to raise a 500. It must
    return a demo record with the error instead."""
    import sys
    import types

    import backend.app.voice.twilio_voice as tv

    monkeypatch.setattr(tv, "TWILIO_SID", "ACxxxx")
    monkeypatch.setattr(tv, "TWILIO_TOKEN", "tok")
    monkeypatch.setattr(tv, "TWILIO_NUMBER", "+15005550006")

    twilio_mod = types.ModuleType("twilio")
    rest_mod = types.ModuleType("twilio.rest")

    class FailingClient:
        def __init__(self, *a, **k):
            pass

        @property
        def messages(self):
            class _Messages:
                def create(self, **k):
                    raise RuntimeError("Unable to create record: bad number")

            return _Messages()

    rest_mod.Client = FailingClient
    twilio_mod.rest = rest_mod
    monkeypatch.setitem(sys.modules, "twilio", twilio_mod)
    monkeypatch.setitem(sys.modules, "twilio.rest", rest_mod)

    r = client.post("/notify/sms", json={"to": "+919573719115", "body": "hello"})
    assert r.status_code == 200
    body = r.json()
    assert body["sent"] is False
    assert "Twilio send failed" in body["error"]


def test_notify_sms_missing_twilio_package_is_demo_record(client, monkeypatch):
    """Twilio keys set but the twilio package not installed: same
    guarantee — a demo record, not a 500 (round 6 fixed this path for
    the import; this pins it at the endpoint)."""
    import sys

    import backend.app.voice.twilio_voice as tv

    monkeypatch.setattr(tv, "TWILIO_SID", "ACxxxx")
    monkeypatch.setattr(tv, "TWILIO_TOKEN", "tok")
    monkeypatch.setattr(tv, "TWILIO_NUMBER", "+15005550006")
    monkeypatch.setitem(sys.modules, "twilio", None)

    r = client.post("/notify/sms", json={"to": "+919573719115", "body": "hello"})
    assert r.status_code == 200
    body = r.json()
    assert body["sent"] is False
    assert "not installed" in body["error"]


def test_simulation_books_through_offered_slot_and_logs_once(client):
    from uuid import uuid4

    session = f"/simulation/{uuid4()}"
    other = f"/simulation/{uuid4()}"
    greeting = client.post(f"{session}/start").json()
    assert greeting["caller"] == "+12025550101"
    assert client.post(f"{other}/start").is_success

    options = client.post(f"{session}/turn", json={"text": "Book a teeth cleaning appointment"}).json()
    assert options["state"] == "book" and options["slots"]
    assert all(slot[11:] not in {"13:00", "13:30", "19:30"} for slot in options["slots"])

    slot = options["slots"][0]
    choice = client.post(f"{session}/turn", json={"text": slot}).json()
    assert "may I have your name" in choice["reply"]
    booked = client.post(f"{session}/turn", json={"text": "My name is Asha Rao"}).json()
    assert booked["reply"].startswith("Booked:")
    assert "confirmation will be sent" not in booked["reply"]
    assert booked["slots"] == []

    handoff = client.post(f"{other}/turn", json={"text": "I am in terrible pain"}).json()
    assert handoff["state"] == "escalate"
    assert client.post(f"{other}/turn", json={"text": "What time do you open?"}).status_code == 409

    result = client.post(f"{session}/end").json()
    assert result["outcome"] == "booked" and result["follow_up_sms"]
    assert f"Caller: {slot}" in result["transcript"]
    assert "terrible pain" not in result["transcript"]
    assert client.post(f"{session}/end").json() == result
    assert client.post(f"{session}/turn", json={"text": "Thank you"}).status_code == 404

    escalated = client.post(f"{other}/end").json()
    assert escalated["outcome"] == "escalated-emergency"
    assert "Asha Rao" not in escalated["transcript"]
    assert {call["id"] for call in client.get("/calls").json()} == {result["call_id"], escalated["call_id"]}
    assert [(item["patient_name"], item["slot"]) for item in client.get("/appointments").json()] == [("Asha Rao", slot)]


def test_practice_calls_require_demo_mode(client, monkeypatch):
    from uuid import uuid4

    monkeypatch.setenv("DEMO_MODE", "false")
    response = client.post(f"/simulation/{uuid4()}/start")
    assert response.status_code == 403
    assert client.get("/calls").json() == []


def test_desk_booking_uses_service_and_clinic_day_and_refreshes_after_conflict(client):
    from datetime import timedelta

    from backend.app import booking

    day = (booking.now_clinic().date() + timedelta(days=1)).isoformat()
    service = "Root canal treatment"
    services = {item["name"]: item for item in client.get("/services").json()}
    assert services[service]["minutes"] == 60
    params = {"service": service, "day": day}
    times = client.get("/slots", params=params).json()
    assert times["timezone"] == booking.clinic_tz_name()
    assert times["available"] and all(slot.startswith(day) for slot in times["available"])
    assert client.get("/slots", params={"day": "tomorrow"}).status_code == 422

    slot = times["available"][0]
    payload = {"service": service, "slot": slot, "patient_name": "Desk Patient", "phone": "+12025550105"}
    assert client.post("/appointments", json=payload).json()["message"] == "Appointment booked."
    assert client.post("/appointments", json={**payload, "patient_name": "Other Patient"}).status_code == 409
    assert slot not in client.get("/slots", params=params).json()["available"]
    assert client.get("/calls").json() == []
    cancelled = client.post("/call/cancel", json={"slot": slot, "patient_name": "Desk Patient"})
    assert cancelled.json()["ok"]
    assert slot in client.get("/slots", params=params).json()["available"]


def test_custom_price_demo_does_not_create_an_unrequested_booking(client):
    result = client.post("/call/demo", json={"turns": ["How much does cleaning cost?"]}).json()
    assert result["outcome"] == "answered"
    assert any("Rs 1,500" in reply for reply in result["replies"])
    assert client.get("/appointments").json() == []


@pytest.mark.parametrize("name", [{}, {"patient_name": ""}, {"patient_name": "   "}, {"patient_name": None}])
def test_cancel_requires_a_nonblank_name(client, name):
    slot = client.get("/slots", params={"service": "General checkup"}).json()["available"][0]
    appointment = {"patient_name": "Asha Rao", "service": "General checkup", "slot": slot}
    assert client.post("/appointments", json=appointment).is_success
    assert client.post("/call/cancel", json={"slot": slot, **name}).status_code == 422
    assert client.get("/appointments").json()[0]["status"] == "booked"


@pytest.mark.parametrize("service", ["Filling", "   "])
def test_slots_returns_error_for_unknown_service(client, service):
    response = client.get("/slots", params={"service": service})
    assert response.status_code == 422
    assert response.json()["detail"] == "Unknown service."


def test_legacy_turn_and_end_share_session_lock(client, monkeypatch):
    from concurrent.futures import ThreadPoolExecutor
    from threading import Event

    from backend.app import api

    turn_entered, finish_turn = Event(), Event()
    caller = "+12025550123"
    assert client.post("/call/start", params={"caller": caller}).is_success
    original = api._turn_reply

    def paused_turn(agent, text):
        assert api._session_lock.locked()
        turn_entered.set()
        assert finish_turn.wait(5)
        return original(agent, text)

    monkeypatch.setattr(api, "_turn_reply", paused_turn)
    with ThreadPoolExecutor(max_workers=2) as pool:
        turn = pool.submit(client.post, "/call/turn", json={"caller": caller, "text": "What are your opening hours?"})
        try:
            assert turn_entered.wait(5)
            end = pool.submit(client.post, "/call/end", params={"caller": caller})
        finally:
            finish_turn.set()
        assert turn.result().is_success
        assert "Caller: What are your opening hours?" in end.result().json()["transcript"]


def test_voice_status_logs_each_call_once_and_silence_is_not_a_turn(client, monkeypatch):
    from backend.app import agent

    ticks = iter((30, 32, 42, 48))
    monkeypatch.setattr(agent, "monotonic", lambda: next(ticks))
    caller = "+919999999999"
    for sid in ("CA-speaking", "CA-quiet"):
        form = {"CallSid": sid, "From": caller}
        assert client.post("/voice/incoming", data=form).is_success
        assert client.post("/voice/incoming", data=form).is_success

    heard = client.post("/voice/gather", data={"CallSid": "CA-speaking", "SpeechResult": "What are your opening hours?"})
    assert "9:00 AM" in heard.text and "<Gather" in heard.text
    quiet = client.post("/voice/gather", data={"CallSid": "CA-quiet", "SpeechResult": " "})
    assert "didn't hear you" in quiet.text
    assert client.post("/voice/status", data={"CallSid": "CA-speaking", "CallStatus": "in-progress"}).status_code == 204
    assert client.get("/calls").json() == []

    for sid in ("CA-speaking", "CA-quiet", "CA-speaking"):
        assert client.post("/voice/status", data={"CallSid": sid, "CallStatus": "completed"}).status_code == 204

    quiet_call, speaking_call = client.get("/calls").json()
    assert speaking_call["duration_seconds"] == 12
    assert speaking_call["transcript"].count("Agent: Hello") == 1
    assert "Caller: What are your opening hours?" in speaking_call["transcript"]
    assert quiet_call["duration_seconds"] == 16
    assert quiet_call["caller"] == caller
    assert "Caller:" not in quiet_call["transcript"]
    assert quiet_call["summary"] == "Call ended before a request was resolved."


def test_voice_webhook_validates_configured_signature(client, monkeypatch):
    from twilio.request_validator import RequestValidator

    from backend.app.voice import twilio_voice

    token = "test-token"
    monkeypatch.setattr(twilio_voice, "TWILIO_TOKEN", token)
    form = {"CallSid": "CA-signed", "CallStatus": "completed"}
    signature = RequestValidator(token).compute_signature("http://testserver/voice/status", form)
    assert client.post("/voice/status", data=form).status_code == 403
    assert client.post("/voice/status", data=form, headers={"X-Twilio-Signature": signature}).status_code == 204


@pytest.mark.parametrize("sent", [True, False])
def test_voice_booking_updates_confirmation_flag_only_after_sms_success(client, monkeypatch, sent):
    from backend.app.voice import twilio_voice

    texts = []

    def send(to, body):
        texts.append((to, body))
        return {"sent": sent}

    monkeypatch.setattr(twilio_voice, "send_sms", send)
    caller = "+919999999999"
    sid = f"CA-send-{sent}"
    assert client.post("/voice/incoming", data={"CallSid": sid, "From": caller}).is_success
    slot = client.get("/slots", params={"service": "Teeth cleaning"}).json()["available"][0]
    for speech in (f"Book teeth cleaning on {slot}", "My name is Asha Rao"):
        reply = client.post("/voice/gather", data={"CallSid": sid, "SpeechResult": speech})
        assert reply.is_success
    assert "Booked:" in reply.text
    assert ("Confirmation sent" in reply.text) == sent
    assert texts == [(caller, f"Hi Asha Rao, your Teeth cleaning at Sunrise Dental Clinic is confirmed for {slot}. Call us if you need to reschedule.")]
    assert client.get("/appointments").json()[0]["confirmation_sent"] == int(sent)
