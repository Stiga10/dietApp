# AI Diet & Fitness Planner — Full Specification

## 1. Project Overview

A web application for personalized diet plans and fitness tracking. Uses a database of 170+ real food products with USDA nutritional data and 70+ pre-made recipes. Optionally supports AI-powered meal plan generation via Claude API. Bilingual (Bulgarian default + English).

---

## 2. Tech Stack

| Layer | Technology |
|:--|:--|
| **Frontend** | React 19 + TypeScript + Vite 8 |
| **Backend** | Node.js + NestJS 11 + TypeScript |
| **Database** | MongoDB + Mongoose 9 (mongodb-memory-server for dev without local MongoDB) |
| **Auth** | Passport.js + JWT (access 15min + refresh 7d) + OAuth 2.0 (Google, Facebook, Apple) |
| **AI (optional)** | Claude API — Anthropic SDK (`@anthropic-ai/sdk`) — Dietician + Culinary agents |
| **Styling** | Tailwind CSS 4 + shadcn/ui dependencies (lucide-react, class-variance-authority, clsx, tailwind-merge) |
| **State** | TanStack React Query (server state) + React Context (auth) |
| **i18n** | react-i18next — Bulgarian (default) + English |
| **Charts** | Recharts 3 |
| **Toasts** | react-hot-toast |
| **Forms** | React Hook Form + Zod + @hookform/resolvers |
| **HTTP** | Axios with JWT interceptors + auto token refresh |
| **Routing** | React Router 7 |
| **Font** | Inter (Google Fonts) |
| **Dark mode** | Toggle button, persisted in localStorage, respects prefers-color-scheme |

---

## 3. Project Structure

```
dietApp/
├── .claude/               # Project documentation
│   ├── project.md         # This file — full specification
│   ├── frontend.md        # Frontend details
│   └── backend.md         # Backend details
├── .gitignore
├── CLAUDE.md              # Quick reference for Claude Code
│
├── frontend/              # React + TypeScript + Vite
│   ├── src/
│   │   ├── pages/         # 11 pages
│   │   │   ├── LandingPage.tsx
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   ├── AuthCallbackPage.tsx    # OAuth callback handler
│   │   │   ├── OnboardingPage.tsx      # 3-step wizard
│   │   │   ├── DashboardPage.tsx       # Summary, charts, quick actions
│   │   │   ├── MealPlanPage.tsx        # Weekly view with day tabs
│   │   │   ├── PreferencesPage.tsx     # Allergies & disliked foods
│   │   │   ├── FitnessPage.tsx         # Workout logging
│   │   │   ├── ProfilePage.tsx         # View/edit profile + BMI
│   │   │   └── SettingsPage.tsx        # Notifications, language, dark mode, delete account
│   │   ├── components/
│   │   │   └── common/
│   │   │       ├── AppNavbar.tsx
│   │   │       ├── DarkModeToggle.tsx
│   │   │       └── ProtectedRoute.tsx
│   │   ├── context/
│   │   │   └── AuthContext.tsx          # Auth state (user, login, logout)
│   │   ├── services/
│   │   │   ├── api.ts                   # Axios instance + interceptors + auto refresh
│   │   │   ├── authService.ts           # register, login, refresh, social URLs
│   │   │   ├── dietService.ts           # preferences, generate, weekly, meal plans
│   │   │   └── fitnessService.ts        # workout, sports, summary, weight
│   │   ├── hooks/
│   │   │   └── useDarkMode.ts
│   │   ├── i18n/
│   │   │   ├── index.ts                 # i18next config
│   │   │   ├── bg.json                  # Bulgarian translations (94 keys)
│   │   │   └── en.json                  # English translations (94 keys)
│   │   ├── lib/
│   │   │   └── utils.ts                 # cn() helper for shadcn/ui
│   │   ├── index.css                    # Tailwind + Fresh Green theme + dark mode
│   │   ├── App.tsx                      # Routes + providers
│   │   └── main.tsx                     # Entry point
│   ├── vite.config.ts                   # Tailwind plugin + @ path alias
│   ├── tsconfig.json
│   └── package.json
│
├── backend/               # NestJS + TypeScript
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/                    # Register, login, JWT, OAuth
│   │   │   ├── users/                   # Profile CRUD, notifications, language, delete
│   │   │   ├── diet/                    # Preferences, daily + weekly meal plan generation
│   │   │   ├── recipes/                 # Recipe details from meal plans
│   │   │   ├── fitness/                 # Workout logging, MET-based calorie calc
│   │   │   ├── summary/                 # Daily summary, weight log, history
│   │   │   └── ai-agents/              # Dietician, Culinary, Fitness agents
│   │   ├── schemas/                     # 9 Mongoose schemas
│   │   ├── guards/                      # JWT auth guard
│   │   ├── seed/                        # Products + recipes seed data
│   │   ├── app.module.ts
│   │   └── main.ts                      # Port 3002, CORS, ValidationPipe, /api prefix
│   ├── .env / .env.example
│   ├── nest-cli.json
│   ├── tsconfig.json
│   └── package.json
│
└── shared/                # Shared TypeScript types & constants
    ├── types/
    │   ├── index.ts
    │   ├── user.ts          # User, UserProfile, NotificationPreferences
    │   ├── auth.ts          # LoginRequest, RegisterRequest, AuthResponse, RefreshRequest
    │   ├── diet.ts          # DietType, Macros, Ingredient, Meal, MealPlan
    │   └── fitness.ts       # Activity, Workout, DailySummary, WeightLog
    ├── constants/
    │   └── index.ts         # MET values (16 sports), diet types, languages, auth providers, weight loss limits
    ├── utils/
    │   └── bmi.ts           # calculateBMI(), getBMICategory(), isGoalFeasible()
    └── package.json
```

---

## 4. Core Features

### Auth & User Management
- Register/login with email + password (bcrypt hashing)
- Social login: Google (passport-google-oauth20), Facebook (passport-facebook), Apple (passport-apple)
- JWT access token (15 min) + refresh token (7 days)
- Auto token refresh via Axios interceptor
- OAuth callback page handles redirect from social providers
- Social strategies load conditionally — only if env vars are set

### Onboarding (3-step wizard)
- Step 1: Age, gender (male/female), height (cm)
- Step 2: Current weight (kg), target weight (kg)
- Step 3: Goal deadline (date picker) + BMI preview
- Progress bar showing current step

### Personalized Diet Engine
- Calculates BMR using Mifflin-St Jeor formula
- Determines TDEE (BMR × 1.4 for lightly active)
- Target calories: TDEE - 500 for weight loss, TDEE for maintenance
- Selects diet type based on goal (mediterranean for loss, balanced for maintenance)
- Queries recipes from MongoDB, filtered by: diet type, allergens, disliked foods
- Daily plan: random selection of breakfast + lunch + dinner + snack
- **Weekly plan**: generates 7 days (Monday–Sunday) with one button click
- **Max daily calories**: optional input to limit total daily kcal when generating
- **Week navigation**: prev/next buttons to browse or generate plans for any week
- Each meal includes: recipe name, ingredients with amounts, calories, macros (protein/carbs/fat)
- **Consumed tracking**: each meal has a `consumed` checkbox; totalIntake = sum of consumed meals only
- Bilingual recipe names and ingredient names (BG + EN)

### Recipe & Product Database
- **170+ food products** with real USDA nutritional data per 100g
- Categories: protein, grain, vegetable, fruit, dairy, fat, other
- Each product: name (EN), nameBg (BG), calories, protein, carbs, fat, allergens, vegan/vegetarian flags
- **70+ pre-made recipes** with calculated totals from ingredient grams
- Each recipe: name (EN+BG), meal type, diet types, ingredients, total macros, allergens, prep time, instructions (EN+BG)
- Seed service auto-populates DB on application start

### AI Agents (optional — works without API key via mock/DB fallback)
- **DieticianAgent**: recommends diet type + daily calories (uses Claude API or mock)
- **CulinaryAgent**: generates meal plans (uses Claude API or DB recipes)
- **FitnessAgent**: pure calculation — MET-based calorie burning, net calories, daily score
- When ANTHROPIC_API_KEY is empty, agents use DB recipes and Mifflin-St Jeor calculations

### Fitness & Activity Tracker
- 16 supported sports with MET values (walking, running, cycling, swimming, yoga, weightlifting, HIIT, dancing, hiking, basketball, football, tennis, boxing, jump rope, pilates, stretching)
- Calories burned = MET × weight(kg) × duration(hours)
- Add/remove activities per day
- Total calories burned counter
- Sports endpoint is public (no auth required)

### Dashboard
- Daily summary cards: total intake (from consumed meals only, default 0), total burned, net calories, score (0-100)
- Water reminder banner
- **3-column layout** (lg breakpoint): today's menu | calorie history | weight progress
- **Today's menu with checkboxes** — mark meals as consumed → totalIntake recalculates live
- Weight log with Recharts LineChart (last 90 entries, shows single value for 1 entry)
- Calorie history BarChart (intake vs burned, last 30 days)
- Quick action links: meal plan, fitness, preferences, profile
- Language toggle + dark mode toggle + logout in navbar
- Independent API calls with individual error handling (no Promise.all cascade failure)

### Meal Plan Page (Weekly View)
- "Generate 7-day plan" button — creates plans for Monday through Sunday
- **Week navigator** — prev/next week arrows with date range label + "Jump to current week" link
- **Max daily calories input** — optional limit (min 500 kcal), tries 50 random combos, falls back to lowest-calorie recipes
- 7 day-tab buttons showing: day name (Пон/Mon), date (07.04)
- Current day has ring border (green outline)
- Selected day has solid green background
- Days with generated plans show green dot indicator
- Clicking a day shows its meals with full recipe details and macros

### Settings Page
- Notification toggles (in-app, email, push) — each toggleable, synced with backend
- Language switch (Български / English) — saves to localStorage + backend
- Dark mode toggle
- Delete account with confirmation dialog

### Profile Page
- Display user name and email
- BMI indicator
- Diet type indicator (saved automatically when meal plan is generated)
- Edit: age, gender, height, current weight, target weight, goal deadline

### Preferences Page
- Add/remove allergens (tag-based UI with keyboard enter support)
- Add/remove disliked foods (tag-based UI)
- Tags: green for allergens, orange for disliked foods
- Save navigates to meal plan page

---

## 5. Data Models (MongoDB Collections)

### Users
- email, password (bcrypt hashed), name
- authProvider: email | google | facebook | apple
- socialId (for OAuth)
- profile: { age, gender, height, currentWeight, targetWeight, goalDeadline, dietType }
- notificationPreferences: { inApp: true, email: true, push: false }
- language: "bg" | "en" (default: "bg")
- refreshToken
- timestamps (createdAt, updatedAt)

### Products (seeded — 70+ items)
- name (EN), nameBg (BG)
- category: protein | grain | vegetable | fruit | dairy | fat | other
- caloriesPer100g, proteinPer100g, carbsPer100g, fatPer100g
- allergens: gluten | dairy | nuts | eggs | fish | shellfish | soy
- isVegan, isVegetarian

### Recipes (seeded — 24+ items)
- name (EN), nameBg (BG)
- mealType: breakfast | lunch | dinner | snack
- dietTypes: keto | mediterranean | dash | low-carb | balanced
- ingredients[]: { productName, productNameBg, amount, grams, calories, protein, carbs, fat }
- totalCalories, totalProtein, totalCarbs, totalFat
- allergens[], isVegan, isVegetarian
- prepTime (minutes)
- instructions (EN), instructionsBg (BG)

### Allergies
- userId, allergens[], dislikedFoods[]

### MealPlans
- userId, date
- dietType, meals[] (recipeName, mealType, ingredients[], calories, macros)
- totalCalories, totalMacros

### FoodLogs
- userId, date, meals[] (mealType, description, calories), totalCalories

### Workouts
- userId, date, activities[] (sportType, duration, caloriesBurned), totalCaloriesBurned

### DailySummary
- userId, date, totalIntake, totalBurned, netCalories, score (0-100)

### WeightLogs
- userId, date, weight

---

## 6. Auth Flow

### Email + Password
1. Register: email + password → bcrypt hash → save to MongoDB → JWT (access + refresh)
2. Login: email + password → validate → JWT (access + refresh)
3. Token refresh: refresh token → verify → new access + refresh tokens
4. Auto refresh: Axios interceptor catches 401, refreshes token, retries request

### Social Login (OAuth 2.0)
- Google: passport-google-oauth20, callback → find or create user → JWT
- Facebook: passport-facebook, callback → find or create user → JWT
- Apple: passport-apple (strategy file exists, not yet wired)
- Social strategies load conditionally — only when env vars are set
- OAuth callback redirects to `/auth/callback?accessToken=...&refreshToken=...`
- Frontend AuthCallbackPage reads tokens from URL params, sets localStorage, fetches profile

### Protected Routes
- Backend: `@UseGuards(JwtAuthGuard)` decorator on controllers/methods
- Frontend: `<ProtectedRoute>` wrapper redirects to `/login` if not authenticated

---

## 7. AI Integration (Claude API)

- Anthropic SDK for Node.js (`@anthropic-ai/sdk`)
- Model: `claude-sonnet-4-20250514`
- Each agent is a NestJS injectable service
- **Graceful degradation**: if `ANTHROPIC_API_KEY` is empty, agents use mock data / DB recipes
- DieticianAgent: recommends diet type + calories (or uses Mifflin-St Jeor formula)
- CulinaryAgent: generates meal plans (or picks random recipes from DB)
- FitnessAgent: pure MET-based calculations (no AI needed)

---

## 8. Theme — Fresh Green

| Element | Light Mode | Dark Mode |
|:--|:--|:--|
| Primary | `#22C55E` (green) | `#4ADE80` |
| Secondary | `#F97316` (orange) | `#FB923C` |
| Background | `#F0FDF4` (pale green) | `#0F172A` (dark blue) |
| Surface/Cards | `#FFFFFF` | `#1E293B` |
| Text | `#1E293B` | `#F1F5F9` |
| Accent | `#06B6D4` (cyan) | `#22D3EE` |
| Success | `#16A34A` | `#4ADE80` |
| Warning | `#EAB308` | `#FACC15` |
| Error | `#EF4444` | `#F87171` |

Dark mode via `@custom-variant dark (&:where(.dark, .dark *))` in Tailwind CSS 4.
Toggle persists in localStorage and respects `prefers-color-scheme` as default.

---

## 9. Internationalization

- **Languages**: Bulgarian (default), English
- **Library**: react-i18next + i18next
- **100 translation keys** organized in: common, auth, landing, onboarding, diet, fitness, dashboard, settings
- Language persisted in localStorage + synced with backend user.language field
- Recipe names and ingredients are bilingual (name + nameBg fields)
- Meal plan page, dashboard, and all UI elements support both languages

---

## 10. Calorie Calculations

### BMR (Mifflin-St Jeor)
- Male: `10 × weight(kg) + 6.25 × height(cm) - 5 × age + 5`
- Female: `10 × weight(kg) + 6.25 × height(cm) - 5 × age - 161`

### TDEE
- `BMR × 1.4` (lightly active multiplier)

### Target Calories
- Weight loss: `TDEE - 500` (≈0.5 kg/week loss)
- Maintenance: `TDEE`

### Calories Burned (Exercise)
- `MET × weight(kg) × duration(hours)`
- 16 sports with MET values from USDA Compendium of Physical Activities

### Net Calories
- `Food Intake - Calories Burned`

### Daily Score (0-100)
- Based on deviation from target: `100 - |1 - (netCalories / targetCalories)| × 100`
