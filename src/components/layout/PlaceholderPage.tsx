import React from 'react';
import { 
  Lock, 
  ArrowLeft, 
  Sparkles, 
  Compass, 
  LayoutDashboard, 
  User, 
  FileText, 
  Users, 
  MessageSquare, 
  MessagesSquare, 
  Shield, 
  Trophy, 
  Bell, 
  Settings,
  ArrowRight
} from 'lucide-react';
import { Container } from '../ui/Container';
import { Section } from '../ui/Section';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { AppRoute, RouteMeta } from '../../types';
import { ROUTES } from '../../lib/constants/routes';

export interface PlaceholderPageProps {
  currentPath: AppRoute;
  onNavigate: (path: AppRoute) => void;
}

const ICON_MAP: Record<string, React.ElementType> = {
  Home: LayoutDashboard,
  Compass: Compass,
  LayoutDashboard: LayoutDashboard,
  User: User,
  FileText: FileText,
  Sparkles: Sparkles,
  Users: Users,
  MessageSquare: MessageSquare,
  MessagesSquare: MessagesSquare,
  Shield: Shield,
  Trophy: Trophy,
  Bell: Bell,
  Settings: Settings,
};

export const PlaceholderPage: React.FC<PlaceholderPageProps> = ({
  currentPath,
  onNavigate,
}) => {
  const routeMeta = ROUTES.find((r) => r.path === currentPath) || {
    path: currentPath,
    label: currentPath.replace('/', '').toUpperCase() || 'Application',
    description: 'Upcoming student module.',
    category: 'application' as const,
    phase: 2,
    iconName: 'Compass',
  };

  const IconComponent = (routeMeta.iconName && ICON_MAP[routeMeta.iconName]) || Compass;

  // Other placeholder routes for easy navigation
  const siblingRoutes = ROUTES.filter(
    (r) => r.category === 'application' && r.path !== currentPath
  ).slice(0, 4);

  return (
    <Section spacing="md">
      <Container size="md">
        {/* Back navigation */}
        <div className="mb-6">
          <button
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs text-[#A7ADB5] hover:text-white transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to Home</span>
          </button>
        </div>

        {/* Hero Card */}
        <div className="rounded-2xl bg-[#0B0D10] border border-[#1E2530] p-6 sm:p-10 relative overflow-hidden">
          {/* Subtle accent glow */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#2563FF]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#11151A] border border-[#1E2530] flex items-center justify-center text-[#3B82FF]">
                  <IconComponent size={24} />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
                    {routeMeta.label}
                  </h1>
                  <span className="text-xs font-mono text-[#8E97A4]">{routeMeta.path}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Badge variant="blue" size="md">
                  Phase {routeMeta.phase} Roadmap
                </Badge>
                <Badge variant="neutral" size="md" dot>
                  Locked in Phase 1
                </Badge>
              </div>
            </div>

            <p className="text-sm sm:text-base text-[#A7ADB5] leading-relaxed max-w-2xl">
              {routeMeta.description}
            </p>

            {/* Notice Block */}
            <div className="p-4 sm:p-5 rounded-xl bg-[#11151A] border border-[#1E2530] flex items-start gap-3.5">
              <div className="p-2 rounded-lg bg-[#000000] border border-[#1E2530] text-[#A7ADB5] shrink-0 mt-0.5">
                <Lock size={16} />
              </div>
              <div className="space-y-1">
                <div className="text-xs font-semibold text-white uppercase tracking-wider">
                  Phase 1 Foundation Scope
                </div>
                <p className="text-xs sm:text-sm text-[#8E97A4] leading-relaxed">
                  Coming in a future Peerly phase. In Phase 1, we have locked the architecture, routing tokens, mock data models, and design systems to ensure clean scalability.
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="pt-2 flex flex-wrap gap-3">
              <Button
                variant="primary"
                size="sm"
                onClick={() => onNavigate('/')}
                icon={<ArrowLeft size={14} />}
              >
                Return to Overview
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onNavigate('/about')}
              >
                Explore Product Vision
              </Button>
            </div>
          </div>
        </div>

        {/* Sibling Application Routes for Phase 1 inspection */}
        <div className="mt-10 space-y-4">
          <div className="text-xs font-semibold text-[#8E97A4] uppercase tracking-wider">
            Explore Other Phase 1 Route Boundaries
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {siblingRoutes.map((route) => {
              const SibIcon = (route.iconName && ICON_MAP[route.iconName]) || Compass;
              return (
                <button
                  key={route.path}
                  onClick={() => onNavigate(route.path)}
                  className="flex items-center justify-between p-4 rounded-xl bg-[#0B0D10] border border-[#1E2530] hover:border-[#2563FF]/40 text-left transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#11151A] border border-[#1E2530] flex items-center justify-center text-[#A7ADB5] group-hover:text-[#3B82FF] transition-colors">
                      <SibIcon size={16} />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white group-hover:text-[#3B82FF] transition-colors">
                        {route.label}
                      </div>
                      <div className="text-[11px] font-mono text-[#8E97A4]">{route.path}</div>
                    </div>
                  </div>
                  <ArrowRight size={14} className="text-[#8E97A4] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                </button>
              );
            })}
          </div>
        </div>
      </Container>
    </Section>
  );
};
