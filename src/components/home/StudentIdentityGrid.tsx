import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  GraduationCap,
  Award,
  Lock,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { ProfileCard } from '../ui/ProfileCard';
import { AppRoute } from '../../types';
import { MOCK_STUDENTS } from '../../data/mock/students';

export interface StudentIdentityGridProps {
  onNavigate: (path: AppRoute) => void;
}

export const StudentIdentityGrid: React.FC<StudentIdentityGridProps> = ({ onNavigate }) => {
  const previewStudents = MOCK_STUDENTS.slice(0, 3);
  const shouldReduceMotion = useReducedMotion();

  const pillars = [
    {
      icon: Lock,
      title: 'Privacy-First Representation',
      body: 'No mandatory selfies or follower metrics. Profiles foreground technical skills, build history, and availability.',
    },
    {
      icon: GraduationCap,
      title: 'Verified Institutional Identity',
      body: 'Every builder on the network is authenticated with college roll numbers and department verification.',
    },
    {
      icon: Award,
      title: 'Evidence-Backed Endorsements',
      body: 'Capabilities validated through hackathon completions, shared repositories, and teammate endorsements.',
    },
  ];

  return (
    <div className="w-full relative" id="student-identity-grid">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#60A5FA] mb-2.5">
            Campus Identity · Roll-Number Verified
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight">
            Academic credibility without social noise
          </h2>
          <p className="text-sm sm:text-base text-[#B4BCC8] mt-2 max-w-2xl leading-relaxed">
            Your Peerly profile pairs a deterministic avatar with verified college credentials — keeping your projects, stack, and track record front and center.
          </p>
        </div>

        <Button
          variant="outline"
          size="md"
          onClick={() => onNavigate('/discover')}
          icon={<ArrowRight className="w-4 h-4" />}
          iconPosition="right"
          className="self-start md:self-auto shrink-0"
        >
          View Full Directory
        </Button>
      </div>

      {/* 3-Column Student Grid with Staggered Scroll Entrance */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {previewStudents.map((student, idx) => (
          <motion.div
            key={student.id}
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <ProfileCard
              profile={student}
              onConnect={() => onNavigate('/discover')}
              onViewProfile={() => onNavigate('/discover')}
              showMatchScore={true}
            />
          </motion.div>
        ))}
      </div>

      {/* Clean Architectural Pillars */}
      <div className="mt-8 p-6 sm:p-7 rounded-2xl bg-[#080B12]/92 border border-white/[0.08] grid grid-cols-1 sm:grid-cols-3 gap-6">
        {pillars.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div key={pillar.title} className="flex items-start gap-3.5">
              <div className="p-2 rounded-lg bg-[#0D121C] border border-white/[0.08] text-[#60A5FA] shrink-0">
                <Icon className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white mb-1">{pillar.title}</h3>
                <p className="text-xs text-[#B4BCC8] leading-relaxed">{pillar.body}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
