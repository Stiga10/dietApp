import { Controller, Get, Put, Delete, Body, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { UpdateProfileDto, UpdateNotificationsDto, UpdateLanguageDto } from './dto/update-profile.dto';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('profile')
  getProfile(@Request() req: any) {
    return this.usersService.getProfile(req.user.userId);
  }

  @Put('profile')
  updateProfile(@Request() req: any, @Body() dto: UpdateProfileDto) {
    return this.usersService.updateProfile(req.user.userId, dto);
  }

  @Put('notifications')
  updateNotifications(@Request() req: any, @Body() dto: UpdateNotificationsDto) {
    return this.usersService.updateNotifications(req.user.userId, dto);
  }

  @Put('language')
  updateLanguage(@Request() req: any, @Body() dto: UpdateLanguageDto) {
    return this.usersService.updateLanguage(req.user.userId, dto.language);
  }

  @Delete('account')
  deleteAccount(@Request() req: any) {
    return this.usersService.deleteAccount(req.user.userId);
  }
}
