# Audit: Code vs Specification

Audit the codebase against the specification files in `.claude/` and report every discrepancy.

## Steps

### 1. Read all spec files
Read these files in parallel:
- `CLAUDE.md` (root)
- `.claude/project.md`
- `.claude/frontend.md`
- `.claude/backend.md`
- `.claude/memory.md`

### 2. Verify counts from actual code
Run these checks against the real codebase (use Glob, Grep, and Read — NOT the spec files):

**Frontend:**
- Count pages in `frontend/src/pages/*.tsx`
- Count components in `frontend/src/components/**/*.tsx`
- Count translation keys in `frontend/src/i18n/bg.json` (parse JSON, count top-level + nested keys)
- Count services in `frontend/src/services/*.ts`
- Count hooks in `frontend/src/hooks/*.ts`
- List all route paths in `App.tsx`

**Backend:**
- Count API endpoints by grepping `@Get|@Post|@Put|@Delete|@Patch` in `backend/src/modules/**/*.controller.ts`
- Count Mongoose schemas in `backend/src/schemas/*.schema.ts`
- Count products in `backend/src/seed/products.data.ts` (grep `{ name:`)
- Count recipes in `backend/src/seed/recipes.data.ts` (grep `mealType:`)
- Count modules in `backend/src/modules/` (list directories)
- List all DTO files in `backend/src/modules/**/dto/*.ts`

**Shared:**
- List files in `shared/` that are actually imported by frontend or backend

### 3. Feature verification
For each feature listed in `.claude/project.md` under "Core Features", verify the implementing code exists:
- Check that described API endpoints actually exist in controllers
- Check that described UI pages have the described functionality (search for key identifiers)
- Check that described schemas have the documented fields
- Check that seed data categories match documented counts

### 4. Detect undocumented code
Find things in code NOT mentioned in any spec file:
- Components not listed in any spec
- API endpoints not in the backend.md endpoint tables
- Schema fields not documented
- New features (search for recently added patterns like `consumed`, `weekStart`, `maxDailyCalories`, etc.)

### 5. Report

Output a summary table:

```
## Audit Results

### Counts
| What | Documented | Actual | Status | File to fix |
|:--|:--|:--|:--|:--|

### Missing from docs (code exists but not documented)
| What | Location in code | Which doc to update |
|:--|:--|:--|

### Missing from code (documented but not implemented)
| What | Documented in | Status |
|:--|:--|:--|

### Suggested fixes
For each discrepancy, state the exact file and what text to change.
```

Be thorough. Check EVERY number, EVERY endpoint, EVERY feature claim. False "all good" is worse than a false positive.
