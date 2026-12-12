import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, User, Mail, Lock, Eye, EyeOff, ShieldCheck, AlertCircle } from 'lucide-react';
import { College } from '../../types';
import { Button } from '../ui/Button';
import { authService } from '../../services/authService';

export interface SignupStepAccountProps {
  college: College;
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  onChangeFullName: (val: string) => void;
  onChangeEmail: (val: string) => void;
  onChangePassword: (val: string) => void;
  onChangeConfirmPassword: (val: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export const SignupStepAccount: React.FC<SignupStepAccountProps> = ({
  college,
  fullName,
  email,
  password,
  confirmPassword,
  onChangeFullName,
  onChangeEmail,
  onChangePassword,
  onChangeConfirmPassword,
  onBack,
  onNext,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const nameValidation = authService.validateFullName(fullName);
  const emailValidation = authService.validateEmail(email, college);
  const passwordValidation = authService.validatePassword(password);
  const passwordsMatch = password.length > 0 && password === confirmPassword;

  const canProceed = 
    nameValidation.isValid && 
    emailValidation.isValid && 
    passwordValidation.isValid && 
    passwordsMatch;

  return (
    <div className="space-y-6" id="signup-step-account">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#11151A] border border-[#1A1F26] text-xs font-mono text-[#3B82FF] mb-2">
          <User className="w-3.5 h-3.5" />
          <span>STEP 03: ACCOUNT CREDENTIALS</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          Create your account access credentials
        </h2>
        <p className="text-xs sm:text-sm text-[#A7ADB5] mt-1 font-light leading-relaxed">
          Provide your profile name and login credentials. You can use your student email or personal email address.
        </p>
      </div>

      <div className="space-y-4">
        {/* Full Name */}
        <div>
          <label htmlFor="input-full-name" className="block text-xs font-semibold uppercase font-mono tracking-wider text-[#A7ADB5] mb-1.5">
            Full Name <span className="text-[#60A5FA]">*</span>
          </label>
          <div className="relative">
            <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E97A4]" aria-hidden="true" />
            <input
              type="text"
              value={fullName}
              onChange={(e) => onChangeFullName(e.target.value)}
              placeholder="e.g. Aarav Sharma"
              aria-invalid={fullName.trim().length > 0 && !nameValidation.isValid ? true : undefined}
              className="w-full pl-10 pr-4 py-2.5 bg-[#11151A] border border-[#1A1F26] rounded-xl text-sm text-white placeholder:text-[#8E97A4] focus:outline-none focus:border-[#2563FF] focus-visible:ring-2 focus-visible:ring-[#2563FF] transition-all"
              id="input-full-name"
            />
          </div>
          {fullName.trim().length > 0 && !nameValidation.isValid && (
            <p className="text-xs text-amber-400 font-mono mt-1.5 flex items-center gap-1" role="alert">
              <AlertCircle className="w-3 h-3" aria-hidden="true" />
              {nameValidation.error}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="input-email" className="text-xs font-semibold uppercase font-mono tracking-wider text-[#A7ADB5]">
              Student Email <span className="text-[#60A5FA]">*</span>
            </label>
            {college.emailDomain && (
              <span className="text-[11px] font-mono text-[#60A5FA]">
                Recommended: @{college.emailDomain}
              </span>
            )}
          </div>
          <div className="relative">
            <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E97A4]" aria-hidden="true" />
            <input
              type="email"
              value={email}
              onChange={(e) => onChangeEmail(e.target.value)}
              placeholder="student@example.com / edu"
              aria-invalid={email.trim().length > 0 && !emailValidation.isValid ? true : undefined}
              className="w-full pl-10 pr-4 py-2.5 bg-[#11151A] border border-[#1A1F26] rounded-xl text-sm text-white placeholder:text-[#8E97A4] focus:outline-none focus:border-[#2563FF] focus-visible:ring-2 focus-visible:ring-[#2563FF] transition-all"
              id="input-email"
            />
          </div>
          {email.trim().length > 0 && (
            <div className="mt-1.5">
              {emailValidation.isValid ? (
                <p className="text-xs text-emerald-400 font-mono flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                  {emailValidation.hint}
                </p>
              ) : (
                <p className="text-xs text-amber-400 font-mono flex items-center gap-1" role="alert">
                  <AlertCircle className="w-3 h-3" aria-hidden="true" />
                  {emailValidation.error}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Password */}
        <div>
          <label htmlFor="input-password" className="block text-xs font-semibold uppercase font-mono tracking-wider text-[#A7ADB5] mb-1.5">
            Create Password <span className="text-[#60A5FA]">*</span>
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E97A4]" aria-hidden="true" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => onChangePassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full pl-10 pr-10 py-2.5 bg-[#11151A] border border-[#1A1F26] rounded-xl text-sm text-white placeholder:text-[#8E97A4] focus:outline-none focus:border-[#2563FF] focus-visible:ring-2 focus-visible:ring-[#2563FF] transition-all"
              id="input-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8E97A4] hover:text-white transition-colors cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div>
          <label htmlFor="input-confirm-password" className="block text-xs font-semibold uppercase font-mono tracking-wider text-[#A7ADB5] mb-1.5">
            Confirm Password <span className="text-[#60A5FA]">*</span>
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E97A4]" aria-hidden="true" />
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => onChangeConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              aria-invalid={confirmPassword.length > 0 && !passwordsMatch ? true : undefined}
              className="w-full pl-10 pr-10 py-2.5 bg-[#11151A] border border-[#1A1F26] rounded-xl text-sm text-white placeholder:text-[#8E97A4] focus:outline-none focus:border-[#2563FF] focus-visible:ring-2 focus-visible:ring-[#2563FF] transition-all"
              id="input-confirm-password"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8E97A4] hover:text-white transition-colors cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]"
              aria-label={showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'}
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
            </button>
          </div>
          {confirmPassword.length > 0 && !passwordsMatch && (
            <p className="text-xs text-amber-400 font-mono mt-1.5 flex items-center gap-1" role="alert">
              <AlertCircle className="w-3 h-3" aria-hidden="true" />
              Passwords do not match.
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="pt-4 flex items-center justify-between">
        <Button
          variant="ghost"
          size="md"
          onClick={onBack}
          icon={<ArrowLeft className="w-4 h-4" />}
          iconPosition="left"
        >
          Back to Roll ID
        </Button>

        <Button
          variant="primary"
          size="md"
          disabled={!canProceed}
          onClick={onNext}
          icon={<ArrowRight className="w-4 h-4" />}
          iconPosition="right"
          id="btn-next-step-3"
        >
          Review Student Identity
        </Button>
      </div>
    </div>
  );
};
