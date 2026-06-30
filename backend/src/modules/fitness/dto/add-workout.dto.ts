import { IsString, IsNumber, Min } from 'class-validator';

export class AddWorkoutDto {
  @IsString()
  sportType: string;

  @IsNumber()
  @Min(1)
  duration: number; // minutes
}
