import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../../schemas/user.schema';
import { UpdateProfileDto, UpdateNotificationsDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async getProfile(userId: string) {
    const user = await this.userModel.findById(userId).select('-password -refreshToken');
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateProfile(userId: string, updateDto: UpdateProfileDto) {
    const updateFields: Record<string, any> = {};
    for (const [key, value] of Object.entries(updateDto)) {
      if (value !== undefined) {
        updateFields[`profile.${key}`] = value;
      }
    }

    const user = await this.userModel
      .findByIdAndUpdate(userId, { $set: updateFields }, { new: true })
      .select('-password -refreshToken');

    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateNotifications(userId: string, dto: UpdateNotificationsDto) {
    const updateFields: Record<string, any> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined) {
        updateFields[`notificationPreferences.${key}`] = value;
      }
    }

    return this.userModel
      .findByIdAndUpdate(userId, { $set: updateFields }, { new: true })
      .select('-password -refreshToken');
  }

  async updateLanguage(userId: string, language: string) {
    return this.userModel
      .findByIdAndUpdate(userId, { language }, { new: true })
      .select('-password -refreshToken');
  }

  async deleteAccount(userId: string) {
    await this.userModel.findByIdAndDelete(userId);
    return { message: 'Account deleted' };
  }
}
