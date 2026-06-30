export interface UserProfile {
  age: number;
  gender: 'male' | 'female';
  height: number; // cm
  currentWeight: number; // kg
  targetWeight: number; // kg
  goalDeadline: string; // ISO date
  dietType?: 'keto' | 'mediterranean' | 'dash' | 'low-carb' | 'balanced';
}

export interface NotificationPreferences {
  inApp: boolean;
  email: boolean;
  push: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  profile: UserProfile;
  notificationPreferences: NotificationPreferences;
  language: 'bg' | 'en';
  authProvider: 'email' | 'google' | 'facebook' | 'apple';
  createdAt: string;
  updatedAt: string;
}
