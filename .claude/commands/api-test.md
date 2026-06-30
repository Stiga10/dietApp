# API Test: Test backend endpoints

Test one or more backend API endpoints by making real HTTP requests.

## Input

The user may specify:
- A specific endpoint: `/api/diet/meal-plan/week`
- A module: `diet`, `auth`, `fitness`, `summary`, `users`
- Or nothing (test all critical endpoints)

## Steps

### 1. Check if backend is running
Run: `curl -s http://localhost:3002/api/fitness/sports`
This is a public endpoint (no auth). If it fails, tell the user to start the backend:
```
cd backend && npm run start:dev
```
Do NOT start it yourself — it's a long-running process.

### 2. Get auth token (if needed)
If testing protected endpoints, register a test user and login:
```bash
# Register (may fail if exists — that's OK)
curl -s -X POST http://localhost:3002/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Test User","email":"test@audit.dev","password":"test123456"}'

# Login
curl -s -X POST http://localhost:3002/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"test@audit.dev","password":"test123456"}'
```
Extract the `accessToken` from the response.

### 3. Test endpoints
For each endpoint, make the request and check:
- HTTP status code (200/201 for success)
- Response body structure matches expected schema
- Error responses return proper status codes and messages

Use this format for each test:
```bash
curl -s -w "\nHTTP_STATUS:%{http_code}" \
  -H "Authorization: Bearer $TOKEN" \
  http://localhost:3002/api/...
```

### 4. Endpoint test plan

**Public (no auth):**
- `GET /api/fitness/sports` — expect array of sports

**Auth:**
- `POST /api/auth/register` — expect tokens
- `POST /api/auth/login` — expect tokens
- `POST /api/auth/refresh` — expect new tokens

**Protected (need token):**
- `GET /api/users/profile` — expect user object
- `POST /api/diet/preferences` — send `{"allergens":[],"dislikedFoods":[]}`
- `GET /api/diet/preferences` — expect allergens array
- `POST /api/diet/generate` — expect mealPlan (may fail if no profile — that's a valid test)
- `GET /api/diet/meal-plan` — expect plan or null
- `GET /api/diet/meal-plan/week` — expect dates + plans
- `GET /api/summary/today` — expect summary object
- `GET /api/fitness/today` — expect workout or null

### 5. Report

```
## API Test Results

| Endpoint | Method | Status | Response | Pass/Fail |
|:--|:--|:--|:--|:--|

### Summary
- Total: N endpoints tested
- Passed: X
- Failed: Y
- Skipped: Z (backend not running, etc.)
```

If any endpoint fails unexpectedly, show the full response body for debugging.
