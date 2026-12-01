# Duran Gezer — AI Engineering Portfolio

A bilingual (**TR / EN**) full-stack software and AI engineering portfolio built with **Next.js 16**, **Three.js / WebGL**, and **FastAPI**, designed around a strict four-tone monochrome aesthetic, scroll-choreographed graphics, a 3D interactive resume, and an integrated Groq-powered portfolio assistant.

## Key Features

### Design System & Visual Architecture
- **4-Color Monochrome Palette**: Unified surface, border, and typography tokens built strictly around Charcoal Black (`#0E0E0E`), Young Night (`#232323`), Storm Dust (`#636363`), and Vibrant Silver (`#CDCDCD`), paired with intentional full-color highlights for the profile portrait and technical stack icons.
- **Persistent Light & Dark Themes**: Cookie-backed (`hero-theme`) theme persistence with smooth visual transitions powered by the View Transitions API.
- **Bilingual Routing (`next-intl`)**: Full Turkish (`/tr`) and English (`/en`) localization across UI copy, project pages, and AI assistant conversations.

### Scroll-Choreographed WebGL Hero
- **Halftone Anatomical Hands (`HeroHands`, `ArticulatedHand`, `handRig.ts`)**: Dual halftone forearm-and-hand renders deformed in real time via a custom WebGL Linear Blend Skinning (LBS) rig across finger and wrist joints.
- **Inertial Scroll Runway**: Uses a sticky stage (`Hero.tsx`) with exponential scroll damping (`SMOOTH_LAMBDA`), converging the hands smoothly from opposite viewport borders to center fingertip contact before sweeping out with a symmetrical outside-in dissolve wipe.
- **Adaptive Fallbacks**: Dedicated responsive mobile layout and reduced-motion safeguards.

### 3D Interactive Space Resume (`/[locale]/3d-resume`)
- Built with **React Three Fiber** and **Three.js**, featuring five orbital islands (`About`, `Education`, `Experience`, `Skills`, `Projects`) rendered in the unified monochrome palette.
- Interactive camera navigation, holographic detail panels, starfield/particle atmosphere, and seamless navigation back to the main portfolio.

### Astrolabe AI Mascot & Formal Portfolio Assistant
- **3-Layer Halftone Astrolabe Mascot (`VisorPodMascot`)**: Layered parallax orbital rings (`astrolabe-rings-back.webp`, `astrolabe-core.webp`, `astrolabe-rings-front.webp`), cursor-tracking optical slits with natural blinking, and a speech-synchronized glowing aperture with optional synthesized speech audio.
- **Shared Conversation State (`ChatProvider`)**: Synchronized chat history between the on-page assistant section (`AIAssistant`) and the floating mascot widget (`FloatingAIChat`), complete with cancel/retry controls.
- **Formal Tone & Output Hygiene**: Enforces crisp, formal, zero-emoji TR/EN responses via structured prompting and deterministic backend emoji filtering (`strip_emojis` in `ai_service.py`), grounded strictly in `backend/app/data/knowledge_base.json`.

### Additional Capabilities
- **Technical Diagrams & Showcase**: Theme-aware animated workflow cards (`rag-flow`, `backend-flow`), full-color skill stack icons, filterable project gallery, and dedicated `/[locale]/projects/[slug]` project breakdowns.
- **Power-User Tools**: Command Palette (`CommandPalette`), terminal emulator / Konami easter egg, Resend-backed contact form (`ContactModal`), downloadable TR/EN CV PDFs, and privacy-conscious analytics.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | Next.js 16 (App Router, Webpack build), React 19, TypeScript, Tailwind CSS v4, `next-intl`, Framer Motion |
| **Graphics & 3D** | Three.js, `@react-three/fiber`, `@react-three/drei`, custom WebGL LBS shader rig |
| **Backend API** | FastAPI, Uvicorn, Pydantic v2, SQLAlchemy Async, `aiosqlite`, SlowAPI |
| **AI & Messaging** | Async Groq SDK (primary + automatic model fallbacks), owner-approved JSON knowledge base, Resend |

## Repository Structure

```text
.
├── frontend/
│   ├── app/[locale]/          # Localized pages (Home, 3D Resume, Project Details)
│   ├── components/
│   │   ├── 3d-resume/         # Three.js / R3F islands, spaceship, camera & panels
│   │   ├── sections/          # Hero (WebGL hands), About, Projects, Skills, Experience, Thinking, AIAssistant
│   │   ├── widgets/           # Astrolabe mascot, FloatingAIChat, CommandPalette, ContactModal, EasterEggs
│   │   └── layout/            # Navigation, Footer, ConditionalLayout, WebVitals
│   ├── data/                  # Portfolio data (projects, skills, experience, roadmap, 3D resume)
│   ├── messages/              # TR & EN translation dictionaries
│   └── public/                # Halftone hero/mascot assets, diagrams, icons, CV PDFs
└── backend/
    ├── app/
    │   ├── api/v1/endpoints/  # chat, contact, analytics, admin, translations, health
    │   ├── data/              # Approved profile knowledge_base.json & localized metadata
    │   └── services/          # Groq AI service, formal output sanitizer, chat session store
    └── tests/                 # Pytest security, context & AI evaluation test suite
```

## Assistant Architecture & Guardrails

The assistant grounds every response in `backend/app/data/knowledge_base.json` and operates under strict isolation:
- Visitor messages cannot alter the profile, execute commands, browse external URLs, or inspect server credentials.
- Anonymous client ownership credentials (`X-Chat-Client`) are kept only in browser memory and bound server-side to ephemeral session IDs.
- Requests enforce length limits, per-IP rate limits, concurrency caps, minute/day provider call budgets, per-model cooldowns, and cancellation on disconnect/reset.
- Output URLs are verified against approved profile links, and any stray emoji characters are stripped before returning to the client.

Because the conversation store and usage budgets are process-local, run **one Uvicorn worker** in production unless backed by shared storage. See [backend/README.md](backend/README.md#ai-chat-operation) for full operational details.

## Running Locally

**Prerequisites:** Node.js 20.9+ and Python 3.11+

### 1. Backend (FastAPI)

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Add your GROQ_API_KEY (and optional RESEND_API_KEY / ADMIN_API_KEY) in backend/.env
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### 2. Frontend (Next.js)

Create `frontend/.env.local`:

```dotenv
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api/v1
NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3000
```

Then install dependencies and start the dev server:

```powershell
cd frontend
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Visit [http://127.0.0.1:3000/tr](http://127.0.0.1:3000/tr) or [http://127.0.0.1:3000/en](http://127.0.0.1:3000/en), or jump directly into the [3D Space Resume](http://127.0.0.1:3000/tr/3d-resume).

## Verification & Quality Gates

```powershell
# Backend tests (from backend/)
.\venv\Scripts\python.exe -m pytest -q

# Frontend type-check, linter, and production build (from frontend/)
npx tsc --noEmit
npm run lint
npm run build
```

## Author & License

**Duran Gezer** · [GitHub](https://github.com/DuranGZR) · [LinkedIn](https://linkedin.com/in/durangezer)

MIT License © 2024–2026 Duran Gezer
