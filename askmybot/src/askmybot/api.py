from __future__ import annotations

import os
import smtplib
import time
from contextlib import asynccontextmanager
from email.message import EmailMessage
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from askmybot.config import settings
from askmybot.llm import GroqAnswerEngine
from askmybot.retriever import HybridRetriever


class HistoryMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=4000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=1500)
    history: list[HistoryMessage] = Field(default_factory=list)
    top_k: int = Field(default=settings.default_top_k, ge=1, le=8)


class SourceCitationOut(BaseModel):
    id: str
    label: str
    section: str
    snippet: str
    score: float


class ChatResponse(BaseModel):
    answer: str
    sources: list[SourceCitationOut]
    mode: Literal["live-fastapi"] = "live-fastapi"
    latency_ms: int
    retrieval_backend: str
    model: str


class ContactRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: str = Field(min_length=3, max_length=200)
    message: str = Field(min_length=1, max_length=5000)


class ContactResponse(BaseModel):
    ok: bool
    detail: str


retriever: HybridRetriever | None = None
llm_engine: GroqAnswerEngine | None = None


@asynccontextmanager
async def lifespan(_: FastAPI):
    global retriever, llm_engine
    retriever = HybridRetriever()
    llm_engine = GroqAnswerEngine()
    yield


app = FastAPI(
    title="AskMyBot API",
    description="RAG + Groq portfolio assistant API for Chinmoy Senapoti",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict[str, object]:
    ret = retriever or HybridRetriever()
    eng = llm_engine or GroqAnswerEngine()
    status = ret.refresh_status()
    return {
        "status": "ok",
        "groq_configured": eng.configured,
        "model": settings.groq_model,
        "embedding_model": settings.embedding_model,
        **status,
    }


@app.post("/api/chat", response_model=ChatResponse)
def chat(payload: ChatRequest) -> ChatResponse:
    if retriever is None or llm_engine is None:
        raise HTTPException(status_code=503, detail="AskMyBot services are still initializing.")

    query = payload.message.strip()
    if not query:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    t0 = time.perf_counter()
    sources, backend = retriever.retrieve(query, top_k=payload.top_k)
    history_dicts = [{"role": m.role, "content": m.content} for m in payload.history]
    answer, model_used = llm_engine.generate(query, sources, history=history_dicts)
    latency_ms = round((time.perf_counter() - t0) * 1000)

    return ChatResponse(
        answer=answer,
        sources=[
            SourceCitationOut(
                id=src.id,
                label=src.label,
                section=src.section,
                snippet=src.snippet,
                score=src.score,
            )
            for src in sources
        ],
        mode="live-fastapi",
        latency_ms=latency_ms,
        retrieval_backend=backend,
        model=model_used,
    )


@app.post("/api/contact", response_model=ContactResponse)
def contact(payload: ContactRequest) -> ContactResponse:
    smtp_user = os.getenv("SMTP_USER", "").strip()
    smtp_pass = os.getenv("SMTP_PASS", "").strip()
    smtp_host = os.getenv("SMTP_HOST", "smtp.gmail.com").strip()
    smtp_port = int(os.getenv("SMTP_PORT", "465"))
    to_email = os.getenv("CONTACT_TO_EMAIL", "builtby.chinmoy@gmail.com").strip()

    if not smtp_user or not smtp_pass:
        raise HTTPException(
            status_code=503,
            detail="SMTP is not configured on the backend yet. Set SMTP_USER and SMTP_PASS env vars.",
        )

    msg = EmailMessage()
    msg["Subject"] = f"Portfolio message from {payload.name.strip()}"
    msg["From"] = smtp_user
    msg["To"] = to_email
    msg["Reply-To"] = payload.email.strip()
    msg.set_content(
        f"Name: {payload.name.strip()}\n"
        f"Email: {payload.email.strip()}\n\n"
        f"{payload.message.strip()}\n"
    )

    try:
        with smtplib.SMTP_SSL(smtp_host, smtp_port, timeout=10) as server:
            server.login(smtp_user, smtp_pass)
            server.send_message(msg)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Failed to send email: {exc}") from exc

    return ContactResponse(ok=True, detail=f"Message delivered directly to {to_email}.")
