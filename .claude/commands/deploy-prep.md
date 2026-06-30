# Deploy Prep: Prepare for deployment

Verify the project is ready for production deployment.

## Steps

### 1. Build both packages
Run sequentially (frontend depends on no backend build errors):

```bash
cd backend && npm run build
cd frontend && npm run build
```

Report build time and output size for each.

### 2. Check for hardcoded development values

Scan for these anti-patterns:

```bash
# Hardcoded localhost (should be dynamic)
grep -rn "localhost" frontend/src/ --include="*.ts" --include="*.tsx" | grep -v node_modules | grep -v "// "

# Hardcoded port 3002 (should be dynamic)  
grep -rn ":3002" frontend/src/ --include="*.ts" --include="*.tsx" | grep -v node_modules

# Console.log left in code (except seed service)
grep -rn "console\.log" frontend/src/ backend/src/ --include="*.ts" --include="*.tsx" | grep -v node_modules | grep -v "seed\." | grep -v "main\.ts"

# TODO comments
grep -rn "TODO\|FIXME\|HACK\|XXX" frontend/src/ backend/src/ --include="*.ts" --include="*.tsx" | grep -v node_modules
```

### 3. Check environment variables

Read `backend/.env.example` and verify:
- All required vars are listed
- No actual secrets are in `.env.example` (only placeholder values or empty)
- `.env` is in `.gitignore`

### 4. Check .gitignore completeness

Verify these are excluded:
- `node_modules/`
- `dist/`
- `build/`
- `.env`
- `*.local`
- `.DS_Store`
- `coverage/`
- `/tmp/` or `*.db` (if applicable)

### 5. Check package.json scripts

Verify both packages have:
- `build` script
- `start` or `start:prod` script
- No dev-only dependencies in `dependencies` (should be in `devDependencies`)

### 6. Security scan

Check for common issues:
- Any API keys or tokens hardcoded in source files
- CORS configured for production (currently `origin: true` — flag as dev-only)
- JWT secrets are loaded from env vars, not hardcoded
- Passwords are hashed (bcrypt)
- No SQL/NoSQL injection vectors in user inputs (check for raw query construction)

### 7. Frontend production readiness

- Check that `vite.config.ts` has no dev-only plugins that would break production
- Verify `index.html` has proper meta tags (title, description, viewport)
- Check bundle size: `cd frontend && npm run build 2>&1 | tail -20`

### 8. Report

```
## Deploy Prep Results

### Builds
| Package | Status | Size | Time |
|:--|:--|:--|:--|

### Issues Found
| Severity | Issue | File:Line | Fix |
|:--|:--|:--|:--|

Severity levels:
- BLOCKER: Must fix before deploy
- WARNING: Should fix but not blocking
- INFO: Nice to have

### Environment Variables
| Variable | Required | Has default | Status |
|:--|:--|:--|:--|

### Checklist
- [ ] Backend builds cleanly
- [ ] Frontend builds cleanly
- [ ] No hardcoded localhost/ports in frontend
- [ ] No console.log in production code
- [ ] .env.example is complete
- [ ] .gitignore covers all sensitive files
- [ ] CORS needs production config
- [ ] JWT secrets from env vars only
- [ ] No secrets in source code

### Deployment notes
Describe what needs to change for production:
1. MongoDB URI (currently memory-server)
2. CORS origins (currently allow all)
3. JWT secrets (currently placeholder)
4. etc.
```
