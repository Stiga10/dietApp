# New Page: Scaffold a new frontend page

Create a new page with all the boilerplate wired up: component file, route, navbar link, translations.

## Input

The user provides:
- Page name (e.g., "RecipeBrowser", "ShoppingList", "Progress")
- Route path (e.g., "/recipes", "/shopping-list")
- Whether it requires auth (default: yes)
- Brief description of what the page should contain

## Steps

### 1. Read existing patterns
Read one existing page to match the style (read first 50 lines):
- `frontend/src/pages/DashboardPage.tsx` — for authenticated pages
- `frontend/src/pages/LandingPage.tsx` — for public pages

Also read:
- `frontend/src/App.tsx` — to see route structure
- `frontend/src/components/common/AppNavbar.tsx` — to see nav link structure

### 2. Create the page file

Create `frontend/src/pages/{Name}Page.tsx` with:
```tsx
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AppNavbar } from '../components/common/AppNavbar';

export function {Name}Page() {
  const { t, i18n } = useTranslation();
  const bg = i18n.language === 'bg';

  return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark">
      <AppNavbar />
      <div className="max-w-6xl mx-auto px-4 pb-12">
        <h1 className="text-2xl font-bold mb-6 text-text-light dark:text-text-dark">
          {t('{namespace}.title')}
        </h1>
        {/* TODO: page content */}
      </div>
    </div>
  );
}
```

Follow these rules:
- Use the Fresh Green theme classes (bg-bg-light, dark:bg-bg-dark, etc.)
- Include AppNavbar for authenticated pages
- Use `useTranslation()` for all visible text
- Use `const bg = i18n.language === 'bg'` for inline bilingual text

### 3. Add route to App.tsx

Add the route inside the existing `<Routes>` block:
- If authenticated: wrap with `<ProtectedRoute>`
- Match the pattern of existing routes

### 4. Add translations

Add translation keys to both:
- `frontend/src/i18n/bg.json`
- `frontend/src/i18n/en.json`

At minimum add: `{namespace}.title`

### 5. Add nav link (if applicable)

If the user wants it in the navbar, add a link to `AppNavbar.tsx` following the existing pattern.

### 6. Type check

Run: `cd frontend && npx tsc --noEmit`
Fix any errors.

### 7. Update docs

Update page count in:
- `CLAUDE.md` — "11 pages" in project structure
- `.claude/frontend.md` — pages list, routes table
- `.claude/project.md` — project structure tree, pages list

### 8. Report

```
## New Page Created

- File: `frontend/src/pages/{Name}Page.tsx`
- Route: `/{path}` (protected: yes/no)
- Translations: {namespace}.title added to bg.json + en.json
- Navbar: link added / not added

Next steps for the user:
1. Fill in the page content (marked with TODO)
2. Add any additional translation keys
3. Run `npm run dev` to preview
```
