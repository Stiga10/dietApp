import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';

export interface DietRecommendation {
  dietType: string;
  reasoning: string;
  dailyCalories: number;
  macroSplit: { protein: number; carbs: number; fat: number };
}

@Injectable()
export class DieticianAgent {
  private client: Anthropic | null = null;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('ANTHROPIC_API_KEY');
    if (apiKey) {
      this.client = new Anthropic({ apiKey });
    }
  }

  async recommendDiet(profile: {
    age: number;
    gender: string;
    height: number;
    currentWeight: number;
    targetWeight: number;
    allergens: string[];
    dislikedFoods: string[];
  }): Promise<DietRecommendation> {
    if (!this.client) {
      return this.getMockRecommendation(profile);
    }

    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `You are a professional dietician AI agent. Based on the following user profile, recommend the best diet type and daily caloric intake.

User Profile:
- Age: ${profile.age}
- Gender: ${profile.gender}
- Height: ${profile.height} cm
- Current Weight: ${profile.currentWeight} kg
- Target Weight: ${profile.targetWeight} kg
- Allergies: ${profile.allergens.join(', ') || 'None'}
- Disliked Foods: ${profile.dislikedFoods.join(', ') || 'None'}

Respond ONLY with valid JSON in this exact format:
{
  "dietType": "mediterranean|keto|dash|low-carb|balanced",
  "reasoning": "Brief explanation why this diet was chosen",
  "dailyCalories": 1800,
  "macroSplit": { "protein": 30, "carbs": 40, "fat": 30 }
}

The macroSplit values are percentages that must sum to 100.`,
        },
      ],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse diet recommendation');
    }
    return JSON.parse(jsonMatch[0]);
  }

  private getMockRecommendation(profile: {
    currentWeight: number;
    targetWeight: number;
  }): DietRecommendation {
    const needsLoss = profile.currentWeight > profile.targetWeight;
    return {
      dietType: needsLoss ? 'mediterranean' : 'balanced',
      reasoning: needsLoss
        ? 'Mediterranean diet is ideal for gradual, healthy weight loss with balanced nutrition.'
        : 'A balanced diet maintains your current healthy weight with varied nutrition.',
      dailyCalories: needsLoss ? 1600 : 2000,
      macroSplit: { protein: 30, carbs: 40, fat: 30 },
    };
  }
}
