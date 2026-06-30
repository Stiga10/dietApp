import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type FoodLogDocument = FoodLog & Document;

@Schema({ _id: false })
export class LoggedMeal {
  @Prop() mealType: string;
  @Prop() description: string;
  @Prop() calories: number;
}

@Schema({ timestamps: true })
export class FoodLog {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  date: string;

  @Prop({ type: [LoggedMeal], default: [] })
  meals: LoggedMeal[];

  @Prop({ default: 0 })
  totalCalories: number;
}

export const FoodLogSchema = SchemaFactory.createForClass(FoodLog);
