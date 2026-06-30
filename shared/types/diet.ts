export type DietType = 'keto' | 'mediterranean' | 'dash' | 'low-carb' | 'balanced';

export interface Macros {
  protein: number; // grams
  carbs: number; // grams
  fat: number; // grams
}

export interface Ingredient {
  name: string;
  amount: string;
  calories: number;
}

export interface Meal {
  recipeName: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  ingredients: Ingredient[];
  calories: number;
  macros: Macros;
  imageUrl?: string;
}

export interface MealPlan {
  id: string;
  userId: string;
  date: string;
  dietType: DietType;
  meals: Meal[];
  totalCalories: number;
  totalMacros: Macros;
}
