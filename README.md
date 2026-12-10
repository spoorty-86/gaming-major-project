# Code2Learn — Play the Game. Crack the Code. Become a Legend.

A full-stack, dark-neon 3D battle royale coding education platform where students learn **Python**, **Java**, and **SQL** by exploring 3D battlefields, defeating rogue AI drones, and cracking programming challenges under pressure.

## Features
- **3D Third-Person Battle Royale Arena (Three.js)**:
  - Articulated 3D survivor character with customizable skins (`Cyber Scout`, `Neon Viper`, `Plasma Striker`, `Solar Titan`, `Crimson Phantom`, `Quantum Legend`).
  - Controls: `WASD` / Arrow keys to move, `Spacebar` to jump, `Shift` to sprint, `Mouse` (or `Q`/`E`) to aim, `Left Click` / `F` to fire plasma bolts, plus mobile touch controls and a live Radar Minimap.
- **3 Programming Worlds & 3 Difficulty Zones (27 Missions)**:
  - **World 1 – Python World** (*Futuristic Jungle Survival Battlefield*)
  - **World 2 – Java World** (*Futuristic Cyber City Battlefield*)
  - **World 3 – SQL World** (*Secret Underground Database Laboratory*)
  - Each world includes **Beginner**, **Intermediate**, and **Advanced** zones with strict mission/zone unlocking.
- **Integrated Enemy-Defeated Question System**:
  - Dynamically loaded from SQLite across 5 formats: MCQs, Output Prediction, Bug Hunt/Debug, Code Completion, and Coding Challenges.
  - Correct answers award XP, coins, badges, and unlock subsequent missions; wrong answers show the correct answer, a simple explanation, and cost a life.
- **Personalized Dashboard, Leaderboard, Profile & Admin Panel**:
  - Real-time DB-backed stats (XP, coins, level, rank, streak, world completion %, daily challenges, badges, printable Achievement Certificates).
  - Admin dashboard to create/edit/delete questions, create missions, and manage student accounts.

## Tech Stack
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Three.js, Framer Motion, Lucide Icons
- **Backend**: Node.js, Express, TypeScript, JWT Authentication (`jsonwebtoken` + `bcryptjs`)
- **Database**: SQLite via Node built-in `node:sqlite` (`server/code2learn.db`)

## Quick Start

```bash
# 1. Install dependencies (already installed if cloned/set up)
npm install
npm --prefix server install
npm --prefix client install

# 2. Seed the database (optional; auto-seeds on first server start)
npm run seed

# 3. Run in development mode (API on :4000, Vite client on :5173)
npm run dev

# OR build and run production server (serves both API and built frontend on :4000)
npm run build
npm start
```

## Demo Accounts
- **Student**: `demo_student` / `student123` (or register a new student account starting at 0 XP)
- **Admin**: `admin` / `admin123`
