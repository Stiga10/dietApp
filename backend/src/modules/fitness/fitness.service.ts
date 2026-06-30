import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Workout, WorkoutDocument } from '../../schemas/workout.schema';
import { User, UserDocument } from '../../schemas/user.schema';
import { FitnessAgent } from '../ai-agents/agents/fitness.agent';
import { AddWorkoutDto } from './dto/add-workout.dto';

@Injectable()
export class FitnessService {
  constructor(
    @InjectModel(Workout.name) private workoutModel: Model<WorkoutDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private fitnessAgent: FitnessAgent,
  ) {}

  async addWorkout(userId: string, dto: AddWorkoutDto) {
    const user = await this.userModel.findById(userId);
    if (!user?.profile?.currentWeight) {
      throw new NotFoundException('Complete your profile first (weight required)');
    }

    const caloriesBurned = this.fitnessAgent.calculateCaloriesBurned(
      dto.sportType,
      dto.duration,
      user.profile.currentWeight,
    );

    const today = new Date().toISOString().split('T')[0];

    const workout = await this.workoutModel.findOneAndUpdate(
      { userId: new Types.ObjectId(userId), date: today },
      {
        $push: {
          activities: {
            sportType: dto.sportType,
            duration: dto.duration,
            caloriesBurned,
          },
        },
      },
      { upsert: true, new: true },
    );

    // Recalculate total
    const total = workout.activities.reduce((sum, a) => sum + a.caloriesBurned, 0);
    workout.totalCaloriesBurned = total;
    await workout.save();

    return workout;
  }

  async getTodayWorkout(userId: string) {
    const today = new Date().toISOString().split('T')[0];
    return this.workoutModel.findOne({
      userId: new Types.ObjectId(userId),
      date: today,
    });
  }

  async removeActivity(userId: string, activityIndex: number) {
    const today = new Date().toISOString().split('T')[0];
    const workout = await this.workoutModel.findOne({
      userId: new Types.ObjectId(userId),
      date: today,
    });

    if (!workout) throw new NotFoundException('No workout today');

    workout.activities.splice(activityIndex, 1);
    workout.totalCaloriesBurned = workout.activities.reduce((sum, a) => sum + a.caloriesBurned, 0);
    await workout.save();

    return workout;
  }

  getSupportedSports() {
    return this.fitnessAgent.getSupportedSports();
  }
}
