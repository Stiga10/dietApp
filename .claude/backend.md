# CLAUDE.md — Backend

This file provides guidance to Claude Code when working with the backend of the Diet App.

## Tech Stack

- **Framework:** NestJS 11 + TypeScript
- **Database:** MongoDB + Mongoose 9
- **Dev DB:** mongodb-memory-server (persistent at `/tmp/dietapp-mongo`, no local MongoDB install needed)
- **Auth:** Passport.js + JWT (access + refresh) + OAuth (Google, Facebook, Apple — conditional)
- **AI (optional):** Claude API — Anthropic SDK (`@anthropic-ai/sdk`) — graceful fallback to DB when no API key
- **Validation:** class-validator + class-transformer
- **Seed:** Auto-seeds 170 products + 70 recipes on startup (idempotent by name)

## Dependencies

```
@nestjs/common, @nestjs/core, @nestjs/platform-express (NestJS core)
@nestjs/config (environment variables)
@nestjs/mongoose, mongoose (MongoDB ODM)
@nestjs/passport, passport, passport-local, passport-jwt (auth)
passport-google-oauth20, passport-facebook, passport-apple (social login)
@nestjs/jwt (JWT tokens)
bcrypt (password hashing)
class-validator, class-transformer (DTO validation)
@anthropic-ai/sdk (Claude AI — optional)
mongodb-memory-server (dev database)
```

## Project Structure

```
backend/
├── src/
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.controller.ts      # register, login, refresh, google, facebook
│   │   │   ├── auth.service.ts         # register, validateUser, login, refresh, findOrCreateSocialUser
│   │   │   ├── strategies/
│   │   │   │   ├── local.strategy.ts
│   │   │   │   ├── jwt.strategy.ts
│   │   │   │   ├── google.strategy.ts  # conditional — only loads if GOOGLE_CLIENT_ID set
│   │   │   │   ├── facebook.strategy.ts # conditional — only loads if FACEBOOK_APP_ID set
│   │   │   │   └── apple.strategy.ts   # exists but not wired yet
│   │   │   └── dto/
│   │   │       ├── register.dto.ts     # name, email, password (min 6)
│   │   │       ├── login.dto.ts        # email, password
│   │   │       └── refresh.dto.ts      # refreshToken
│   │   ├── users/
│   │   │   ├── users.module.ts
│   │   │   ├── users.controller.ts     # profile GET/PUT, notifications PUT, language PUT, account DELETE
│   │   │   ├── users.service.ts        # getProfile, updateProfile, updateNotifications, updateLanguage, deleteAccount
│   │   │   └── dto/
│   │   │       └── update-profile.dto.ts  # UpdateProfileDto (incl. dietType), UpdateNotificationsDto, UpdateLanguageDto
│   │   ├── diet/
│   │   │   ├── diet.module.ts
│   │   │   │   ├── diet.controller.ts      # preferences, generate, meal-plan, generate-week, week, toggle consumed
│   │   │   ├── diet.service.ts         # generateMealPlan, generateWeeklyMealPlan (maxCalories, weekStart),
│   │   │   │                           # getWeekMealPlans (weekStart), toggleMealConsumed, saves dietType
│   │   │   └── dto/
│   │   │       └── preferences.dto.ts  # SetPreferencesDto, GenerateWeekDto (maxDailyCalories?, weekStart?)
│   │   ├── recipes/
│   │   │   ├── recipes.module.ts
│   │   │   ├── recipes.controller.ts   # GET /:mealPlanId/:mealIndex
│   │   │   └── recipes.service.ts      # getRecipeFromMealPlan + Unsplash image URL
│   │   ├── fitness/
│   │   │   ├── fitness.module.ts
│   │   │   ├── fitness.controller.ts   # workout POST, today GET, activity DELETE, sports GET (public)
│   │   │   ├── fitness.service.ts      # addWorkout, getTodayWorkout, removeActivity, getSupportedSports
│   │   │   └── dto/
│   │   │       └── add-workout.dto.ts  # sportType, duration (min 1)
│   │   ├── summary/
│   │   │   ├── summary.module.ts
│   │   │   ├── summary.controller.ts   # today GET, history GET, weight POST/GET
│   │   │   ├── summary.service.ts      # getTodaySummary, logWeight, getWeightHistory, getSummaryHistory
│   │   │   └── dto/
│   │   │       └── log-weight.dto.ts   # weight (min 20)
│   │   └── ai-agents/
│   │       ├── ai-agents.module.ts
│   │       ├── ai-agents.service.ts    # orchestrates Dietician + Culinary agents
│   │       └── agents/
│   │           ├── dietician.agent.ts  # Claude API or mock — recommends diet + calories
│   │           ├── culinary.agent.ts   # Claude API or mock — generates meal plans
│   │           └── fitness.agent.ts    # pure calc — MET calories, net calories, daily score
│   ├── schemas/
│   │   ├── user.schema.ts             # User + UserProfile (incl. dietType) + NotificationPreferences
│   │   ├── weight-log.schema.ts
│   │   ├── allergy.schema.ts          # allergens[] + dislikedFoods[]
│   │   ├── meal-plan.schema.ts        # Meal (incl. consumed flag) + Ingredient + Macros sub-schemas
│   │   ├── food-log.schema.ts         # LoggedMeal sub-schema
│   │   ├── workout.schema.ts          # Activity sub-schema
│   │   ├── daily-summary.schema.ts
│   │   ├── product.schema.ts          # Food products with nutritional data
│   │   └── recipe.schema.ts           # RecipeIngredient sub-schema
│   ├── guards/
│   │   └── jwt-auth.guard.ts
│   ├── seed/
│   │   ├── seed.module.ts
│   │   ├── seed.service.ts            # OnModuleInit — auto-seeds products + recipes
│   │   ├── products.data.ts           # 170 products with USDA nutritional data
│   │   └── recipes.data.ts            # 70 recipes with calculated macros
│   ├── app.module.ts                  # All module imports, MongoDB config (memory-server or real)
│   └── main.ts                        # Port 3002, CORS (any localhost), ValidationPipe, /api prefix, 0.0.0.0
├── test/
├── .env
├── .env.example
├── package.json
├── tsconfig.json
└── nest-cli.json
```

## API Endpoints

### Auth (`/api/auth`)
| Method | Route | Auth | Description |
|:--|:--|:--|:--|
| POST | `/register` | No | Create account (name, email, password) |
| POST | `/login` | No | Login, returns access + refresh JWT |
| POST | `/refresh` | No | Refresh access token |
| GET | `/google` | No | Redirect to Google OAuth |
| GET | `/google/callback` | No | Google OAuth callback → redirect to frontend with tokens |
| GET | `/facebook` | No | Redirect to Facebook OAuth |
| GET | `/facebook/callback` | No | Facebook OAuth callback → redirect to frontend with tokens |

### Users (`/api/users`)
| Method | Route | Auth | Description |
|:--|:--|:--|:--|
| GET | `/profile` | JWT | Get current user profile |
| PUT | `/profile` | JWT | Update profile (age, gender, weight, height, goals, dietType) |
| PUT | `/notifications` | JWT | Update notification preferences (inApp, email, push) |
| PUT | `/language` | JWT | Update language preference (bg, en) |
| DELETE | `/account` | JWT | Delete user account |

### Diet (`/api/diet`)
| Method | Route | Auth | Description |
|:--|:--|:--|:--|
| POST | `/preferences` | JWT | Set allergens & disliked foods |
| GET | `/preferences` | JWT | Get user's preferences |
| POST | `/generate` | JWT | Generate meal plan for today |
| GET | `/meal-plan` | JWT | Get today's meal plan |
| GET | `/meal-plan/date?date=YYYY-MM-DD` | JWT | Get meal plan by date |
| POST | `/generate-week` | JWT | Generate meal plans for 7 days (Mon–Sun). Body: `{ maxDailyCalories?, weekStart? }` |
| GET | `/meal-plan/week?weekStart=YYYY-MM-DD` | JWT | Get meal plans for a specific week (defaults to current) |
| PATCH | `/meal-plan/:id/meal/:index/toggle` | JWT | Toggle meal consumed status (for intake tracking) |
| GET | `/allergen-types` | JWT | Get distinct allergen types from products |
| GET | `/products?lang=bg` | JWT | Get product list (name + category) |

### Recipes (`/api/recipes`)
| Method | Route | Auth | Description |
|:--|:--|:--|:--|
| GET | `/:mealPlanId/:mealIndex` | JWT | Get recipe details from meal plan |

### Fitness (`/api/fitness`)
| Method | Route | Auth | Description |
|:--|:--|:--|:--|
| POST | `/workout` | JWT | Log a workout (sportType, duration) |
| GET | `/today` | JWT | Get today's activities |
| DELETE | `/activity/:index` | JWT | Remove activity by index |
| GET | `/sports` | **No** | Get supported sports list (16 sports) |

### Summary (`/api/summary`)
| Method | Route | Auth | Description |
|:--|:--|:--|:--|
| GET | `/today` | JWT | Daily summary (intake from consumed meals only, burned, net, score) |
| GET | `/history` | JWT | Summary history (last 30 days) |
| POST | `/weight` | JWT | Log today's weight |
| GET | `/weight` | JWT | Weight history (last 90 entries) |

## Seed Data

Auto-runs on app startup via `SeedService.onModuleInit()`. Skips if data already exists.

### Products (170 items)
Categories: protein (32), grain (20), vegetable (36), fruit (26), dairy (16), fat (25), other (15)
Allergen tags: gluten, dairy, nuts, eggs, fish, shellfish, soy
Each product has: name (EN), nameBg (BG), caloriesPer100g, proteinPer100g, carbsPer100g, fatPer100g

### Recipes (70 items)
- 18 breakfasts: oatmeal, omelette, avocado toast, protein smoothie, yogurt with walnuts, cottage cheese with fruits, buckwheat porridge, chia pudding, peanut butter toast, scrambled tofu, granola with skyr, overnight oats with figs, protein pancakes, French toast, smoked salmon bagel, egg muffins, quinoa breakfast bowl, ricotta honey toast
- 18 lunches: chicken quinoa salad, lentil soup, turkey rice bowl, tuna wrap, chickpea bowl, stuffed peppers, buckwheat tempeh bowl, Greek chicken gyros, white bean minestrone, salmon poke bowl, chicken Caesar, falafel wrap, Thai curry chicken, Mexican burrito bowl, shrimp pad thai, beef bulgur salad, miso ramen, tuna Niçoise
- 18 dinners: salmon, beef steak, shrimp pasta, grilled chicken, tofu stir-fry, pork with cauliflower, baked cod, lamb chops, turkey meatballs, mackerel with quinoa, teriyaki salmon, mushroom risotto, roasted duck, stuffed eggplant, chickpea curry, baked trout, venison steak, halloumi skewers
- 16 snacks: Greek yogurt with almonds, hummus with carrots, apple with almond butter, dark chocolate with walnuts, cottage cheese with cucumber, trail mix, pear with cheddar, energy balls, rice cakes with tuna, boiled egg with avocado, caprese bites, stuffed dates, guacamole, cottage cheese with berries, edamame, protein yogurt bowl

## Environment Variables

```
PORT=3002
MONGODB_URI=                          # empty = use mongodb-memory-server
JWT_SECRET=change-me-jwt-secret
JWT_REFRESH_SECRET=change-me-jwt-refresh-secret
ANTHROPIC_API_KEY=                    # empty = use DB recipes instead of AI
AI_DAILY_LIMIT=50
GOOGLE_CLIENT_ID=                     # empty = Google OAuth disabled
GOOGLE_CLIENT_SECRET=
FACEBOOK_APP_ID=                      # empty = Facebook OAuth disabled
FACEBOOK_APP_SECRET=
APPLE_CLIENT_ID=
APPLE_TEAM_ID=
APPLE_KEY_ID=
SENDGRID_API_KEY=
UNSPLASH_ACCESS_KEY=
```

## Commands

```bash
npm install              # Install dependencies
npm run start:dev        # Start dev server (watch mode, port 3002)
npm run start:prod       # Production start
npm run build            # Compile TypeScript
npm run test             # Run unit tests
npm run test:e2e         # Run e2e tests
npm run lint             # ESLint
```
