import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type DailySummaryDocument = DailySummary & Document;

@Schema({ timestamps: true })
export class DailySummary {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  date: string;

  @Prop({ default: 0 })
  totalIntake: number;

  @Prop({ default: 0 })
  totalBurned: number;

  @Prop({ default: 0 })
  netCalories: number;

  @Prop({ default: 0 })
  score: number; // 0-100
}

export const DailySummarySchema = SchemaFactory.createForClass(DailySummary);
