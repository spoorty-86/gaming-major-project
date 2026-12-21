# Code2Learn — Learn It. Play It. Code It. Master It.

**Code2Learn** is a full-stack, interactive 3D educational gaming and placement preparation platform where students master **Python**, **Java**, **SQL**, and **Aptitude** through notebook-style lessons, animated 3D & motion-graphics story videos in **4 languages (English, Kannada, Telugu, Hindi)**, **161 unique playable games** (1 lesson = 1 unique game), live coding sandboxes, placement mock tests, and assessments.

---

## Key Features

### 1. Four Learning Worlds & Twelve Difficulty Levels (161 Lessons)
- **World 1: Python World** (*Futuristic Jungle Survival*) — Basic, Intermediate, Advanced (36 topics)
- **World 2: Java World** (*Futuristic Cyber City*) — Basic, Intermediate, Advanced (36 topics)
- **World 3: SQL World** (*Secret Underground Database Lab*) — Basic, Intermediate, Advanced (35 topics)
- **World 4: Aptitude World** (*3D Brain Logic Arena*) — Basic, Intermediate, Advanced (54 topics: 20 Quantitative Aptitude, 15 Logical Reasoning, 12 Verbal Ability, 7 Data Interpretation)
- **Preview Mode**: Toggleable Preview Mode (`X-Preview-Mode: 1` / `?preview=1`) opens all 12 levels and 161 lessons for inspection without altering saved student progression.

### 2. Guided Learning Flow per Lesson
- **Programming Worlds (Python, Java, SQL)**:
  1. **Learn** — Notebook-style ruled-paper study notes with definitions, syntax, practical examples, common mistakes, and interview Q&A.
  2. **Understand (Unified 3D Real-World Story Video)** — Bright daytime Three.js 3D real-world dioramas with 8-scene multi-angle camera choreography, floating callout pills, macOS-style synchronized code highlighting, step-by-step breakdown cards, and an understanding quiz.
  3. **Game** — Dedicated playable game for every lesson (battle royale arena, racing, treasure hunt, maze, memory match, debugging missions, etc.).
  4. **Coding** — In-browser code editor with live test-case evaluation for Python, Java 24, and SQL.
  5. **Assessment** — Lesson quiz (70% pass) + 20-question Level Final Assessment.
  6. **Complete & Unlock** — Saves progress, awards XP/coins/badges, and unlocks the next lesson.
- **Aptitude World (Coding-Free Flow)**:
  1. **Learn → 2. Understand (`AptitudeMotionGraphicsScene` animated formulas, digit highlights & step-by-step calculations) → 3. Game (54 unique games like *Number Adventure* & *BOOMAS Speed Blitz*) → 4. Practice (Formulas, Shortcuts & Placement Hub) → 5. Assessment → 6. Complete**.

### 3. Aptitude Practice, Company Placement Prep & Progress Dashboard (`/aptitude-arena`)
- Topic-wise, section-wise, difficulty-wise, and 20-question timed placement mock tests.
- Company practice packs inspired by **Infosys**, **TCS**, **Wipro**, **Accenture**, **Cognizant**, and **Capgemini** assessment patterns (original practice questions, not official exam papers).
- Tracks completed topics, accuracy %, avg time per question, strong topics, and topics needing improvement.

### 4. 4-Language Neural Voice Narration & 3D Cinematic Intro
- **Languages Supported**:
  - **English (`en-IN`)**: `en-IN-NeerjaNeural`
  - **Kannada (`kn-IN`)**: `kn-IN-SapnaNeural`
  - **Telugu (`te-IN`)**: `te-IN-ShrutiNeural`
  - **Hindi (`hi-IN`)**: `hi-IN-SwaraNeural`
- **Backend Neural TTS + Disk Cache**: `/api/tts/audio` and `/api/tts/check` powered by `msedge-tts` with on-disk caching (`server/cache/tts/`), pre-buffered audio blob preloading, speed/volume/fullscreen/subtitle controls, and explicit retry/error handling.
- **6-Scene 3D Cinematic Intro** (`Intro3DCinematicPlayer`) & **Video Testing Dashboard** (`/video-testing`).

### 5. Google Sign-In / Sign-Up & Teen-Focused Light/Dark UI
- **Google OAuth 2.0 / OpenID Connect**: **Continue with Google** on Login & Registration verified on the backend via `google-auth-library`, with safe email linking that preserves existing student XP, coins, badges, and progress (setup guide in [`GOOGLE_OAUTH_SETUP.md`](GOOGLE_OAUTH_SETUP.md)).
- **Global Light & Dark Theme**: `ThemeContext` + Sun/Moon toggle in the Navbar across all pages.
- **Unique Page Designs**: Teen Player Command Hub **Dashboard**, Biome **Worlds**, Stepped Esports **Leaderboard**, VIP Ticket **Invite Friends** (`+100` referrer coins / `+50` welcome coins), Hero Locker **Profile**, **Honest Feedback**, and **Admin Panel**.

---

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Three.js, Framer Motion, Lucide Icons
- **Backend**: Node.js, Express, TypeScript, JWT (`jsonwebtoken`), `bcryptjs`, `google-auth-library`, `msedge-tts`
- **Database**: SQLite via Node built-in `node:sqlite` (`server/code2learn.db`)

---

## Quick Start

```bash
# 1. Install dependencies
npm install
npm --prefix server install
npm --prefix client install

# 2. Configure environment (optional for Google Sign-In)
# Copy .env.example to .env and set GOOGLE_CLIENT_ID=...

# 3. Seed the database (optional; auto-seeds on first server start)
npm run seed

# 4. Run in development mode (API on :4000, Vite client on :5173)
npm run dev

# OR build and run production server (serves API + built client on :4000)
npm run build
npm start
```

---

## Project Structure

```text
.
├── client/
│   ├── src/
│   │   ├── api/            # API client & Preview Mode header support
│   │   ├── components/     # Navbar, RealWorld3DScene, AptitudeMotionGraphicsScene, AnimatedExplanationPlayer, Intro3DCinematicPlayer, Games
│   │   ├── context/        # AuthContext (JWT + Google), ThemeContext (Light/Dark)
│   │   ├── data/           # 4-language 3D & motion-graphics scripts & quizzes
│   │   └── pages/          # Landing, Dashboard, Worlds, LevelWorkspace, AptitudeArena, VideoTesting, Leaderboard, Invite, Profile, Admin
│   └── package.json
├── server/
│   ├── src/
│   │   ├── curriculum/     # Python, Java, SQL & Aptitude topics, games, coding problems & assessments
│   │   ├── routes/         # auth (+ Google), learning, games, coding, assessments, aptitude, social, admin, tts
│   │   ├── aptitudeMigration.ts
│   │   ├── index.ts        # Express server entry point + .env loader
│   │   └── seed.ts         # SQLite schema & curriculum seeder
│   └── package.json
├── GOOGLE_OAUTH_SETUP.md
├── .env.example
└── package.json
```

---

## Demo Accounts

- **Student**: `demo_student` / `student123` (or register with username/password or **Continue with Google**)
- **Admin**: `admin` / `admin123`
