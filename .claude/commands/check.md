# Check: Quick health check

Fast verification that the codebase compiles and lints cleanly.

## Steps

Run all checks in parallel where possible, then report results.

### 1. TypeScript (both packages)
Run in parallel:
```bash
cd backend && npx tsc --noEmit
cd frontend && npx tsc --noEmit
```

### 2. ESLint (both packages)
Run in parallel:
```bash
cd backend && npx eslint "src/**/*.ts" 2>&1 | tail -5
cd frontend && npx eslint . 2>&1 | tail -5
```

### 3. Quick sanity checks
Run these fast checks:
- Verify `backend/src/seed/products.data.ts` has no duplicate product names: `grep "name: '" | sort | uniq -d`
- Verify `backend/src/seed/recipes.data.ts` has no duplicate recipe names: `grep "name: '" | sort | uniq -d`
- Verify no `.env` content leaked into tracked files: `grep -r "JWT_SECRET\|ANTHROPIC_API_KEY\|GOOGLE_CLIENT_SECRET" --include="*.ts" --include="*.tsx" backend/src frontend/src`
- Verify bg.json and en.json have the same number of top-level keys

### 4. Report

```
## Health Check Results

| Check | Status | Details |
|:--|:--|:--|
| Backend TypeScript | PASS/FAIL | N errors |
| Frontend TypeScript | PASS/FAIL | N errors |
| Backend ESLint | PASS/FAIL | N warnings |
| Frontend ESLint | PASS/FAIL | N warnings |
| Duplicate products | PASS/FAIL | names |
| Duplicate recipes | PASS/FAIL | names |
| Secret leak scan | PASS/FAIL | files |
| i18n key parity | PASS/FAIL | bg:N en:N |
```

If everything passes, just say: **All checks passed.**
If anything fails, show the first 10 lines of each error.
