import React from 'react';
import { LoginPage } from './LoginPage';
import { SignupPage } from './SignupPage';
import { AppRoute } from '../types';

export interface AuthPageProps {
  mode: 'login' | 'signup';
  onNavigate: (path: AppRoute) => void;
}

export const AuthPages: React.FC<AuthPageProps> = ({ mode, onNavigate }) => {
  if (mode === 'signup') {
    return <SignupPage onNavigate={onNavigate} />;
  }

  return <LoginPage onNavigate={onNavigate} />;
};

export { LoginPage, SignupPage };
