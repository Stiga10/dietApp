import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Allergy, AllergyDocument } from '../../schemas/allergy.schema';
import { MealPlan, MealPlanDocument } from '../../schemas/meal-plan.schema';
import { User, UserDocument } from '../../schemas/user.schema';
import { Recipe, RecipeDocument } from '../../schemas/recipe.schema';
import { Product, ProductDocument } from '../../schemas/product.schema';
import { SetPreferencesDto } from './dto/preferences.dto';

@Injectable()
export class DietService {
  constructor(
    @InjectModel(Allergy.name) private allergyModel: Model<AllergyDocument>,
    @InjectModel(MealPlan.name) private mealPlanModel: Model<MealPlanDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Recipe.name) private recipeModel: Model<RecipeDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) {}

  async getAllergenTypes(): Promise<string[]> {
    return this.productModel.distinct('allergens');
  }

  async getProductList(lang: string) {
    const products = await this.productModel
      .find({}, { name: 1, nameBg: 1, category: 1, _id: 0 })
      .sort({ category: 1, name: 1 });
    return products.map((p) => ({
      name: lang === 'bg' ? p.nameBg : p.name,
      category: p.category,
    }));
  }

  async setPreferences(userId: string, dto: SetPreferencesDto) {
    return this.allergyModel.findOneAndUpdate(
      { userId: new Types.ObjectId(userId) },
      { allergens: dto.allergens, dislikedFoods: dto.dislikedFoods },
      { upsert: true, new: true },
    );
  }

  async getPreferences(userId: string) {
    const prefs = await this.allergyModel.findOne({ userId: new Types.ObjectId(userId) });
    return prefs || { allergens: [], dislikedFoods: [] };
  }

  private async getUserContext(userId: string) {
    const user = await this.userModel.findById(userId);
    if (!user || !user.profile) {
      throw new NotFoundException('Complete your profile first');
    }

    const prefs = await this.getPreferences(userId);
    const userAllergens = prefs.allergens || [];
    const dislikedFoods = (prefs.dislikedFoods || []).map((f: string) => f.toLowerCase());

    const needsLoss = user.profile.currentWeight > user.profile.targetWeight;
    const dietType = needsLoss ? 'mediterranean' : 'balanced';

    // Mifflin-St Jeor BMR
    const age = user.profile.age || 30;
    const weight = user.profile.currentWeight;
    const height = user.profile.height;
    const isMale = user.profile.gender === 'male';
    let bmr = 10 * weight + 6.25 * height - 5 * age;
    bmr += isMale ? 5 : -161;
    const tdee = bmr * 1.4;
    const targetCalories = needsLoss ? Math.round(tdee - 500) : Math.round(tdee);

    return { user, userAllergens, dislikedFoods, dietType, needsLoss, targetCalories };
  }

  private async getFilteredRecipes(dietType: string, userAllergens: string[], dislikedFoods: string[]) {
    const allergenFilter = userAllergens.length > 0
      ? { allergens: { $nin: userAllergens } }
      : {};

    const [breakfasts, lunches, dinners, snacks] = await Promise.all([
      this.recipeModel.find({ mealType: 'breakfast', dietTypes: dietType, ...allergenFilter }),
      this.recipeModel.find({ mealType: 'lunch', dietTypes: dietType, ...allergenFilter }),
      this.recipeModel.find({ mealType: 'dinner', dietTypes: dietType, ...allergenFilter }),
      this.recipeModel.find({ mealType: 'snack', dietTypes: dietType, ...allergenFilter }),
    ]);

    const filterDisliked = (recipes: RecipeDocument[]) =>
      recipes.filter((r) =>
        !r.ingredients.some((ing) =>
          dislikedFoods.some((d: string) =>
            ing.productName.toLowerCase().includes(d) || ing.productNameBg.toLowerCase().includes(d),
          ),
        ),
      );

    return {
      breakfasts: filterDisliked(breakfasts),
      lunches: filterDisliked(lunches),
      dinners: filterDisliked(dinners),
      snacks: filterDisliked(snacks),
    };
  }

  private pickRandom(arr: RecipeDocument[]): RecipeDocument | null {
    return arr.length > 0 ? arr[Math.floor(Math.random() * arr.length)] : null;
  }

  private recipeToMeal(recipe: RecipeDocument, lang: string) {
    return {
      recipeName: lang === 'bg' ? recipe.nameBg : recipe.name,
      mealType: recipe.mealType,
      ingredients: recipe.ingredients.map((ing) => ({
        name: lang === 'bg' ? ing.productNameBg : ing.productName,
        amount: ing.amount,
        calories: Math.round(ing.calories),
      })),
      calories: Math.round(recipe.totalCalories),
      macros: {
        protein: Math.round(recipe.totalProtein),
        carbs: Math.round(recipe.totalCarbs),
        fat: Math.round(recipe.totalFat),
      },
    };
  }

  async generateMealPlan(userId: string) {
    const ctx = await this.getUserContext(userId);
    const filtered = await this.getFilteredRecipes(ctx.dietType, ctx.userAllergens, ctx.dislikedFoods);
    const lang = ctx.user.language || 'bg';

    const breakfast = this.pickRandom(filtered.breakfasts);
    const lunch = this.pickRandom(filtered.lunches);
    const dinner = this.pickRandom(filtered.dinners);
    const snack = this.pickRandom(filtered.snacks);

    if (!breakfast || !lunch || !dinner || !snack) {
      throw new NotFoundException('Not enough recipes matching your preferences. Try removing some restrictions.');
    }

    const meals = [breakfast, lunch, dinner, snack].map((r) => this.recipeToMeal(r!, lang));
    const totalCalories = meals.reduce((s, m) => s + m.calories, 0);
    const totalMacros = {
      protein: meals.reduce((s, m) => s + m.macros.protein, 0),
      carbs: meals.reduce((s, m) => s + m.macros.carbs, 0),
      fat: meals.reduce((s, m) => s + m.macros.fat, 0),
    };

    const today = new Date().toISOString().split('T')[0];

    const saved = await this.mealPlanModel.findOneAndUpdate(
      { userId: new Types.ObjectId(userId), date: today },
      { dietType: ctx.dietType, meals, totalCalories, totalMacros },
      { upsert: true, new: true },
    );

    // Save dietType to user profile
    await this.userModel.findByIdAndUpdate(userId, {
      'profile.dietType': ctx.dietType,
    });

    return {
      recommendation: {
        dietType: ctx.dietType,
        reasoning: ctx.needsLoss
          ? `Target: ${ctx.targetCalories} kcal/day for healthy weight loss`
          : `Target: ${ctx.targetCalories} kcal/day for weight maintenance`,
        dailyCalories: ctx.targetCalories,
      },
      mealPlan: saved,
    };
  }

  private pickDayWithinLimit(
    breakfasts: RecipeDocument[],
    lunches: RecipeDocument[],
    dinners: RecipeDocument[],
    snacks: RecipeDocument[],
    maxCalories: number,
  ): [RecipeDocument, RecipeDocument, RecipeDocument, RecipeDocument] | null {
    // Try up to 50 random combinations to find one under the limit
    for (let attempt = 0; attempt < 50; attempt++) {
      const b = this.pickRandom(breakfasts)!;
      const l = this.pickRandom(lunches)!;
      const d = this.pickRandom(dinners)!;
      const s = this.pickRandom(snacks)!;
      const total = b.totalCalories + l.totalCalories + d.totalCalories + s.totalCalories;
      if (total <= maxCalories) {
        return [b, l, d, s];
      }
    }
    // Fallback: pick the lowest-calorie recipe from each category
    const minBy = (arr: RecipeDocument[]) =>
      arr.reduce((min, r) => (r.totalCalories < min.totalCalories ? r : min), arr[0]);
    return [minBy(breakfasts), minBy(lunches), minBy(dinners), minBy(snacks)];
  }

  async generateWeeklyMealPlan(userId: string, maxDailyCalories?: number, weekStart?: string) {
    const ctx = await this.getUserContext(userId);
    const filtered = await this.getFilteredRecipes(ctx.dietType, ctx.userAllergens, ctx.dislikedFoods);
    const lang = ctx.user.language || 'bg';

    if (!filtered.breakfasts.length || !filtered.lunches.length || !filtered.dinners.length || !filtered.snacks.length) {
      throw new NotFoundException('Not enough recipes matching your preferences. Try removing some restrictions.');
    }

    // Determine Monday of target week
    const baseDate = weekStart ? new Date(weekStart + 'T00:00:00') : new Date();
    const monday = this.getMondayOf(baseDate);

    const weekPlans = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];

      let meals;
      if (maxDailyCalories && maxDailyCalories > 0) {
        const picked = this.pickDayWithinLimit(
          filtered.breakfasts,
          filtered.lunches,
          filtered.dinners,
          filtered.snacks,
          maxDailyCalories,
        );
        meals = picked!.map((r) => this.recipeToMeal(r, lang));
      } else {
        meals = [
          this.recipeToMeal(this.pickRandom(filtered.breakfasts)!, lang),
          this.recipeToMeal(this.pickRandom(filtered.lunches)!, lang),
          this.recipeToMeal(this.pickRandom(filtered.dinners)!, lang),
          this.recipeToMeal(this.pickRandom(filtered.snacks)!, lang),
        ];
      }

      const totalCalories = meals.reduce((s, m) => s + m.calories, 0);
      const totalMacros = {
        protein: meals.reduce((s, m) => s + m.macros.protein, 0),
        carbs: meals.reduce((s, m) => s + m.macros.carbs, 0),
        fat: meals.reduce((s, m) => s + m.macros.fat, 0),
      };

      const saved = await this.mealPlanModel.findOneAndUpdate(
        { userId: new Types.ObjectId(userId), date: dateStr },
        { dietType: ctx.dietType, meals, totalCalories, totalMacros },
        { upsert: true, new: true },
      );

      weekPlans.push(saved);
    }

    // Save dietType to user profile
    await this.userModel.findByIdAndUpdate(userId, {
      'profile.dietType': ctx.dietType,
    });

    const effectiveTarget = maxDailyCalories || ctx.targetCalories;
    return {
      recommendation: {
        dietType: ctx.dietType,
        dailyCalories: effectiveTarget,
        reasoning: maxDailyCalories
          ? `Max: ${maxDailyCalories} kcal/day (user override)`
          : ctx.needsLoss
            ? `Target: ${ctx.targetCalories} kcal/day for healthy weight loss`
            : `Target: ${ctx.targetCalories} kcal/day for weight maintenance`,
      },
      weekPlans,
    };
  }

  private getMondayOf(date: Date): Date {
    const d = new Date(date);
    const dayOfWeek = d.getDay(); // 0=Sun, 1=Mon...
    const monday = new Date(d);
    monday.setDate(d.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
    monday.setHours(0, 0, 0, 0);
    return monday;
  }

  async getWeekMealPlans(userId: string, weekStart?: string) {
    const baseDate = weekStart ? new Date(weekStart + 'T00:00:00') : new Date();
    const monday = this.getMondayOf(baseDate);

    const dates: string[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      dates.push(d.toISOString().split('T')[0]);
    }

    const plans = await this.mealPlanModel.find({
      userId: new Types.ObjectId(userId),
      date: { $in: dates },
    }).sort({ date: 1 });

    return { dates, plans, weekStart: dates[0] };
  }

  async getTodayMealPlan(userId: string) {
    const today = new Date().toISOString().split('T')[0];
    return this.mealPlanModel.findOne({
      userId: new Types.ObjectId(userId),
      date: today,
    });
  }

  async getMealPlanByDate(userId: string, date: string) {
    return this.mealPlanModel.findOne({
      userId: new Types.ObjectId(userId),
      date,
    });
  }

  async toggleMealConsumed(userId: string, mealPlanId: string, mealIndex: number) {
    const plan = await this.mealPlanModel.findOne({
      _id: new Types.ObjectId(mealPlanId),
      userId: new Types.ObjectId(userId),
    });

    if (!plan) {
      throw new NotFoundException('Meal plan not found');
    }
    if (mealIndex < 0 || mealIndex >= plan.meals.length) {
      throw new NotFoundException('Meal not found');
    }

    plan.meals[mealIndex].consumed = !plan.meals[mealIndex].consumed;
    plan.markModified('meals');
    await plan.save();

    return plan;
  }
}
