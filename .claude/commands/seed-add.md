# Seed Add: Add products and/or recipes

Add new food products and/or recipes to the seed data with validated USDA nutritional values.

## Input

The user will describe what to add. Examples:
- "add 10 Bulgarian traditional dishes"
- "add 5 vegan protein sources"
- "add a breakfast recipe with oats and banana"

## Steps

### 1. Read current seed files
Read both files to understand the format and avoid duplicates:
- `backend/src/seed/products.data.ts`
- `backend/src/seed/recipes.data.ts`

### 2. Check for duplicates
Before adding anything, grep for the product/recipe name (both EN and BG) in the seed files. Skip any that already exist.

### 3. Add products
For each new product, follow this exact format:
```typescript
{ name: 'English name', nameBg: 'Българско име', category: 'protein|grain|vegetable|fruit|dairy|fat|other', caloriesPer100g: N, proteinPer100g: N, carbsPer100g: N, fatPer100g: N, allergens: [], isVegan: false, isVegetarian: false },
```

Rules:
- Nutritional values MUST be realistic per 100g (use USDA FoodData Central as reference)
- Categories: protein, grain, vegetable, fruit, dairy, fat, other
- Allergens from: gluten, dairy, nuts, eggs, fish, shellfish, soy
- Place in the correct category section (between the category comments)

### 4. Add recipes
For each new recipe, calculate macros from ingredient grams:
```
ingredient_calories = product_caloriesPer100g * grams / 100
```

Rules:
- Every ingredient MUST reference an existing product by exact `name` field
- If a needed product doesn't exist, add it first in step 3
- `totalCalories` = sum of all ingredient calories (rounded to whole number)
- `totalProtein/Carbs/Fat` = sum of all ingredient values (rounded to 1 decimal)
- `allergens` = union of all ingredient allergens
- `isVegan/isVegetarian` = true only if ALL ingredients are vegan/vegetarian
- `dietTypes` must be accurate: keto (very low carb), mediterranean, dash, low-carb, balanced
- Place in the correct meal type section (breakfasts, lunches, dinners, snacks)
- Include bilingual instructions and instructionsBg

### 5. Type check
Run: `cd backend && npx tsc --noEmit`
Fix any errors before proceeding.

### 6. Update documentation
Update counts in ALL of these files (use Grep to find old counts, Edit to replace):
- `CLAUDE.md` — product/recipe counts in Project description and Seed on startup
- `.claude/project.md` — product/recipe counts in Overview and Recipe & Product Database
- `.claude/backend.md` — Seed line, Products/Recipes sections with category breakdowns
- `.claude/memory.md` — Seed Data Summary section

### 7. Report
Show a summary table:
| Type | Name (EN) | Name (BG) | Category/MealType | Calories |
|:--|:--|:--|:--|:--|

And the new totals: X products, Y recipes.
