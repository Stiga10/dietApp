import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AllergyDocument = Allergy & Document;

@Schema({ timestamps: true })
export class Allergy {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: [String], default: [] })
  allergens: string[];

  @Prop({ type: [String], default: [] })
  dislikedFoods: string[];
}

export const AllergySchema = SchemaFactory.createForClass(Allergy);
