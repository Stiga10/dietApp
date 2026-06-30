import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';

export interface GeneratedMeal {
  recipeName: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  ingredients: { name: string; amount: string; calories: number }[];
  calories: number;
  macros: { protein: number; carbs: number; fat: number };
}

export interface GeneratedMealPlan {
  dietType: string;
  meals: GeneratedMeal[];
  totalCalories: number;
  totalMacros: { protein: number; carbs: number; fat: number };
}

@Injectable()
export class CulinaryAgent {
  private client: Anthropic | null = null;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('ANTHROPIC_API_KEY');
    if (apiKey) {
      this.client = new Anthropic({ apiKey });
    }
  }

  async generateMealPlan(params: {
    dietType: string;
    dailyCalories: number;
    macroSplit: { protein: number; carbs: number; fat: number };
    allergens: string[];
    dislikedFoods: string[];
    language: string;
  }): Promise<GeneratedMealPlan> {
    if (!this.client) {
      return this.getMockMealPlan(params);
    }

    const lang = params.language === 'bg' ? 'Bulgarian' : 'English';

    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: `You are a professional culinary AI agent. Generate a full daily meal plan.

Parameters:
- Diet Type: ${params.dietType}
- Target Daily Calories: ${params.dailyCalories}
- Macro Split: Protein ${params.macroSplit.protein}%, Carbs ${params.macroSplit.carbs}%, Fat ${params.macroSplit.fat}%
- Allergies to avoid: ${params.allergens.join(', ') || 'None'}
- Disliked foods to avoid: ${params.dislikedFoods.join(', ') || 'None'}
- Recipe names and ingredients in: ${lang}

Generate exactly 4 meals: breakfast, lunch, dinner, snack.

Respond ONLY with valid JSON in this exact format:
{
  "dietType": "${params.dietType}",
  "meals": [
    {
      "recipeName": "Meal name",
      "mealType": "breakfast",
      "ingredients": [
        { "name": "Ingredient", "amount": "100g", "calories": 150 }
      ],
      "calories": 450,
      "macros": { "protein": 30, "carbs": 40, "fat": 15 }
    }
  ],
  "totalCalories": ${params.dailyCalories},
  "totalMacros": { "protein": 120, "carbs": 180, "fat": 60 }
}

Macros are in grams. Ensure total calories approximately match ${params.dailyCalories}.`,
        },
      ],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse meal plan');
    }
    return JSON.parse(jsonMatch[0]);
  }

  private getMockMealPlan(params: {
    dietType: string;
    dailyCalories: number;
    language: string;
  }): GeneratedMealPlan {
    const bg = params.language === 'bg';
    const cal = params.dailyCalories;

    const breakfasts: GeneratedMeal[] = [
      {
        recipeName: bg ? 'Овесена каша с плодове' : 'Oatmeal with fruits',
        mealType: 'breakfast',
        ingredients: [
          { name: bg ? 'Овесени ядки' : 'Oats', amount: '80g', calories: 300 },
          { name: bg ? 'Банан' : 'Banana', amount: '1', calories: 90 },
          { name: bg ? 'Мед' : 'Honey', amount: '1 tsp', calories: 30 },
          { name: bg ? 'Мляко' : 'Milk', amount: '200ml', calories: 80 },
        ],
        calories: Math.round(cal * 0.3),
        macros: { protein: 15, carbs: 60, fat: 10 },
      },
      {
        recipeName: bg ? 'Омлет със зеленчуци и сирене' : 'Veggie cheese omelette',
        mealType: 'breakfast',
        ingredients: [
          { name: bg ? 'Яйца' : 'Eggs', amount: '3', calories: 210 },
          { name: bg ? 'Чушки' : 'Bell pepper', amount: '50g', calories: 15 },
          { name: bg ? 'Спанак' : 'Spinach', amount: '50g', calories: 12 },
          { name: bg ? 'Фета сирене' : 'Feta cheese', amount: '30g', calories: 80 },
          { name: bg ? 'Зехтин' : 'Olive oil', amount: '1 tsp', calories: 40 },
        ],
        calories: Math.round(cal * 0.3),
        macros: { protein: 25, carbs: 8, fat: 22 },
      },
      {
        recipeName: bg ? 'Смути с протеин и ягоди' : 'Strawberry protein smoothie',
        mealType: 'breakfast',
        ingredients: [
          { name: bg ? 'Ягоди' : 'Strawberries', amount: '150g', calories: 50 },
          { name: bg ? 'Протеин на прах' : 'Protein powder', amount: '30g', calories: 120 },
          { name: bg ? 'Бадемово мляко' : 'Almond milk', amount: '250ml', calories: 30 },
          { name: bg ? 'Чиа семена' : 'Chia seeds', amount: '15g', calories: 70 },
          { name: bg ? 'Фъстъчено масло' : 'Peanut butter', amount: '15g', calories: 90 },
        ],
        calories: Math.round(cal * 0.3),
        macros: { protein: 30, carbs: 25, fat: 15 },
      },
      {
        recipeName: bg ? 'Авокадо тост с яйце' : 'Avocado toast with egg',
        mealType: 'breakfast',
        ingredients: [
          { name: bg ? 'Пълнозърнест хляб' : 'Whole grain bread', amount: '2 slices', calories: 160 },
          { name: bg ? 'Авокадо' : 'Avocado', amount: '1/2', calories: 120 },
          { name: bg ? 'Яйце' : 'Egg', amount: '1', calories: 70 },
          { name: bg ? 'Чери домати' : 'Cherry tomatoes', amount: '50g', calories: 10 },
        ],
        calories: Math.round(cal * 0.3),
        macros: { protein: 18, carbs: 30, fat: 20 },
      },
    ];

    const lunches: GeneratedMeal[] = [
      {
        recipeName: bg ? 'Пилешка салата с киноа' : 'Chicken quinoa salad',
        mealType: 'lunch',
        ingredients: [
          { name: bg ? 'Пилешко филе' : 'Chicken breast', amount: '150g', calories: 230 },
          { name: bg ? 'Киноа' : 'Quinoa', amount: '100g', calories: 120 },
          { name: bg ? 'Чери домати' : 'Cherry tomatoes', amount: '100g', calories: 18 },
          { name: bg ? 'Краставица' : 'Cucumber', amount: '100g', calories: 15 },
          { name: bg ? 'Зехтин' : 'Olive oil', amount: '1 tbsp', calories: 120 },
        ],
        calories: Math.round(cal * 0.35),
        macros: { protein: 40, carbs: 35, fat: 15 },
      },
      {
        recipeName: bg ? 'Леща супа с моркови' : 'Lentil carrot soup',
        mealType: 'lunch',
        ingredients: [
          { name: bg ? 'Червена леща' : 'Red lentils', amount: '120g', calories: 140 },
          { name: bg ? 'Моркови' : 'Carrots', amount: '100g', calories: 35 },
          { name: bg ? 'Лук' : 'Onion', amount: '1', calories: 40 },
          { name: bg ? 'Куркума' : 'Turmeric', amount: '1 tsp', calories: 5 },
          { name: bg ? 'Пълнозърнест хляб' : 'Whole grain bread', amount: '1 slice', calories: 80 },
        ],
        calories: Math.round(cal * 0.35),
        macros: { protein: 22, carbs: 50, fat: 5 },
      },
      {
        recipeName: bg ? 'Пуешко с ориз и броколи' : 'Turkey rice broccoli bowl',
        mealType: 'lunch',
        ingredients: [
          { name: bg ? 'Пуешко филе' : 'Turkey breast', amount: '150g', calories: 180 },
          { name: bg ? 'Кафяв ориз' : 'Brown rice', amount: '100g', calories: 130 },
          { name: bg ? 'Броколи' : 'Broccoli', amount: '150g', calories: 50 },
          { name: bg ? 'Соев сос' : 'Soy sauce', amount: '1 tbsp', calories: 10 },
        ],
        calories: Math.round(cal * 0.35),
        macros: { protein: 42, carbs: 40, fat: 8 },
      },
      {
        recipeName: bg ? 'Тортиля с тунa и зеленчуци' : 'Tuna veggie wrap',
        mealType: 'lunch',
        ingredients: [
          { name: bg ? 'Тунa в собствен сос' : 'Tuna in water', amount: '120g', calories: 130 },
          { name: bg ? 'Пълнозърнеста тортиля' : 'Whole wheat tortilla', amount: '1', calories: 130 },
          { name: bg ? 'Айсберг' : 'Lettuce', amount: '50g', calories: 8 },
          { name: bg ? 'Авокадо' : 'Avocado', amount: '1/4', calories: 60 },
          { name: bg ? 'Лимонов сок' : 'Lemon juice', amount: '1 tbsp', calories: 5 },
        ],
        calories: Math.round(cal * 0.35),
        macros: { protein: 35, carbs: 28, fat: 12 },
      },
    ];

    const dinners: GeneratedMeal[] = [
      {
        recipeName: bg ? 'Сьомга с печени зеленчуци' : 'Salmon with roasted vegetables',
        mealType: 'dinner',
        ingredients: [
          { name: bg ? 'Сьомга филе' : 'Salmon fillet', amount: '150g', calories: 280 },
          { name: bg ? 'Броколи' : 'Broccoli', amount: '150g', calories: 50 },
          { name: bg ? 'Сладък картоф' : 'Sweet potato', amount: '150g', calories: 130 },
          { name: bg ? 'Зехтин' : 'Olive oil', amount: '1 tbsp', calories: 120 },
        ],
        calories: Math.round(cal * 0.25),
        macros: { protein: 35, carbs: 25, fat: 18 },
      },
      {
        recipeName: bg ? 'Телешки стек с гарнитура' : 'Beef steak with sides',
        mealType: 'dinner',
        ingredients: [
          { name: bg ? 'Телешко филе' : 'Beef sirloin', amount: '150g', calories: 250 },
          { name: bg ? 'Аспержи' : 'Asparagus', amount: '100g', calories: 20 },
          { name: bg ? 'Картофи' : 'Potatoes', amount: '100g', calories: 80 },
          { name: bg ? 'Масло' : 'Butter', amount: '10g', calories: 70 },
        ],
        calories: Math.round(cal * 0.25),
        macros: { protein: 38, carbs: 18, fat: 20 },
      },
      {
        recipeName: bg ? 'Пълнени чушки с ориз и гъби' : 'Stuffed peppers with rice and mushrooms',
        mealType: 'dinner',
        ingredients: [
          { name: bg ? 'Чушки' : 'Bell peppers', amount: '2', calories: 50 },
          { name: bg ? 'Кафяв ориз' : 'Brown rice', amount: '80g', calories: 100 },
          { name: bg ? 'Гъби' : 'Mushrooms', amount: '100g', calories: 22 },
          { name: bg ? 'Домати' : 'Tomatoes', amount: '100g', calories: 18 },
          { name: bg ? 'Сирене' : 'Cheese', amount: '40g', calories: 110 },
        ],
        calories: Math.round(cal * 0.25),
        macros: { protein: 18, carbs: 35, fat: 12 },
      },
      {
        recipeName: bg ? 'Скариди с паста и песто' : 'Shrimp pesto pasta',
        mealType: 'dinner',
        ingredients: [
          { name: bg ? 'Скариди' : 'Shrimp', amount: '150g', calories: 140 },
          { name: bg ? 'Пълнозърнеста паста' : 'Whole wheat pasta', amount: '80g', calories: 130 },
          { name: bg ? 'Песто' : 'Pesto', amount: '2 tbsp', calories: 80 },
          { name: bg ? 'Чери домати' : 'Cherry tomatoes', amount: '80g', calories: 15 },
        ],
        calories: Math.round(cal * 0.25),
        macros: { protein: 32, carbs: 30, fat: 14 },
      },
    ];

    const snacks: GeneratedMeal[] = [
      {
        recipeName: bg ? 'Гръцко кисело мляко с ядки' : 'Greek yogurt with nuts',
        mealType: 'snack',
        ingredients: [
          { name: bg ? 'Гръцко кисело мляко' : 'Greek yogurt', amount: '150g', calories: 90 },
          { name: bg ? 'Бадеми' : 'Almonds', amount: '20g', calories: 115 },
        ],
        calories: Math.round(cal * 0.1),
        macros: { protein: 15, carbs: 10, fat: 10 },
      },
      {
        recipeName: bg ? 'Хумус с моркови и целина' : 'Hummus with carrot and celery sticks',
        mealType: 'snack',
        ingredients: [
          { name: bg ? 'Хумус' : 'Hummus', amount: '60g', calories: 100 },
          { name: bg ? 'Моркови' : 'Carrots', amount: '80g', calories: 28 },
          { name: bg ? 'Целина' : 'Celery', amount: '80g', calories: 12 },
        ],
        calories: Math.round(cal * 0.1),
        macros: { protein: 5, carbs: 15, fat: 6 },
      },
      {
        recipeName: bg ? 'Протеинови енергийни топчета' : 'Protein energy balls',
        mealType: 'snack',
        ingredients: [
          { name: bg ? 'Овесени ядки' : 'Oats', amount: '40g', calories: 60 },
          { name: bg ? 'Фъстъчено масло' : 'Peanut butter', amount: '20g', calories: 120 },
          { name: bg ? 'Мед' : 'Honey', amount: '1 tbsp', calories: 60 },
          { name: bg ? 'Шоколадови чипове' : 'Dark chocolate chips', amount: '10g', calories: 50 },
        ],
        calories: Math.round(cal * 0.1),
        macros: { protein: 8, carbs: 20, fat: 12 },
      },
      {
        recipeName: bg ? 'Ябълка с бадемово масло' : 'Apple with almond butter',
        mealType: 'snack',
        ingredients: [
          { name: bg ? 'Ябълка' : 'Apple', amount: '1', calories: 80 },
          { name: bg ? 'Бадемово масло' : 'Almond butter', amount: '20g', calories: 120 },
        ],
        calories: Math.round(cal * 0.1),
        macros: { protein: 5, carbs: 18, fat: 10 },
      },
    ];

    const pick = (arr: GeneratedMeal[]) => arr[Math.floor(Math.random() * arr.length)];

    const meals = [pick(breakfasts), pick(lunches), pick(dinners), pick(snacks)];
    const totalProtein = meals.reduce((s, m) => s + m.macros.protein, 0);
    const totalCarbs = meals.reduce((s, m) => s + m.macros.carbs, 0);
    const totalFat = meals.reduce((s, m) => s + m.macros.fat, 0);

    return {
      dietType: params.dietType,
      meals,
      totalCalories: cal,
      totalMacros: { protein: totalProtein, carbs: totalCarbs, fat: totalFat },
    };
  }
}
