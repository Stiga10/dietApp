import api from './api';

export const dietService = {
  getPreferences() {
    return api.get('/diet/preferences');
  },

  setPreferences(data: { allergens: string[]; dislikedFoods: string[] }) {
    return api.post('/diet/preferences', data);
  },

  generateMealPlan() {
    return api.post('/diet/generate');
  },

  getTodayMealPlan() {
    return api.get('/diet/meal-plan');
  },

  getMealPlanByDate(date: string) {
    return api.get(`/diet/meal-plan/date?date=${date}`);
  },

  generateWeeklyMealPlan(maxDailyCalories?: number, weekStart?: string) {
    const body: { maxDailyCalories?: number; weekStart?: string } = {};
    if (maxDailyCalories) body.maxDailyCalories = maxDailyCalories;
    if (weekStart) body.weekStart = weekStart;
    return api.post('/diet/generate-week', body);
  },

  getWeekMealPlans(weekStart?: string) {
    return api.get('/diet/meal-plan/week', {
      params: weekStart ? { weekStart } : {},
    });
  },

  getRecipe(mealPlanId: string, mealIndex: number) {
    return api.get(`/recipes/${mealPlanId}/${mealIndex}`);
  },

  toggleMealConsumed(mealPlanId: string, mealIndex: number) {
    return api.patch(`/diet/meal-plan/${mealPlanId}/meal/${mealIndex}/toggle`);
  },

  getAllergenTypes() {
    return api.get('/diet/allergen-types');
  },

  getProductList(lang: string) {
    return api.get(`/diet/products?lang=${lang}`);
  },
};
