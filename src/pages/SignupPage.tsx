import React, { useState, useEffect } from 'react';
import { ArrowLeft, ShieldCheck, Cpu, Users2, Sparkles, CheckCircle2 } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Container } from '../components/ui/Container';
import { Section } from '../components/ui/Section';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { AuthProgressIndicator } from '../components/auth/AuthProgressIndicator';
import { SignupStepInstitution } from '../components/auth/SignupStepInstitution';
import { SignupStepIdentity } from '../components/auth/SignupStepIdentity';
import { SignupStepAccount } from '../components/auth/SignupStepAccount';
import { SignupStepReview } from '../components/auth/SignupStepReview';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import { College, University, AppRoute } from '../types';

export interface SignupPageProps {
  onNavigate: (path: AppRoute) => void;
}

export const SignupPage: React.FC<SignupPageProps> = ({ onNavigate }) => {
  const { signup, isLoading, error, clearError } = useAuth();
  const shouldReduceMotion = useReducedMotion();

  const [colleges, setColleges] = useState<College[]>([]);
  const [universities, setUniversities] = useState<University[]>([]);
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Form State
  const [selectedCollegeId, setSelectedCollegeId] = useState<string>('college-psit');
  const [collegeRollNumber, setCollegeRollNumber] = useState<string>('');
  const [universityRollNumber, setUniversityRollNumber] = useState<string>('');
  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');

  useEffect(() => {
    const loadInstitutions = async () => {
      const colList = await authService.getParticipatingColleges();
      const univList = await authService.getUniversity('univ-aktu');
      setColleges(colList);
      if (colList.length > 0) {
        setSelectedCollegeId(colList[0].id);
      }
    };
    loadInstitutions();
  }, []);

  const selectedCollege = colleges.find((c) => c.id === selectedCollegeId) || colleges[0];
  const [selectedUniversity, setSelectedUniversity] = useState<University | null>(null);

  useEffect(() => {
    if (selectedCollege) {
      authService.getUniversity(selectedCollege.universityId).then(setSelectedUniversity);
    }
  }, [selectedCollege]);

  const steps = [
    { id: 1, label: 'Institution Selection', shortLabel: 'Campus' },
    { id: 2, label: 'Roll Number Verification', shortLabel: 'Identity' },
    { id: 3, label: 'Account Credentials', shortLabel: 'Account' },
    { id: 4, label: 'Review & Registration', shortLabel: 'Review' },
  ];

  const handleCreateAccount = async () => {
    clearError();
    const result = await signup({
      collegeId: selectedCollegeId,
      collegeRollNumber,
      universityRollNumber: universityRollNumber || undefined,
      fullName,
      email,
      password,
    });

    if (result.success) {
      let redirectPath: AppRoute = '/onboarding';
      try {
        const stored = sessionStorage.getItem('peerly_auth_redirect');
        if (stored) {
          sessionStorage.removeItem('peerly_auth_redirect');
          redirectPath = stored as AppRoute;
        }
      } catch {
        // Safe fallback
      }
      onNavigate(redirectPath);
    }
  };

  return (
    <Section spacing="lg" className="min-h-[85vh] flex items-center">
      <Container size="lg">
        
        {/* Top Back link */}
        <div className="mb-6">
          <button
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-mono text-[#A7ADB5] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Back to Home</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left: Editorial Brand Pillar & Information */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#11151A] border border-[#1A1F26] text-xs font-mono text-[#3B82FF]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>VERIFIED CAMPUS NETWORK</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
                Join your college's peer engineering network
              </h1>
              <p className="text-sm text-[#A7ADB5] font-light leading-relaxed">
                Connect with verified classmates, find hackathon teammates, and build real projects in a focused academic environment.
              </p>
            </div>

            {/* Core Values */}
            <div className="p-5 rounded-2xl bg-[#0B0D10] border border-[#1A1F26] space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-[#11151A] border border-[#1A1F26] text-[#3B82FF] shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Institutional Authenticity</h4>
                  <p className="text-[11px] text-[#A7ADB5] mt-0.5 leading-relaxed">
                    Roll-number structure verification keeps Peerly free from spam, noise, and non-student profiles.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-[#11151A] border border-[#1A1F26] text-[#3B82FF] shrink-0">
                  <Cpu className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">AI-Driven Synergy Matchmaking</h4>
                  <p className="text-[11px] text-[#A7ADB5] mt-0.5 leading-relaxed">
                    Evaluates technical complementarity, role balance, and schedule harmony for 48-hour sprints.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-[#11151A] border border-[#1A1F26] text-[#3B82FF] shrink-0">
                  <Users2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Avatar-First Representation</h4>
                  <p className="text-[11px] text-[#A7ADB5] mt-0.5 leading-relaxed">
                    No mandatory selfies or social tracking. Your code, skills, and projects lead your identity.
                  </p>
                </div>
              </div>
            </div>

            {/* Already have an account */}
            <div className="p-4 rounded-xl bg-[#11151A] border border-[#1A1F26] flex items-center justify-between text-xs">
              <span className="text-[#A7ADB5]">Already registered on campus?</span>
              <button
                onClick={() => onNavigate('/login')}
                className="text-[#3B82FF] hover:underline font-bold font-mono cursor-pointer"
                id="link-to-login"
              >
                Log In →
              </button>
            </div>
          </div>

          {/* Right: Multi-Step Registration Card */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-[#0B0D10] border border-[#1A1F26] p-6 sm:p-8 lg:p-10 shadow-2xl relative overflow-hidden">
              
              {/* Progress Stepper */}
              <AuthProgressIndicator
                currentStep={currentStep}
                steps={steps}
                onStepClick={(step) => setCurrentStep(step)}
              />

              {/* Error Banner */}
              {error && (
                <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-300 flex items-start gap-2.5">
                  <span className="text-red-400 font-bold">Error:</span>
                  <span>{error}</span>
                </div>
              )}

              {/* Step 1: Institution Selection */}
              {currentStep === 1 && (
                <SignupStepInstitution
                  colleges={colleges}
                  universities={universities}
                  selectedCollegeId={selectedCollegeId}
                  onSelectCollege={(id) => setSelectedCollegeId(id)}
                  onNext={() => setCurrentStep(2)}
                />
              )}

              {/* Step 2: Roll Number Verification */}
              {currentStep === 2 && selectedCollege && (
                <SignupStepIdentity
                  college={selectedCollege}
                  university={selectedUniversity}
                  collegeRollNumber={collegeRollNumber}
                  universityRollNumber={universityRollNumber}
                  onChangeCollegeRoll={setCollegeRollNumber}
                  onChangeUniversityRoll={setUniversityRollNumber}
                  onBack={() => setCurrentStep(1)}
                  onNext={() => setCurrentStep(3)}
                />
              )}

              {/* Step 3: Account Credentials */}
              {currentStep === 3 && selectedCollege && (
                <SignupStepAccount
                  college={selectedCollege}
                  fullName={fullName}
                  email={email}
                  password={password}
                  confirmPassword={confirmPassword}
                  onChangeFullName={setFullName}
                  onChangeEmail={setEmail}
                  onChangePassword={setPassword}
                  onChangeConfirmPassword={setConfirmPassword}
                  onBack={() => setCurrentStep(2)}
                  onNext={() => setCurrentStep(4)}
                />
              )}

              {/* Step 4: Review & Submit */}
              {currentStep === 4 && selectedCollege && (
                <SignupStepReview
                  college={selectedCollege}
                  university={selectedUniversity}
                  fullName={fullName}
                  email={email}
                  collegeRollNumber={collegeRollNumber}
                  universityRollNumber={universityRollNumber}
                  isLoading={isLoading}
                  onEditStep={(step) => setCurrentStep(step)}
                  onBack={() => setCurrentStep(3)}
                  onSubmit={handleCreateAccount}
                />
              )}

            </div>
          </div>

        </div>

      </Container>
    </Section>
  );
};
