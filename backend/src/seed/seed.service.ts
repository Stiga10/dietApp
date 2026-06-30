import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from '../schemas/product.schema';
import { Recipe, RecipeDocument } from '../schemas/recipe.schema';
import { PRODUCTS } from './products.data';
import { RECIPES } from './recipes.data';

@Injectable()
export class SeedService implements OnModuleInit {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(Recipe.name) private recipeModel: Model<RecipeDocument>,
  ) {}

  async onModuleInit() {
    await this.seedProducts();
    await this.seedRecipes();
  }

  private async seedProducts() {
    const existing = await this.productModel.find({}, { name: 1 }).lean();
    const existingNames = new Set(existing.map((p) => p.name));
    const missing = PRODUCTS.filter((p) => !existingNames.has(p.name));

    if (missing.length === 0) return;

    await this.productModel.insertMany(missing);
    console.log(`Seeded ${missing.length} new products (total: ${existing.length + missing.length})`);
  }

  private async seedRecipes() {
    const existing = await this.recipeModel.find({}, { name: 1 }).lean();
    const existingNames = new Set(existing.map((r) => r.name));
    const missing = RECIPES.filter((r) => !existingNames.has(r.name));

    if (missing.length === 0) return;

    await this.recipeModel.insertMany(missing);
    console.log(`Seeded ${missing.length} new recipes (total: ${existing.length + missing.length})`);
  }
}
