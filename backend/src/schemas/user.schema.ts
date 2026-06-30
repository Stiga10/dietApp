import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ _id: false })
export class UserProfile {
  @Prop()
  age: number;

  @Prop({ enum: ['male', 'female'] })
  gender: string;

  @Prop()
  height: number;

  @Prop()
  currentWeight: number;

  @Prop()
  targetWeight: number;

  @Prop()
  goalDeadline: Date;

  @Prop({ enum: ['keto', 'mediterranean', 'dash', 'low-carb', 'balanced'] })
  dietType: string;
}

@Schema({ _id: false })
export class NotificationPreferences {
  @Prop({ default: true })
  inApp: boolean;

  @Prop({ default: true })
  email: boolean;

  @Prop({ default: false })
  push: boolean;
}

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop()
  password: string;

  @Prop({ enum: ['email', 'google', 'facebook', 'apple'], default: 'email' })
  authProvider: string;

  @Prop()
  socialId: string;

  @Prop({ type: UserProfile, default: {} })
  profile: UserProfile;

  @Prop({ type: NotificationPreferences, default: {} })
  notificationPreferences: NotificationPreferences;

  @Prop({ enum: ['bg', 'en'], default: 'bg' })
  language: string;

  @Prop()
  refreshToken: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
