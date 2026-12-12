import React from 'react';
import { ArrowLeft, CheckCircle2, ShieldCheck, School, GraduationCap, Mail, User, Hash, Edit3 } from 'lucide-react';
import { College, University } from '../../types';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';

export interface SignupStepReviewProps {
  college: College;
  university: University | null;
  fullName: string;
  email: string;
  collegeRollNumber: string;
  universityRollNumber: string;
  isLoading: boolean;
  onEditStep: (step: number) => void;
  onBack: () => void;
  onSubmit: () => void;
}

export const SignupStepReview: React.FC<SignupStepReviewProps> = ({
  college,
  university,
  fullName,
  email,
  collegeRollNumber,
  universityRollNumber,
  isLoading,
  onEditStep,
  onBack,
  onSubmit,
}) => {
  const avatarSeed = fullName.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="space-y-6" id="signup-step-review">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#11151A] border border-[#1A1F26] text-xs font-mono text-[#3B82FF] mb-2">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>STEP 04: IDENTITY VERIFICATION SUMMARY</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          Review your Peerly student identity
        </h2>
        <p className="text-xs sm:text-sm text-[#A7ADB5] mt-1 font-light leading-relaxed">
          Please confirm your institutional association before account creation. You can edit any details below.
        </p>
      </div>

      {/* Identity Card Summary */}
      <div className="p-6 rounded-2xl bg-[#11151A] border border-[#1A1F26] space-y-5">
        
        {/* Header with Avatar Preview */}
        <div className="flex items-center justify-between pb-4 border-b border-[#1A1F26]">
          <div className="flex items-center gap-3.5">
            <Avatar name={fullName} seed={avatarSeed} size="lg" status="online" />
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-white text-base">{fullName}</h4>
                <Badge variant="blue" size="sm">Verified Format</Badge>
              </div>
              <p className="text-xs font-mono text-[#3B82FF] mt-0.5">{email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onEditStep(3)}
            className="flex items-center gap-1 text-xs font-mono text-[#A7ADB5] hover:text-white transition-colors cursor-pointer"
            title="Edit account details"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Edit</span>
          </button>
        </div>

        {/* Detailed Attribute Breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          
          {/* College */}
          <div className="p-3.5 rounded-xl bg-[#0B0D10] border border-[#1A1F26] space-y-1">
            <div className="flex items-center justify-between text-[#8E97A4] font-mono text-[11px]">
              <span className="flex items-center gap-1.5">
                <School className="w-3.5 h-3.5 text-[#3B82FF]" />
                CAMPUS INSTITUTION
              </span>
              <button
                type="button"
                onClick={() => onEditStep(1)}
                className="text-[#3B82FF] hover:underline cursor-pointer"
              >
                Change
              </button>
            </div>
            <p className="font-bold text-white text-sm">{college.name}</p>
            <p className="text-[#A7ADB5] text-[11px] font-mono">{college.city}, {college.state}</p>
          </div>

          {/* University Mapping */}
          <div className="p-3.5 rounded-xl bg-[#0B0D10] border border-[#1A1F26] space-y-1">
            <div className="text-[#8E97A4] font-mono text-[11px] flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-[#3B82FF]" />
              AFFILIATED UNIVERSITY
            </div>
            <p className="font-bold text-white text-sm">
              {university ? university.name : 'Autonomous Institution'}
            </p>
            <p className="text-[#A7ADB5] text-[11px] font-mono">
              {university ? `State: ${university.state}` : 'Direct University Charter'}
            </p>
          </div>

          {/* College Roll Number */}
          <div className="p-3.5 rounded-xl bg-[#0B0D10] border border-[#1A1F26] space-y-1">
            <div className="flex items-center justify-between text-[#8E97A4] font-mono text-[11px]">
              <span className="flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5 text-[#3B82FF]" />
                COLLEGE ROLL NUMBER
              </span>
              <button
                type="button"
                onClick={() => onEditStep(2)}
                className="text-[#3B82FF] hover:underline cursor-pointer"
              >
                Edit
              </button>
            </div>
            <p className="font-mono font-bold text-white text-sm tracking-wide">{collegeRollNumber}</p>
            <span className="text-[10px] font-mono text-emerald-400">✓ Structural format valid</span>
          </div>

          {/* University Roll Number */}
          <div className="p-3.5 rounded-xl bg-[#0B0D10] border border-[#1A1F26] space-y-1">
            <div className="text-[#8E97A4] font-mono text-[11px] flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-[#3B82FF]" />
              UNIVERSITY IDENTIFIER
            </div>
            <p className="font-mono font-bold text-white text-sm tracking-wide">
              {universityRollNumber || 'Not specified (optional)'}
            </p>
            <span className="text-[10px] font-mono text-[#A7ADB5]">Linked to university cohort</span>
          </div>

        </div>

        {/* Restriction & Privacy Notice */}
        <div className="p-3.5 rounded-xl bg-[#0B0D10] border border-[#1A1F26] text-xs text-[#A7ADB5] flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            By creating your account, you join the verified <strong className="text-white">{college.shortName}</strong> network. Peerly keeps all passwords safely hashed and never displays full roll numbers publicly.
          </p>
        </div>

      </div>

      {/* Actions */}
      <div className="pt-4 flex items-center justify-between">
        <Button
          variant="ghost"
          size="md"
          disabled={isLoading}
          onClick={onBack}
          icon={<ArrowLeft className="w-4 h-4" />}
          iconPosition="left"
        >
          Back to Credentials
        </Button>

        <Button
          variant="primary"
          size="lg"
          isLoading={isLoading}
          onClick={onSubmit}
          className="shadow-lg shadow-[#2563FF]/30"
          id="btn-submit-signup"
        >
          Create Peerly Account
        </Button>
      </div>
    </div>
  );
};
