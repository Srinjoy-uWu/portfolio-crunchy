from __future__ import annotations

import logging
import os
import time
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from typing import Literal, Optional

import httpx
import psycopg
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format='{"ts":"%(asctime)s","level":"%(levelname)s","msg":"%(message)s"}',
)
logger = logging.getLogger("portfolio-api")

DATABASE_URL = os.getenv("DATABASE_URL", "").strip()
RESEND_API_KEY = os.getenv("RESEND_API_KEY", "").strip()
NOTIFY_EMAIL = os.getenv("NOTIFY_EMAIL", "srinjoydas396@gmail.com").strip()
ALLOWED_ORIGINS = [
    o.strip()
    for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
    if o.strip()
]

# Simple in-memory sliding-window rate limiter per client IP
_rate_buckets: dict[str, deque[float]] = defaultdict(deque)


def check_rate_limit(key: str, max_requests: int, window_sec: int) -> None:
    now = time.monotonic()
    q = _rate_buckets[key]
    while q and now - q[0] > window_sec:
        q.popleft()
    if len(q) >= max_requests:
        raise HTTPException(
            status_code=429,
            detail="Too many requests. Please wait a minute and try again.",
        )
    q.append(now)


def init_db() -> bool:
    if not DATABASE_URL:
        logger.warning("DATABASE_URL not set; running without Postgres persistence.")
        return False
    try:
        with psycopg.connect(DATABASE_URL, connect_timeout=5) as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    CREATE TABLE IF NOT EXISTS contact_messages (
                        id BIGSERIAL PRIMARY KEY,
                        name VARCHAR(120) NOT NULL,
                        email VARCHAR(254) NOT NULL,
                        message TEXT NOT NULL,
                        intent VARCHAR(24) NOT NULL DEFAULT 'contact',
                        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                    );
                    """
                )
                cur.execute(
                    """
                    CREATE TABLE IF NOT EXISTS events (
                        id BIGSERIAL PRIMARY KEY,
                        session_id VARCHAR(64) NOT NULL,
                        event_type VARCHAR(48) NOT NULL,
                        target VARCHAR(120) NOT NULL DEFAULT '',
                        viewport_bucket VARCHAR(16) NOT NULL DEFAULT 'desktop',
                        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                    );
                    """
                )
            conn.commit()
        logger.info("Database schema verified.")
        return True
    except Exception as exc:
        logger.error("Database initialization failed: %s", type(exc).__name__)
        return False


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="Srinjoy Das Portfolio API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


class ContactPayload(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    message: str = Field(min_length=10, max_length=4000)
    intent: Literal["contact", "freelance"] = "contact"
    # Invisible honeypot field — bots fill it, humans leave it blank
    website: Optional[str] = Field(default="", max_length=200)


class EventPayload(BaseModel):
    session_id: str = Field(min_length=4, max_length=64)
    event_type: Literal[
        "mode_switch",
        "building_open",
        "project_inspect",
        "time_toggle",
        "music_toggle",
        "resume_download",
        "map_click",
    ]
    target: str = Field(default="", max_length=120)
    viewport_bucket: Literal["mobile", "tablet", "desktop"] = "desktop"


@app.get("/api/health")
def health() -> dict[str, object]:
    return {
        "ok": True,
        "db_configured": bool(DATABASE_URL),
        "email_configured": bool(RESEND_API_KEY),
    }


async def send_email_notification(payload: ContactPayload) -> None:
    if not RESEND_API_KEY:
        return
    try:
        async with httpx.AsyncClient(timeout=6.0) as client:
            await client.post(
                "https://api.resend.com/emails",
                headers={
                    "Authorization": f"Bearer {RESEND_API_KEY}",
                    "Content-Type": "application/json",
                },
                json={
                    "from": "Portfolio <onboarding@resend.dev>",
                    "to": [NOTIFY_EMAIL],
                    "reply_to": str(payload.email),
                    "subject": f"[{payload.intent.upper()}] Portfolio message from {payload.name}",
                    "text": f"From: {payload.name} <{payload.email}>\nIntent: {payload.intent}\n\n{payload.message}",
                },
            )
    except Exception as exc:
        logger.warning("Optional email notification skipped: %s", type(exc).__name__)


@app.post("/api/contact")
async def create_contact(payload: ContactPayload, request: Request) -> dict[str, object]:
    client_ip = request.client.host if request.client else "unknown"
    check_rate_limit(f"contact:{client_ip}", max_requests=5, window_sec=600)

    # Honeypot check — pretend success for bots without storing or emailing
    if payload.website:
        return {"ok": True, "stored": False}

    stored = False
    if DATABASE_URL:
        try:
            with psycopg.connect(DATABASE_URL, connect_timeout=5) as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        """
                        INSERT INTO contact_messages (name, email, message, intent)
                        VALUES (%s, %s, %s, %s)
                        """,
                        (
                            payload.name.strip(),
                            str(payload.email).strip(),
                            payload.message.strip(),
                            payload.intent,
                        ),
                    )
                conn.commit()
            stored = True
        except Exception as exc:
            logger.error("Failed to store contact message: %s", type(exc).__name__)
            raise HTTPException(
                status_code=503,
                detail="Could not save your message right now. Please email srinjoydas396@gmail.com directly.",
            ) from exc

    await send_email_notification(payload)
    logger.info("Contact submission handled (intent=%s, stored=%s)", payload.intent, stored)
    return {"ok": True, "stored": stored}


@app.post("/api/events")
def log_event(payload: EventPayload, request: Request) -> dict[str, object]:
    client_ip = request.client.host if request.client else "unknown"
    check_rate_limit(f"events:{client_ip}", max_requests=60, window_sec=60)

    if not DATABASE_URL:
        return {"ok": True, "stored": False}

    try:
        with psycopg.connect(DATABASE_URL, connect_timeout=3) as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    INSERT INTO events (session_id, event_type, target, viewport_bucket)
                    VALUES (%s, %s, %s, %s)
                    """,
                    (
                        payload.session_id,
                        payload.event_type,
                        payload.target,
                        payload.viewport_bucket,
                    ),
                )
            conn.commit()
        return {"ok": True, "stored": True}
    except Exception as exc:
        logger.warning("Telemetry event skipped: %s", type(exc).__name__)
        return {"ok": True, "stored": False}
