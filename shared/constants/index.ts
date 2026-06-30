// MET values for common activities (Metabolic Equivalent of Task)
// Calories burned = MET × weight(kg) × duration(hours)
export const ACTIVITY_MET_VALUES: Record<string, number> = {
  walking: 3.5,
  running: 9.8,
  cycling: 7.5,
  swimming: 8.0,
  yoga: 2.5,
  weightlifting: 6.0,
  hiit: 8.0,
  dancing: 5.0,
  hiking: 6.0,
  basketball: 6.5,
  football: 7.0,
  tennis: 7.3,
  boxing: 12.8,
  jump_rope: 12.3,
  pilates: 3.0,
  stretching: 2.3,
};

export const DIET_TYPES = ['keto', 'mediterranean', 'dash', 'low-carb', 'balanced'] as const;

export const SUPPORTED_LANGUAGES = ['bg', 'en'] as const;

export const AUTH_PROVIDERS = ['email', 'google', 'facebook', 'apple'] as const;

// Healthy weight loss: 0.5-1 kg per week
export const MIN_WEEKLY_WEIGHT_LOSS_KG = 0.5;
export const MAX_WEEKLY_WEIGHT_LOSS_KG = 1.0;
