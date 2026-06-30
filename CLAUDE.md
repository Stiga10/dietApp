# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

AI Diet & Fitness Planner — web app for personalized diet plans and fitness tracking. 170+ food products with real USDA data, 70+ pre-made recipes, bilingual (BG + EN), optional Claude AI integration.

## Tech Stack

- **Frontend:** React 19 + TypeScript + Vite 8
- **Backend:** Node.js + NestJS 11 + TypeScript (port 3002)
- **Database:** MongoDB + Mongoose 9 (mongodb-memory-server for dev — persistent at /tmp/dietapp-mongo)
- **Auth:** Passport.js + JWT + OAuth (Google, Facebook — conditional on env vars)
- **AI (optional):** Claude API (Anthropic SDK) — falls back to DB recipes when no API key
- **Styling:** Tailwind CSS 4 + Fresh Green theme + dark mode
- **State:** TanStack React Query + React Context (auth)
- **i18n:** react-i18next (Bulgarian default + English, ~98 keys)
- **Charts:** Recharts 3 (LineChart + BarChart)
- **Toasts:** react-hot-toast
- **Forms:** React Hook Form + Zod
- **HTTP:** Axios with auto JWT refresh interceptor

## Commands

```bash
# Backend (port 3002) — no MongoDB install needed
cd backend && npm run start:dev

# Frontend (Vite, auto-assigns port)
cd frontend && npm run dev
```

## Documentation

All detailed specs in `.claude/`:
- `.claude/project.md` — Full specification: features, data models, auth flow, calorie formulas, theme, i18n
- `.claude/frontend.md` — 11 pages, routes, services, hooks, theme colors, translation keys
- `.claude/backend.md` — 7 modules, 9 schemas, 31 API endpoints, seed data, env variables

## Project Structure

```
dietApp/
├── frontend/          # React 19 + Vite 8 + Tailwind 4
│   └── src/
│       ├── pages/         # 11 pages (Landing → Login → Register → Onboarding → Dashboard → MealPlan → Preferences → Fitness → Profile → Settings + AuthCallback)
│       ├── components/    # AppNavbar, DarkModeToggle, ProtectedRoute
│       ├── context/       # AuthContext
│       ├── services/      # api, auth, diet, fitness (Axios)
│       ├── hooks/         # useDarkMode
│       └── i18n/          # bg.json + en.json (~98 keys each)
├── backend/           # NestJS 11
│   └── src/
│       ├── modules/       # auth, users, diet, recipes, fitness, summary, ai-agents
│       ├── schemas/       # 9 Mongoose schemas (User, Product, Recipe, MealPlan, Allergy, FoodLog, Workout, DailySummary, WeightLog)
│       ├── seed/          # 170 products + 70 recipes auto-seeded on startup
│       └── guards/        # JWT auth guard
├── shared/            # TypeScript types (user, auth, diet, fitness), constants (MET values), utils (BMI)
└── .claude/           # project.md, frontend.md, backend.md
```

## Key Architecture Decisions

- **No Docker** — direct npm, mongodb-memory-server for zero-setup dev
- **Persistent in-memory DB** — data at /tmp/dietapp-mongo survives backend restarts
- **AI optional** — works fully without ANTHROPIC_API_KEY via DB recipes + Mifflin-St Jeor formula
- **Social login conditional** — strategies only load if OAuth env vars are set
- **Dynamic API URL** — frontend uses window.location.hostname for network access
- **CORS** — backend accepts any origin for dev
- **Seed on startup** — 170 products + 70 recipes auto-inserted (idempotent by name — only adds missing items)
- **Weekly meal plans** — Mon–Sun generated with one click, day-tab UI with current day highlight
- **Week navigation** — prev/next buttons to browse and generate plans for any week
- **Max daily calories** — optional input to cap meal plan calories per day
- **Meal consumed checkboxes** — dashboard shows today's menu with checkboxes; totalIntake = sum of checked meals only (default 0)
- **Diet type in profile** — saved automatically to user profile when meal plan is generated
- **Gender** — only male/female options (no "other")
- **Error messages** — frontend shows specific backend error messages instead of generic errors
- **Resilient dashboard** — 3-column layout (today's menu, calorie history, weight progress) with independent API calls
