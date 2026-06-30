import { Injectable } from '@nestjs/common';

// MET values (Metabolic Equivalent of Task)
// Calories burned = MET × weight(kg) × duration(hours)
const MET_VALUES: Record<string, number> = {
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

@Injectable()
export class FitnessAgent {
  calculateCaloriesBurned(sportType: string, durationMinutes: number, weightKg: number): number {
    const met = MET_VALUES[sportType.toLowerCase()] || 5.0;
    const durationHours = durationMinutes / 60;
    return Math.round(met * weightKg * durationHours);
  }

  calculateNetCalories(totalIntake: number, totalBurned: number): number {
    return totalIntake - totalBurned;
  }

  calculateDailyScore(netCalories: number, targetCalories: number): number {
    if (targetCalories <= 0) return 50;

    const ratio = netCalories / targetCalories;
    // Perfect score when net = target (ratio = 1.0)
    // Score drops as you deviate
    const deviation = Math.abs(1 - ratio);
    const score = Math.max(0, Math.round(100 - deviation * 100));
    return Math.min(100, score);
  }

  getSupportedSports(): string[] {
    return Object.keys(MET_VALUES);
  }
}
