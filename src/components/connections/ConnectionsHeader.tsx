import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { StudentProfile } from '../../types';

const DEMO_PERSONAS = [
  { id: 'student-1', name: 'Aarav Sharma', role: 'Full-Stack Lead • CS 3rd Year' },
  { id: 'student-2', name: 'Ananya Verma', role: 'AI Researcher • CSE (AI/ML)' },
  { id: 'student-3', name: 'Rohan Gupta', role: 'UI/UX Designer • IT 3rd Year' },
  { id: 'student-4', name: 'Ishita Patel', role: 'Data Scientist • DS 2nd Year' },
];

interface ConnectionsHeaderProps {
  connectedCount: number;
  currentStudent: StudentProfile | null;
  fallbackName?: string;
  fallbackSeed?: string;
  studentId: string | null;
  isSwitchingPersona: boolean;
  onSwitchPersona: (newStudentId: string) => void;
}

export const ConnectionsHeader: React.FC<ConnectionsHeaderProps> = ({
  connectedCount,
  currentStudent,
  fallbackName,
  fallbackSeed,
  studentId,
  isSwitchingPersona,
  onSwitchPersona,
}) => {
  return (
    <div className="pb-8 border-b border-[#1A1F26]">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2.5 mb-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2563FF]/15 text-[#38BDF8] text-xs font-mono border border-[#2563FF]/30">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              INSTITUTIONAL NETWORK
            </span>
            <span className="text-xs font-mono text-[#8E97A4]">
              {connectedCount} DIRECT CONNECTIONS
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white font-display">
            Peer Connections
          </h1>
          <p className="text-sm sm:text-base text-[#A7ADB5] mt-2 max-w-2xl leading-relaxed">
            Coordinate your verified campus collaborations, review incoming invitations, and manage your project team network.
          </p>
        </div>

        {/* Quick Testing Persona Switcher */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3.5 rounded-2xl bg-[#0B0D10] border border-[#1A1F26]">
          <div className="flex items-center gap-2.5">
            <Avatar
              name={currentStudent?.name || fallbackName || 'Active Student'}
              seed={currentStudent?.avatarSeed || fallbackSeed}
              size="sm"
              status="online"
            />
            <div className="text-left">
              <div className="text-[11px] font-mono text-[#8E97A4] uppercase tracking-wider">
                Viewing As
              </div>
              <div className="text-xs font-bold text-white truncate max-w-[140px]">
                {currentStudent?.name || fallbackName}
              </div>
            </div>
          </div>

          <div className="h-6 w-px bg-[#1A1F26] hidden sm:block" />

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-mono text-[#8E97A4] uppercase mr-1">
              Switch:
            </span>
            {DEMO_PERSONAS.map((persona) => {
              const isCurrent = persona.id === studentId;
              return (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => onSwitchPersona(persona.id)}
                  disabled={isCurrent || isSwitchingPersona}
                  aria-pressed={isCurrent}
                  className={`px-2 py-1 rounded-lg text-[11px] font-mono transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] ${
                    isCurrent
                      ? 'bg-[#2563FF] text-white font-semibold'
                      : 'bg-[#141920] text-[#A7ADB5] hover:text-white hover:bg-[#1A222E]'
                  }`}
                  title={persona.role}
                >
                  {persona.name.split(' ')[0]}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
