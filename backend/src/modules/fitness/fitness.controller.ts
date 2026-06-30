import { Controller, Get, Post, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { FitnessService } from './fitness.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { AddWorkoutDto } from './dto/add-workout.dto';

@Controller('fitness')
export class FitnessController {
  constructor(private fitnessService: FitnessService) {}

  @Post('workout')
  @UseGuards(JwtAuthGuard)
  addWorkout(@Request() req: any, @Body() dto: AddWorkoutDto) {
    return this.fitnessService.addWorkout(req.user.userId, dto);
  }

  @Get('today')
  @UseGuards(JwtAuthGuard)
  getTodayWorkout(@Request() req: any) {
    return this.fitnessService.getTodayWorkout(req.user.userId);
  }

  @Delete('activity/:index')
  @UseGuards(JwtAuthGuard)
  removeActivity(@Request() req: any, @Param('index') index: string) {
    return this.fitnessService.removeActivity(req.user.userId, parseInt(index));
  }

  @Get('sports')
  getSupportedSports() {
    return this.fitnessService.getSupportedSports();
  }
}
