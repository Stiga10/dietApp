import { IsArray, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class SetPreferencesDto {
  @IsArray()
  @IsString({ each: true })
  allergens: string[];

  @IsArray()
  @IsString({ each: true })
  dislikedFoods: string[];
}

export class GenerateWeekDto {
  @IsOptional()
  @IsInt()
  @Min(500)
  maxDailyCalories?: number;

  @IsOptional()
  @IsString()
  weekStart?: string;
}
