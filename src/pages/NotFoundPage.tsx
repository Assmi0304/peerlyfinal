import React from 'react';
import { Compass, Home, LayoutDashboard, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { useAuth } from '../context/AuthContext';
import { AppRoute } from '../types';

export interface NotFoundPageProps {
  onNavigate: (route: AppRoute) => void;
  unrecognizedPath?: string;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigate, unrecognizedPath }) => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-16 px-4 bg-[#000000]">
      <Container size="sm">
        <div className="text-center bg-[#0B0D10] border border-[#1A1F26] rounded-2xl p-8 sm:p-12 shadow-2xl relative overflow-hidden">
          {/* Subtle electric blue ambient glow */}
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-64 bg-[#2563FF]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center">
            <div className="w-14 h-14 rounded-2xl bg-[#2563FF]/10 border border-[#2563FF]/30 flex items-center justify-center text-[#3B82FF] mb-6 shadow-[0_0_20px_rgba(37,99,255,0.15)]">
              <Compass className="w-7 h-7 animate-pulse" />
            </div>

            <span className="text-xs font-mono font-bold tracking-widest text-[#2563FF] uppercase mb-2">
              404 Error
            </span>

            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-3">
              Page Not Found
            </h1>

            <p className="text-sm text-[#A7ADB5] max-w-md mx-auto mb-2 leading-relaxed">
              The page or campus resource you are looking for does not exist, has been relocated, or is outside the active network.
            </p>

            {unrecognizedPath && (
              <div className="mt-1 mb-6 px-3 py-1 rounded-md bg-[#11151A] border border-[#1E2530] text-xs font-mono text-[#8E97A4]">
                Requested route: <span className="text-rose-400">{unrecognizedPath}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto mt-4">
              {isAuthenticated ? (
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => onNavigate('/dashboard')}
                  icon={<LayoutDashboard className="w-4 h-4" />}
                >
                  Return to Dashboard
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => onNavigate('/')}
                  icon={<Home className="w-4 h-4" />}
                >
                  Return Home
                </Button>
              )}

              <Button
                variant="secondary"
                size="md"
                onClick={() => onNavigate(isAuthenticated ? '/discover' : '/about')}
                icon={<ArrowLeft className="w-4 h-4" />}
              >
                {isAuthenticated ? 'Explore Peers' : 'About Peerly'}
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
};
