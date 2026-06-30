import { IsNumber, Min } from 'class-validator';

export class LogWeightDto {
  @IsNumber()
  @Min(20)
  weight: number;
}
