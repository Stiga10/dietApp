import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FitnessController } from './fitness.controller';
import { FitnessService } from './fitness.service';
import { Workout, WorkoutSchema } from '../../schemas/workout.schema';
import { User, UserSchema } from '../../schemas/user.schema';
import { AiAgentsModule } from '../ai-agents/ai-agents.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Workout.name, schema: WorkoutSchema },
      { name: User.name, schema: UserSchema },
    ]),
    AiAgentsModule,
  ],
  controllers: [FitnessController],
  providers: [FitnessService],
  exports: [FitnessService],
})
export class FitnessModule {}
