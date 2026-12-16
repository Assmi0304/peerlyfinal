import React from 'react';
import { Container } from '../components/ui/Container';
import { PageHeader } from '../components/layout/PageHeader';
import { AppRoute } from '../types';

export interface FacultyPageProps {
  onNavigate: (path: AppRoute) => void;
}

// Demo data only. The real numbers come from the API once the pilot is approved.
const STATS = [
  { label: 'Students joined', value: '42', note: 'of 50 pilot seats' },
  { label: 'Gave consent', value: '40', note: '2 still pending' },
  { label: 'Teams formed', value: '9', note: 'all rules met' },
  { label: 'Deletion requests', value: '1', note: 'handled in 24 hours' },
];

const SAFETY_POINTS = [
  'Students log in with Peerly only. No ERP password is ever asked for or stored.',
  'Students are verified once through the college list and an email code.',
  'Faculty see counts and team outcomes, not private profile details.',
  'Any student can delete their data from the Pilot page.',
];

export const FacultyPage: React.FC<FacultyPageProps> = () => {
  return (
    <Container size="xl" className="py-10 sm:py-14">
      <PageHeader
        title="Faculty view"
        description="A simple read-only summary of how the pilot is going. Demo data."
        badgeText="Faculty admin"
      />

      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {STATS.map((s) => (
          <div key={s.label} className="rounded-3xl border border-[#1A1F26] bg-[#11151A] p-5 sm:p-6">
            <dt className="text-xs font-mono uppercase tracking-widest text-[#8E97A4]">{s.label}</dt>
            <dd className="mt-3 text-4xl sm:text-5xl font-bold text-white tabular-nums">{s.value}</dd>
            <p className="mt-2 text-sm text-[#A7ADB5]">{s.note}</p>
          </div>
        ))}
      </dl>

      <section className="mt-10 rounded-3xl border border-[#1A1F26] bg-[#11151A] p-6 sm:p-8">
        <h2 className="text-xl sm:text-2xl font-bold text-white">How student data is protected</h2>
        <ul className="mt-4 space-y-3 text-[#A7ADB5]">
          {SAFETY_POINTS.map((point) => (
            <li key={point} className="flex gap-3">
              <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#2563FF]" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </section>
    </Container>
  );
};
