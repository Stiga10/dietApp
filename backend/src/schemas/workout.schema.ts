import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type WorkoutDocument = Workout & Document;

@Schema({ _id: false })
export class Activity {
  @Prop({ required: true }) sportType: string;
  @Prop({ required: true }) duration: number; // minutes
  @Prop({ required: true }) caloriesBurned: number;
}

@Schema({ timestamps: true })
export class Workout {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  date: string;

  @Prop({ type: [Activity], default: [] })
  activities: Activity[];

  @Prop({ default: 0 })
  totalCaloriesBurned: number;
}

export const WorkoutSchema = SchemaFactory.createForClass(Workout);
