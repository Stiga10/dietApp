import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SummaryController } from './summary.controller';
import { SummaryService } from './summary.service';
import { DailySummary, DailySummarySchema } from '../../schemas/daily-summary.schema';
import { WeightLog, WeightLogSchema } from '../../schemas/weight-log.schema';
import { MealPlan, MealPlanSchema } from '../../schemas/meal-plan.schema';
import { Workout, WorkoutSchema } from '../../schemas/workout.schema';
import { AiAgentsModule } from '../ai-agents/ai-agents.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: DailySummary.name, schema: DailySummarySchema },
      { name: WeightLog.name, schema: WeightLogSchema },
      { name: MealPlan.name, schema: MealPlanSchema },
      { name: Workout.name, schema: WorkoutSchema },
    ]),
    AiAgentsModule,
  ],
  controllers: [SummaryController],
  providers: [SummaryService],
})
export class SummaryModule {}
