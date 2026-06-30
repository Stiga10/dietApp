# CLAUDE.md — Frontend

This file provides guidance to Claude Code when working with the frontend of the Diet App.

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build tool:** Vite 8
- **State management:**
  - **TanStack React Query** — server state (API calls: profile, meal plans, workouts)
  - **React Context (useContext)** — auth state (isLoggedIn, currentUser, token)
- **Routing:** React Router 7
- **HTTP client:** Axios with JWT interceptors + auto token refresh on 401
- **Styling:** Tailwind CSS 4 via `@tailwindcss/vite` plugin
- **UI utilities:** lucide-react (icons), class-variance-authority, clsx, tailwind-merge
- **i18n:** react-i18next — Bulgarian (default) + English (~98 translation keys)
- **Notifications:** react-hot-toast
- **Forms:** React Hook Form + Zod + @hookform/resolvers
- **Charts:** Recharts 3 — LineChart (weight), BarChart (calorie history)
- **Font:** Inter (Google Fonts)
- **Responsive:** Mobile-first design — all pages fully responsive (Tailwind breakpoints: sm, md, lg, xl)
- **Dark mode:** Toggle button, persisted in localStorage, respects prefers-color-scheme, Tailwind 4 `@custom-variant dark`

## Theme — Fresh Green

| Element | Light Mode | Dark Mode |
|:--|:--|:--|
| Primary | `#22C55E` (green) | `#4ADE80` |
| Secondary | `#F97316` (orange) | `#FB923C` |
| Background | `#F0FDF4` (pale green) | `#0F172A` (dark blue) |
| Surface/Cards | `#FFFFFF` | `#1E293B` |
| Text | `#1E293B` | `#F1F5F9` |
| Accent | `#06B6D4` (cyan — water) | `#22D3EE` |
| Success | `#16A34A` | `#4ADE80` |
| Warning | `#EAB308` | `#FACC15` |
| Error | `#EF4444` | `#F87171` |

Dark mode toggle persists user preference in localStorage and respects `prefers-color-scheme` system setting as default.

## Project Structure

```
frontend/
├── src/
│   ├── pages/                     # 11 route-level pages
│   │   ├── LandingPage.tsx        # Hero, features grid, language toggle, dark mode
│   │   ├── LoginPage.tsx          # Email login + Google/Facebook social buttons
│   │   ├── RegisterPage.tsx       # Email register + social buttons + confirm password
│   │   ├── AuthCallbackPage.tsx   # Handles OAuth redirect, reads tokens from URL
│   │   ├── OnboardingPage.tsx     # 3-step wizard (bio → weight → deadline + BMI preview)
│   │   ├── DashboardPage.tsx      # Summary cards, 3-col: today's menu (checkboxes) | calorie history | weight chart
│   │   ├── MealPlanPage.tsx       # Week nav (prev/next), max calories input, 7 day-tabs, generate plan
│   │   ├── PreferencesPage.tsx    # Allergens + disliked foods (tag-based add/remove UI)
│   │   ├── FitnessPage.tsx        # Sport dropdown, duration input, activity list, total burned, backend error messages
│   │   ├── ProfilePage.tsx        # View/edit profile fields + BMI + diet type display
│   │   └── SettingsPage.tsx       # Notification toggles, language, dark mode, delete account
│   ├── components/
│   │   └── common/
│   │       ├── AppNavbar.tsx      # Top navbar with nav links, language toggle, dark mode, logout
│   │       ├── DarkModeToggle.tsx # Sun/Moon icon button using lucide-react
│   │       └── ProtectedRoute.tsx # Redirects to /login if not authenticated
│   ├── context/
│   │   └── AuthContext.tsx        # user, isLoggedIn, isLoading, login(), logout()
│   ├── services/
│   │   ├── api.ts                 # Axios instance, baseURL dynamic (window.location.hostname:3002)
│   │   │                          # Request interceptor: adds Bearer token
│   │   │                          # Response interceptor: auto refresh on 401
│   │   ├── authService.ts         # register, login, refresh, getGoogleLoginUrl, getFacebookLoginUrl
│   │   ├── dietService.ts         # getPreferences, setPreferences, generateMealPlan,
│   │   │                          # generateWeeklyMealPlan, getWeekMealPlans, getTodayMealPlan, getRecipe
│   │   └── fitnessService.ts      # addWorkout, getTodayWorkout, removeActivity, getSupportedSports,
│   │                              # getTodaySummary, getSummaryHistory, logWeight, getWeightHistory
│   ├── hooks/
│   │   └── useDarkMode.ts        # isDark state + toggle() + localStorage + prefers-color-scheme
│   ├── i18n/
│   │   ├── index.ts              # i18next init, saved language from localStorage, fallback: bg
│   │   ├── bg.json               # Bulgarian translations (100 keys)
│   │   └── en.json               # English translations (100 keys)
│   ├── lib/
│   │   └── utils.ts              # cn() — clsx + tailwind-merge helper for shadcn/ui
│   ├── index.css                 # @import "tailwindcss" + @custom-variant dark + @theme colors
│   ├── App.tsx                   # BrowserRouter + QueryClientProvider + AuthProvider + Routes + Toaster
│   └── main.tsx                  # ReactDOM.createRoot entry point
├── public/
├── index.html
├── vite.config.ts                # react() + tailwindcss() plugins + @ path alias
├── tsconfig.json
└── package.json
```

## Pages & Routes

| Route | Page | Auth | Description |
|:--|:--|:--|:--|
| `/` | LandingPage | No | Hero section, features, language + dark mode toggle |
| `/login` | LoginPage | No | Email + social login |
| `/register` | RegisterPage | No | Email + social register |
| `/auth/callback` | AuthCallbackPage | No | OAuth redirect handler |
| `/onboarding` | OnboardingPage | Yes | 3-step profile setup wizard |
| `/dashboard` | DashboardPage | Yes | Summary, charts, quick actions |
| `/meal-plan` | MealPlanPage | Yes | Weekly plan with day tabs |
| `/preferences` | PreferencesPage | Yes | Allergens & disliked foods |
| `/fitness` | FitnessPage | Yes | Workout logging |
| `/profile` | ProfilePage | Yes | View/edit profile |
| `/settings` | SettingsPage | Yes | Notifications, language, delete account |

## API Integration

Backend URL is dynamic: `${window.location.protocol}//${window.location.hostname}:3002/api`
This ensures it works from both localhost and network IPs (including VMs).

All authenticated requests use JWT token in `Authorization: Bearer <token>` header.
Auto token refresh: on 401 response, interceptor calls `/auth/refresh` using dynamic API_BASE URL, retries request.
On refresh failure: clears tokens, redirects to `/login`.
Error handling: catch blocks show backend-specific error messages (e.g. "Complete your profile first") instead of generic errors.

## Translation Keys (i18n)

~98 keys organized in sections:
- **common**: appName, login, register, logout, save, cancel, loading, error, success, darkMode, lightMode, language, settings, profile, dashboard, home
- **auth**: email, password, confirmPassword, name, loginWith, registerWith, orContinueWith, forgotPassword, noAccount, haveAccount
- **landing**: hero, subtitle, getStarted, features
- **onboarding**: title, age, gender (male/female), height, currentWeight, targetWeight, goalDeadline, next, back, finish
- **diet**: mealPlan, breakfast, lunch, dinner, snack, calories, protein, carbs, fat, allergies, dislikedFoods, generatePlan, dietType, keto, mediterranean, dash, low-carb, balanced, noDietType
- **fitness**: title, addWorkout, sport, duration, caloriesBurned, todayActivities
- **dashboard**: dailySummary, totalIntake, totalBurned, netCalories, score, weightProgress, waterReminder
- **settings**: title, changePassword, notifications, inApp, emailNotif, pushNotif, deleteAccount, deleteConfirm

## Commands

```bash
npm install          # Install dependencies
npm run dev          # Start dev server (Vite, auto-assigns port)
npm run build        # Production build
npm run preview      # Preview production build
npm run lint         # ESLint
npx tsc --noEmit     # TypeScript type check
```
