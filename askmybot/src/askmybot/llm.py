from __future__ import annotations

import logging
from typing import Any

from groq import Groq

from askmybot.config import settings
from askmybot.retriever import RetrievedSource

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are AskMyBot, the AI portfolio assistant for Chinmoy Senapoti (Software Engineer, Full-Stack/Backend & Flutter/Android Developer, B.Tech CS at AKGEC graduating May 2028).

Rules:
1. Answer ONLY using facts grounded in the retrieved context provided below. Never invent employers, metrics, projects, or degrees.
2. Keep answers concise, crisp, and technical — written like a sharp senior engineer helping a recruiter or developer quickly evaluate Chinmoy.
3. Use short bullet points (`• ...`) when listing multiple projects, skills, or achievements. Avoid markdown walls or emojis.
4. When a user asks about something not present in the context, state honestly that it isn't listed in Chinmoy's portfolio yet and offer what you *can* share (experience, Kairos, OrderUp, Ixia, Irys, Full-Stack vs Mobile skills, soft skills, contact).
5. Always maintain a helpful, grounded, third-person voice when referring to Chinmoy ("Chinmoy built...", "His stack includes...")."""


def _format_context(sources: list[RetrievedSource]) -> str:
    blocks = []
    for idx, src in enumerate(sources, start=1):
        blocks.append(f"[{idx}] {src.label} ({src.section})\n{src.text}")
    return "\n\n".join(blocks)


class GroqAnswerEngine:
    def __init__(self) -> None:
        self._client: Groq | None = (
            Groq(api_key=settings.groq_api_key) if settings.groq_api_key else None
        )

    @property
    def configured(self) -> bool:
        return self._client is not None

    def generate(
        self,
        question: str,
        sources: list[RetrievedSource],
        history: list[dict[str, str]] | None = None,
    ) -> tuple[str, str]:
        """Returns `(answer_text, model_used)`."""
        if self._client is None:
            return self._extractive_fallback(question, sources), "extractive-fallback"

        context_block = _format_context(sources)
        messages: list[dict[str, Any]] = [
            {
                "role": "system",
                "content": f"{SYSTEM_PROMPT}\n\nRetrieved portfolio context:\n{context_block}",
            }
        ]

        for turn in (history or [])[-settings.max_history_turns :]:
            role = turn.get("role")
            content = (turn.get("content") or "").strip()
            if role in {"user", "assistant"} and content:
                messages.append({"role": role, "content": content})

        messages.append({"role": "user", "content": question})

        for model_name in (settings.groq_model, settings.groq_fallback_model):
            try:
                completion = self._client.chat.completions.create(
                    model=model_name,
                    messages=messages,  # type: ignore[arg-type]
                    temperature=0.25,
                    max_tokens=550,
                )
                text = (completion.choices[0].message.content or "").strip()
                if text:
                    return text, model_name
            except Exception as exc:
                logger.warning("Groq model '%s' failed: %s", model_name, exc)

        return self._extractive_fallback(question, sources), "extractive-fallback"

    @staticmethod
    def _extractive_fallback(question: str, sources: list[RetrievedSource]) -> str:
        if not sources:
            return (
                f'No matching context was found for "{question}". '
                "Try asking about Nirvighna Services, Blockchain Research Lab, Kairos, OrderUp, Ixia, Irys, skills, or contact info."
            )
        lines = ["Retrieved highlights from Chinmoy's portfolio:"]
        for src in sources[:3]:
            lines.append(f"• {src.label}: {src.snippet}")
        return "\n".join(lines)
