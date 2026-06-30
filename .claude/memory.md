# Project Memory — Change Log & Decisions

**Read this file FIRST before starting any task.** It contains all important decisions, changes, and context accumulated during development.

---

## Architecture Decisions

- **No Docker** — project runs with direct npm, no containers
- **mongodb-memory-server** — used instead of local MongoDB install. Persistent storage at `/tmp/dietapp-mongo` (survives backend restarts)
- **AI is optional** — when `ANTHROPIC_API_KEY` is empty, DieticianAgent uses Mifflin-St Jeor formula and CulinaryAgent picks random recipes from DB. FitnessAgent never uses AI (pure MET calculations)
- **Social login conditional** — Google/Facebook passport strategies only load if their env vars are set. App works without them
- **DB-first recipes** — meal plans are generated from 70 pre-made recipes stored in MongoDB (seeded on startup), NOT from AI. AI is fallback/enhancement only
- **Dynamic API URL** — frontend uses `window.location.hostname` instead of hardcoded `localhost` to work from network IPs
- **CORS open for dev** — backend accepts `origin: true` (any origin) during development
- **Backend port 3002** — frontend port auto-assigned by Vite (usually 5173+)

## Completed Features

### Phase 1: Setup
- [x] NestJS backend initialized
- [x] Vite + React + TypeScript frontend initialized
- [x] Shared types, constants, utils (BMI) package
- [x] Tailwind CSS 4 + Fresh Green theme + dark mode (`@custom-variant dark`)
- [x] react-i18next with BG (default) + EN (~98 translation keys)
- [x] shadcn/ui dependencies installed (lucide-react, cva, clsx, tailwind-merge)

### Phase 2: Auth
- [x] User schema (profile, notifications, language, authProvider, socialId, refreshToken)
- [x] Register + login (email/password, bcrypt)
- [x] JWT access (15min) + refresh (7d) tokens
- [x] Passport strategies: local, jwt, google, facebook (apple file exists but not wired)
- [x] AuthContext + ProtectedRoute on frontend
- [x] Login page + Register page (email + social buttons)
- [x] AuthCallbackPage for OAuth redirects
- [x] Axios interceptor with auto token refresh on 401

### Phase 3: User Profile
- [x] Onboarding 3-step wizard (bio → weight → deadline + BMI preview)
- [x] Profile page (view/edit all fields + BMI display)
- [x] Settings page (notification toggles, language switch, dark mode, delete account with confirmation)

### Phase 4: Diet Engine
- [x] Product schema + 170 products with real USDA nutritional data
- [x] Recipe schema + 70 recipes with calculated macros (18 breakfasts, 18 lunches, 18 dinners, 16 snacks)
- [x] Seed service auto-populates on startup (idempotent by name — only adds missing items)
- [x] Allergy schema (allergens + disliked foods)
- [x] MealPlan schema with meals, ingredients, macros
- [x] Diet service: generates plans from DB recipes filtered by diet type, allergens, disliked foods
- [x] Mifflin-St Jeor BMR → TDEE → target calories calculation
- [x] **Weekly meal plan** — generates 7 days (Mon–Sun) with one button
- [x] Preferences page (tag-based add/remove for allergens and disliked foods)
- [x] MealPlan page with weekly day-tab view (current day highlighted, dates shown)

### Phase 5: Fitness
- [x] Workout schema + FitnessAgent (16 sports, MET-based calorie calculation)
- [x] Fitness page (sport dropdown, duration, add/remove activities, total burned)
- [x] Sports endpoint is public (no auth needed)
- [x] Summary module (daily summary, weight log, history)

### Phase 6: Dashboard
- [x] Daily summary cards (intake from consumed meals only, burned, net, score)
- [x] Water reminder banner
- [x] 3-column layout (lg): today's menu | calorie history | weight progress
- [x] Today's menu with checkboxes — toggle consumed meals → totalIntake updates live
- [x] Weight LineChart (Recharts, last 90 entries)
- [x] Calorie history BarChart (intake vs burned, last 30 days)
- [x] Quick action links + navbar with icons (AppNavbar component)
- [x] Language toggle + dark mode + logout in navbar

### Phase 7: AI Agents (optional)
- [x] DieticianAgent — Claude API with mock fallback
- [x] CulinaryAgent — Claude API with mock fallback (now superseded by DB recipes)
- [x] FitnessAgent — pure MET calculations (no AI)

### Phase 8: Meal Plan Enhancements
- [x] Week navigation (prev/next) — browse and generate plans for any week
- [x] Max daily calories input — optional limit when generating weekly plans
- [x] Meal consumed checkboxes — Meal sub-schema has `consumed: boolean` (default false)
- [x] Toggle endpoint: PATCH `/api/diet/meal-plan/:id/meal/:index/toggle`
- [x] Summary totalIntake = sum of consumed meals only (default 0 kcal)
- [x] GenerateWeekDto: `{ maxDailyCalories?, weekStart? }`
- [x] getWeekMealPlans accepts `?weekStart=YYYY-MM-DD` query param

### Phase 9: Polish
- [x] .gitignore (node_modules, dist, .env, logs)
- [x] Removed unused default files (App.css, hero.png, react.svg, app.controller, app.service)
- [x] No secrets in source code verified
- [x] 0 TypeScript errors (both frontend + backend)
- [x] Documentation fully updated (CLAUDE.md, project.md, frontend.md, backend.md)
- [x] README.md created with full project documentation

## Known Issues & TODOs

- [ ] Apple OAuth strategy file exists (`apple.strategy.ts`) but is NOT wired into auth module
- [ ] `FoodLog` schema exists but no frontend UI or controller to log actual eaten food (consumed tracking now uses Meal.consumed flag instead)
- [ ] Email notifications (SendGrid) mentioned in docs but not implemented — no email sending code
- [ ] Push notifications (Web Push API) mentioned in docs but not implemented
- [ ] Unsplash image integration: recipe service builds URL but frontend doesn't display images
- [ ] `@nestjs/cache-manager` installed but not used (NestJS CacheModule not configured)
- [ ] Redux Toolkit mentioned in frontend.md but not installed or used — Context + React Query handle state
- [ ] React Hook Form + Zod installed but forms use plain useState (not yet migrated)
- [ ] Rate limiting (AI_DAILY_LIMIT env var) defined but not enforced
- [ ] Password change functionality mentioned in settings translations but not implemented
- [ ] `shared/` package types are defined but not imported by frontend or backend (they define their own)
- [ ] Landing page features section uses inline text instead of i18n keys for feature descriptions

## Bug Fixes Applied

- **CORS**: Changed from `localhost:5173` to `origin: true` for network access
- **Dynamic API URL**: Frontend uses `window.location.hostname` instead of hardcoded localhost
- **Backend listen**: Binds to `0.0.0.0` not just localhost
- **Dark mode**: Fixed with `@custom-variant dark (&:where(.dark, .dark *))` for Tailwind CSS 4
- **Sports endpoint**: Made public (no JWT) — was failing because Promise.all broke when workout fetch returned 401
- **Social strategies**: Made conditional — app crashed on start when OAuth env vars were empty
- **UserDocument.id**: Changed to `_id.toString()` — Mongoose Document doesn't expose `.id` property
- **Express Response type**: Changed to `any` in auth controller — `import type` caused TS error with decorators

## Seed Data Summary

- **170 products**: 32 proteins, 20 grains, 36 vegetables, 26 fruits, 16 dairy, 25 fats, 15 other
- **70 recipes**: 18 breakfasts, 18 lunches, 18 dinners, 16 snacks
- All recipes tagged with compatible diet types (keto, mediterranean, dash, low-carb, balanced)
- Allergen tags: gluten, dairy, nuts, eggs, fish, shellfish, soy
- Bilingual: name (EN) + nameBg (BG) for all products, recipes, and ingredients
- Seed is idempotent by name — only adds missing items on restart
