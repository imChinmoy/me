# Chinmoy — Developer Portfolio & AskMyBot

Dual-theme neo-brutalist developer portfolio for **Chinmoy Senapoti**, paired with **AskMyBot**, a RAG-powered portfolio chatbot backed by FastAPI, Qdrant, FastEmbed, and Groq.

## Project Structure

```text
.
├── frontend/                 # React 19 + TypeScript + Vite + Tailwind CSS v4 portfolio UI
│   ├── public/resumes/       # Full-Stack & Mobile PDF resumes (also used by AskMyBot ingestion)
│   └── src/
│       ├── components/       # TopBar, ProfileSidebar, ContributionGrid, OverviewSections, AskMyBot, ResumeModal
│       ├── data/             # profile.ts & synced github-data.json snapshot
│       └── services/         # chatApi.ts client for /api/health and /api/chat
├── askmybot/                 # FastAPI + Qdrant RAG + Groq backend (managed with uv, Python 3.11)
│   ├── data/knowledge/       # Markdown knowledge base chunks (profile, experience, projects, skills)
│   ├── finetune/             # LoRA/QLoRA dataset and training script (see askmybot/finetune/README.md)
│   ├── main.py               # Local uvicorn dev entrypoint (127.0.0.1:8000)
│   └── src/askmybot/         # API, config, chunker, ingestion, retriever, Groq LLM engine
├── scripts/
│   └── sync-github.mjs       # Fetches GitHub contribution heatmap & stats for imChinmoy
└── .github/workflows/
    └── sync-github.yml       # Scheduled daily sync (06:00 UTC / 11:30 AM IST)
```

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide React, `oxlint`
- **Backend:** FastAPI, Pydantic v2, `uvicorn`, managed with `uv` (Python 3.11)
- **RAG & AI:** Qdrant Cloud (`qdrant-client`) with lexical fallback, `fastembed` (`BAAI/bge-small-en-v1.5`, 384-dim ONNX), Groq (`openai/gpt-oss-120b` with `openai/gpt-oss-20b` fallback)
- **Automation:** GitHub Actions + Node.js 22 script to keep contribution stats updated

## Local Development

### 1. Backend (`askmybot`)

Create `askmybot/.env`:

```env
GROQ_API_KEY=your_groq_api_key
QDRANT_URL=https://your-cluster.qdrant.io
QDRANT_API_KEY=your_qdrant_api_key
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Optional settings (see [`askmybot/src/askmybot/config.py`](askmybot/src/askmybot/config.py)): `GROQ_MODEL`, `GROQ_FALLBACK_MODEL`, `QDRANT_COLLECTION`, `EMBEDDING_MODEL`, `DEFAULT_TOP_K`, `MAX_HISTORY_TURNS`.

Ingest the knowledge base and resumes into Qdrant Cloud:

```bash
cd askmybot
uv sync
uv run python -m askmybot.ingest
```

Start the API server on `http://127.0.0.1:8000` (OpenAPI docs at `/docs`):

```bash
uv run python main.py
```

Endpoints:
- `GET /api/health` — service status, Groq/Qdrant/embedding configuration
- `POST /api/chat` — RAG retrieval + Groq completion with source citations

### 2. Frontend (`frontend`)

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server runs at `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:8000` (configured in [`frontend/vite.config.ts`](frontend/vite.config.ts)), so `VITE_API_URL` can remain empty in local development.

Available scripts in `frontend/`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server with `/api` proxy |
| `npm run build` | Type-check (`tsc -b`) and build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run `oxlint` |
| `npm run sync:github` | Manually run `scripts/sync-github.mjs` |

## GitHub Contribution Sync

[`.github/workflows/sync-github.yml`](.github/workflows/sync-github.yml) runs daily at **06:00 UTC (11:30 AM IST)** (and supports manual `workflow_dispatch`). It executes `scripts/sync-github.mjs` and commits updates to `frontend/src/data/github-data.json` whenever changes are detected.

## Deployment

Deploy the frontend and backend as separate services from this monorepo.

### Frontend — Vercel

| Setting | Value |
| --- | --- |
| **Root Directory** | `frontend` |
| **Install Command** | `npm ci` *(or `npm install`)* |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |

Environment variable:
- `VITE_API_URL` — your deployed backend URL with no trailing slash (e.g., `https://your-service.onrender.com`).
  - Set its type to **`Config`** (not `Secret`) on Vercel, because `VITE_*` variables are bundled into client-side code at build time.
  - Trigger a redeploy after adding or changing `VITE_API_URL`.

### Backend (`askmybot`) — Render (Web Service)

| Setting | Value |
| --- | --- |
| **Root Directory** | `askmybot` |
| **Runtime / Python** | Python `3.11` |
| **Build Command** | `pip install uv && uv sync --frozen --no-dev` |
| **Start Command** | `uv run uvicorn askmybot.api:app --host 0.0.0.0 --port $PORT` |

Environment variables:
- `GROQ_API_KEY`
- `QDRANT_URL`
- `QDRANT_API_KEY`
- `CORS_ORIGINS` — comma-separated list of allowed frontend origins (e.g., `https://your-app.vercel.app`)

## Sub-Documentation

- [`askmybot/README.md`](askmybot/README.md) — backend stack and setup details
- [`askmybot/finetune/README.md`](askmybot/finetune/README.md) — LoRA/QLoRA fine-tuning guide
- [`frontend/README.md`](frontend/README.md) — Vite template notes
