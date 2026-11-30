# NammaVoice — A Voice for Every Citizen

> *"Speak a civic complaint, don't battle a form."*

**NammaVoice** is a voice-first, accessible, multilingual civic grievance reporting platform designed for Indian citizens — including elderly residents, regional-language speakers, street workers, shopkeepers, and people with visual or motor disabilities.

Instead of navigating complex government complaint portals, citizens speak naturally in **Tamil, Tanglish, Hindi, Hinglish, Kannada, Kanglish, Telugu, Tenglish, Malayalam, Manglish, or English**, review a structured AI-prepared complaint with multilingual audio readback, pin the spot on a map, attach optional photo evidence, and track or escalate unresolved issues.

---

## Key Features

* **Multilingual UI & Speech Intake (5 Languages + Code-Mixed Dialects)**
  * Full interface translation across **English, தமிழ் (Tamil), हिन्दी (Hindi), ಕನ್ನಡ (Kannada), and తెలుగు (Telugu)** (plus Malayalam voice support).
  * Understands native scripts as well as everyday Romanized speech (*Tanglish, Hinglish, Kanglish, Tenglish, Manglish*).
* **Hands-Free Quick Commands (Idle Voice Triggers)**
  * Toggle **Quick Commands** while the main microphone is idle and say triggers such as *"Report a pothole"*, *"Check my status"*, *"Report streetlight"*, *"Report garbage"*, *"Switch to Tamil"*, *"Voice guide"*, or *"Start speaking"* to jump straight into the right workflow.
  * Automatically pauses when full complaint recording begins so microphone streams never conflict.
* **Gemini AI Complaint Structuring & Smart Follow-Up**
  * Categorizes issues into 7 municipal domains (*Streetlights, Roads & Potholes, Garbage & Sanitation, Water Supply, Drainage & Sewage, Public Infrastructure, Other Civic Issues*) and routes them to the corresponding municipal wing.
  * Translates into formal English + the citizen's regional language without inventing unstated locations or durations, and asks one targeted follow-up question in the input language if key details are missing.
* **Accessible Multilingual Audio Readback & Original Voice Playback**
  * **Listen Back** and **Read Summary Aloud** speak in the exact language used to register the complaint (`ta-IN`, `hi-IN`, `kn-IN`, `te-IN`, `ml-IN`) or Indian-accented English (`en-IN`), powered by Gemini TTS (`/api/tts`) with automatic browser `speechSynthesis` fallback.
  * Includes an **Original Recorded Voice Audio** player in the review stage so citizens can replay what they spoke before submitting.
* **GPS, Interactive Map Pinning & Photo Evidence**
  * Share browser GPS coordinates, pick city presets (*Chennai, Bengaluru, Coimbatore, Madurai, Hyderabad*), click/drag a pin on an interactive Leaflet map, and attach an optional issue photo with a caption.
* **Offline Draft Queue & Complaint Tracking Dashboard**
  * Save drafts to `localStorage` offline and sync when back online.
  * Track live complaint statuses (*Submitted, Under Review, Assigned, In Progress, Resolved*), mark issues as fixed, or generate AI/template escalation notices with one-click WhatsApp sharing.

---

## Tech Stack

* **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons, Leaflet
* **Backend:** Express.js (`server.ts`) with Vite dev middleware
* **AI & Speech:** `@google/genai` (`gemini-4-hydrogen` / `gemini-3.1-flash-lite` for structured JSON grievance extraction & escalation drafting; `gemini-3.8-flash-lite-tts` / `gemini-3.8-flash-tts` / Gemini Live for multilingual WAV synthesis), Web Speech API (`SpeechRecognition`), `MediaRecorder`, and Web `speechSynthesis` fallback
* **Persistence:** JSON store (`data/complaints.json`) seeded with sample citizen records + `localStorage` for offline drafts
* **Containerization:** Docker & Docker Compose

---

## Getting Started

### Prerequisites
* **Option A (Docker):** Docker Desktop (or Docker Engine + Docker Compose)
* **Option B (Local):** Node.js 20+
* A **Google Gemini API key** (`GEMINI_API_KEY`) for AI complaint analysis, multilingual TTS, and AI escalation drafting.

---

### Option 1: Quick Start with Docker (One Command)

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd <repo-folder>
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and add your Gemini API key:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and set:
   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   APP_URL="http://localhost:3000"
   ```

3. **Build and start the app**
   ```bash
   docker compose up --build
   ```

4. Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

### Option 2: Local Development (Without Docker)

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd <repo-folder>
   ```

2. **Install dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Configure environment variables**
   Copy `.env.example` to `.env` and add your Gemini API key:
   ```bash
   cp .env.example .env
   ```
   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   APP_URL="http://localhost:3000"
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Express + Vite development server on port `3000` |
| `npm run build` | Builds the production frontend bundle into `dist/` |
| `npm run start` | Runs the server (`tsx server.ts`) |
| `npm run lint` | Runs TypeScript typechecking (`tsc --noEmit`) |
| `npx tsx --test src/lib/civic.test.ts` | Runs deterministic unit tests via Node's built-in test runner |

---

## API Endpoints

| Method & Path | Purpose |
| :--- | :--- |
| `GET /api/health` | Health check and Gemini configuration status |
| `GET /api/complaints` | Lists citizen and seeded sample complaint records |
| `POST /api/complaints` | Validates and persists a new grievance (`NV-YYYY-XXXX`) |
| `PATCH /api/complaints/:id` | Updates status, citizen resolution state, or escalation log |
| `POST /api/analyze-complaint` | Structures multilingual speech/text via Gemini JSON schema |
| `POST /api/tts` | Synthesizes WAV audio in `en-IN`, `ta-IN`, `hi-IN`, `kn-IN`, `te-IN`, or `ml-IN` |
| `POST /api/escalation-message` | Drafts a bilingual follow-up escalation notice via Gemini |

---

## Project Structure

```text
├── Dockerfile                       # Container image definition (Node 20 Alpine)
├── docker-compose.yml               # One-command Docker service configuration (Port 3000)
├── .dockerignore                    # Excludes local dependencies & secrets from Docker build
├── server.ts                        # Express backend, Gemini AI & TTS endpoints, JSON store
├── index.html                       # Entry HTML & metadata
├── data/                            # Local JSON persistence (complaints.json)
├── src/
│   ├── App.tsx                      # Top-level state, views (Home / Workflow / Dashboard), Quick Commands
│   ├── index.css                    # Tailwind CSS + NammaVoice accessible surface tokens
│   ├── components/
│   │   ├── Header.tsx               # Sticky nav & 5-language UI switcher
│   │   ├── VoiceHeroCard.tsx        # Mic recorder, waveform, Quick Commands, Listen Back, photo upload
│   │   ├── ComplaintWorkflow.tsx    # 3-step Understand -> Location -> Review & Submit flow
│   │   ├── LocationPicker.tsx       # GPS + Leaflet interactive map + city presets
│   │   ├── IssuePhotoUploader.tsx   # Client-side image attachment & validation
│   │   └── TrackingDashboard.tsx    # Search, status filter, resolution, WhatsApp escalation
│   └── lib/
│       ├── civic.ts                 # Categories, quick command matcher, localization helpers, validation
│       ├── civic.test.ts            # Unit tests (node:test)
│       ├── i18n.ts                  # UI copy across English, Tamil, Hindi, Kannada, Telugu
│       └── speech.ts                # Gemini TTS playback, SpeechRecognition & browser TTS fallback
└── .env.example                     # Environment variable template
```

---

## Prototype Disclaimer

NammaVoice is a civic-tech prototype. Submitted complaints are stored locally in `data/complaints.json` (and offline drafts in browser `localStorage`) — official municipal department portal API transmission is simulated.
