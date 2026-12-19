# AskMyBot — FastAPI + Qdrant RAG + Groq Backend

Backend service for Chinmoy Senapoti's portfolio chatbot.

## Stack
- **API**: FastAPI + Pydantic v2 (`POST /api/chat`, `GET /api/health`)
- **Vector DB**: Qdrant Cloud (`qdrant-client`) with lexical fallback if Qdrant is unreachable
- **Embeddings**: `fastembed` (`BAAI/bge-small-en-v1.5`, 384-dim, CPU ONNX)
- **LLM**: Groq (`openai/gpt-oss-120b` with `openai/gpt-oss-20b` fallback)
- **Fine-Tuning**: LoRA/QLoRA dataset + script in `finetune/`

## Setup & Run
Ensure `askmybot/.env` defines:
```env
GROQ_API_KEY=...
QDRANT_URL=...
QDRANT_API_KEY=...
```

Ingest knowledge chunks into Qdrant Cloud:
```bash
uv run python -m askmybot.ingest
```

Start the API server:
```bash
uv run python main.py
```

The API listens on `http://127.0.0.1:8000` (docs at `/docs`). The React frontend proxies `/api/*` directly to it in development.
