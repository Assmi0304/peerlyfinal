import React from 'react';
import { ShieldCheck, UserCheck, Mail, FileCheck2, Lock, Ban } from 'lucide-react';
import { Container } from '../../components/ui/Container';
import { Section } from '../../components/ui/Section';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { PageHeader } from '../../components/layout/PageHeader';
import { SimulationBanner } from '../components/SimulationBanner';
import { AppRoute } from '../../types';

export interface PilotHomePageProps {
  onNavigate: (path: AppRoute) => void;
}

const FLOW_STEPS = [
  { icon: UserCheck, title: 'Verify once', text: 'Roll number is checked once against the college student list.' },
  { icon: Mail, title: 'Confirm email', text: 'A one-time code is sent to the college email.' },
  { icon: FileCheck2, title: 'Give consent', text: 'The student sees exactly what Peerly stores and why.' },
  { icon: ShieldCheck, title: 'Own login', text: 'From then on, Peerly uses its own session. The ERP is never contacted again.' },
];

const STORED = ['Roll number', 'Branch', 'College email', 'Skills and profile you add'];
const NEVER = ['ERP passwords', 'Marks, fees or attendance', 'Anything from the ERP after signup'];

export const PilotHomePage: React.FC<PilotHomePageProps> = ({ onNavigate }) => {
  return (
    <div className="w-full">
      <Section spacing="md" className="pt-8">
        <Container size="lg">
          <SimulationBanner className="mb-6" />

          <PageHeader
            badgeText="Pilot module"
            badgeVariant="success"
            title="How the Peerly pilot will verify students"
            description="A working simulation of the verification flow planned for the real college pilot. It uses fake students so the process can be reviewed safely."
          />

          <h2 className="text-xl font-bold text-white tracking-tight mb-4">The flow</h2>
          <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10 list-none p-0">
            {FLOW_STEPS.map((step, i) => (
              <li key={step.title}>
                <Card variant="feature" className="h-full">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 rounded-lg bg-[#2563FF]/10 flex items-center justify-center text-[#3B82FF]">
                      <step.icon size={18} aria-hidden="true" />
                    </div>
                    <span className="text-xs text-[#6F7680]">Step {i + 1}</span>
                  </div>
                  <h3 className="text-base font-semibold text-white mb-1">{step.title}</h3>
                  <p className="text-sm text-[#A7ADB5]">{step.text}</p>
                </Card>
              </li>
            ))}
          </ol>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
            <Card variant="default">
              <div className="flex items-center gap-2 mb-3 text-emerald-400">
                <Lock size={18} aria-hidden="true" />
                <h3 className="text-base font-semibold text-white">What Peerly stores</h3>
              </div>
              <ul className="space-y-1.5 text-sm text-[#A7ADB5] list-disc pl-5">
                {STORED.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Card>
            <Card variant="default">
              <div className="flex items-center gap-2 mb-3 text-rose-400">
                <Ban size={18} aria-hidden="true" />
                <h3 className="text-base font-semibold text-white">What Peerly never stores</h3>
              </div>
              <ul className="space-y-1.5 text-sm text-[#A7ADB5] list-disc pl-5">
                {NEVER.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Card>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button variant="primary" disabled aria-disabled="true">
              Start simulated signup (next step)
            </Button>
            <Button variant="secondary" onClick={() => onNavigate('/about')}>
              About Peerly
            </Button>
          </div>
        </Container>
      </Section>
    </div>
  );
};
