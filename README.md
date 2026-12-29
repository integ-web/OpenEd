<div align="center">

# Frontier Model Evaluation (FME)

**Interactive Course & Aster-3 Capstone Studio**

[![Live Course](https://img.shields.io/badge/Live_Course-OpenEd_FME-2563EB?style=for-the-badge)](https://integ-web.github.io/OpenEd/learn/courses/fme)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)

</div>

---

**Live Course:** [https://integ-web.github.io/OpenEd/learn/courses/fme](https://integ-web.github.io/OpenEd/learn/courses/fme)

## Overview

A focused, 6-phase, 51-hour course on evaluating frontier AI systems — covering threat models, benchmarks, red teaming, harnesses, evidence standards, and pre-deployment release decisions.

The deployed app opens directly into **Clerk sign-in** and takes authenticated learners straight to the **FME course** (`/learn/courses/fme`) and its linked **Aster-3 Capstone Studio** (`/capstone/brief`).

### Key Features

- **6-Phase Course Workspace** (`/learn/courses/fme`): Video-anchored lessons, learning map, case studies, simulations, quizzes, evidence library, benchmark builder, risk dashboard, glossary, source library, and content QA.
- **Aster-3 Capstone Studio** (`/capstone/brief`): A 12-section pre-deployment evaluation dossier linked directly from the course sidebar, with quality gates and release decision workflow.
- **BYOK AI Coach**: Client-side Bring-Your-Own-Key tutor built into lessons. Supports OpenAI, Anthropic, Google, and local Ollama (plus mock mode with no key required). Keys stay in the browser only.
- **Clerk Authentication & Local Data**: Authentication is handled by Clerk. Course progress, artifacts, and BYOK settings stay strictly in the browser's local/session storage — no centralized backend stores learner data.

---

## Project Structure

```text
src/
├── app/                 # Entrypoint, router, auth & global providers
├── components/ui/       # Shared UI primitives (Radix / shadcn)
├── data/                # Lesson content, video registry, BYOK client storage
├── features/
│   ├── auth/            # Clerk sign-in / sign-up shell (with local dev fallback)
│   ├── capstone/        # Aster-3 12-section Capstone Studio
│   ├── course/          # FME course layout, context, coach, player & screens
│   └── fme/             # Shared FME design tokens
├── shared/utils/        # Auth redirect sanitization helpers
└── styles/              # Global CSS & Tailwind setup
```

---

## Local Development

### Prerequisites

- Node.js `18+`
- npm `9+`

### Setup

```bash
npm install
cp .env.example .env
```

Set `VITE_CLERK_PUBLISHABLE_KEY` in `.env` to enable Clerk authentication locally. If left blank, the app falls back to local browser mock authentication for development and tests.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build production bundle into `dist/` |
| `npm test` | Run Vitest unit tests |
| `npm run deploy` | Build and publish `dist/` to GitHub Pages (`gh-pages`) |

---

## Security & Privacy

- Only the public `VITE_CLERK_PUBLISHABLE_KEY` is used client-side; `.env` is gitignored and never committed.
- User credentials are handled exclusively by Clerk.
- Learner progress and optional BYOK API keys remain strictly local in the user's browser.
