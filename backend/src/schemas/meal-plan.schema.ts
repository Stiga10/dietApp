import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type MealPlanDocument = MealPlan & Document;

@Schema({ _id: false })
export class Macros {
  @Prop() protein: number;
  @Prop() carbs: number;
  @Prop() fat: number;
}

@Schema({ _id: false })
export class Ingredient {
  @Prop() name: string;
  @Prop() amount: string;
  @Prop() calories: number;
}

@Schema({ _id: false })
export class Meal {
  @Prop() recipeName: string;
  @Prop({ enum: ['breakfast', 'lunch', 'dinner', 'snack'] })
  mealType: string;
  @Prop({ type: [Ingredient], default: [] })
  ingredients: Ingredient[];
  @Prop() calories: number;
  @Prop({ type: Macros })
  macros: Macros;
  @Prop() imageUrl: string;
  @Prop({ default: false })
  consumed: boolean;
}

@Schema({ timestamps: true })
export class MealPlan {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  date: string;

  @Prop({ enum: ['keto', 'mediterranean', 'dash', 'low-carb', 'balanced'] })
  dietType: string;

  @Prop({ type: [Meal], default: [] })
  meals: Meal[];

  @Prop() totalCalories: number;

  @Prop({ type: Macros })
  totalMacros: Macros;
}

export const MealPlanSchema = SchemaFactory.createForClass(MealPlan);
