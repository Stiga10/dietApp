import { Controller, Get, Post, Patch, Body, Query, Param, UseGuards, Request } from '@nestjs/common';
import { DietService } from './diet.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { SetPreferencesDto, GenerateWeekDto } from './dto/preferences.dto';

@Controller('diet')
@UseGuards(JwtAuthGuard)
export class DietController {
  constructor(private dietService: DietService) {}

  @Post('preferences')
  setPreferences(@Request() req: any, @Body() dto: SetPreferencesDto) {
    return this.dietService.setPreferences(req.user.userId, dto);
  }

  @Get('preferences')
  getPreferences(@Request() req: any) {
    return this.dietService.getPreferences(req.user.userId);
  }

  @Get('allergen-types')
  getAllergenTypes() {
    return this.dietService.getAllergenTypes();
  }

  @Get('products')
  getProductList(@Request() req: any, @Query('lang') lang?: string) {
    return this.dietService.getProductList(lang || 'bg');
  }

  @Post('generate')
  generateMealPlan(@Request() req: any) {
    return this.dietService.generateMealPlan(req.user.userId);
  }

  @Get('meal-plan')
  getTodayMealPlan(@Request() req: any) {
    return this.dietService.getTodayMealPlan(req.user.userId);
  }

  @Get('meal-plan/date')
  getMealPlanByDate(@Request() req: any, @Query('date') date: string) {
    return this.dietService.getMealPlanByDate(req.user.userId, date);
  }

  @Post('generate-week')
  generateWeeklyMealPlan(@Request() req: any, @Body() dto: GenerateWeekDto) {
    return this.dietService.generateWeeklyMealPlan(req.user.userId, dto.maxDailyCalories, dto.weekStart);
  }

  @Get('meal-plan/week')
  getWeekMealPlans(@Request() req: any, @Query('weekStart') weekStart?: string) {
    return this.dietService.getWeekMealPlans(req.user.userId, weekStart);
  }

  @Patch('meal-plan/:id/meal/:index/toggle')
  toggleMealConsumed(
    @Request() req: any,
    @Param('id') id: string,
    @Param('index') index: string,
  ) {
    return this.dietService.toggleMealConsumed(req.user.userId, id, parseInt(index, 10));
  }
}
