import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type RecipeDocument = Recipe & Document;

@Schema({ _id: false })
export class RecipeIngredient {
  @Prop({ required: true })
  productName: string;

  @Prop({ required: true })
  productNameBg: string;

  @Prop({ required: true })
  amount: string; // "150g", "1 tbsp", "2"

  @Prop({ required: true })
  grams: number; // normalized to grams for calorie calculation

  @Prop({ required: true })
  calories: number;

  @Prop({ required: true })
  protein: number;

  @Prop({ required: true })
  carbs: number;

  @Prop({ required: true })
  fat: number;
}

@Schema()
export class Recipe {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  nameBg: string;

  @Prop({ required: true, enum: ['breakfast', 'lunch', 'dinner', 'snack'] })
  mealType: string;

  @Prop({ type: [String], default: [] })
  dietTypes: string[]; // which diets this fits: keto, mediterranean, dash, low-carb, balanced

  @Prop({ type: [RecipeIngredient], default: [] })
  ingredients: RecipeIngredient[];

  @Prop({ required: true })
  totalCalories: number;

  @Prop({ required: true })
  totalProtein: number;

  @Prop({ required: true })
  totalCarbs: number;

  @Prop({ required: true })
  totalFat: number;

  @Prop({ type: [String], default: [] })
  allergens: string[]; // aggregated from ingredients

  @Prop({ default: false })
  isVegan: boolean;

  @Prop({ default: false })
  isVegetarian: boolean;

  @Prop()
  prepTime: number; // minutes

  @Prop()
  instructions: string;

  @Prop()
  instructionsBg: string;
}

export const RecipeSchema = SchemaFactory.createForClass(Recipe);
