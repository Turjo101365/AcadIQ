<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/banner-dark.svg">
  <img alt="AcadIQ: Exam quality you can actually prove." src="docs/brand/banner-light.svg" width="100%">
</picture>

**An AI-powered academic intelligence platform for faculty, built for the AUST CSE Carnival AI Build Hackathon.** Upload a syllabus and question papers; AcadIQ checks syllabus coverage, Bloom’s-taxonomy balance and repeated questions, and a multi-LLM jury flags scoring disagreements — while the faculty member keeps every decision.

![AUST CSE Carnival: AI Build Hackathon](https://img.shields.io/badge/AUST%20CSE%20Carnival-AI%20Build%20Hackathon-16A34A) ![TypeScript: 5](https://img.shields.io/badge/TypeScript-5-1F1214?logo=typescript) ![Prisma: MySQL](https://img.shields.io/badge/Prisma-MySQL-1F1214?logo=prisma) ![Docker: Compose](https://img.shields.io/badge/Docker-Compose-1F1214?logo=docker)

|  |  |
| --- | --- |
| **Live app** | <https://acadiq-platform.onrender.com> |
| **Repository** | https://github.com/Turjo101365/acadiq |

<p align="center">
  <img src="docs/screens/overview.webp" width="1200" alt="AcadIQ landing page: &quot;Exam quality you can actually prove&quot;">
</p>

**Contents:** [In 30 seconds](#in-30-seconds) · [How it works](#how-it-works) · [What's inside](#whats-inside) · [Screenshots](#screenshots) · [Tech stack](#tech-stack) · [Quick start](#quick-start) · [Project structure](#project-structure) · [Limitations](#limitations) · [Team](#team) · [Full documentation](docs/DOCUMENTATION.md)

## In 30 seconds

- **The problem.** Checking that every exam covers the syllabus, balances difficulty and avoids last year’s questions is slow and easy to get wrong.
- **What we built.** Three analyses — Exam Quality, Syllabus Coverage and Question Similarity — each producing a structured, explainable report.
- **How we use AI.** Several models score independently; disagreements are flagged for the faculty member instead of averaged away.
- **Where it stands.** Live demo; hackathon finalist with the team’s Lead AI role.

## How it works

```mermaid
flowchart LR
  P["Syllabus & question PDFs"] --> X["Text extraction"]
  X --> Q["Exam quality<br/>Bloom's balance"]
  X --> C["Syllabus coverage"]
  X --> S["Question similarity<br/>repeats across years"]
  Q --> J["Multi-LLM jury<br/>flags disagreement"]
  C --> R["Faculty report"]
  S --> R
  J --> R
```

## What's inside

| For | What they get |
| --- | --- |
| Faculty | Exam quality analysis (topic coverage, Bloom’s levels, outcome alignment, marks), syllabus coverage, repeated-question detection and ranked recommendations |
| Moderators | A one-click full audit with PDF export, and a dual-LLM evaluator that flags scoring disagreements for review |
| Everyone | Course dashboards with per-term trends, multi-provider AI with automatic failover, and optional offline AI Hub tools via Ollama |

## Screenshots

Every page, one picture each. Captured from the live site.

<table>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/landing.webp" alt="Landing"><br><sub><b>Landing</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/how.webp" alt="How it works"><br><sub><b>How it works</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/login.webp" alt="Login"><br><sub><b>Login</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/register.webp" alt="Register"><br><sub><b>Register</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/features.webp" alt="Features"><br><sub><b>Features</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/outcomes.webp" alt="Outcomes"><br><sub><b>Outcomes</b></sub></td></tr>
</table>

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, TypeScript, Tailwind CSS, React Router, Zustand, Chart.js |
| Backend | Node.js, Express, TypeScript (controllers → services → repositories), JWT, Zod |
| Data | MySQL 8, Prisma ORM with versioned migrations |
| AI | OpenAI-compatible providers with ordered failover, structured JSON prompts, Transformers.js embeddings; optional Ollama and a Python `ai_service` |
| Infra | Docker, Docker Compose; hosted on Render |

## Quick start

```bash
cp .env.example .env && cp backend/.env.example backend/.env && cp frontend/.env.example frontend/.env
# set JWT_SECRET, an AI key (OPENAI_API_KEY or GROQ_API_KEY) and DB credentials

docker compose --profile full up -d
# frontend http://localhost:5173 · API http://localhost:5000/api
```

For hot reload: `docker compose up -d mysql`, then `npm run dev` in `backend/` and in `frontend/`. Database: `cd backend && npm run prisma:migrate`.

## Project structure

```text
backend/src/
├── controllers/ routes/ middleware/    HTTP layer, JWT auth, rate limits, validation
├── services/ repositories/             business logic and data access (Prisma)
└── ai/                                  prompts, pipelines, response validation
frontend/src/                            React SPA: pages, components, hooks, context
ai_service/                              Python model runners and the dual evaluator
database/                                schema notes and migrations
docs/                                    architecture, ER diagram, AI pipeline, providers
```

## Limitations

- AI analyses are advisory; faculty review every result.

## Team

| Name | Role | GitHub |
| --- | --- | --- |
| Tanmoy Chowdhury Turjo | Lead AI | [@Turjo101365](https://github.com/Turjo101365) |

## Licence

No licence file has been added yet; all rights reserved by the authors until one is.

## Acknowledgements

Built for the AI Build Hackathon at the AUST CSE Carnival.

---

<p align="center"><sub>Part of <a href="https://github.com/Turjo101365">Tanmoy Chowdhury Turjo</a>’s portfolio · <a href="https://turjo-portfolio.onrender.com">turjo-portfolio.onrender.com</a></sub></p>
