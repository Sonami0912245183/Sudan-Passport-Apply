export enum AppView {
  SPLASH = 'SPLASH',
  ONBOARDING = 'ONBOARDING',
  LOGIN = 'LOGIN',
  OTP = 'OTP',
  DASHBOARD = 'DASHBOARD',
  APPLY_START = 'APPLY_START',
  APPLY_DATA = 'APPLY_DATA',
  APPLY_PHOTO = 'APPLY_PHOTO',
  APPLY_PAYMENT = 'APPLY_PAYMENT',
  SUCCESS = 'SUCCESS',
  SUPPORT = 'SUPPORT'
}

export interface User {
  id: string;
  name: string;
  nin: string;
  passportNumber?: string;
  phone: string;
  avatarUrl?: string;
  isDarkMode?: boolean;
}

export interface Application {
  id: string;
  type: 'NEW' | 'RENEWAL';
  status: 'PENDING' | 'PROCESSING' | 'READY' | 'DELIVERED';
  date: string;
  trackingId: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}