import React from 'react';
import { Shield, User, FileText, Home, Settings, CreditCard, Camera, CheckCircle, RefreshCcw, LogOut, MessageCircle, X } from 'lucide-react';

// Renamed to AppLogo to signify it's the main app logo
export const AppLogo = ({ className = "w-12 h-12" }: { className?: string }) => (
  // Using High-Res PNG for better compatibility and "Golden" feel rendering
  <img 
    src="https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/Emblem_of_Sudan.svg/800px-Emblem_of_Sudan.svg.png" 
    alt="شعار جمهورية السودان - صقر الجديان"
    width="800" 
    height="800"
    className={`object-contain drop-shadow-md select-none ${className}`}
    onError={(e) => {
      // Fallback in case of loading error
      e.currentTarget.src = "https://upload.wikimedia.org/wikipedia/commons/a/af/Emblem_of_Sudan.svg";
    }}
  />
);

// Keep export for backward compatibility if needed, but AppLogo is preferred
export const SudanEmblem = AppLogo;

export const Icons = {
  Shield,
  User,
  FileText,
  Home,
  Settings,
  CreditCard,
  Camera,
  CheckCircle,
  Refresh: RefreshCcw,
  LogOut,
  Chat: MessageCircle,
  Close: X
};