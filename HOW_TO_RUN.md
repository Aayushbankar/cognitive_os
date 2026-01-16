# Cognitive OS — How to Run

## Project Overview
**Cognitive OS** is a flagship-grade personal productivity operating system designed for high-performance students and thinkers. It combines the functionality of a planner, note-taking app, resource manager, and focus timer into a single, cohesive, offline-first application.

## Technology Stack
- **Framework**: Next.js 15.1 (App Router)
- **Language**: TypeScript 5.7 (Strict Mode)
- **Styling**: Tailwind CSS 4.0
- **Components**: shadcn/ui (Radix UI + Tailwind)
- **State Management**: Zustand
- **Persistence**: IndexedDB (via `idb`) + LocalStorage
- **Icons**: Lucide React
- **Dates**: date-fns

## Implementation Status
As of the current build, the following core modules are implemented:

### 1. Core Infrastructure
- **Workspace Shell**: Resizable sidebar, topbar with navigation.
- **Theme Engine**: 8 built-in themes (Dark, Light, Terminal, High Contrast, etc.).
- **Command Palette**: Global `Cmd+K` menu for navigation and quick actions.
- **Persistence Layer**: Robust IndexedDB wrapper for large data (Notes, Tasks) and LocalStorage for user settings.

### 2. key Features
- **Dashboard**: Real-time stats, today's tasks, level progress, and quick actions.
- **Planner**: Task management with List and Kanban views (Calendar view placeholder).
- **Notes**: Markdown-ready note system.
- **Timer**: Focus timer with modes (Zen, Grind, Learn) and session tracking.
- **Gamification**: XP system, levels, and streak tracking based on usage.
- **Resources**: Foundation for file/link management.
- **Settings**: System configuration and data management.

## How to Run

### Prerequisites
- Node.js 18+ (Node 20+ recommended)
- `npm` or `pnpm`

### Installation
```bash
# Install dependencies
npm install
```

### Development Server
Run the local development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application.

### Production Build
To create an optimized production build:
```bash
npm run build
npm start
```

## Usage Guide

### Navigation
- **Sidebar**: Navigate between modules (Home, Planner, Calendar, Notes, etc.). Click the header to collapse/expand.
- **Command Palette**: Press `Cmd+K` (or `Ctrl+K`) anywhere to open. Use it to:
    - Jump to pages
    - Create new tasks/notes
    - Toggle themes
    - Start focus timers

### Task Management (Planner)
1.  Navigate to **Planner**.
2.  Click **New Task** or press `C`.
3.  Set priority (Critical/High/Medium/Low) and estimated time.
4.  Switch views using the icons in the top right (List, Kanban).

### Focus & Timer
1.  In the **Topbar**, click the timer (Play button) or the Mode selector.
2.  Select a mode (e.g., "Deep Work", "Zen").
3.  The timer will track your session and award XP upon completion.

### Gamification
- You earn **XP** for completing tasks, finishing timer sessions, and maintaining streaks.
- Your **Level** and **Streak** are displayed on the Home dashboard and Sidebar.

## Troubleshooting

### Build Errors
If you encounter `typedRoutes` errors, ensure `experimental: { typedRoutes: true }` is disabled in `next.config.ts`, as stricter route typing can conflict with dynamic layouts during rapid development.

### Persistence
Since the app is "Local-First", clearing your browser data (IndexedDB/LocalStorage) **will wipe your data**. Use the Export functionality in Settings (implementation pending) to pivot data.
