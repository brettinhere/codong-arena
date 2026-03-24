# Codong Arena

**AI Code Generation Benchmark — When AI writes code, which language wins?**

Codong Arena is the first public benchmark platform that measures how programming language design affects LLM code generation efficiency. It compares Codong against the world's top 5 AI programming languages in real-time, using live API calls.

---

## What It Does

Select a coding task. Choose an LLM model. Hit **Run Benchmark**. The system sends identical task descriptions to the AI for each language and measures:

| Metric | Definition |
|--------|-----------|
| **Total Tokens** | Prompt + Completion tokens consumed |
| **Generation Time** | Seconds from request to complete code |
| **Code Lines** | Non-empty, non-comment lines generated |
| **Est. Cost** | USD based on API pricing |
| **Output Tokens** | Completion tokens only (pure language efficiency) |
| **Prompt Tokens** | Input tokens (task description) |

## Languages Compared

| Language | Global Rank | Source | Category |
|----------|------------|--------|----------|
| Python | #1 | TIOBE Index 2025 | AI/ML, General Purpose |
| JavaScript | #2 | Stack Overflow 2025 | Web, Full-stack |
| Java | #3 | TIOBE Index 2025 | Enterprise, Android |
| Go | #5 | IEEE Spectrum 2025 | Cloud, Infrastructure |
| **Codong** | New | [codong.org](https://codong.org) | AI-Native |

Rankings based on IEEE Spectrum 2025, Stack Overflow Developer Survey 2025, GitHub Octoverse 2024, and TIOBE Index 2025.

## Live Demo

**[codong.org/arena](https://codong.org/arena/)**

## Architecture

```
Frontend (React + TypeScript + Vite)
    |
    | HTTP API
    v
Backend (Written in Codong)
    |
    |--- Anthropic / OpenAI API (LLM calls)
    |--- SQLite (run history)
    |--- Codong SPEC (system prompt for AI)
```

The entire backend is written in Codong — the world's first AI-native programming language. This project serves as both a benchmark tool and a proof that Codong can build production web applications.

## Setup

### Prerequisites

- [Codong](https://github.com/brettinhere/Codong) installed (`codong` binary in PATH)
- [Node.js](https://nodejs.org/) 18+ (for frontend)
- An Anthropic API key (for Claude models)

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY

codong run arena.cod
# Server starts on http://localhost:8080
```

### Frontend

```bash
npm install
npm run dev
# Frontend starts on http://localhost:5173
```

### Production Build

```bash
npm run build
# Static files in dist/ — serve with any HTTP server
```

## Fairness Guarantees

- **Same LLM** — All languages use the same model in each run
- **Same moment** — Requests sent sequentially within seconds
- **Same task** — Identical functional requirements; only the language instruction differs
- **Same infrastructure** — All generation via the same API endpoint
- **Transparent prompts** — The exact prompt for each language is visible in results

## The Training Data Gap

Codong is a new language with zero LLM training data. The AI must be taught syntax via a specification document injected as a system message. Python, JavaScript, Java, and Go have billions of training examples.

This is Codong's structural disadvantage today. The **Output Tokens** metric isolates pure language efficiency, independent of training data availability. As LLM training data grows to include Codong, this gap will close.

## Available Tasks

| Task | Difficulty | Tests |
|------|-----------|-------|
| TODO CRUD API | Medium | 12 |
| User Auth System | Medium | 10 |
| File Storage API | Medium | 8 |

## Supported Models

- Claude Sonnet 4 (Anthropic)
- Claude 3 Opus (Anthropic)
- GPT-4o (OpenAI, requires API key)
- GPT-4 Turbo (OpenAI, requires API key)

## Tech Stack

- **Backend**: Codong (web server, database, LLM integration)
- **Frontend**: React, TypeScript, Vite
- **Database**: SQLite (via Codong db module)
- **LLM API**: Anthropic Claude, OpenAI GPT
- **Deployment**: Nginx reverse proxy + systemd

## Project Structure

```
codong-arena/
  backend/
    arena.cod              # Codong backend (API server)
    codong_spec_prompt.txt # Codong language spec for LLM
    .env.example           # Environment variables template
  src/
    App.tsx                # React frontend
    App.css                # Styles
    main.tsx               # Entry point
  index.html               # HTML template with SEO
  vite.config.ts           # Vite configuration
  package.json             # Node dependencies
```

## Contributing

1. Fork the repository
2. Add new benchmark tasks in `backend/arena.cod`
3. Submit a pull request

## License

MIT

## Links

- [Codong Language](https://github.com/brettinhere/Codong) — The AI-native programming language
- [codong.org](https://codong.org) — Official website
- [Live Arena](https://codong.org/arena/) — Try it now
