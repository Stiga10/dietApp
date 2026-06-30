import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { MealPlan, MealPlanDocument } from '../../schemas/meal-plan.schema';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RecipesService {
  constructor(
    @InjectModel(MealPlan.name) private mealPlanModel: Model<MealPlanDocument>,
    private configService: ConfigService,
  ) {}

  async getRecipeFromMealPlan(userId: string, mealPlanId: string, mealIndex: number) {
    const mealPlan = await this.mealPlanModel.findOne({
      _id: mealPlanId,
      userId: new Types.ObjectId(userId),
    });

    if (!mealPlan) throw new NotFoundException('Meal plan not found');
    if (!mealPlan.meals[mealIndex]) throw new NotFoundException('Meal not found');

    const meal = mealPlan.meals[mealIndex];

    // Build Unsplash image URL
    const unsplashKey = this.configService.get<string>('UNSPLASH_ACCESS_KEY');
    let imageUrl = '';
    if (unsplashKey) {
      imageUrl = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(meal.recipeName + ' food')}&per_page=1&client_id=${unsplashKey}`;
    }

    return {
      ...meal,
      mealPlanId,
      mealIndex,
      imageSearchUrl: imageUrl,
    };
  }
}
