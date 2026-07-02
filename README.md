# Greater Todo

Modern task manager built with React 19, TypeScript, and Vite. Designed for future React Native migration with a shared core layer.

## Features

- **Task management** — quick-add, inline edit, complete, delete with undo
- **Priorities & due dates** — urgent/high/medium/low with date presets
- **Epics & nesting** — Jira-style epics with linked tasks, nested subtasks
- **Projects** — full CRUD: create, edit, delete with color and icon
- **Task descriptions** — Jira-style detail page with Markdown editor (Write/Preview)
- **Views** — Inbox, Today, Upcoming, All, Completed, Focus, Kanban
- **Calendar** — month grid with deadline indicators and day notes
- **Drag & drop** — reorder tasks, move cards on Kanban board
- **Natural language** — `Buy milk tomorrow #shopping urgent daily`
- **Recurring tasks** — daily / weekly / monthly with auto-reschedule
- **Focus mode** — pinned + today's tasks with Pomodoro timer
- **Statistics** — streak, completion rate, priority breakdown
- **Task templates** — Morning Routine, Trip Preparation
- **Keyboard shortcuts** — `N` new task, `/` search, `?` help, `1–6` views
- **Mobile layout** — bottom navigation, collapsible sidebar
- **Themes** — light, dark, system
- **Offline-first** — IndexedDB persistence via Dexie

## Tech Stack

| Layer | Technology |
|-------|------------|
| UI | React 19, Tailwind CSS v4 |
| State | Zustand |
| Storage | Dexie (IndexedDB) |
| Routing | React Router v7 |
| Icons | Lucide React |
| DnD | @dnd-kit |
| Markdown | react-markdown + remark-gfm |
| Dates | date-fns |
| Runtime | Docker (Node 22 Alpine) |

## Quick Start (Docker only)

```bash
# Start development server
docker compose up --build

# Open http://localhost:5173
```

```bash
# Stop
docker compose down

# Rebuild after dependency changes
docker compose up --build
```

## Git Workflow

```
main          ← production (merge from dev after QA)
  ↑
dev           ← integration branch
  ↑
feat/*        ← feature branches → MR into dev
```

### Branch naming

| Prefix | Purpose |
|--------|---------|
| `feat/` | New features |
| `fix/` | Bug fixes |
| `chore/` | Tooling, deps, CI |
| `docs/` | Documentation |

### Commit convention

```
<type>(<scope>): <description>

feat(tasks): add epic hierarchy and nested subtasks
fix(calendar): correct overdue date highlighting
chore(docker): update Node to 22-alpine
```

## Project Structure

```
src/
├── core/                 # Shared logic (RN-ready)
│   ├── types/            # Task, Project, CalendarNote
│   ├── constants/        # Priorities, colors, labels
│   ├── utils/            # Date helpers, cn()
│   ├── db/               # Dexie schema + seed
│   ├── store/            # Zustand store
│   └── hooks/            # useTheme, useInitializeApp
├── components/
│   ├── ui/               # Button, Input, Modal, etc.
│   ├── layout/           # Sidebar, Header, AppLayout
│   └── tasks/            # TaskList, TaskItem, QuickAdd
└── pages/                # TasksPage, CalendarPage
```

## Development Roadmap

### Done (Sprint 0–3)

- [x] Docker dev/production setup
- [x] Design system + Tailwind tokens
- [x] Core data layer (Dexie + Zustand)
- [x] App layout with sidebar navigation
- [x] Task CRUD with priorities and due dates
- [x] Epic / nested subtask hierarchy
- [x] Calendar with deadlines and notes
- [x] Drag & drop reorder
- [x] Keyboard shortcuts
- [x] Tag autocomplete
- [x] Mobile responsive layout
- [x] Natural language input
- [x] Recurring tasks
- [x] Focus mode + Pomodoro
- [x] Kanban board view
- [x] Statistics dashboard + templates

### Sprint 4 — Polish

- [ ] PWA + service worker
- [ ] Export/import JSON
- [ ] E2E tests (Playwright)

### Sprint 5 — Backend

- [ ] Supabase auth + sync
- [ ] Shared lists

### Sprint 6 — React Native

- [ ] Extract `packages/core` monorepo
- [ ] Expo app with NativeWind
- [ ] Push notifications

## Production Build

```bash
docker build --target production -t greater-todo:prod .
docker run -p 8080:80 greater-todo:prod
```

Open http://localhost:8080
