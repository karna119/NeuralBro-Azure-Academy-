import React from 'react';
import { Menu, X } from 'lucide-react';
import type { User } from 'firebase/auth';

export type TopNavSection = 'overview' | 'tracks' | 'exam' | 'notes';

interface TopBarProps {
  activeSection: TopNavSection;
  onSelectSection: (section: TopNavSection) => void;
  user: User | null;
  authLoading: boolean;
  onAuthAction: () => void;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
}

export function TopBar({
  activeSection,
  onSelectSection,
  user,
  authLoading,
  onAuthAction,
  mobileMenuOpen,
  onToggleMobileMenu,
}: TopBarProps) {
  const navItems: Array<{ id: TopNavSection; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'tracks', label: 'Curriculum' },
    { id: 'exam', label: 'Exam Lab' },
    { id: 'notes', label: 'Study Notes' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-white/8 bg-[#090C12]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 md:gap-8 px-4 sm:px-6">
        {/* Zone 1: Single-line brand wordmark */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label={mobileMenuOpen ? 'Close track navigation' : 'Open track navigation'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-300 transition-colors hover:bg-white/5 hover:text-white lg:hidden focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={() => onSelectSection('overview')}
            className="font-display text-base sm:text-lg font-semibold tracking-tight text-slate-50 whitespace-nowrap truncate hover:text-sky-400 transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 rounded"
          >
            Azure Neural Academy
          </button>
        </div>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 rounded ${
                  isActive ? 'text-sky-400' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1px] h-0.5 bg-sky-400"
                  />
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            disabled={authLoading}
            onClick={onAuthAction}
            className="rounded-lg bg-sky-500 px-3 py-2 sm:px-4 text-xs sm:text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            {authLoading
              ? 'Connecting...'
              : user
                ? `Sign Out (${user.displayName?.split(' ')[0] || 'Account'})`
                : 'Cloud Sync'}
          </button>
        </div>
      </div>
    </header>
  );
}
