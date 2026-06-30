import { Controller, Get, Param, UseGuards, Request } from '@nestjs/common';
import { RecipesService } from './recipes.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';

@Controller('recipes')
@UseGuards(JwtAuthGuard)
export class RecipesController {
  constructor(private recipesService: RecipesService) {}

  @Get(':mealPlanId/:mealIndex')
  getRecipe(
    @Request() req: any,
    @Param('mealPlanId') mealPlanId: string,
    @Param('mealIndex') mealIndex: string,
  ) {
    return this.recipesService.getRecipeFromMealPlan(
      req.user.userId,
      mealPlanId,
      parseInt(mealIndex),
    );
  }
}
