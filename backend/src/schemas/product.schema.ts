import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ProductDocument = Product & Document;

@Schema()
export class Product {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  nameBg: string;

  @Prop({ required: true })
  category: string; // protein, grain, vegetable, fruit, dairy, fat, spice

  @Prop({ required: true })
  caloriesPer100g: number;

  @Prop({ required: true })
  proteinPer100g: number;

  @Prop({ required: true })
  carbsPer100g: number;

  @Prop({ required: true })
  fatPer100g: number;

  @Prop({ type: [String], default: [] })
  allergens: string[]; // gluten, dairy, nuts, eggs, fish, shellfish, soy

  @Prop({ default: false })
  isVegan: boolean;

  @Prop({ default: false })
  isVegetarian: boolean;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
