import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { SummaryService } from './summary.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { LogWeightDto } from './dto/log-weight.dto';

@Controller('summary')
@UseGuards(JwtAuthGuard)
export class SummaryController {
  constructor(private summaryService: SummaryService) {}

  @Get('today')
  getTodaySummary(@Request() req: any) {
    return this.summaryService.getTodaySummary(req.user.userId);
  }

  @Get('history')
  getSummaryHistory(@Request() req: any) {
    return this.summaryService.getSummaryHistory(req.user.userId);
  }

  @Post('weight')
  logWeight(@Request() req: any, @Body() dto: LogWeightDto) {
    return this.summaryService.logWeight(req.user.userId, dto.weight);
  }

  @Get('weight')
  getWeightHistory(@Request() req: any) {
    return this.summaryService.getWeightHistory(req.user.userId);
  }
}
