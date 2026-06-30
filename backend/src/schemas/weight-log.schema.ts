import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type WeightLogDocument = WeightLog & Document;

@Schema({ timestamps: true })
export class WeightLog {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  date: string;

  @Prop({ required: true })
  weight: number;
}

export const WeightLogSchema = SchemaFactory.createForClass(WeightLog);
