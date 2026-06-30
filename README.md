# AI Diet & Fitness Planner

Web приложение за персонализирани диетични планове и проследяване на фитнес активността. 170+ хранителни продукта с реални USDA данни, 70+ готови рецепти, двуезичен интерфейс (Български + English), опционална интеграция с Claude AI.

---

## Съдържание

- [Функционалности](#функционалности)
- [Технологии](#технологии)
- [Структура на проекта](#структура-на-проекта)
- [Стартиране](#стартиране)
- [Архитектура](#архитектура)
- [API endpoints](#api-endpoints)
- [База данни](#база-данни)
- [Конфигурация](#конфигурация)

---

## Функционалности

### Автентикация
- Регистрация и логин с email + парола (bcrypt hashed)
- Социален вход с Google и Facebook (опционално, ако са подадени OAuth ключове)
- JWT access token (15 мин) + refresh token (7 дни) с автоматично подновяване

### Потребителски профил
- 3-стъпков onboarding wizard: възраст, пол, ръст, текущо/целево тегло, крайна дата
- BMI изчисление в реално време
- Тип диета (keto, mediterranean, dash, low-carb, balanced) — запазва се автоматично

### Диетично меню
- Генериране на дневен или седмичен план (понеделник-неделя) с едно кликване
- **Лимит на калории** — потребителят може да зададе максимум kcal/ден
- **Навигация между седмици** — преглед и планиране на произволна седмица
- Филтриране по алергени (gluten, dairy, nuts, eggs, fish, shellfish, soy)
- Филтриране по нехаресвани продукти
- Макроси (протеини/въглехидрати/мазнини) за всяко ястие
- Двуезични имена на рецепти и съставки

### Dashboard
- Summary cards: общ прием, изгорени калории, net калории, score (0-100)
- **Меню за деня с отметки** — потребителят отмята какво е консумирал → общият прием се преизчислява автоматично
- История на калориите (BarChart, последните 30 дни)
- Прогрес на теглото (LineChart, до 90 записа)
- Водна напомняне

### Фитнес проследяване
- 16 спорта с MET стойности (walking, running, cycling, swimming, yoga, weightlifting, HIIT, dancing, hiking, basketball, football, tennis, boxing, jump rope, pilates, stretching)
- Формула: `калории = MET × тегло (kg) × време (часове)`
- Дневен списък с активности

### Настройки
- Превключване на език (BG/EN) — синхронизира се с backend-а
- Dark mode toggle (запазва се в localStorage)
- Нотификации: in-app, email, push
- Изтриване на акаунт

---

## Технологии

### Frontend
| Слой | Технология |
|:--|:--|
| Framework | React 19 + TypeScript |
| Build | Vite 8 |
| Styling | Tailwind CSS 4 + Fresh Green theme |
| Routing | React Router 7 |
| State | TanStack React Query + React Context |
| HTTP | Axios (с JWT interceptor + auto refresh) |
| i18n | react-i18next |
| Charts | Recharts 3 |
| Forms | React Hook Form + Zod |
| Notifications | react-hot-toast |

### Backend
| Слой | Технология |
|:--|:--|
| Framework | NestJS 11 + TypeScript |
| Database | MongoDB + Mongoose 9 |
| Dev DB | mongodb-memory-server (без нужда от локална MongoDB) |
| Auth | Passport.js + JWT + OAuth (Google, Facebook) |
| AI (опц.) | Anthropic SDK (Claude API) |
| Validation | class-validator + class-transformer |

### Shared
- TypeScript типове (user, auth, diet, fitness)
- Константи (MET стойности, diet types)
- Utils (BMI, Mifflin-St Jeor BMR формули)

---

## Структура на проекта

```
dietApp/
├── frontend/                 # React 19 + Vite 8 + Tailwind 4
│   └── src/
│       ├── pages/            # 11 страници (Landing, Login, Dashboard, MealPlan, ...)
│       ├── components/       # DarkModeToggle, ProtectedRoute, AppNavbar
│       ├── context/          # AuthContext
│       ├── services/         # api, auth, diet, fitness (Axios)
│       ├── hooks/            # useDarkMode
│       └── i18n/             # bg.json + en.json (100+ ключа)
│
├── backend/                  # NestJS 11
│   └── src/
│       ├── modules/          # auth, users, diet, recipes, fitness, summary, ai-agents
│       ├── schemas/          # 9 Mongoose схеми
│       ├── seed/             # 170 продукта + 70 рецепти (auto-seed при startup)
│       └── guards/           # JWT auth guard
│
├── shared/                   # TypeScript типове + константи + utils
│
├── .claude/                  # Подробна документация
│   ├── project.md            # Пълна спецификация
│   ├── frontend.md           # Frontend детайли
│   └── backend.md            # Backend детайли, API endpoints, schemas
│
├── CLAUDE.md                 # Бърза референция за Claude Code
└── README.md                 # Този файл
```

---

## Стартиране

### Предварителни изисквания
- Node.js 18+
- npm 9+
- **Не е необходим** локален MongoDB — използва се `mongodb-memory-server`

### Backend

```bash
cd backend
npm install
npm run start:dev
```

Backend-ът стартира на порт **3002**. При първо стартиране автоматично seed-ва 170 продукта и 70 рецепти в базата (данните остават в `/tmp/dietapp-mongo` между рестартирания).

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Vite автоматично избира свободен порт (обикновено 5173). Отвори browser-а на посочения URL.

### Достъп от друго устройство в мрежата

Frontend-ът използва динамичен API URL (`window.location.hostname`), така че работи от виртуална машина или телефон в същата мрежа — просто отвори `http://<ip-на-машината>:<port>/` от другото устройство.

---

## Архитектура

### Agent-based AI система

4 специализирани AI агента (работят опционално с Claude API или fallback към DB):

1. **User Profile Agent** — BMI, преценка дали целта е постижима
2. **Dietician Agent** — препоръчва тип диета и дневен калориен таргет
3. **Culinary Agent** — генерира menu план (AI или DB рецепти)
4. **Fitness & Metabolic Agent** — MET-базирани изчисления, net калории, score

### Калорийни изчисления

**BMR (Mifflin-St Jeor):**
- Male: `10 × тегло + 6.25 × ръст - 5 × възраст + 5`
- Female: `10 × тегло + 6.25 × ръст - 5 × възраст - 161`

**TDEE:** `BMR × 1.4` (лека активност)

**Таргет калории:**
- Загуба на тегло: `TDEE - 500` (≈0.5 kg/седмица)
- Поддържане: `TDEE`

**Калории от упражнения:** `MET × тегло (kg) × време (часове)`

**Net калории:** `приети - изгорени`

**Дневен score:** `100 - |1 - (net / target)| × 100`

### Graceful degradation при AI

Ако `ANTHROPIC_API_KEY` е празен:
- DieticianAgent → изчислява диета + калории с Mifflin-St Jeor формула
- CulinaryAgent → избира случайни рецепти от DB, филтрирани по алергени и нехаресвания
- FitnessAgent → чисти математически изчисления, AI не е нужен

---

## API endpoints

Всички protected endpoints изискват `Authorization: Bearer <token>` header. Base URL: `http://localhost:3002/api`.

### Auth (`/api/auth`)
| Method | Route | Auth | Описание |
|:--|:--|:--|:--|
| POST | `/register` | - | Регистрация |
| POST | `/login` | - | Вход |
| POST | `/refresh` | - | Подновяване на токен |
| GET | `/google` | - | Google OAuth redirect |
| GET | `/facebook` | - | Facebook OAuth redirect |

### Users (`/api/users`)
| Method | Route | Описание |
|:--|:--|:--|
| GET | `/profile` | Профил на потребителя |
| PUT | `/profile` | Ъпдейт на профил |
| PUT | `/notifications` | Нотификационни настройки |
| PUT | `/language` | Език (bg/en) |
| DELETE | `/account` | Изтриване на акаунт |

### Diet (`/api/diet`)
| Method | Route | Описание |
|:--|:--|:--|
| POST | `/preferences` | Задаване на алергени + нехаресвани |
| GET | `/preferences` | Преглед на предпочитания |
| POST | `/generate` | Генериране на дневен план |
| GET | `/meal-plan` | Днешен план |
| POST | `/generate-week` | Седмичен план. Body: `{ maxDailyCalories?, weekStart? }` |
| GET | `/meal-plan/week?weekStart=YYYY-MM-DD` | Планове за конкретна седмица |
| PATCH | `/meal-plan/:id/meal/:index/toggle` | Отмятане на консумирано ястие |

### Fitness (`/api/fitness`)
| Method | Route | Описание |
|:--|:--|:--|
| POST | `/workout` | Логване на тренировка |
| GET | `/today` | Днешни активности |
| DELETE | `/activity/:index` | Премахване на активност |
| GET | `/sports` | Списък с поддържани спортове (public) |

### Summary (`/api/summary`)
| Method | Route | Описание |
|:--|:--|:--|
| GET | `/today` | Дневен summary (intake, burned, net, score) |
| GET | `/history` | История (последни 30 дни) |
| POST | `/weight` | Логване на тегло |
| GET | `/weight` | История на теглото (последни 90 записа) |

---

## База данни

MongoDB (в паметта или реална инстанция). 9 колекции:

| Колекция | Тип | Описание |
|:--|:--|:--|
| `products` | Seed (170) | Продукти с USDA данни |
| `recipes` | Seed (70) | Готови рецепти с макроси |
| `users` | User | Акаунти, профили, настройки |
| `allergies` | User | Алергени + нехаресвани продукти |
| `mealplans` | User | Генерирани дневни/седмични менюта |
| `foodlogs` | User | Ръчно въведена храна |
| `workouts` | User | Логнати тренировки |
| `dailysummaries` | User | Дневна статистика |
| `weightlogs` | User | История на теглото |

Seed-ът е **идемпотентен по име** — при рестарт добавя само липсващите продукти и рецепти, без да пипа потребителските данни.

---

## Конфигурация

### Environment variables (backend/.env)

```env
PORT=3002
MONGODB_URI=                          # празно = mongodb-memory-server

# JWT
JWT_SECRET=change-me-jwt-secret
JWT_REFRESH_SECRET=change-me-jwt-refresh-secret

# AI (опционално)
ANTHROPIC_API_KEY=                    # празно = DB recipes fallback
AI_DAILY_LIMIT=50

# OAuth (опционално)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
FACEBOOK_APP_ID=
FACEBOOK_APP_SECRET=
APPLE_CLIENT_ID=
APPLE_TEAM_ID=
APPLE_KEY_ID=

# Допълнителни
SENDGRID_API_KEY=
UNSPLASH_ACCESS_KEY=
```

### Theme цветове (Fresh Green)

| Елемент | Light | Dark |
|:--|:--|:--|
| Primary | `#22C55E` | `#4ADE80` |
| Secondary | `#F97316` | `#FB923C` |
| Background | `#F0FDF4` | `#0F172A` |
| Surface | `#FFFFFF` | `#1E293B` |
| Text | `#1E293B` | `#F1F5F9` |
| Accent | `#06B6D4` | `#22D3EE` |

---

## Команди

### Backend

```bash
npm run start:dev        # Dev server на порт 3002 (watch mode)
npm run start:prod       # Production
npm run build            # Компилиране
npm run test             # Unit тестове
npm run lint             # ESLint
```

### Frontend

```bash
npm run dev              # Vite dev server
npm run build            # Production build
npm run preview          # Preview на production build
npm run lint             # ESLint
npx tsc --noEmit         # TypeScript проверка без emit
```

---

## Ключови архитектурни решения

- **Без Docker** — директно npm, `mongodb-memory-server` за zero-setup dev environment
- **Persistent in-memory DB** — данните в `/tmp/dietapp-mongo` оцеляват при рестарт
- **AI опционално** — приложението работи напълно без `ANTHROPIC_API_KEY` благодарение на DB recipes + Mifflin-St Jeor
- **Social login условно** — OAuth стратегиите се зареждат само ако са подадени env vars
- **Dynamic API URL** — `window.location.hostname` за мрежов достъп от VM/телефон
- **CORS** — backend приема всякакви origins в dev режим
- **Idempotent seed** — добавя само липсващи продукти/рецепти при рестарт
- **Resilient dashboard** — независими API заявки с индивидуален error handling (без Promise.all cascade failures)
- **Typed error messages** — frontend показва конкретните грешки от backend-а
- **Меню с отметки** — ястията се маркират като консумирани → общият дневен прием се преизчислява от отметките (по подразбиране 0 kcal)

---

## Лиценз

Private project — unlicensed.
