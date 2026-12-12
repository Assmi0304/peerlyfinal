import React, { useState } from 'react';
import { ArrowLeft, Lock, Mail, Eye, EyeOff, ShieldCheck, Zap, UserCheck, AlertCircle, ArrowRight } from 'lucide-react';
import { Container } from '../components/ui/Container';
import { Section } from '../components/ui/Section';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { useAuth } from '../hooks/useAuth';
import { DEMO_AUTH_ACCOUNTS } from '../data/mock/institutions';
import { AppRoute } from '../types';

export interface LoginPageProps {
  onNavigate: (path: AppRoute) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const { login, demoLogin, isLoading, error, clearError } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    if (!identifier.trim()) return;

    const result = await login({
      identifier: identifier.trim(),
      password,
    });

    if (result.success) {
      let redirectPath: AppRoute = '/dashboard';
      try {
        const stored = sessionStorage.getItem('peerly_auth_redirect');
        if (stored) {
          sessionStorage.removeItem('peerly_auth_redirect');
          redirectPath = stored as AppRoute;
        }
      } catch {
        // Fallback
      }
      onNavigate(redirectPath);
    }
  };

  const handleQuickDemoLogin = async (demoId: string) => {
    clearError();
    const result = await demoLogin(demoId);
    if (result.success) {
      let redirectPath: AppRoute = '/dashboard';
      try {
        const stored = sessionStorage.getItem('peerly_auth_redirect');
        if (stored) {
          sessionStorage.removeItem('peerly_auth_redirect');
          redirectPath = stored as AppRoute;
        }
      } catch {
        // Fallback
      }
      onNavigate(redirectPath);
    }
  };

  return (
    <Section spacing="lg" className="min-h-[85vh] flex items-center">
      <Container size="lg">
        
        {/* Top Back link */}
        <div className="mb-6">
          <button
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-mono text-[#A7ADB5] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Back to Home</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Login Form */}
          <div className="lg:col-span-6 space-y-6">
            <div className="rounded-3xl bg-[#0B0D10] border border-[#1A1F26] p-6 sm:p-8 lg:p-10 shadow-2xl space-y-6">
              
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#11151A] border border-[#1A1F26] text-xs font-mono text-[#3B82FF] mb-2">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>STUDENT ACCESS</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  Welcome back to Peerly
                </h1>
                <p className="text-xs sm:text-sm text-[#A7ADB5] mt-1 font-light leading-relaxed">
                  Log in with your verified campus email or college roll number.
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-300 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                
                {/* Identifier Input */}
                <div>
                  <label htmlFor="login-identifier" className="block text-xs font-semibold uppercase font-mono tracking-wider text-[#A7ADB5] mb-1.5">
                    College Roll Number or Email <span className="text-[#60A5FA]">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E97A4]" aria-hidden="true" />
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="e.g. 2101640100012 or student@psit.edu"
                      required
                      className="w-full pl-10 pr-4 py-2.5 bg-[#11151A] border border-[#1A1F26] rounded-xl text-sm font-mono text-white placeholder:text-[#8E97A4] focus:outline-none focus:border-[#2563FF] focus-visible:ring-2 focus-visible:ring-[#2563FF] transition-all"
                      id="login-identifier"
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="login-password" className="text-xs font-semibold uppercase font-mono tracking-wider text-[#A7ADB5]">
                      Password <span className="text-[#60A5FA]">*</span>
                    </label>
                    <span className="text-[11px] font-mono text-[#8E97A4]">
                      Campus Demo Session
                    </span>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E97A4]" aria-hidden="true" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-10 py-2.5 bg-[#11151A] border border-[#1A1F26] rounded-xl text-sm text-white placeholder:text-[#8E97A4] focus:outline-none focus:border-[#2563FF] focus-visible:ring-2 focus-visible:ring-[#2563FF] transition-all"
                      id="login-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8E97A4] hover:text-white transition-colors cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                    </button>
                  </div>
                </div>

                {/* Remember Me */}
                <div className="flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2 cursor-pointer text-[#A7ADB5] hover:text-white">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded bg-[#11151A] border-[#1A1F26] text-[#2563FF] focus-visible:ring-2 focus-visible:ring-[#2563FF]"
                    />
                    <span>Remember this device</span>
                  </label>
                </div>

                {/* Submit */}
                <Button
                  variant="primary"
                  size="lg"
                  type="submit"
                  isLoading={isLoading}
                  disabled={!identifier.trim()}
                  className="w-full shadow-lg shadow-[#2563FF]/30 mt-2"
                  id="btn-login-submit"
                >
                  Log In to Campus Workspace
                </Button>
              </form>

              {/* No account link */}
              <div className="pt-4 border-t border-[#1A1F26] text-center text-xs text-[#A7ADB5]">
                New to your campus network?{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('/signup')}
                  className="text-[#60A5FA] hover:underline font-bold font-mono cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]"
                  id="link-to-signup"
                >
                  Register Student Account →
                </button>
              </div>

            </div>
          </div>

          {/* Right Column: Instant Demo Access & Institutional Info */}
          <div className="lg:col-span-6 space-y-6">
            
            {/* Instant Demo Accounts Box */}
            <div className="rounded-3xl bg-[#0B0D10] border border-[#1A1F26] p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#60A5FA]" aria-hidden="true" />
                  <h3 className="font-bold text-white text-sm tracking-wide">
                    Instant Demo Student Personas
                  </h3>
                </div>
                <Badge variant="blue" size="sm">1-Click Auth</Badge>
              </div>

              <p className="text-xs text-[#A7ADB5] leading-relaxed">
                Experience Peerly immediately across different campus cohorts. Click any verified demo profile below:
              </p>

              <div className="space-y-2.5">
                {DEMO_AUTH_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.identifier}
                    type="button"
                    onClick={() => handleQuickDemoLogin(acc.identifier)}
                    className="w-full text-left p-3.5 rounded-xl bg-[#11151A] border border-[#1A1F26] hover:border-[#2563FF] hover:bg-[#2563FF]/5 transition-all duration-200 cursor-pointer flex items-center justify-between group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]"
                    id={`demo-account-${acc.studentId}`}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar name={acc.name} seed={acc.avatarSeed} size="md" status="online" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-xs group-hover:text-[#60A5FA] transition-colors">
                            {acc.name}
                          </span>
                          <span className="text-[10px] font-mono text-[#8E97A4]">({acc.collegeName})</span>
                        </div>
                        <p className="text-[11px] text-[#A7ADB5] font-light mt-0.5">{acc.role}</p>
                        <span className="text-[10px] font-mono text-[#60A5FA]">
                          Roll: {acc.rollNumber}
                        </span>
                      </div>
                    </div>

                    <ArrowRight className="w-4 h-4 text-[#8E97A4] group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>

            {/* Institutional Security Explainer */}
            <div className="p-5 rounded-2xl bg-[#0B0D10] border border-[#1A1F26] space-y-2.5 text-xs text-[#A7ADB5]">
              <div className="flex items-center gap-2 text-white font-semibold">
                <UserCheck className="w-4 h-4 text-emerald-400" />
                <span>Phase 4 Architecture Separation</span>
              </div>
              <p className="leading-relaxed">
                Phase 4 implements the client-side authentication repository and state lifecycle. When Phase 21 arrives, the <code className="text-[#3B82FF] font-mono text-[11px]">IAuthRepository</code> interface will be connected directly to production Express sessions and JWT tokens without altering any UI components.
              </p>
            </div>

          </div>

        </div>

      </Container>
    </Section>
  );
};
