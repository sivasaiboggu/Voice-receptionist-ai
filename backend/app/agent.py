"""Voice agent core — hand-rolled state machine (no framework needed).

Flow: greet → understand intent → RAG / booking / message / escalate
→ confirm → log call (transcript + summary + sentiment + urgency).

Free by design: STT/TTS are mock in demo mode (real Twilio + Gemini
wiring is in voice/twilio_voice.py, optional, keys via .env).
The state machine itself is dependency-light so tests run anywhere.
"""
import os
import re
from time import monotonic

from . import booking, rag
from .db import db, init_db

BUSINESS = os.environ.get("BUSINESS_NAME", "Sunrise Dental Clinic")

# Word-boundary keyword sets. Substring matching used to misfire badly
# ("visited" counted as a booking, "when" as an hours question, "agent"
# in "voice agent" as a human request), so every keyword is matched as a
# whole word or phrase. Priority order is deliberate: an emergency always
# wins, a cancellation beats a booking ("cancel my appointment" contains
# "appointment"), a price question beats a booking ("How much does
# cleaning cost?" names the service but asks its price), and a human
# request beats a FAQ.
INTENTS = {
    "book": ["book", "booking", "appointment", "schedule", "checkup", "check-up",
             "cleaning", "visit", "see a dentist", "see the dentist"],
    "hours": ["open", "hours", "timing", "timings", "close", "closed", "closing"],
    "price": ["price", "prices", "cost", "costs", "fee", "fees", "charge",
              "charges", "how much"],
    "services": ["service", "services", "treatment", "treatments", "offer",
                 "offers", "provide", "what do you do"],
    "emergency": ["pain", "emergency", "urgent", "bleeding", "swelling",
                  "accident", "broken tooth", "hurt", "hurts", "aching"],
    "cancel": ["cancel", "cancelled", "cancellation", "reschedule", "postpone",
               "change my appointment", "move my appointment"],
    "message": ["message", "call me back", "callback", "leave a message",
                "take a message"],
}

SLOT_RE = re.compile(r"\d{4}-\d{2}-\d{2} \d{2}:\d{2}")
_NAME_WORD = r"[^\W\d_]+(?:['’.-][^\W\d_]+)*\.?"
NAME_RE = re.compile(rf"{_NAME_WORD}(?:\s+{_NAME_WORD}){{0,4}}")
_NAME_INTRO_RE = re.compile(
    rf"(?:^|{SLOT_RE.pattern}\s*,?\s*)(?:my name is|this is|i am|i['’]m|call me)\s+(.+)$",
    re.IGNORECASE,
)


def extract_name(text):
    """Pull a caller's name out of a turn: a bare name ("Rahul") or an
    introduction ("My name is Rahul", "This is Rahul", "I'm Rahul").

    Returns None when the text is not a name. Only a plain statement
    can carry one: a request ("book ..."), a question ("what time ...")
    or an emergency ("I am in terrible pain" — which matches the
    "I am ..." shape) is never taken as a name. Neither is a bare
    acknowledgement ("Yes" after "may I have your name?" used to book
    the patient as "Yes") nor a state ("I am fine", "I'm sorry",
    "I am sick") — the word after "I am" is not always a name.
    """
    t = (text or "").strip()
    if not t:
        return None
    if t.lower().rstrip(".!?") in _ACKNOWLEDGEMENTS:
        return None
    if classify_intent(t) not in ("faq", "cancel"):
        return None
    match = _NAME_INTRO_RE.search(t)
    name = (match.group(1) if match else t).strip().rstrip(".")
    return name if _looks_like_name(name) else None


# Bare acknowledgements are never a name, however they arrive.
_ACKNOWLEDGEMENTS = {"yes", "yeah", "yep", "ok", "okay", "sure", "no", "nope"}

# Words that follow "I am / I'm" and are a state, not a name — the
# intro pattern alone cannot tell "I'm Rahul" from "I'm sorry".
_NOT_A_NAME = {
    "fine", "good", "great", "ok", "okay", "here", "ready", "well",
    "sorry", "afraid", "sure", "happy", "sick", "ill", "unwell",
    "hurt", "hurting", "bleeding", "pain", "tired", "busy",
}


_SENTENCE_WORDS = {
    "what", "where", "when", "why", "which", "who", "how", "whose", "whom",
    "i", "i'm", "i'd", "you", "your", "we", "they", "my", "me",
    "it", "its", "this", "that", "these", "there", "the", "is", "are",
    "am", "was", "were", "do", "does", "did", "can", "could", "would",
    "will", "should", "please", "tell", "need", "want", "have", "hello",
    "hi", "thank", "thanks", "actually", "just", "not", "right",
}


def _looks_like_name(name):
    if len(name) > 60 or not NAME_RE.fullmatch(name):
        return False
    words = [word.rstrip(".").casefold().replace("’", "'") for word in name.split()]
    return words[0] not in _NOT_A_NAME and not any(
        word in _SENTENCE_WORDS or word in _ACKNOWLEDGEMENTS for word in words
    )


def _has_keyword(text, keyword):
    return re.search(r"\b" + re.escape(keyword) + r"\b", text) is not None


def _service_variants(name):
    """Name forms a caller might use: the full name, plus the distinctive
    short form ('root canal' for 'Root canal treatment', 'braces' for
    'Braces consultation')."""
    yield name
    words = name.split()
    if len(words) > 2:
        yield " ".join(words[:2])
    if words[0].lower() in ("braces",):
        yield words[0]


def _mentions_service(text):
    """True when the caller names a service we offer ('root canal', ...)."""
    return any(
        _has_keyword(text, variant.lower())
        for name in booking.SERVICES
        for variant in _service_variants(name)
    )


_EMERGENCY_TERMS = "|".join(map(re.escape, INTENTS["emergency"]))
_EMERGENCY_RE = re.compile(rf"\b(?:{_EMERGENCY_TERMS})\b")
_NEGATED_EMERGENCY_RE = re.compile(
    rf"\b(?:no|not|never|without|(?:don|doesn|didn|isn|aren|wasn|weren)['’]t)"
    rf"(?:\s+(?:have|having|feel|feeling|in|an?|any|longer|really|much|"
    rf"severe|bad|terrible|currently|experiencing))*\s+(?:{_EMERGENCY_TERMS})\b"
    rf"(?:\s*(?:,|and\b|or\b|nor\b)\s*(?:{_EMERGENCY_TERMS})\b)*"
)
_HUMAN_REQUEST_RE = re.compile(
    r"\b(?:speak|talk|connect|transfer|put)\s+(?:(?:me|through)\s+)*"
    r"(?:to|with)\s+(?:(?:a|an|the|your|real|live|member of)\s+)*"
    r"(?:human|person|agent|manager|representative|staff|team|someone)\b"
    r"|\b(?:need|want|i'd like|i would like)\s+(?:a\s+)?(?:real\s+)?human\b"
    r"|^\s*(?:human|real person|representative)(?:\s+please)?[.!?]*\s*$"
)


def classify_intent(text):
    """Classify one caller turn. Never raises on odd input."""
    if not text or not str(text).strip():
        return "unknown"
    t = str(text).lower()
    if _EMERGENCY_RE.search(_NEGATED_EMERGENCY_RE.sub(" ", t)):
        return "emergency"
    if any(_has_keyword(t, w) for w in INTENTS["cancel"]):
        return "cancel"
    if _HUMAN_REQUEST_RE.search(t):
        return "human"
    # A price question beats a booking: "How much does cleaning cost?"
    # names the service ("cleaning" is a booking keyword) but asks its
    # price — the old order answered it with a list of slots instead of
    # the Rs 1,500 the knowledge base has, and the demo call's own
    # price turn came back as a booking offer.
    if any(_has_keyword(t, w) for w in INTENTS["price"]):
        return "price"
    if any(_has_keyword(t, w) for w in INTENTS["book"]):
        return "book"
    # "What time do you do root canal?" is a services question, not hours.
    if any(_has_keyword(t, w) for w in INTENTS["hours"]) and not _mentions_service(t):
        return "hours"
    if any(_has_keyword(t, w) for w in INTENTS["price"]):
        return "price"
    if any(_has_keyword(t, w) for w in INTENTS["services"]) or _mentions_service(t):
        return "services"
    if any(_has_keyword(t, w) for w in INTENTS["message"]):
        return "message"
    return "faq"


def detect_sentiment(text):
    t = str(text).lower()
    if any(_has_keyword(t, w) for w in ["angry", "furious", "terrible", "worst", "pain", "bleeding"]):
        return "negative"
    if any(_has_keyword(t, w) for w in ["thank", "thanks", "great", "happy", "excellent", "wonderful"]):
        return "positive"
    return "neutral"


def detect_urgency(text, intent):
    if intent == "emergency":
        return "high"
    if any(_has_keyword(str(text).lower(), w) for w in ["today", "asap", "urgent", "now"]):
        return "medium"
    return "low"


_OUTCOME_SUMMARIES = {
    "booked": "Appointment booked.",
    "cancelled": "Appointment cancelled.",
    "message-taken": "Message taken for the clinic.",
    "escalated-emergency": "Urgent call flagged for the clinic.",
    "escalated-human-request": "Caller requested a clinic team member.",
    "answered": "Caller inquiry handled.",
}


def extract_slot(text):
    """Pull a 'YYYY-MM-DD HH:MM' slot out of free text, if present."""
    m = SLOT_RE.search(str(text or ""))
    return m.group(0) if m else None


def extract_service(text):
    """Pull a service name we offer out of free text, if present."""
    t = str(text or "")
    for name in booking.SERVICES:
        for variant in _service_variants(name):
            if _has_keyword(t.lower(), variant.lower()):
                return name
    return None


class VoiceAgent:
    """One call = one agent instance, with a transcript and a state."""

    def __init__(self, caller="+91 00000 00000", *, practice=False, send_confirmation=None):
        self.caller = caller
        self.started_at = booking.now_utc().isoformat()
        self._started_clock = monotonic()
        self._send_confirmation = None if practice else send_confirmation
        self.transcript = []
        self.state = "greet"
        self.intent = None
        self.escalated = False
        self.outcome = None
        self.pending = None  # (service, slot) awaiting the caller's name
        self.pending_slot = None  # a slot the caller named before naming a service
        self.pending_name = None  # a name given before the slot/service was settled
        self.pending_service = None  # a service named before a slot was settled
        self.pending_cancel = None  # a slot awaiting a name check before cancelling
        self.follow_up_sms = None
        self.offered_slots = []
        init_db()
        booking.seed_slots()

    def say(self, speaker, text):
        self.transcript.append(f"{speaker}: {text}")
        return text

    def greet(self):
        self.state = "understand"
        return self.say(
            "Agent",
            f"Hello, thank you for calling {BUSINESS}. "
            "I can book an appointment, answer questions about our services and prices, "
            "or connect you to a person. How can I help?",
        )

    def handle(self, caller_text):
        """One caller turn → agent reply. Returns the agent's spoken reply."""
        self.offered_slots = []
        text = "" if caller_text is None else str(caller_text)
        self.say("Caller", text)
        if not text.strip():
            self.intent = "unknown"
            return self.say(
                "Agent",
                "Sorry, I didn't quite catch that — could you say it again? "
                "I can book an appointment, answer questions, or connect you to a person.",
            )

        intent = classify_intent(text)
        if intent in ("emergency", "human"):
            self.intent = intent
            self.escalated = True
            self.state = "escalate"
            self.pending = self.pending_name = self.pending_service = self.pending_slot = self.pending_cancel = None
            if intent == "emergency":
                self.outcome = "escalated-emergency"
                return self.say(
                    "Agent", "I'm sorry to hear that — urgent cases are seen the same day. "
                    "I'm connecting you to the clinic now, and I've flagged this as urgent. "
                    "Please stay on the line.",
                )
            self.outcome = "escalated-human-request"
            return self.say("Agent", "Of course — I'll connect you to a member of our team now.")

        # A turn can answer a question left open by the previous turn.
        slot = extract_slot(text)
        if self.state == "cancel" and self.pending_cancel:
            # The caller is answering "your name, so I cancel the right
            # appointment?" — a name cancels (name-checked, so one caller
            # cannot cancel someone else's appointment by naming a time);
            # a different time switches the slot; anything else drops the
            # pending cancel and is handled as a fresh turn.
            name = extract_name(text) if intent in ("faq", "cancel") else None
            if name:
                slot_to_cancel = self.pending_cancel
                self.intent = "cancel"
                ok, msg = booking.cancel(slot_to_cancel, patient_name=name)
                if ok:
                    self.pending_cancel = None
                    self.state = "confirm"
                    self.outcome = "cancelled"
                    return self.say("Agent", msg + " Is there anything else I can help with?")
                # The name did not match — but is there a booking on
                # that slot at all? If yes, the caller may have
                # misspoken the name: keep the cancel open and invite
                # the right name instead of dropping the whole cancel
                # (the old code cleared the pending cancel on any
                # failure, so "Asha" after "Wrong Name" fell through
                # to the RAG fallback). If nothing is booked on the
                # slot, the cancel is dead and the state clears.
                with db() as conn:
                    row = conn.execute(
                        "SELECT 1 FROM appointments WHERE slot=? AND status='booked'",
                        (slot_to_cancel,),
                    ).fetchone()
                if row:
                    return self.say(
                        "Agent",
                        f"No appointment on {slot_to_cancel} under that name — "
                        "could you give the name the booking is under?",
                    )
                self.pending_cancel = None
                self.state = "confirm"
                self.outcome = "answered"
                return self.say("Agent", msg + " Could you check the date and time and try again?")
            if slot and slot != self.pending_cancel and intent in ("faq", "cancel"):
                self.pending_cancel = slot
                self.intent = "cancel"
                return self.say(
                    "Agent",
                    f"Thanks — and your name, so I cancel the appointment on {slot}?",
                )
            if intent in ("book", "hours", "price", "services", "message"):
                self.pending_cancel = None  # caller moved on; fall through below
            else:
                self.intent = "cancel"
                return self.say(
                    "Agent",
                    "Sorry — I need your name to cancel the appointment. Could you tell me your name?",
                )
        if self.state == "cancel" and slot:
            if intent in ("cancel", "faq"):
                # A bare time ("2026-11-23 10:00") or "cancel ... on
                # <time>": start the name-checked cancel below.
                self.intent = "cancel"
                return self._start_cancel(slot, text)
            # Not a cancel turn after all ("book 2026-11-23 10:00" while
            # we were waiting for a time to cancel): fall through to the
            # normal handling below instead of cancelling that slot.
        if self.state == "message" and intent != "cancel":
            self.intent = "message"
            return self.take_message(text)
        if self.pending:
            name = extract_name(text)
            if name and intent == "faq":
                self.intent = "book"
                service, pending_slot = self.pending
                self.pending = None
                _ok, msg = self.book(name, service, pending_slot)
                return msg  # book() already added the reply to the transcript
        if self.pending_slot:
            # The caller named a time last turn and is now naming the
            # service ("Teeth cleaning") or giving their name first.
            # Without this the slot was forgotten: a service reply fell
            # through to offering the next five slots, and a bare name
            # fell through to the RAG "I don't have that" fallback.
            service = extract_service(text)
            if service and not slot and intent in ("book", "services"):
                slot0 = self.pending_slot
                self.intent = "book"
                return self._handle_book(f"{service} {slot0}")
            name = extract_name(text)
            if name and intent == "faq":
                self.pending_name = name
                self.intent = "book"
                return self.say(
                    "Agent",
                    f"Thanks, {name} — and which service would you like on {self.pending_slot}?",
                )
            if slot and slot != self.pending_slot:
                self.pending_slot = None  # a different time: start over below
            elif intent != "book":
                self.pending_slot = None  # caller moved on to something else
        if self.state == "book" and not self.pending and not self.pending_slot:
            # The caller is answering "Which time works for you, and
            # may I have your name?" with just a time ("2026-11-23
            # 10:00") or just a name ("My name is Rahul"). Both used
            # to fall through to the RAG "I don't have that
            # information" fallback, because a bare time and a bare
            # name classify as faq, not book. A booking continuation
            # is not a fresh turn: route it to the booking handler,
            # which asks for whichever half is still missing. Anything
            # else (a price question, an emergency, a cancel) is a
            # fresh turn and falls through to normal dispatch below.
            if intent == "faq" and (slot or extract_name(text)):
                self.intent = "book"
                return self._handle_book(text)
        if slot and intent in ("book", "faq") and not self.pending and not self.pending_slot:
            # A fresh turn naming a time ("Is 2026-11-23 10:00
            # free?") is a slot question, not a FAQ — check the slot
            # instead of answering from the knowledge base (which
            # used to reply with the parking line). Emergencies,
            # cancels and price questions naming a time are not
            # routed here: their intent says what the caller wants.
            self.intent = "book"
            return self._handle_book(text)

        self.intent = intent
        if self.intent != "book":
            # The caller moved on from booking (a price question, an
            # emergency, a cancel): a name or service remembered for
            # that booking must not be reused silently on a later one.
            self.pending_name = None
            self.pending_service = None
            self.pending = None
            self.pending_slot = None

        if self.intent == "book":
            reply = self._handle_book(text)
        elif self.intent == "cancel":
            self.state = "cancel"
            if slot:
                reply = self._start_cancel(slot, text)
            else:
                reply = self.say("Agent", "No problem — could you tell me the date and time of the appointment to cancel? For example, 2026-11-21 10:00.")
        elif self.intent == "message":
            self.state = "message"
            reply = self.say("Agent", "Of course — please tell me your message and the clinic will call you back today.")
        elif self.intent in ("hours", "price", "services", "faq"):
            result = rag.answer(text)
            self.outcome = self.outcome or "answered"
            self.state = "confirm"
            suffix = f" (Source: {', '.join(result['sources'])})" if result["sources"] else ""
            reply = self.say("Agent", result["answer"] + suffix + " Is there anything else I can help with?")
        else:
            self.outcome = self.outcome or "answered"
            reply = self.say(
                "Agent",
                "I can help with bookings, opening hours, prices and services — "
                "or I can take a message for the clinic. What would you like?",
            )

        return reply

    def _handle_book(self, text):
        """Booking turn: a caller naming a time/service gets that slot checked;
        otherwise the next free times are offered. Never promises a slot
        that does not exist — and never offers an empty list: when nothing
        is free the reply says so instead of 'our next available times
        are: . Which one works for you?'"""
        was_booking = self.state == "book"
        self.state = "book"
        slot = extract_slot(text)
        service = extract_service(text)
        if service:
            self.pending_service = service
        elif was_booking:
            # A continuation ("2026-11-23 10:00" after "book a teeth
            # cleaning") inherits the service the caller already
            # named — asking "which service?" again made the booking
            # feel like it had forgotten the first turn.
            service = self.pending_service
        else:
            # A fresh booking turn with no service: a service
            # remembered from an earlier, finished booking must not
            # leak into this one.
            self.pending_service = None
        # A name in this turn ("2026-11-23 10:00, I'm Rahul") or
        # remembered from the last one ("My name is Rahul" answered
        # the slot offer) counts — the caller must not have to repeat
        # it. extract_name already refuses anything that is not a
        # plain statement, so "I am in terrible pain" never lands here.
        name = extract_name(text) or self.pending_name
        if slot:
            self.pending = None
            self.pending_slot = None
            if name:
                self.pending_name = name
            slot_dt = booking.parse_slot(slot)
            if slot_dt is not None and slot_dt < booking.now_clinic():
                return self._offer_alternatives(
                    f"That time ({slot}) is in the past — our next available times are: "
                )
            with db() as conn:
                row = conn.execute("SELECT available FROM slots WHERE slot=?", (slot,)).fetchone()
            if row is None:
                return self._offer_alternatives(
                    f"That time ({slot}) is outside our opening hours — our next available times are: "
                )
            if row["available"] == 0:
                return self._offer_alternatives(
                    f"Sorry, {slot} is already booked. Our next available times are: "
                )
            if not service and booking.slot_start_blocked(slot):
                # The row is free but the slot starts inside an
                # appointment already booked (e.g. 10:30 during a
                # 10:00-10:45 cleaning) — no service fits, so say so
                # now instead of promising the time and failing once
                # the caller names a service.
                return self._offer_alternatives(
                    f"Sorry, {slot} falls inside an appointment already booked. "
                    "Our next available times are: "
                )
            if service:
                # The slot is free, but the service may not fit in it
                # (a 60-minute root canal at 19:30 runs past closing) or
                # may overlap a booking in the next slot.
                _, _, error = booking.validate_booking(
                    "Patient", self.caller, service, slot
                )
                conflict = booking.slot_conflict(slot, service) if not error else None
                if error or conflict:
                    return self._offer_alternatives(
                        (error or conflict) + " Our next available times are: "
                    )
                if name:
                    self.pending = None
                    self.pending_name = None
                    _ok, msg = self.book(name, service, slot)
                    return msg  # book() already added the reply to the transcript
                self.pending = (service, slot)
                return self.say(
                    "Agent",
                    f"{service} on {slot} is available — may I have your name to confirm the booking?",
                )
            self.pending_slot = slot
            if name:
                self.pending_name = name
                return self.say(
                    "Agent",
                    f"Thanks, {name} — and which service would you like on {slot}?",
                )
            return self.say(
                "Agent",
                f"{slot} is available — which service would you like, and may I have your name?",
            )
        self.offered_slots = slots = booking.available_slots(service=service, limit=5)
        if not slots:
            self.outcome = "answered"
            return self.say(
                "Agent",
                "I'm sorry — we have no free appointments in the next week. "
                "Would you like me to take a message so the clinic can call you back?",
            )
        if name:
            self.pending_name = name
            return self.say(
                "Agent",
                f"Thanks, {name} — which time works for you? Our next available times are: "
                + ", ".join(slots)
                + ".",
            )
        return self.say(
            "Agent",
            "I'd be happy to book that. Our next available times are: "
            + ", ".join(slots)
            + ". Which time works for you, and may I have your name?",
        )

    def _offer_alternatives(self, prefix):
        """Reply with `prefix` + the next free times, or an honest
        no-availability message when the list is empty."""
        self.offered_slots = slots = booking.available_slots(service=self.pending_service, limit=5)
        if not slots:
            self.outcome = "answered"
            return self.say(
                "Agent",
                "I'm sorry — we have no free appointments in the next week. "
                "Would you like me to take a message so the clinic can call you back?",
            )
        return self.say("Agent", prefix + ", ".join(slots) + ". Which one works for you?")

    def _start_cancel(self, slot, text):
        """Begin cancelling `slot`: cancel at once when the caller already
        gave their name in the same turn ("cancel ... on 2026-11-23 10:00,
        I'm Rahul"), otherwise ask for it. Cancelling by time alone used
        to let any caller cancel anyone else's appointment."""
        name = extract_name(text) if classify_intent(text) == "cancel" else None
        if name:
            self.intent = "cancel"
            return self._do_cancel(slot, name)
        self.pending_cancel = slot
        self.state = "cancel"
        self.intent = "cancel"
        return self.say(
            "Agent",
            "Of course — and your name, so I cancel the right appointment?",
        )

    def _do_cancel(self, slot, patient_name=None):
        ok, msg = booking.cancel(slot, patient_name=patient_name)
        self.pending_cancel = None
        self.state = "confirm"
        self.outcome = "cancelled" if ok else "answered"
        return self.say("Agent", msg + (" Is there anything else I can help with?" if ok else " Could you check the date and time and try again?"))

    def cancel_booking(self, slot, patient_name=None):
        """Cancel by slot (optionally name-checked). Returns (ok, message)."""
        ok, msg = booking.cancel(slot, patient_name=patient_name)
        if ok:
            self.outcome = "cancelled"
            self.state = "confirm"
        return ok, msg

    def book(self, patient_name, service, slot):
        confirmation = None

        def draft_confirmation(name, phone, canonical, booked_slot):
            nonlocal confirmation
            confirmation = (
                f"Hi {name}, your {canonical} at {BUSINESS} is confirmed for {booked_slot}. "
                "Call us if you need to reschedule."
            )
            if self._send_confirmation is None:
                return False
            return self._send_confirmation(phone, confirmation).get("sent", False)

        ok, msg = booking.book(
            patient_name, self.caller, service, slot,
            confirmation_expected=False, confirmation_sender=draft_confirmation,
        )
        if ok:
            self.outcome = "booked"
            self.state = "confirm"
            self.pending_name = None  # the remembered name is spent
            self.pending_service = None  # and so is the remembered service
            self.pending = None
            self.follow_up_sms = confirmation
        else:
            # Never leave a stale confirmation draft from an earlier booking.
            self.follow_up_sms = None
            self.state = "book"
            self.pending_name = patient_name if patient_name else None
            self.pending_service = booking.normalise_service(service)
            msg = self._offer_alternatives(msg + " Our next available times are: ")
            return ok, msg
        self.say("Agent", msg)
        return ok, msg

    def take_message(self, message):
        text = "" if message is None else str(message).strip()
        if not text:
            return self.say("Agent", "Sorry, I didn't catch your message — could you repeat it?")
        if len(text) > 1000:
            return self.say("Agent", "That message is a bit long for me to take down — could you give me a shorter version?")
        with db() as conn:
            conn.execute(
                "INSERT INTO messages (caller, message, created_at) VALUES (?,?,?)",
                (self.caller, text, booking.now_utc().isoformat()),
            )
        self.outcome = "message-taken"
        self.state = "confirm"
        return self.say("Agent", "Thank you — I've taken your message and the clinic will call you back today.")

    def _call_signals(self):
        """Sentiment and urgency for the whole call, from every caller line.

        The old code logged only the LAST turn's signals: a caller who
        shouted in pain and then said "thanks" was logged as positive /
        low urgency, and an escalation decided on an early turn vanished
        from the record. Negative beats positive, high beats medium.
        """
        sentiment = "neutral"
        urgency = "low"
        for line in self.transcript:
            if not line.startswith("Caller:"):
                continue
            text = line[len("Caller:"):].strip()
            if detect_sentiment(text) == "negative":
                sentiment = "negative"
            elif detect_sentiment(text) == "positive" and sentiment != "negative":
                sentiment = "positive"
            intent = classify_intent(text)
            if intent == "emergency":
                urgency = "high"
            elif detect_urgency(text, intent) == "medium" and urgency != "high":
                urgency = "medium"
        return sentiment, urgency

    def end_call(self):
        transcript = "\n".join(self.transcript)
        duration = int(monotonic() - self._started_clock)
        sentiment, urgency = self._call_signals()
        outcome = self.outcome or "answered"
        summary = _OUTCOME_SUMMARIES[self.outcome] if self.outcome else "Call ended before a request was resolved."
        with db() as conn:
            row = conn.execute(
                """INSERT INTO calls (caller, started_at, duration_seconds, transcript, summary,
                   sentiment, urgency, outcome, escalated)
                   VALUES (?,?,?,?,?,?,?,?,?) RETURNING id""",
                (
                    self.caller, self.started_at, duration, transcript, summary,
                    sentiment, urgency,
                    outcome, 1 if self.escalated else 0,
                ),
            ).fetchone()
        return {
            "call_id": row["id"],
            "duration_seconds": duration,
            "caller": self.caller,
            "outcome": outcome,
            "escalated": self.escalated,
            "sentiment": sentiment,
            "urgency": urgency,
            "summary": summary,
            "transcript": transcript,
            "follow_up_sms": getattr(self, "follow_up_sms", None),
        }


def run_demo_call(caller="+919573719115", turns=None):
    """Run a full simulated call end-to-end, no phone keys needed."""
    scripted = not turns
    turns = turns or [
        "Hi, I'd like to book a teeth cleaning appointment",
    ]
    agent = VoiceAgent(caller=caller)
    out = [agent.greet()]
    for t in turns:
        out.append(agent.handle(t))
        if agent.escalated:
            break
    if scripted and agent.offered_slots:
        out.append(agent.handle(agent.offered_slots[0]))
        out.append(agent.handle("My name is Demo Patient"))
    if scripted:
        out.append(agent.handle("What are your opening hours?"))
        out.append(agent.handle("How much does cleaning cost?"))
    result = agent.end_call()
    result["replies"] = out
    return result
