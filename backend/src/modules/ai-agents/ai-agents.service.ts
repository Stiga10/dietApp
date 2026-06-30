import { Injectable } from '@nestjs/common';
import { DieticianAgent, DietRecommendation } from './agents/dietician.agent';
import { CulinaryAgent, GeneratedMealPlan } from './agents/culinary.agent';

@Injectable()
export class AiAgentsService {
  constructor(
    private dieticianAgent: DieticianAgent,
    private culinaryAgent: CulinaryAgent,
  ) {}

  async getDietRecommendation(profile: {
    age: number;
    gender: string;
    height: number;
    currentWeight: number;
    targetWeight: number;
    allergens: string[];
    dislikedFoods: string[];
  }): Promise<DietRecommendation> {
    return this.dieticianAgent.recommendDiet(profile);
  }

  async generateMealPlan(params: {
    dietType: string;
    dailyCalories: number;
    macroSplit: { protein: number; carbs: number; fat: number };
    allergens: string[];
    dislikedFoods: string[];
    language: string;
  }): Promise<GeneratedMealPlan> {
    return this.culinaryAgent.generateMealPlan(params);
  }
}
