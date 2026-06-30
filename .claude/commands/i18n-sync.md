# i18n Sync: Synchronize translation files

Check and fix translation key mismatches between bg.json and en.json.

## Steps

### 1. Read both translation files
- `frontend/src/i18n/bg.json`
- `frontend/src/i18n/en.json`

### 2. Parse and compare keys
Flatten nested keys to dot notation (e.g., `diet.mealPlan`) and compare:
- Keys in bg.json missing from en.json
- Keys in en.json missing from bg.json

### 3. Find unused keys
Search the frontend source code (`frontend/src/**/*.{tsx,ts}`) for usage of each translation key. A key is "used" if any of these patterns match:
- `t('keyName')`
- `t("keyName")`
- `t('namespace.keyName')`

List keys that exist in JSON but are never referenced in code.

### 4. Find missing keys
Search the frontend source for `t('...')` and `t("...")` patterns. Extract the key names and check if they exist in both JSON files. List any that are missing.

### 5. Check for hardcoded Bulgarian/English text
Grep `frontend/src/pages/*.tsx` for common patterns that should use i18n instead:
- String literals inside JSX that contain Cyrillic characters and aren't inside a comment
- Ternary patterns like `bg ? 'Текст' : 'Text'` — these should ideally be translation keys

Report these as suggestions (not errors), since some are acceptable in small doses.

### 6. Fix mismatches
For missing keys:
- If key exists in bg.json but not en.json: add an English translation
- If key exists in en.json but not bg.json: add a Bulgarian translation
- For new keys found in code but missing from both: add to both files

### 7. Report

```
## i18n Sync Results

### Key counts
- bg.json: X keys
- en.json: Y keys

### Fixed mismatches
| Key | Was missing from | Added translation |
|:--|:--|:--|

### Unused keys (consider removing)
| Key | bg.json value |
|:--|:--|

### Hardcoded strings (consider i18n)
| File:Line | Text | Suggested key |
|:--|:--|:--|

### Total keys after sync: N
```
