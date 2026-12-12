import React from 'react';
import { School, GraduationCap, FileText, ShieldCheck, User, Building2 } from 'lucide-react';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { YearOfStudy } from '../../types';

export interface AcademicFormData {
  fullName: string;
  collegeName: string;
  department: string;
  year: YearOfStudy;
  rollNumber: string;
  universityRollNumber?: string;
  headline: string;
  bio: string;
}

export interface AcademicErrors {
  fullName?: string;
  headline?: string;
  bio?: string;
  [key: string]: string | undefined;
}

export interface StepAcademicIdentityProps {
  formData: AcademicFormData;
  onChange: (updated: Partial<AcademicFormData>) => void;
  errors?: AcademicErrors;
}

const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Information Technology',
  'Computer Science (AI & ML)',
  'Electronics & Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Data Science & Analytics',
  'Design & Human-Computer Interaction',
  'Management & Business Systems',
  'Biotechnology Engineering',
];

const YEARS: YearOfStudy[] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Postgraduate',
];

export const StepAcademicIdentity: React.FC<StepAcademicIdentityProps> = ({
  formData,
  onChange,
  errors = {} as AcademicErrors,
}) => {
  return (
    <div className="space-y-6">
      <div className="border-b border-[#1A1F26] pb-4">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-[#2563FF]" />
          Academic & University Identity
        </h3>
        <p className="text-sm text-[#A7ADB5] mt-1">
          Specify your department, degree timeline, and academic bio to match with relevant peer teams.
        </p>
      </div>

      {/* College Verification Banner */}
      <div className="p-4 rounded-xl bg-[#090B0E] border border-[#1A1F26] flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-[#2563FF]/10 text-[#38BDF8] shrink-0 mt-0.5">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white">{formData.collegeName || 'Verified Engineering Institute'}</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-mono border border-emerald-500/20">
                <ShieldCheck className="w-3 h-3" />
                Domain Verified
              </span>
            </div>
            <p className="text-xs text-[#8E97A4] mt-0.5 font-mono">
              Roll No: {formData.rollNumber || '2101640100088'} {formData.universityRollNumber ? `• Uni: ${formData.universityRollNumber}` : ''}
            </p>
          </div>
        </div>
      </div>

      {/* Full Name & Headline */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Full Name"
          value={formData.fullName}
          onChange={(e) => onChange({ fullName: e.target.value })}
          placeholder="e.g. Assmi Singh"
          error={errors.fullName}
          required
        />

        <div>
          <label htmlFor="onboarding-year-select" className="block text-xs font-mono uppercase tracking-wider text-[#A7ADB5] mb-2">
            Degree Timeline / Year
          </label>
          <select
            id="onboarding-year-select"
            value={formData.year}
            onChange={(e) => onChange({ year: e.target.value as YearOfStudy })}
            className="w-full h-11 bg-[#0B0D10] border border-[#1A1F26] focus:border-[#2563FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] rounded-xl px-3 text-sm text-white"
          >
            {YEARS.map((y) => (
              <option key={y} value={y} className="bg-[#0B0D10] text-white">
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Department / Branch Selector */}
      <div>
        <label htmlFor="onboarding-department-select" className="block text-xs font-mono uppercase tracking-wider text-[#A7ADB5] mb-2">
          Academic Department / Branch
        </label>
        <select
          id="onboarding-department-select"
          value={formData.department}
          onChange={(e) => onChange({ department: e.target.value })}
          className="w-full h-11 bg-[#0B0D10] border border-[#1A1F26] focus:border-[#2563FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] rounded-xl px-3 text-sm text-white"
        >
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept} className="bg-[#0B0D10] text-white">
              {dept}
            </option>
          ))}
        </select>
      </div>

      {/* Professional Headline */}
      <Input
        label="Student Headline / Focus"
        value={formData.headline}
        onChange={(e) => onChange({ headline: e.target.value })}
        placeholder="e.g. Full-Stack Developer & Distributed Systems Enthusiast"
        error={errors.headline}
        helperText="A concise 1-line summary that appears on Discover and Leaderboards."
        required
      />

      {/* Academic Bio */}
      <Textarea
        label="Academic Bio & Collaboration Interests"
        value={formData.bio}
        onChange={(e) => onChange({ bio: e.target.value })}
        placeholder="Tell potential teammates about your technical interests, past coursework, projects you're excited to build, or hackathons you plan to enter..."
        rows={4}
        error={errors.bio}
        helperText="60–300 characters recommended for high AI match accuracy."
      />
    </div>
  );
};
