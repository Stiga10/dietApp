import { IsOptional, IsNumber, IsString, IsEnum, IsBoolean } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional() @IsNumber() age?: number;
  @IsOptional() @IsEnum(['male', 'female']) gender?: string;
  @IsOptional() @IsNumber() height?: number;
  @IsOptional() @IsNumber() currentWeight?: number;
  @IsOptional() @IsNumber() targetWeight?: number;
  @IsOptional() @IsString() goalDeadline?: string;
  @IsOptional() @IsEnum(['keto', 'mediterranean', 'dash', 'low-carb', 'balanced']) dietType?: string;
}

export class UpdateNotificationsDto {
  @IsOptional() @IsBoolean() inApp?: boolean;
  @IsOptional() @IsBoolean() email?: boolean;
  @IsOptional() @IsBoolean() push?: boolean;
}

export class UpdateLanguageDto {
  @IsEnum(['bg', 'en'])
  language: string;
}
