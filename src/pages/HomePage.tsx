import React from 'react';
import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Container } from '../components/ui/Container';
import { Section } from '../components/ui/Section';
import { Button } from '../components/ui/Button';
import { AppRoute } from '../types';
import { fadeUp, staggerContainer } from '../lib/utils/motion';
import { CampusConstellationCanvas } from '../components/spatial/CampusConstellationCanvas';
import { HeroEcosystem } from '../components/home/HeroEcosystem';
import { ProductJourneySection } from '../components/home/ProductJourneySection';
import { AIMatchShowcase } from '../components/home/AIMatchShowcase';
import { LiveOpportunitiesSection } from '../components/home/LiveOpportunitiesSection';
import { StudentIdentityGrid } from '../components/home/StudentIdentityGrid';

export interface HomePageProps {
  onNavigate: (path: AppRoute) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="w-full relative overflow-x-hidden bg-[#03050A]" id="peerly-home-root">
      {/* Real-Time Interactive 3D Moving Background */}
      <CampusConstellationCanvas />

      {/* Foreground Content Layer */}
      <div className="relative z-10">
        {/* 1. ASYMMETRIC SPLIT EDITORIAL HERO */}
        <Section spacing="lg" className="pt-12 sm:pt-16 lg:pt-20 pb-16 sm:pb-24 min-h-[84vh] flex items-center">
          <Container size="xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left: Editorial Proposition & Primary Action */}
              <motion.div
                variants={shouldReduceMotion ? undefined : staggerContainer(0.08, 0.02)}
                initial="initial"
                animate="animate"
                className="lg:col-span-6 text-left space-y-6"
              >
                <motion.p
                  variants={fadeUp}
                  className="text-xs font-mono uppercase tracking-[0.18em] text-[#60A5FA]"
                >
                  Verified Campus Network · Roll-Number Authenticated
                </motion.p>

                <motion.h1
                  variants={fadeUp}
                  className="text-[42px] sm:text-[56px] xl:text-[68px] leading-[0.98] font-bold tracking-tight text-white"
                >
                  Find your people.
                  <br />
                  Build something{' '}
                  <span className="font-brand font-normal text-[#60A5FA]">
                    together.
                  </span>
                </motion.h1>

                <motion.p
                  variants={fadeUp}
                  className="text-[#B4BCC8] text-base sm:text-lg max-w-xl leading-relaxed"
                >
                  Peerly connects college engineers, designers, and researchers through roll-verified identities, compatibility scoring, and project-driven team formation.
                </motion.p>

                <motion.div
                  variants={fadeUp}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1"
                >
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => onNavigate('/signup')}
                    icon={<ArrowRight className="w-4 h-4" />}
                    iconPosition="right"
                    className="w-full sm:w-auto whitespace-nowrap shadow-lg shadow-[#2563FF]/25"
                    id="hero-cta-primary"
                  >
                    Find your people
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => onNavigate('/discover')}
                    className="w-full sm:w-auto whitespace-nowrap bg-[#080B12]/90"
                    id="hero-cta-secondary"
                  >
                    Explore Peerly
                  </Button>
                </motion.div>

                {/* Unboxed Architectural Pillars */}
                <motion.dl
                  variants={fadeUp}
                  className="pt-6 border-t border-white/[0.1] grid grid-cols-3 gap-4 text-xs"
                >
                  <div>
                    <dt className="font-mono text-[#60A5FA] tabular-nums">01</dt>
                    <dd className="text-[#E2E8F0] font-medium mt-1">Roll-verified peers</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[#60A5FA] tabular-nums">02</dt>
                    <dd className="text-[#E2E8F0] font-medium mt-1">Synergy scoring</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[#60A5FA] tabular-nums">03</dt>
                    <dd className="text-[#E2E8F0] font-medium mt-1">Squad chemistry</dd>
                  </div>
                </motion.dl>
              </motion.div>

              {/* Right: Live Interactive Product Console */}
              <motion.div
                initial={shouldReduceMotion ? undefined : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-6"
              >
                <HeroEcosystem onNavigate={onNavigate} />
              </motion.div>
            </div>
          </Container>
        </Section>

        {/* 2. PRODUCT STORYTELLING: DISCOVER -> MATCH -> CONNECT -> BUILD */}
        <Section spacing="lg" className="border-t border-white/[0.08] bg-[#05070D]/88">
          <Container size="xl">
            <ProductJourneySection onNavigate={onNavigate} />
          </Container>
        </Section>

        {/* 3. AI MATCH ENGINE BENTO SHOWCASE (3D scene visible behind) */}
        <Section spacing="lg" className="border-t border-white/[0.08]">
          <Container size="xl">
            <AIMatchShowcase onNavigate={onNavigate} />
          </Container>
        </Section>

        {/* 4. LIVE COLLABORATION POSTS & FORMING SQUADS */}
        <Section spacing="lg" className="border-t border-white/[0.08] bg-[#05070D]/88">
          <Container size="xl">
            <LiveOpportunitiesSection onNavigate={onNavigate} />
          </Container>
        </Section>

        {/* 5. STUDENT IDENTITY & VERIFIED PEERS (3D scene visible behind) */}
        <Section spacing="lg" className="border-t border-white/[0.08]">
          <Container size="xl">
            <StudentIdentityGrid onNavigate={onNavigate} />
          </Container>
        </Section>

        {/* 6. EDITORIAL CLOSING CTA */}
        <Section
          spacing="xl"
          className="border-t border-white/[0.08] bg-gradient-to-b from-[#05070D]/90 to-[#03050A] pb-24"
        >
          <Container size="md" className="text-center">
            <motion.div
              initial={shouldReduceMotion ? undefined : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#60A5FA]">
                College-Exclusive Collaboration
              </p>

              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-[1.04]">
                Your next teammate is already on{' '}
                <span className="font-brand font-normal text-[#60A5FA]">campus.</span>
              </h2>

              <p className="text-base sm:text-lg text-[#B4BCC8] max-w-xl mx-auto leading-relaxed">
                Join your campus peer network, break project ideas into clear roles, and lock balanced hackathon squads with confidence.
              </p>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => onNavigate('/signup')}
                  icon={<ArrowRight className="w-4 h-4" />}
                  iconPosition="right"
                  className="w-full sm:w-auto whitespace-nowrap shadow-xl shadow-[#2563FF]/30"
                  id="footer-cta-signup"
                >
                  Find your people
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => onNavigate('/discover')}
                  className="w-full sm:w-auto whitespace-nowrap bg-[#080B12]/90"
                  id="footer-cta-discover"
                >
                  Explore Directory
                </Button>
              </div>
            </motion.div>
          </Container>
        </Section>
      </div>
    </div>
  );
};
