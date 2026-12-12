import React from 'react';
import { Target, Check, Flame, Clock, ShieldCheck } from 'lucide-react';
import { AvailabilityStatus } from '../../types';
import { WeeklyTimeSlot, WorkStyleProfile } from '../../types/teamBuilder';

const VALID_WORK_STYLES = ['Campus & In-Person', 'Hybrid', 'Remote'] as const;
export type WorkStyle = typeof VALID_WORK_STYLES[number];

export const isWorkStyle = (val: string): val is WorkStyle => {
  return (VALID_WORK_STYLES as readonly string[]).includes(val);
};

export interface CollaborationIntentData {
  preferredRoles: string[];
  goals: string[];
  availability: AvailabilityStatus;
  weeklyHours: string;
  workStyle: WorkStyle;
  weeklySlots: WeeklyTimeSlot[];
  communicationCadence: WorkStyleProfile['communicationCadence'];
  decisionStyle: WorkStyleProfile['decisionStyle'];
  deadlinePace: WorkStyleProfile['deadlinePace'];
  womenOnlyTeamOptIn: boolean;
}

export interface CollaborationErrors {
  roles?: string;
  [key: string]: string | undefined;
}

export interface StepCollaborationIntentProps {
  formData: CollaborationIntentData;
  onChange: (updated: Partial<CollaborationIntentData>) => void;
  errors?: CollaborationErrors;
}

const AVAILABLE_ROLES = [
  'Full-Stack Developer',
  'Frontend Lead',
  'Backend Architect',
  'ML / AI Engineer',
  'UI/UX Designer',
  'Product Manager',
  'DevOps / Cloud Specialist',
  'Mobile Developer',
  'Hardware / IoT Engineer',
  'Security & Blockchain',
];

const COLLABORATION_GOALS = [
  'Win National Hackathons (SIH, Devfolio, MLH)',
  'Build & Launch Startup / SaaS MVP',
  'Publish Academic Research Papers',
  'Contribute to Open Source Projects',
  'Coursework & Capstone Project Collaboration',
  'Technical Interview & DSA Study Group',
];

const AVAILABILITY_STATUSES: { status: AvailabilityStatus; label: string; desc: string }[] = [
  {
    status: 'Actively Looking',
    label: 'Actively Looking',
    desc: 'Ready to join new teams and take on project roles immediately',
  },
  {
    status: 'Open to Collaboration',
    label: 'Open to Collaboration',
    desc: 'Available for exciting hackathons or part-time opportunities',
  },
  {
    status: 'Focused on Current Team',
    label: 'Focused on Current Team',
    desc: 'Currently committed to a team, available for advisory only',
  },
];

const WEEKLY_HOURS = [
  '5–10 hours / week',
  '10–20 hours / week',
  '20+ hours / week',
];

const WORK_STYLES: WorkStyle[] = ['Campus & In-Person', 'Hybrid', 'Remote'];

const WEEKLY_TIME_SLOTS: WeeklyTimeSlot[] = [
  'Weekday Mornings',
  'Weekday Evenings',
  'Late Nights',
  'Weekends',
];

const COMMUNICATION_CADENCES: WorkStyleProfile['communicationCadence'][] = [
  'Async-first',
  'Daily Standups',
  'Live Pair-Building',
];

const DECISION_STYLES: WorkStyleProfile['decisionStyle'][] = [
  'Consensus',
  'Owner-driven',
  'Structured Sprint',
];

const DEADLINE_PACES: WorkStyleProfile['deadlinePace'][] = [
  'Early Finisher',
  'Steady Milestones',
  'Sprint Closer',
];

export const StepCollaborationIntent: React.FC<StepCollaborationIntentProps> = ({
  formData,
  onChange,
  errors = {} as CollaborationErrors,
}) => {
  const toggleRole = (role: string) => {
    if (formData.preferredRoles.includes(role)) {
      onChange({ preferredRoles: formData.preferredRoles.filter((r) => r !== role) });
    } else {
      onChange({ preferredRoles: [...formData.preferredRoles, role] });
    }
  };

  const toggleGoal = (goal: string) => {
    if (formData.goals.includes(goal)) {
      onChange({ goals: formData.goals.filter((g) => g !== goal) });
    } else {
      onChange({ goals: [...formData.goals, goal] });
    }
  };

  const toggleWeeklySlot = (slot: WeeklyTimeSlot) => {
    const current = formData.weeklySlots || [];
    if (current.includes(slot)) {
      if (current.length === 1) return; // keep at least 1 slot selected
      onChange({ weeklySlots: current.filter((s) => s !== slot) });
    } else {
      onChange({ weeklySlots: [...current, slot] });
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#1A1F26] pb-4">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <Target className="w-5 h-5 text-[#2563FF]" aria-hidden="true" />
          Collaboration Intent &amp; Work Style
        </h3>
        <p className="text-sm text-[#A7ADB5] mt-1">
          Define your roles, weekly build windows, work-style habits, and optional safety preferences for team matching.
        </p>
      </div>

      {/* Target Roles */}
      <div>
        <span className="block text-xs font-mono uppercase tracking-wider text-[#A7ADB5] mb-2">
          Target Collaboration Roles (Select 1 or more)
        </span>
        {errors.roles && <p className="text-rose-400 text-xs mb-2">{errors.roles}</p>}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {AVAILABLE_ROLES.map((role) => {
            const isSelected = formData.preferredRoles.includes(role);
            return (
              <button
                key={role}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleRole(role)}
                className={`p-3 rounded-xl border text-left text-xs font-medium transition-all flex items-center justify-between focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
                  isSelected
                    ? 'bg-[#2563FF]/20 border-[#2563FF] text-white shadow-sm font-semibold'
                    : 'bg-[#0B0D10] border-[#1A1F26] text-[#A7ADB5] hover:border-white/20 hover:text-white'
                }`}
              >
                <span>{role}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Collaboration Goals */}
      <div>
        <span className="block text-xs font-mono uppercase tracking-wider text-[#A7ADB5] mb-2">
          Active Collaboration Goals
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {COLLABORATION_GOALS.map((goal) => {
            const isSelected = formData.goals.includes(goal);
            return (
              <button
                key={goal}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleGoal(goal)}
                className={`p-3 rounded-xl border text-left text-xs font-medium transition-all flex items-start justify-between gap-2 focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
                  isSelected
                    ? 'bg-[#2563FF]/15 border-[#2563FF] text-white font-semibold'
                    : 'bg-[#0B0D10] border-[#1A1F26] text-[#A7ADB5] hover:border-white/20 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Flame className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-[#2563FF]' : 'text-[#8E97A4]'}`} aria-hidden="true" />
                  <span>{goal}</span>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#38BDF8] shrink-0 mt-0.5" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Availability Status Selector */}
      <div>
        <span className="block text-xs font-mono uppercase tracking-wider text-[#A7ADB5] mb-2">
          Current Availability Status
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {AVAILABILITY_STATUSES.map((item) => {
            const isSelected = formData.availability === item.status;
            return (
              <button
                key={item.status}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onChange({ availability: item.status })}
                className={`p-3 rounded-xl border text-left transition-all focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
                  isSelected
                    ? 'bg-[#2563FF]/20 border-[#2563FF] text-white'
                    : 'bg-[#0B0D10] border-[#1A1F26] text-[#A7ADB5] hover:border-white/20'
                }`}
              >
                <div className="text-xs font-bold text-white mb-1 flex items-center justify-between">
                  {item.label}
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#2563FF]" aria-hidden="true" />}
                </div>
                <div className="text-[11px] text-[#8E97A4] leading-snug">{item.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Weekly Availability Windows */}
      <div>
        <span className="text-xs font-mono uppercase tracking-wider text-[#A7ADB5] mb-2 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />
          Weekly Availability Slots
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {WEEKLY_TIME_SLOTS.map((slot) => {
            const isSelected = (formData.weeklySlots || []).includes(slot);
            return (
              <button
                key={slot}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleWeeklySlot(slot)}
                className={`p-2.5 rounded-xl border text-left text-xs font-medium transition-all flex items-center justify-between focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
                  isSelected
                    ? 'bg-[#38BDF8]/15 border-[#38BDF8] text-white font-semibold'
                    : 'bg-[#0B0D10] border-[#1A1F26] text-[#A7ADB5] hover:border-white/20 hover:text-white'
                }`}
              >
                <span>{slot}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Weekly Hours & Work Style */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="onboarding-weekly-hours" className="block text-xs font-mono uppercase tracking-wider text-[#A7ADB5] mb-2">
            Weekly Time Commitment
          </label>
          <select
            id="onboarding-weekly-hours"
            value={formData.weeklyHours}
            onChange={(e) => onChange({ weeklyHours: e.target.value })}
            className="w-full h-11 bg-[#0B0D10] border border-[#1A1F26] focus:border-[#2563FF] focus:outline-none rounded-xl px-3 text-sm text-white"
          >
            {WEEKLY_HOURS.map((h) => (
              <option key={h} value={h} className="bg-[#0B0D10] text-white">
                {h}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="onboarding-work-style" className="block text-xs font-mono uppercase tracking-wider text-[#A7ADB5] mb-2">
            Collaboration Mode
          </label>
          <select
            id="onboarding-work-style"
            value={formData.workStyle}
            onChange={(e) => {
              const val = e.target.value;
              if (isWorkStyle(val)) {
                onChange({ workStyle: val });
              }
            }}
            className="w-full h-11 bg-[#0B0D10] border border-[#1A1F26] focus:border-[#2563FF] focus:outline-none rounded-xl px-3 text-sm text-white"
          >
            {WORK_STYLES.map((ws) => (
              <option key={ws} value={ws} className="bg-[#0B0D10] text-white">
                {ws}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Structured Work-Style Answers */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="onboarding-comm-cadence" className="block text-xs font-mono uppercase tracking-wider text-[#A7ADB5] mb-2">
            Communication Cadence
          </label>
          <select
            id="onboarding-comm-cadence"
            value={formData.communicationCadence}
            onChange={(e) =>
              onChange({
                communicationCadence: e.target.value as WorkStyleProfile['communicationCadence'],
              })
            }
            className="w-full h-11 bg-[#0B0D10] border border-[#1A1F26] focus:border-[#2563FF] focus:outline-none rounded-xl px-3 text-sm text-white"
          >
            {COMMUNICATION_CADENCES.map((item) => (
              <option key={item} value={item} className="bg-[#0B0D10] text-white">
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="onboarding-decision-style" className="block text-xs font-mono uppercase tracking-wider text-[#A7ADB5] mb-2">
            Decision Style
          </label>
          <select
            id="onboarding-decision-style"
            value={formData.decisionStyle}
            onChange={(e) =>
              onChange({
                decisionStyle: e.target.value as WorkStyleProfile['decisionStyle'],
              })
            }
            className="w-full h-11 bg-[#0B0D10] border border-[#1A1F26] focus:border-[#2563FF] focus:outline-none rounded-xl px-3 text-sm text-white"
          >
            {DECISION_STYLES.map((item) => (
              <option key={item} value={item} className="bg-[#0B0D10] text-white">
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="onboarding-deadline-pace" className="block text-xs font-mono uppercase tracking-wider text-[#A7ADB5] mb-2">
            Deadline Pace
          </label>
          <select
            id="onboarding-deadline-pace"
            value={formData.deadlinePace}
            onChange={(e) =>
              onChange({
                deadlinePace: e.target.value as WorkStyleProfile['deadlinePace'],
              })
            }
            className="w-full h-11 bg-[#0B0D10] border border-[#1A1F26] focus:border-[#2563FF] focus:outline-none rounded-xl px-3 text-sm text-white"
          >
            {DEADLINE_PACES.map((item) => (
              <option key={item} value={item} className="bg-[#0B0D10] text-white">
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Women-Only Team Opt-In */}
      <div className="p-4 rounded-xl bg-[#090B0E] border border-[#1A1F26] flex items-start justify-between gap-4">
        <div className="space-y-1">
          <label
            htmlFor="onboarding-women-only-optin"
            className="text-sm font-semibold text-white flex items-center gap-2 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" />
            Opt in to Women-Only Team Matching
          </label>
          <p className="text-xs text-[#8E97A4]">
            Optional preference. Only students who explicitly opt in appear when the Women-Only Team filter is enabled.
          </p>
        </div>
        <input
          id="onboarding-women-only-optin"
          type="checkbox"
          checked={formData.womenOnlyTeamOptIn}
          onChange={(e) => onChange({ womenOnlyTeamOptIn: e.target.checked })}
          className="mt-1 h-5 w-5 rounded border-[#1A1F26] bg-[#0B0D10] text-[#2563FF] focus:ring-2 focus:ring-[#38BDF8] cursor-pointer shrink-0"
        />
      </div>
    </div>
  );
};
