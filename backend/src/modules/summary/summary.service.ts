import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { DailySummary, DailySummaryDocument } from '../../schemas/daily-summary.schema';
import { WeightLog, WeightLogDocument } from '../../schemas/weight-log.schema';
import { MealPlan, MealPlanDocument } from '../../schemas/meal-plan.schema';
import { Workout, WorkoutDocument } from '../../schemas/workout.schema';
import { FitnessAgent } from '../ai-agents/agents/fitness.agent';

@Injectable()
export class SummaryService {
  constructor(
    @InjectModel(DailySummary.name) private summaryModel: Model<DailySummaryDocument>,
    @InjectModel(WeightLog.name) private weightLogModel: Model<WeightLogDocument>,
    @InjectModel(MealPlan.name) private mealPlanModel: Model<MealPlanDocument>,
    @InjectModel(Workout.name) private workoutModel: Model<WorkoutDocument>,
    private fitnessAgent: FitnessAgent,
  ) {}

  async getTodaySummary(userId: string) {
    const today = new Date().toISOString().split('T')[0];
    const uid = new Types.ObjectId(userId);

    const [mealPlan, workout] = await Promise.all([
      this.mealPlanModel.findOne({ userId: uid, date: today }),
      this.workoutModel.findOne({ userId: uid, date: today }),
    ]);

    const totalIntake = (mealPlan?.meals || [])
      .filter((m: any) => m.consumed)
      .reduce((sum: number, m: any) => sum + (m.calories || 0), 0);
    const totalBurned = workout?.totalCaloriesBurned || 0;
    const netCalories = this.fitnessAgent.calculateNetCalories(totalIntake, totalBurned);
    const score = this.fitnessAgent.calculateDailyScore(netCalories, totalIntake);

    const summary = await this.summaryModel.findOneAndUpdate(
      { userId: uid, date: today },
      { totalIntake, totalBurned, netCalories, score },
      { upsert: true, new: true },
    );

    return summary;
  }

  async logWeight(userId: string, weight: number) {
    const today = new Date().toISOString().split('T')[0];
    return this.weightLogModel.findOneAndUpdate(
      { userId: new Types.ObjectId(userId), date: today },
      { weight },
      { upsert: true, new: true },
    );
  }

  async getWeightHistory(userId: string) {
    return this.weightLogModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ date: -1 })
      .limit(90);
  }

  async getSummaryHistory(userId: string) {
    return this.summaryModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ date: -1 })
      .limit(30);
  }
}
