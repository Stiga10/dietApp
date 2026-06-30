import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DietController } from './diet.controller';
import { DietService } from './diet.service';
import { Allergy, AllergySchema } from '../../schemas/allergy.schema';
import { MealPlan, MealPlanSchema } from '../../schemas/meal-plan.schema';
import { User, UserSchema } from '../../schemas/user.schema';
import { Recipe, RecipeSchema } from '../../schemas/recipe.schema';
import { Product, ProductSchema } from '../../schemas/product.schema';
import { AiAgentsModule } from '../ai-agents/ai-agents.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Allergy.name, schema: AllergySchema },
      { name: MealPlan.name, schema: MealPlanSchema },
      { name: User.name, schema: UserSchema },
      { name: Recipe.name, schema: RecipeSchema },
      { name: Product.name, schema: ProductSchema },
    ]),
    AiAgentsModule,
  ],
  controllers: [DietController],
  providers: [DietService],
  exports: [DietService],
})
export class DietModule {}
