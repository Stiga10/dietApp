export function calculateBMI(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return parseFloat((weightKg / (heightM * heightM)).toFixed(1));
}

export function getBMICategory(bmi: number): string {
  if (bmi < 18.5) return 'underweight';
  if (bmi < 25) return 'normal';
  if (bmi < 30) return 'overweight';
  return 'obese';
}

export function isGoalFeasible(
  currentWeight: number,
  targetWeight: number,
  deadlineWeeks: number,
): { feasible: boolean; weeklyLoss: number; message: string } {
  const totalLoss = currentWeight - targetWeight;
  const weeklyLoss = parseFloat((totalLoss / deadlineWeeks).toFixed(2));

  if (totalLoss <= 0) {
    return { feasible: true, weeklyLoss: 0, message: 'Weight gain or maintenance goal' };
  }

  if (weeklyLoss > 1) {
    return {
      feasible: false,
      weeklyLoss,
      message: `Losing ${weeklyLoss} kg/week is unhealthy. Max recommended: 1 kg/week.`,
    };
  }

  if (weeklyLoss < 0.5) {
    return { feasible: true, weeklyLoss, message: 'Very gradual — healthy pace.' };
  }

  return { feasible: true, weeklyLoss, message: 'Healthy weight loss pace.' };
}
