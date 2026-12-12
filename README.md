<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/banner-dark.svg?v=2">
    <img alt="AcadIQ: Exam quality you can actually prove." src="docs/brand/banner-light.svg?v=2" width="100%">
  </picture>
</p>

<h1 align="center">AcadIQ</h1>

<p align="center">Exam quality you can actually prove: syllabus coverage, Bloom’s balance, repeated questions and a multi-LLM jury for university faculty</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript 5">
  <img src="https://img.shields.io/badge/React-18-20232A?logo=react&logoColor=61DAFB" alt="React 18">
  <img src="https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white" alt="Node.js and Express">
  <img src="https://img.shields.io/badge/Prisma-MySQL%208-2D3748?logo=prisma&logoColor=white" alt="Prisma and MySQL 8">
  <img src="https://img.shields.io/badge/Zod-validated%20AI-3E67B1?logo=zod&logoColor=white" alt="Zod-validated AI">
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white" alt="Docker Compose">
  <img src="https://img.shields.io/badge/tests-76%20of%2079%20offline-2ea44f" alt="76 of 79 tests pass offline">
  <img src="https://img.shields.io/badge/app-live%20on%20Render-46E3B7?logo=render&logoColor=black" alt="Live on Render">
</p>

<p align="center">Built for the <b>AI Build Hackathon</b> at the AUST CSE Carnival.</p>

| | |
|---|---|
| **Live app** | <https://acadiq-platform.onrender.com> |
| **Repository** | <https://github.com/Turjo101365/AcadIQ> |

<p align="center">
  <img src="docs/screens/overview.webp" width="1200" alt="AcadIQ landing page">
</p>

## Contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Architecture](#architecture)
- [Request lifecycle](#request-lifecycle)
- [AI pipeline](#ai-pipeline)
- [Question similarity](#question-similarity)
- [Results](#results)
- [Quick start](#quick-start)
- [Deploy](#deploy)
- [Configuration](#configuration)
- [Reliability](#reliability)
- [Limitations](#limitations)
- [Security and privacy](#security-and-privacy)
- [Credits](#credits)
- [Team](#team)

## Overview

Checking that every exam covers the syllabus, balances difficulty and avoids last year's questions is slow and easy to get wrong. Faculty upload a syllabus and question papers; AcadIQ checks coverage, Bloom's-taxonomy balance, course-outcome alignment and repeated questions, and turns the evidence into ranked, plain-language recommendations.

Two rules hold everywhere: **AI is decision support, not decision making** (faculty review every result), and **disagreement is shown, not averaged away**. Every AI answer is validated against a schema; a single run never claims model agreement.

### Key features

- **Exam Quality Analyzer:** topic coverage, Bloom's distribution, learning-outcome alignment and marks distribution.
- **Syllabus Coverage Analyzer:** covered, missing and overused topics, exam vs syllabus.
- **Question Similarity Detector:** repeated questions against previous papers, with a reproducible vector similarity next to the model's judgement.
- **Recommendations:** priority-ranked suggestions grounded in the same evidence as the scores.
- **Full audit:** every analysis for a paper in one click, with per-step outcomes and PDF export.
- **Dual-LLM evaluator:** two models from different vendors grade a student answer against the marking scheme; disagreement is flagged.
- **Multi-provider AI:** several OpenAI-compatible providers with ordered failover; faculty can pick a model or leave it on Auto.
- **Course dashboards:** per-term trends, blueprints, question banks, rubrics, lecture plans and a copilot; optional offline AI Hub tools via Ollama.

### Endpoints

All routes are under `/api`; everything except auth needs a JWT.

| Method and path | Purpose |
|---|---|
| `POST /api/auth/register`, `/login`, `/forgot-password`, `/reset-password` | Accounts (rate-limited) |
| `GET/POST /api/courses`, `GET /api/courses/{id}` | Courses |
| `/api/courses/{id}/questions`, `/blueprint`, `/rubrics`, `/lecture-plans`, `/material-gaps` | Course question bank, blueprint, rubrics, plans, gaps |
| `POST /api/documents/upload` | Upload a syllabus or question-paper PDF |
| `POST /api/analysis/exam`, `/syllabus`, `/similarity`, `/question-review`, `/co-mapping` | Individual analyses |
| `POST /api/analysis/full` | Every analysis for a paper, with per-step outcomes |
| `POST /api/analysis/generate-paper`, `/rubric`, `/rewrite-question` | Paper generator, rubric and question rewrite |
| `GET /api/reports`, `/api/reports/{id}`, `/{id}/pdf`, `/{id}/provenance`, `POST /{id}/reproduce` | Reports, PDF export, provenance and reproduction |
| `POST /api/copilot/chat`, `/voice`, `/transcribe` | Copilot chat and voice |
| `/api/ai/*` | AI Hub: models, PDF assistant, image assistant, question generator (Ollama) |
| `/api/admin/users`, `/api/admin/audit-logs` | Admin |
| `GET /health` | Up check |

Full reference: [docs/API.md](docs/API.md).

## Screenshots

Every public page, one picture each. Captured from the live site.

<table>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/landing.webp" alt="Landing"><br><sub><b>Landing</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/how.webp" alt="How it works"><br><sub><b>How it works</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/login.webp" alt="Login"><br><sub><b>Login</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/register.webp" alt="Register"><br><sub><b>Register</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/features.webp" alt="Features"><br><sub><b>Features</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/outcomes.webp" alt="Outcomes"><br><sub><b>Outcomes</b></sub></td></tr>
</table>

## Architecture

```mermaid
flowchart LR
    U["Faculty browser"] --> W["React SPA"]
    W -- "REST + JWT" --> A["Express API<br/>auth · rate limit · Zod"]
    A --> S["Services"]
    S --> R["Repositories (Prisma)"]
    R --> DB[("MySQL 8")]
    S --> AI["AI module<br/>prompts · pipelines · validation"]
    AI --> P["LLM providers<br/>ordered failover"]
    AI --> E["Local embeddings<br/>MiniLM (ONNX)"]
    S --> F[("Uploaded PDFs")]
    S -. "AI Hub only" .-> O["Ollama (local)"]
```

| File | Responsibility |
|---|---|
| `backend/src/routes/`, `controllers/` | HTTP routes and handlers |
| `backend/src/middleware/`, `validators/` | JWT auth, rate limits, request validation |
| `backend/src/services/`, `repositories/` | Business logic and Prisma data access |
| `backend/src/ai/` | Prompts, LLM client, Zod schemas, embeddings, retrieval, reliability layer |
| `backend/tests/` | `node --test` suites: AI, embeddings, reliability, materials, schedule, copilot, security |
| `frontend/src/` | React SPA: pages, components, hooks, context |
| `ai_service/` | Python model runners and the dual evaluator (optional) |
| `database/` | Schema notes and migrations |
| `docs/` | Architecture, ER diagram, AI pipeline, providers, API |

## Request lifecycle

Analysing a question paper:

```mermaid
sequenceDiagram
    participant F as Faculty
    participant W as SPA
    participant A as API
    participant L as LLM
    participant V as Zod
    F->>W: upload syllabus and paper
    W->>A: POST /api/documents/upload
    A->>A: parse PDF, segment questions
    W->>A: POST /api/analysis/full
    A->>L: prompt per analysis (cached by content hash)
    L-->>A: JSON
    A->>V: validate against the schema
    V-->>A: valid (or one corrective retry)
    A-->>W: report with evidence, recommendations, provenance
    W-->>F: dashboard and PDF export
```

## AI pipeline

| # | Step | What it does |
|---|---|---|
| 1 | Parse | multer + pdf-parse extract text and segment questions |
| 2 | Prompt | Versioned prompts from a registry; syllabus text truncated with a note when too long |
| 3 | Call | LLM through the provider registry, with failover and a process-wide concurrency cap |
| 4 | Validate | Zod schema; on failure, at most one corrective retry, then a structured failure with confidence 0 |
| 5 | Reliability | `fast` (one call), `verified` (several samples, reports agreement) or `cross-model` (two vendors vote) |
| 6 | Store | Report, recommendations and a provenance run (prompt hash, model, temperature, input hash) |
| 7 | Show | Charts, cards and the recommendation panel |

## Question similarity

| Step | Definition |
|---|---|
| Embed | `Xenova/all-MiniLM-L6-v2` (int8 ONNX, 384-dim) runs locally in a worker thread; no API key |
| Store | One vector per question in MySQL, regenerable |
| Shortlist | Top-5 neighbours above an adaptive floor: max(0.55, p95 of the previous paper's own pairs) |
| Explain | The LLM only classifies shortlisted pairs; it cannot invent pairs |
| Report | Each match shows the vector similarity next to the model's percentage |

## Results

| Check | Command | Result |
|---|---|---|
| Backend tests (12 Dec 2026) | `cd backend && npm test` | 79 tests: 76 pass, 2 fail offline — one needs a live MySQL database, one prompt-snapshot test needs its snapshot refreshed |
| Live app | Open the Render URL | Landing, how it works, features, outcomes, login and register load |

## Quick start

```bash
cp .env.example .env && cp backend/.env.example backend/.env && cp frontend/.env.example frontend/.env
# set JWT_SECRET, an AI key (GROQ_API_KEY or OPENAI_API_KEY) and DB credentials

docker compose --profile full up -d
# frontend http://localhost:5173 · API http://localhost:5000/api · MySQL localhost:3308
```

Hot reload instead:

```bash
docker compose up -d mysql
cd backend && npm install && npm run prisma:migrate && npm run dev     # terminal 1
cd frontend && npm install && npm run dev                              # terminal 2
```

Do not run the `full` profile and `npm run dev` together: both bind port 5000. Optional offline AI Hub: install Ollama and pull `gemma3:4b`, `qwen2.5vl:3b` and `nomic-embed-text`.

## Deploy

| Part | Service | Notes |
|---|---|---|
| App | Render | Live at `acadiq-platform.onrender.com` |
| Containers | Docker Compose | `frontend`, `backend` and `ai_service` Dockerfiles; MySQL 8 container |
| Database | MySQL 8 | `npm run prisma:migrate:deploy` applies migrations in production |

The backend image must be glibc-based for the ONNX embedding runtime, and production images bake the embedding model (`EMBEDDING_ALLOW_REMOTE=false`).

## Configuration

Settings come from `.env`; see `.env.example` and `backend/.env.example`.

| Var | Default | Meaning |
|---|---|---|
| `PORT`, `DATABASE_URL` | `5000`, MySQL on host port 3308 | API port and database |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | —, `7d` | Sessions |
| `FRONTEND_URL` | `http://localhost:5173` | Allowed origin |
| `GROQ_API_KEY`, `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL` | Groq, `llama-3.3-70b-versatile` | Primary provider |
| `AI_PROVIDERS_JSON` and `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, `DEEPSEEK_API_KEY`, `GROQ_BACKUP_API_KEY` | `[]` | Extra providers in fallback order ([docs/ai-providers.md](docs/ai-providers.md)) |
| `DUAL_EVAL_SECONDARY_MODEL` | provider default | Second-vendor model for the dual evaluator |
| `AI_TIMEOUT_MS`, `MAX_AI_INPUT_CHARS`, `SYLLABUS_PROMPT_CHARS` | `45000`, `80000`, `9000` | Request limits |
| `EMBEDDING_ENABLED`, `EMBEDDING_MODEL`, `EMBEDDING_SIMILARITY_FLOOR`, `EMBEDDING_TOP_K` | `true`, MiniLM, `0.55`, `5` | Local embeddings and shortlist |
| `RELIABILITY_SAMPLE_COUNT`, `LLM_MAX_CONCURRENT` | `3`, `2` | Verified sampling and concurrency cap |
| `LLM_CACHE_ENABLED`, `LLM_CACHE_TTL_DAYS`, `TRACE_RETENTION_DAYS` | `true`, `30`, `90` | Response cache and provenance retention |
| `OLLAMA_BASE_URL`, `OLLAMA_*_MODEL` | `http://localhost:11434` | AI Hub only |
| `SMTP_*` | empty | Password-reset email; empty shows the link in the UI (development) |
| `VITE_API_URL` (frontend) | `http://localhost:5000/api` | API base URL |

## Reliability

| Layer | What it does |
|---|---|
| Providers | Ordered failover when a provider is rate-limited or out of credit |
| Validation | Every AI response passes a Zod schema; one corrective retry, then a structured failure |
| Honest confidence | Model agreement is null for a single run; verified and cross-model modes report real agreement |
| Cache | Content-hash cache of valid responses; provenance makes every report reproducible |
| Similarity | Local embeddings with batched LLM explanations, so large archives no longer get truncated |
| Tests | 79 `node --test` tests across AI, embeddings, reliability, schedule, copilot and security |

## Limitations

- AI analyses are advisory; faculty review every result.
- Bloom's-level classification is general, not fine-tuned per subject.
- The free Render instance sleeps when idle, so the first visit can be slow.
- Logged-in pages are not in the screenshots.

## Security and privacy

- Passwords are hashed; sessions are JWTs; auth routes are rate-limited; admin actions are in an audit log.
- AI keys live only in server environment variables, never in `VITE_*` variables or JSON config.
- Uploaded papers are stored on the server and only their text is sent to the chosen AI provider.
- The AI Hub can run fully offline on a local Ollama.

## Credits

- Built for the AI Build Hackathon at the AUST CSE Carnival.
- Open-source packages: React, Vite, Tailwind CSS, Zustand, Chart.js, Radix UI; Express, Prisma, Zod, pdf-parse, multer, Transformers.js; FastAPI (ai_service).
- Design notes: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/AI_PIPELINE.md](docs/AI_PIPELINE.md), [docs/ER_DIAGRAM.md](docs/ER_DIAGRAM.md). Original full write-up: [docs/DOCUMENTATION.md](docs/DOCUMENTATION.md).
- License: none yet; all rights reserved by the author until one is added.

## Team

| Name | Role | GitHub |
|---|---|---|
| Tanmoy Chowdhury Turjo | Lead AI | [@Turjo101365](https://github.com/Turjo101365) |

---

<p align="center"><sub>Part of <a href="https://github.com/Turjo101365">Tanmoy Chowdhury Turjo</a>’s portfolio · <a href="https://turjo-portfolio.onrender.com">turjo-portfolio.onrender.com</a></sub></p>
