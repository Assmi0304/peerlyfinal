import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import { Container } from '../components/ui/Container';
import { Button } from '../components/ui/Button';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../hooks/useAuth';
import { AppRoute, YearOfStudy, AvailabilityStatus, StudentProfile } from '../types';
import { AvatarConfig } from '../types/avatar';
import { avatarService } from '../services/avatarService';
import { studentRepository } from '../repositories/studentRepository';

import { OnboardingProgress, ONBOARDING_STEPS } from '../components/onboarding/OnboardingProgress';
import { StepAcademicIdentity, AcademicFormData } from '../components/onboarding/StepAcademicIdentity';
import { StepSkillsProficiency, SelectedSkillItem } from '../components/onboarding/StepSkillsProficiency';
import { StepCollaborationIntent, CollaborationIntentData } from '../components/onboarding/StepCollaborationIntent';
import { StepAvatarIdentity } from '../components/onboarding/StepAvatarIdentity';
import { StepCompleteSummary } from '../components/onboarding/StepCompleteSummary';

export interface OnboardingPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const OnboardingPage: React.FC<OnboardingPageProps> = ({ onNavigate }) => {
  const { user, authenticateOnboardingUser } = useAuth();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Form State
  const [academicData, setAcademicData] = useState<AcademicFormData>(() => ({
    fullName: user?.fullName || 'Assmi Singh',
    collegeName: user?.collegeName ? user.collegeName.split(',')[0] : 'PSIT Kanpur',
    department: 'Computer Science & Engineering',
    year: '3rd Year' as YearOfStudy,
    rollNumber: user?.collegeRollNumber || '2101640100088',
    universityRollNumber: user?.universityRollNumber || 'AKTU-2101640100088',
    headline: 'Full-Stack Developer & Distributed Systems Architect',
    bio: 'Passionate about high-throughput web architectures, microservices in Go & TypeScript, and zero-slop dark UI craft. Ready for hackathon sprints and ambitious engineering builds.',
  }));

  const [skillsData, setSkillsData] = useState<SelectedSkillItem[]>([
    { name: 'React', category: 'Frameworks & Web', level: 'Advanced' },
    { name: 'TypeScript', category: 'Languages', level: 'Advanced' },
    { name: 'Node.js', category: 'Frameworks & Web', level: 'Intermediate' },
    { name: 'Go', category: 'Languages', level: 'Intermediate' },
    { name: 'PostgreSQL', category: 'Cloud, Systems & DevOps', level: 'Intermediate' },
    { name: 'Docker', category: 'Cloud, Systems & DevOps', level: 'Beginner' },
  ]);

  const [intentData, setIntentData] = useState<CollaborationIntentData>({
    preferredRoles: ['Full-Stack Developer', 'Frontend Lead', 'Backend Architect'],
    goals: [
      'Win National Hackathons (SIH, Devfolio, MLH)',
      'Build & Launch Startup / SaaS MVP',
      'Contribute to Open Source Projects',
    ],
    availability: 'Actively Looking' as AvailabilityStatus,
    weeklyHours: '10–20 hours / week',
    workStyle: 'Hybrid',
    weeklySlots: ['Weekday Evenings', 'Weekends'],
    communicationCadence: 'Daily Standups',
    decisionStyle: 'Structured Sprint',
    deadlinePace: 'Early Finisher',
    womenOnlyTeamOptIn: false,
  });

  const [avatarConfig, setAvatarConfig] = useState<AvatarConfig>(() => {
    return avatarService.getDefaultConfig(user?.avatarSeed || 'assmi-singh');
  });

  // Step Validation
  const validateStep = (step: number): boolean => {
    const errs: Record<string, string> = {};

    if (step === 1) {
      if (!academicData.fullName.trim()) errs.fullName = 'Full Name is required';
      if (!academicData.headline.trim()) errs.headline = 'Headline is required';
    } else if (step === 2) {
      if (skillsData.length < 3) {
        errs.skills = 'Please select at least 3 skills to ensure accurate AI matching.';
      }
    } else if (step === 3) {
      if (intentData.preferredRoles.length === 0) {
        errs.roles = 'Please select at least one preferred collaboration role.';
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < ONBOARDING_STEPS.length) {
        setCurrentStep((prev) => prev + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      toast.warning('Incomplete Information', 'Please provide the required details before continuing.');
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLaunch = async () => {
    setIsSubmitting(true);
    try {
      // Encode avatar config to string
      const encodedAvatar = avatarService.encodeConfig(avatarConfig);

      const hoursPerWeek = intentData.weeklyHours.startsWith('5')
        ? '5-10'
        : intentData.weeklyHours.startsWith('20')
          ? '20+'
          : '10-20';

      // Create or update canonical student profile
      const updatedProfile: StudentProfile = {
        id: user?.id || `student-${Date.now().toString(36)}`,
        name: academicData.fullName,
        avatarSeed: encodedAvatar,
        avatarBgColor: '#0B0D10',
        college: academicData.collegeName,
        branch: academicData.department,
        year: academicData.year,
        rollNumber: academicData.rollNumber,
        universityRollNumber: academicData.universityRollNumber,
        headline: academicData.headline,
        bio: academicData.bio,
        skills: skillsData.map((s) => s.name),
        interests: intentData.goals,
        goals: intentData.goals,
        experienceLevel: 'Advanced',
        availability: intentData.availability,
        preferredRoles: intentData.preferredRoles,
        hackathonsCount: 2,
        projectsCount: 3,
        endorsementsCount: 12,
        joinedDate: 'August 2026',
        status: 'online',
        weeklyAvailability: {
          hoursPerWeek,
          slots: intentData.weeklySlots,
        },
        workStyleProfile: {
          collaborationMode: intentData.workStyle,
          communicationCadence: intentData.communicationCadence,
          decisionStyle: intentData.decisionStyle,
          deadlinePace: intentData.deadlinePace,
        },
        womenOnlyTeamOptIn: intentData.womenOnlyTeamOptIn,
      };

      // Authenticate session seamlessly
      await authenticateOnboardingUser({
        fullName: academicData.fullName,
        collegeName: academicData.collegeName,
        collegeRollNumber: academicData.rollNumber,
        universityRollNumber: academicData.universityRollNumber,
        avatarSeed: encodedAvatar,
      });

      // Save to mock storage / student repository for discovery
      await studentRepository.saveProfile(updatedProfile);
      sessionStorage.setItem('peerly_onboarding_completed', 'true');
      sessionStorage.setItem('peerly_student_profile', JSON.stringify(updatedProfile));

      toast.success('Welcome to Peerly!', 'Your onboarding is complete. Launching workspace...');

      setTimeout(() => {
        setIsSubmitting(false);
        onNavigate('/dashboard');
      }, 500);
    } catch (err) {
      setIsSubmitting(false);
      toast.error('Setup Error', 'Unable to finalize profile. Please try again.');
    }
  };

  return (
    <div className="min-h-[85vh] py-8 sm:py-12 bg-[#000000] text-white">
      <Container size="md">
        {/* Step Progress Bar */}
        <OnboardingProgress
          currentStep={currentStep}
          onStepClick={(step) => {
            if (step < currentStep) setCurrentStep(step);
          }}
        />

        {/* Form Card Container */}
        <div className="rounded-2xl bg-[#0B0D10] border border-[#1A1F26] p-6 sm:p-10 shadow-2xl relative">
          {/* Step 1: Academic Identity */}
          {currentStep === 1 && (
            <StepAcademicIdentity
              formData={academicData}
              onChange={(updated) => setAcademicData((prev) => ({ ...prev, ...updated }))}
              errors={errors}
            />
          )}

          {/* Step 2: Skills & Proficiency */}
          {currentStep === 2 && (
            <StepSkillsProficiency
              selectedSkills={skillsData}
              onChange={setSkillsData}
              error={errors.skills}
            />
          )}

          {/* Step 3: Collaboration Intent */}
          {currentStep === 3 && (
            <StepCollaborationIntent
              formData={intentData}
              onChange={(updated) => setIntentData((prev) => ({ ...prev, ...updated }))}
              errors={errors}
            />
          )}

          {/* Step 4: Avatar Identity */}
          {currentStep === 4 && (
            <StepAvatarIdentity
              avatarConfig={avatarConfig}
              onChange={setAvatarConfig}
              studentName={academicData.fullName}
            />
          )}

          {/* Step 5: Summary & Launch */}
          {currentStep === 5 && (
            <StepCompleteSummary
              academic={academicData}
              skills={skillsData}
              intent={intentData}
              avatarConfig={avatarConfig}
              onLaunch={handleLaunch}
              isLoading={isSubmitting}
            />
          )}

          {/* Navigation Controls (Steps 1–4) */}
          {currentStep < 5 && (
            <div className="flex items-center justify-between gap-4 mt-10 pt-6 border-t border-[#1A1F26]">
              {currentStep > 1 ? (
                <Button
                  variant="outline"
                  size="md"
                  icon={<ArrowLeft className="w-4 h-4" />}
                  onClick={handleBack}
                >
                  Back
                </Button>
              ) : (
                <div />
              )}

              <Button
                variant="primary"
                size="md"
                icon={<ArrowRight className="w-4 h-4" />}
                iconPosition="right"
                onClick={handleNext}
              >
                {currentStep === 4 ? 'Review & Complete' : 'Continue'}
              </Button>
            </div>
          )}
        </div>
      </Container>
    </div>
  );
};
