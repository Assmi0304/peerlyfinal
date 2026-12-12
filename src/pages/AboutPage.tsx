import React from 'react';
import { 
  ShieldCheck, 
  Sparkles, 
  Users, 
  Layers, 
  Target,
  ArrowRight,
  School,
  Code
} from 'lucide-react';
import { Container } from '../components/ui/Container';
import { Section } from '../components/ui/Section';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { PageHeader } from '../components/layout/PageHeader';
import { AppRoute } from '../types';

export interface AboutPageProps {
  onNavigate: (path: AppRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="w-full">
      <Section spacing="md" className="pt-8">
        <Container size="lg">
          <PageHeader
            badgeText="About Peerly"
            title="A student collaboration ecosystem built for real builders"
            description="Peerly connects ambitious college creators with complementary peers to form high-impact teams, publish collaboration posts, and ship ambitious projects."
          />

          {/* Core Ethos Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-10">
            <div className="p-8 rounded-2xl bg-[#0B0D10] border border-[#1A1F26] space-y-4 hover:border-[#2563FF]/50 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-[#2563FF]/10 flex items-center justify-center text-[#2563FF]">
                <School size={20} />
              </div>
              <h3 className="text-xl font-bold text-white tracking-tight">
                College-Restricted Network
              </h3>
              <p className="text-sm text-[#A7ADB5] leading-relaxed font-light">
                Peerly operates within your campus ecosystem. Every student registers with their official college roll number and institutional details, ensuring high-trust accountability, physical proximity for hackathons, and direct peer-to-peer collaboration.
              </p>
            </div>

            <div className="p-8 rounded-2xl bg-[#0B0D10] border border-[#1A1F26] space-y-4 hover:border-[#2563FF]/50 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-[#2563FF]/10 flex items-center justify-center text-[#2563FF]">
                <Target size={20} />
              </div>
              <h3 className="text-xl font-bold text-white tracking-tight">
                Professional Identity, Not Social Clutter
              </h3>
              <p className="text-sm text-[#A7ADB5] leading-relaxed font-light">
                Peerly is a dedicated college builder and engineering network. Student identity cards prioritize verified technical skills, project portfolios, hackathon tracks, availability, and specific collaboration goals.
              </p>
            </div>
          </div>

          {/* Core Principles */}
          <div className="p-8 sm:p-10 rounded-2xl bg-[#11151A] border border-[#1A1F26] space-y-6 my-12">
            <div className="flex items-center gap-2">
              <Badge variant="blue" size="sm">
                Engineering Principles
              </Badge>
            </div>
            <h3 className="text-2xl font-bold text-white tracking-tight">
              Why we are building Peerly
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
              <div className="space-y-2">
                <div className="text-sm font-semibold text-white flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2563FF]" />
                  AI Matching with Clarity
                </div>
                <p className="text-xs text-[#8E97A4] leading-relaxed">
                  Compatibility scores are backed by transparent explanations of why skills and roles complement each other.
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-sm font-semibold text-white flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2563FF]" />
                  Value After Matching
                </div>
                <p className="text-xs text-[#8E97A4] leading-relaxed">
                  Peerly stays with your squad after matching with team strength diagnostics, role distribution, and milestone tracking.
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-sm font-semibold text-white flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2563FF]" />
                  Strict Phase-by-Phase Quality
                </div>
                <p className="text-xs text-[#8E97A4] leading-relaxed">
                  Each phase is engineered with strict type safety, zero superficial placeholders, and production-grade architectures.
                </p>
              </div>
            </div>
          </div>

          {/* Next Steps CTA */}
          <div className="text-center py-8 space-y-4">
            <h4 className="text-xl font-display font-bold text-white">
              Ready to explore the Phase 1 Foundation?
            </h4>
            <div className="flex justify-center gap-3">
              <Button
                variant="primary"
                size="md"
                onClick={() => onNavigate('/discover')}
                icon={<ArrowRight size={16} />}
                iconPosition="right"
              >
                Browse Seed Directory
              </Button>
              <Button
                variant="secondary"
                size="md"
                onClick={() => onNavigate('/')}
              >
                Return to Overview
              </Button>
            </div>
          </div>
        </Container>
      </Section>
    </div>
  );
};
