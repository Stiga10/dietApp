export interface Activity {
  sportType: string;
  duration: number; // minutes
  caloriesBurned: number;
}

export interface Workout {
  id: string;
  userId: string;
  date: string;
  activities: Activity[];
  totalCaloriesBurned: number;
}

export interface DailySummary {
  id: string;
  userId: string;
  date: string;
  totalIntake: number;
  totalBurned: number;
  netCalories: number;
  score: number; // 0-100
}

export interface WeightLog {
  id: string;
  userId: string;
  date: string;
  weight: number; // kg
}
