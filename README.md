# Code2Learn — Learn It. Play It. Code It. Master It.

**Code2Learn** is a full-stack, interactive 3D educational gaming platform where students learn **Python**, **Java**, and **SQL** through notebook-style lessons, 3D real-world animated story videos in **4 languages (English, Kannada, Telugu, Hindi)**, **107 unique playable games** (1 lesson = 1 unique game), live coding sandboxes, and assessments.

---

## Key Features

### 1. Three Programming Worlds & Nine Difficulty Levels (107 Lessons)
- **World 1: Python World** (*Futuristic Jungle Survival*) — Basic, Intermediate, Advanced
- **World 2: Java World** (*Futuristic Cyber City*) — Basic, Intermediate, Advanced
- **World 3: SQL World** (*Secret Underground Database Lab*) — Basic, Intermediate, Advanced
- **Preview Mode**: Includes a toggleable Preview Mode (`X-Preview-Mode: 1` / `?preview=1`) to open all 9 levels and 107 lessons for video and gameplay inspection without altering saved student progression.

### 2. 6-Step Guided Learning Flow per Lesson
Every lesson follows a structured, student-friendly sequence:
1. **Learn** — Notebook-style study notes with definitions, syntax, practical examples, common mistakes, and interview Q&A.
2. **Understand (Unified 3D Real-World Story Video)** — Interactive Three.js 3D real-world dioramas (Fruit Juice Shop, Multi-Device Tech Hub, Traffic Signal, Automated Factory, Shopping Basket, Data Warehouse, Security Vault, Blueprint Workshop, Data Bridge, etc.) paired with step-by-step walkthrough cards, floating callout pills, macOS-style synchronized code highlighting, and an understanding quiz.
3. **Play Unique Game** — Every lesson has its own dedicated playable game (battle arena, racing, treasure hunt, maze, memory match, debugging missions, etc.).
4. **Coding Challenge** — In-browser code editor with live test-case evaluation for Python, Java 24, and SQL.
5. **Lesson Assessment** — Randomized 5–10 question check (70% pass score) plus a separate 20-question Level Final Assessment.
6. **Complete & Unlock** — Saves progress to SQLite, awards XP/coins/badges, and unlocks the next lesson.

### 3. 4-Language Neural Voice Narration & 3D Cinematic Intro
- **Languages Supported**:
  - **English (`en-IN`)**: `en-IN-NeerjaNeural`
  - **Kannada (`kn-IN`)**: `kn-IN-SapnaNeural`
  - **Telugu (`te-IN`)**: `te-IN-ShrutiNeural`
  - **Hindi (`hi-IN`)**: `hi-IN-SwaraNeural`
- **Backend Neural TTS + Disk Cache**: `/api/tts/audio` and `/api/tts/check` powered by `msedge-tts` with on-disk caching (`server/cache/tts/`), pre-buffered blob playback, volume/speed controls, subtitles toggle, fullscreen, and explicit error/retry handling.
- **6-Scene 3D Cinematic Intro** (`Intro3DCinematicPlayer`): Introduces Code2Learn's 3 worlds, real-world stories, games, and coding challenges in all 4 languages.
- **Video Testing Dashboard** (`/video-testing`): Inspects all 107 lessons across all 9 levels, tests 4-language neural audio playback, and deep-links directly to any lesson's 3D player.

### 4. Teen-Focused UI, Light & Dark Themes, Social & Admin
- **Light & Dark Theme Switch** (`ThemeContext` + Navbar Sun/Moon toggle) across all pages.
- **Distinct Page Layouts**:
  - **Dashboard**: Player Command Hub with avatar crest, XP level progress bar, 4 arcade stat tiles, 3 World Battleground cards, and Active Mission Tracker.
  - **Worlds**: 3 biome-themed world cards (Jungle, Cyber City, Data Vault).
  - **Leaderboard**: Stepped Esports Champions Podium (`#1`, `#2`, `#3`) + Global, Friends, Weekly, Monthly, and World-Wise standings.
  - **Invite Friends**: VIP Squad Invite Pass (referral code, link, WhatsApp share) + Squad Coin Milestone Ladder (`+100` coins per referral, `+50` welcome coins).
  - **Profile**: Hero Locker, 3D Character Skin Armory, Badges, and downloadable World/Master Certificates.
  - **Admin Panel & Honest Feedback**: Manage curriculum, student accounts, referrals, and optional student feedback.

---

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Three.js, Framer Motion, Lucide Icons
- **Backend**: Node.js, Express, TypeScript, JWT (`jsonwebtoken`), `bcryptjs`, `msedge-tts`
- **Database**: SQLite via Node built-in `node:sqlite` (`server/code2learn.db`)

---

## Quick Start

```bash
# 1. Install dependencies
npm install
npm --prefix server install
npm --prefix client install

# 2. Seed the database (optional; auto-seeds on first server start)
npm run seed

# 3. Run in development mode (API on :4000, Vite client on :5173)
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
│   │   ├── components/     # Navbar, RealWorld3DScene, AnimatedExplanationPlayer, Intro3DCinematicPlayer, Games
│   │   ├── context/        # AuthContext, ThemeContext (Light/Dark)
│   │   ├── data/           # 4-language 3D story scripts & quizzes
│   │   └── pages/          # Landing, Dashboard, Worlds, LevelWorkspace, VideoTesting, Leaderboard, Invite, Profile, Admin
│   └── package.json
├── server/
│   ├── src/
│   │   ├── curriculum/     # Python, Java & SQL topics, games, coding problems & assessments
│   │   ├── routes/         # auth, learning, games, coding, assessments, social, admin, tts
│   │   ├── index.ts        # Express server entry point
│   │   └── seed.ts         # SQLite schema & curriculum seeder
│   └── package.json
└── package.json
```

---

## Demo Accounts

- **Student**: `demo_student` / `student123` (or register a new student account)
- **Admin**: `admin` / `admin123`
