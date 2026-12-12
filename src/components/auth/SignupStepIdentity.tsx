import React from 'react';
import { ArrowLeft, ArrowRight, ShieldCheck, AlertCircle, Hash, GraduationCap } from 'lucide-react';
import { College, University, ValidationResult } from '../../types';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { authService } from '../../services/authService';

export interface SignupStepIdentityProps {
  college: College;
  university: University | null;
  collegeRollNumber: string;
  universityRollNumber: string;
  onChangeCollegeRoll: (val: string) => void;
  onChangeUniversityRoll: (val: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export const SignupStepIdentity: React.FC<SignupStepIdentityProps> = ({
  college,
  university,
  collegeRollNumber,
  universityRollNumber,
  onChangeCollegeRoll,
  onChangeUniversityRoll,
  onBack,
  onNext,
}) => {
  const collegeRollValidation: ValidationResult = authService.validateCollegeRollNumber(
    collegeRollNumber,
    college
  );

  const univRollValidation: ValidationResult = authService.validateUniversityRollNumber(
    universityRollNumber,
    university
  );

  const canProceed = collegeRollNumber.trim().length > 0 && collegeRollValidation.isValid && univRollValidation.isValid;

  return (
    <div className="space-y-6" id="signup-step-identity">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#11151A] border border-[#1A1F26] text-xs font-mono text-[#3B82FF] mb-2">
          <GraduationCap className="w-3.5 h-3.5" />
          <span>STEP 02: INSTITUTIONAL CREDENTIALS</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          Enter your institutional roll identifiers
        </h2>
        <p className="text-xs sm:text-sm text-[#A7ADB5] mt-1 font-light leading-relaxed">
          Verify your student identity format for <strong className="text-white">{college.shortName}</strong>. This ensures authentic collaboration across academic cohorts.
        </p>
      </div>

      <div className="space-y-4">
        {/* College Roll Number Field */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="input-college-roll" className="text-xs font-semibold uppercase font-mono tracking-wider text-[#A7ADB5]">
              {college.shortName} College Roll Number <span className="text-[#60A5FA]">*</span>
            </label>
            <span className="text-[11px] font-mono text-[#8E97A4]">
              Format: {college.rollNumberHelpText}
            </span>
          </div>

          <div className="relative">
            <Hash className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E97A4]" aria-hidden="true" />
            <input
              type="text"
              value={collegeRollNumber}
              onChange={(e) => onChangeCollegeRoll(e.target.value)}
              placeholder={`e.g. ${college.rollNumberPlaceholder}`}
              aria-invalid={collegeRollNumber.trim().length > 0 && !collegeRollValidation.isValid ? true : undefined}
              className="w-full pl-10 pr-4 py-2.5 bg-[#11151A] border border-[#1A1F26] rounded-xl text-sm font-mono text-white placeholder:text-[#8E97A4] focus:outline-none focus:border-[#2563FF] focus-visible:ring-2 focus-visible:ring-[#2563FF] transition-all"
              id="input-college-roll"
            />
          </div>

          {/* Validation Feedback */}
          {collegeRollNumber.trim().length > 0 && (
            <div className="mt-2">
              {collegeRollValidation.isValid ? (
                <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{collegeRollValidation.hint || 'Format verified for institution.'}</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-xs text-amber-400 font-mono" role="alert">
                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{collegeRollValidation.error}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* University Roll Number Field (Optional / Linked) */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="input-university-roll" className="text-xs font-semibold uppercase font-mono tracking-wider text-[#A7ADB5]">
              {university ? `${university.shortName} University Roll Number` : 'Affiliated University Roll (Optional)'}
            </label>
            <span className="text-[11px] font-mono text-[#8E97A4]">Optional</span>
          </div>

          <div className="relative">
            <GraduationCap className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E97A4]" aria-hidden="true" />
            <input
              type="text"
              value={universityRollNumber}
              onChange={(e) => onChangeUniversityRoll(e.target.value)}
              placeholder={university?.rollNumberPlaceholder ? `e.g. ${university.rollNumberPlaceholder}` : 'e.g. AKTU-210164010'}
              aria-invalid={universityRollNumber.trim().length > 0 && !univRollValidation.isValid ? true : undefined}
              className="w-full pl-10 pr-4 py-2.5 bg-[#11151A] border border-[#1A1F26] rounded-xl text-sm font-mono text-white placeholder:text-[#8E97A4] focus:outline-none focus:border-[#2563FF] focus-visible:ring-2 focus-visible:ring-[#2563FF] transition-all"
              id="input-university-roll"
            />
          </div>

          {universityRollNumber.trim().length > 0 && (
            <div className="mt-2">
              {univRollValidation.isValid ? (
                <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{univRollValidation.hint || 'University roll format verified.'}</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-xs text-amber-400 font-mono" role="alert">
                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{univRollValidation.error}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Trust & Scope Note */}
      <div className="p-4 rounded-xl bg-[#0B0D10] border border-[#1A1F26] text-xs text-[#A7ADB5] space-y-1">
        <strong className="text-white font-medium flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#3B82FF]" />
          Format-Verified Representation
        </strong>
        <p className="leading-relaxed">
          Structural format validation confirms institutional syntax. Peerly does not expose your full roll number publicly without your permission.
        </p>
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
          Change College
        </Button>

        <Button
          variant="primary"
          size="md"
          disabled={!canProceed}
          onClick={onNext}
          icon={<ArrowRight className="w-4 h-4" />}
          iconPosition="right"
          id="btn-next-step-2"
        >
          Proceed to Account Setup
        </Button>
      </div>
    </div>
  );
};
