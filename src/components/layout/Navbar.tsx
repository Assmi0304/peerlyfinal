import React, { useState, useEffect, useRef } from 'react';
import { Menu, X, Play, Sparkles, Bell, LogOut, User, Settings, ChevronDown } from 'lucide-react';
import { PeerlyLogo } from '../branding/PeerlyLogo';
import { Button } from '../ui/Button';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { useAuth } from '../../hooks/useAuth';
import { AppRoute } from '../../types';
import { cn } from '../../lib/utils/cn';

export interface NavbarProps {
  currentPath: string;
  onNavigate: (path: AppRoute) => void;
  onReplayIntro?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  onNavigate,
  onReplayIntro,
}) => {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const userMenuContainerRef = useRef<HTMLDivElement>(null);
  const userMenuTriggerRef = useRef<HTMLButtonElement>(null);

  const navLinks: { label: string; path: AppRoute; protected?: boolean }[] = [
    { label: 'Home', path: '/' },
    { label: 'Dashboard', path: '/dashboard', protected: true },
    { label: 'Discover', path: '/discover', protected: true },
    { label: 'Posts', path: '/posts', protected: true },
    { label: 'Matches', path: '/matches', protected: true },
    { label: 'Teams', path: '/teams', protected: true },
    { label: 'Messages', path: '/messages', protected: true },
    { label: 'Hubs', path: '/chatrooms', protected: true },
    { label: 'Ranks', path: '/leaderboard', protected: true },
    { label: 'Pilot', path: '/pilot' },
    { label: 'About', path: '/about' },
  ];

  // Close user dropdown on Escape or outside click
  useEffect(() => {
    if (!userDropdownOpen) return;

    const handleOutside = (e: MouseEvent) => {
      if (userMenuContainerRef.current && !userMenuContainerRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setUserDropdownOpen(false);
        userMenuTriggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [userDropdownOpen]);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileMenuOpen]);

  const handleNavClick = (path: AppRoute) => {
    onNavigate(path);
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  };

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    onNavigate('/login');
  };

  const focusRingClass =
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#000000]';

  return (
    <header className="sticky top-0 z-40 w-full bg-[#03050A]/94 border-b border-white/[0.08]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#2563FF] focus:text-white focus:text-xs focus:font-mono"
      >
        Skip to main content
      </a>

      <nav
        aria-label="Primary campus navigation"
        className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-4 sm:py-5 flex items-center justify-between"
      >
        {/* Left: Brand Wordmark & Nav Links */}
        <div className="flex items-center gap-6 lg:gap-8">
          <PeerlyLogo
            variant="default"
            interactive
            onClick={() => handleNavClick('/')}
          />

          {/* Desktop Navigation Links */}
          <div className="hidden xl:flex items-center gap-5 text-[12px] font-medium tracking-wide uppercase text-[#A7ADB5]">
            {navLinks.map((link) => {
              const isActive = currentPath === link.path;
              return (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => handleNavClick(link.path)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'transition-colors duration-200 select-none cursor-pointer rounded px-1 py-0.5',
                    focusRingClass,
                    isActive ? 'text-white font-semibold' : 'hover:text-white'
                  )}
                >
                  {link.label}
                </button>
              );
            })}
          </div>

          {/* Medium Screen Compact Links */}
          <div className="hidden md:flex xl:hidden items-center gap-5 text-[12px] font-medium tracking-wide uppercase text-[#A7ADB5]">
            {[
              { label: 'Home', path: '/' as AppRoute },
              { label: 'Dashboard', path: '/dashboard' as AppRoute },
              { label: 'Discover', path: '/discover' as AppRoute },
              { label: 'Posts', path: '/posts' as AppRoute },
              { label: 'Matches', path: '/matches' as AppRoute },
              { label: 'Teams', path: '/teams' as AppRoute },
            ].map((link) => {
              const isActive = currentPath === link.path;
              return (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => handleNavClick(link.path)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'transition-colors duration-200 select-none cursor-pointer rounded px-1 py-0.5',
                    focusRingClass,
                    isActive ? 'text-white font-semibold' : 'hover:text-white'
                  )}
                >
                  {link.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Actions */}
        <div className="hidden md:flex items-center gap-4 lg:gap-5">
          {/* Notification Shortcut */}
          {isAuthenticated && (
            <button
              type="button"
              onClick={() => handleNavClick('/notifications')}
              className={cn(
                'p-2 rounded-full border border-[#1A1F26] bg-[#11151A]/80 transition-colors relative cursor-pointer',
                focusRingClass,
                currentPath === '/notifications' ? 'text-white border-[#2563FF]' : 'text-[#A7ADB5] hover:text-white'
              )}
              title="Notifications"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#2563FF]" aria-hidden="true" />
            </button>
          )}

          {onReplayIntro && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onReplayIntro();
              }}
              title="Replay cinematic intro"
              aria-label="Replay cinematic intro"
              id="navbar-replay-intro-btn"
              className={cn(
                'flex items-center gap-1.5 text-[10px] uppercase font-mono tracking-widest text-[#A7ADB5] hover:text-[#60A5FA] transition-colors py-1 px-3 rounded-full border border-[#1A1F26] bg-[#11151A]/80 hover:border-[#2563FF]/40 cursor-pointer select-none',
                focusRingClass
              )}
            >
              <Play className="w-2.5 h-2.5 text-[#3B82FF] fill-[#3B82FF]" aria-hidden="true" />
              <span>Intro</span>
            </button>
          )}

          {/* Authenticated User Menu */}
          {isAuthenticated && user ? (
            <div className="relative" ref={userMenuContainerRef}>
              <button
                ref={userMenuTriggerRef}
                type="button"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className={cn(
                  'flex items-center gap-2.5 p-1.5 pr-3 rounded-full bg-[#11151A] border border-[#1A1F26] hover:border-[#2563FF]/50 transition-colors cursor-pointer select-none',
                  focusRingClass
                )}
                id="user-menu-button"
                aria-expanded={userDropdownOpen}
                aria-haspopup="menu"
                aria-controls="user-account-menu"
              >
                <Avatar name={user.fullName} seed={user.avatarSeed} size="sm" status="online" />
                <div className="text-left hidden lg:block">
                  <div className="text-xs font-bold text-white leading-none">{user.fullName.split(' ')[0]}</div>
                  <div className="text-[10px] font-mono text-[#60A5FA] leading-none mt-0.5">{user.collegeRollNumber}</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#8E97A4]" aria-hidden="true" />
              </button>

              {userDropdownOpen && (
                <div
                  id="user-account-menu"
                  role="menu"
                  aria-label="Account menu"
                  className="absolute right-0 mt-2 w-64 rounded-2xl bg-[#0B0D10] border border-[#1A1F26] p-2 shadow-2xl z-50 space-y-1"
                >
                  <div className="p-3 border-b border-[#1A1F26]">
                    <div className="font-bold text-white text-xs">{user.fullName}</div>
                    <div className="text-[11px] font-mono text-[#A7ADB5] truncate">{user.email}</div>
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <Badge variant="blue" size="sm">{user.collegeName.split(',')[0]}</Badge>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleNavClick('/profile')}
                    className={cn(
                      'w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-[#A7ADB5] hover:text-white hover:bg-[#11151A] transition-colors cursor-pointer text-left',
                      focusRingClass
                    )}
                  >
                    <User className="w-4 h-4 text-[#60A5FA]" aria-hidden="true" />
                    <span>My Campus Profile</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleNavClick('/onboarding')}
                    className={cn(
                      'w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-[#A7ADB5] hover:text-white hover:bg-[#11151A] transition-colors cursor-pointer text-left',
                      focusRingClass
                    )}
                  >
                    <Sparkles className="w-4 h-4 text-[#38BDF8]" aria-hidden="true" />
                    <span>Onboarding Wizard</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleNavClick('/settings')}
                    className={cn(
                      'w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-[#A7ADB5] hover:text-white hover:bg-[#11151A] transition-colors cursor-pointer text-left',
                      focusRingClass
                    )}
                  >
                    <Settings className="w-4 h-4 text-[#8E97A4]" aria-hidden="true" />
                    <span>Account Settings</span>
                  </button>

                  <div className="pt-1 border-t border-[#1A1F26]">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className={cn(
                        'w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer text-left font-mono',
                        focusRingClass
                      )}
                      id="navbar-logout-btn"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      <span>Log Out Session</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleNavClick('/login')}
                className={cn(
                  'text-[12px] font-semibold uppercase tracking-wider text-[#A7ADB5] hover:text-white transition-colors cursor-pointer px-2 py-1 rounded',
                  focusRingClass
                )}
                id="nav-login-btn"
              >
                Log In
              </button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleNavClick('/signup')}
                className="px-4 py-2 rounded-full text-[12px] font-semibold uppercase tracking-wider"
                id="nav-signup-btn"
              >
                Join Network
              </Button>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle Button */}
        <div className="flex md:hidden items-center gap-2">
          {isAuthenticated && (
            <button
              type="button"
              onClick={() => handleNavClick('/notifications')}
              aria-label="Notifications"
              className={cn(
                'p-2 rounded-full text-[#A7ADB5] hover:text-white border border-[#1A1F26] transition-colors cursor-pointer relative',
                focusRingClass
              )}
            >
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#2563FF]" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={cn(
              'p-2 rounded-full text-[#A7ADB5] hover:text-white hover:bg-[#11151A] border border-[#1A1F26] transition-colors cursor-pointer',
              focusRingClass
            )}
            aria-label="Toggle mobile menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            id="mobile-menu-button"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden border-b border-[#1A1F26] bg-[#0B0D10] px-6 pt-4 pb-6 space-y-4 max-h-[85vh] overflow-y-auto"
        >
          {isAuthenticated && user && (
            <div className="p-3 rounded-xl bg-[#11151A] border border-[#1A1F26] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar name={user.fullName} seed={user.avatarSeed} size="md" status="online" />
                <div>
                  <div className="text-xs font-bold text-white">{user.fullName}</div>
                  <div className="text-[10px] font-mono text-[#60A5FA]">{user.collegeName.split(',')[0]}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className={cn('p-2 rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer', focusRingClass)}
                title="Log Out"
                aria-label="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((link) => {
              const isActive = currentPath === link.path;
              return (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => handleNavClick(link.path)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'text-left px-3.5 py-2 rounded-lg text-xs uppercase tracking-wider font-medium transition-colors cursor-pointer',
                    focusRingClass,
                    isActive
                      ? 'bg-[#2563FF]/15 text-[#60A5FA] border border-[#2563FF]/30'
                      : 'text-[#A7ADB5] hover:text-white hover:bg-[#11151A]'
                  )}
                >
                  {link.label}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#1A1F26] flex flex-col gap-2">
            {onReplayIntro && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMobileMenuOpen(false);
                  onReplayIntro();
                }}
                className={cn(
                  'w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-mono uppercase tracking-wider text-[#A7ADB5] hover:text-white border border-[#1A1F26] bg-[#11151A] cursor-pointer transition-colors',
                  focusRingClass
                )}
              >
                <Play className="w-3 h-3 text-[#3B82FF] fill-[#3B82FF]" aria-hidden="true" />
                <span>Replay Intro</span>
              </button>
            )}

            {isAuthenticated ? (
              <>
                <Button
                  variant="outline"
                  size="md"
                  className="w-full justify-center"
                  onClick={() => handleNavClick('/profile')}
                >
                  My Profile
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  className="w-full justify-center"
                  onClick={() => handleNavClick('/dashboard')}
                >
                  Go to Dashboard
                </Button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="md"
                  className="w-full justify-center"
                  onClick={() => handleNavClick('/login')}
                >
                  Log In
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  className="w-full justify-center"
                  onClick={() => handleNavClick('/signup')}
                >
                  Sign Up
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
