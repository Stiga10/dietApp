import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SeedService } from './seed.service';
import { Product, ProductSchema } from '../schemas/product.schema';
import { Recipe, RecipeSchema } from '../schemas/recipe.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: Recipe.name, schema: RecipeSchema },
    ]),
  ],
  providers: [SeedService],
})
export class SeedModule {}
