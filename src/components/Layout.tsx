import {
  BarChart3,
  BookOpen,
  Briefcase,
  CalendarDays,
  CheckSquare,
  Code2,
  Dumbbell,
  FolderGit2,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  UserCircle2,
  X,
} from 'lucide-react';
import React, { useState } from 'react';
import { useTracker } from '../context/TrackerContext';
import type { NavTab } from '../types/tracker';
import { getJourneyDayInfo } from '../utils/date';
import { computeSequentialSchedule } from '../utils/trackerEngine';
import { AccountMenu } from './AccountMenu';
import { SyncStatusBadge } from './SyncStatusBadge';

interface NavItem {
  id: NavTab;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    shortLabel: 'Home',
    icon: <LayoutDashboard className="w-4 h-4" />,
  },
  {
    id: 'checklist',
    label: "Today's Execution",
    shortLabel: 'Today',
    icon: <CheckSquare className="w-4 h-4" />,
  },
  {
    id: 'calendar',
    label: '90-Day Calendar',
    shortLabel: 'Calendar',
    icon: <CalendarDays className="w-4 h-4" />,
  },
  {
    id: 'projects',
    label: 'Projects',
    shortLabel: 'Projects',
    icon: <FolderGit2 className="w-4 h-4" />,
  },
  {
    id: 'learning',
    label: 'Learning Tracker',
    shortLabel: 'Learning',
    icon: <BookOpen className="w-4 h-4" />,
  },
  {
    id: 'dsa',
    label: 'DSA (Python)',
    shortLabel: 'DSA',
    icon: <Code2 className="w-4 h-4" />,
  },
  {
    id: 'english',
    label: 'English (30m)',
    shortLabel: 'English',
    icon: <MessageSquare className="w-4 h-4" />,
  },
  {
    id: 'fitness',
    label: 'Fitness',
    shortLabel: 'Fitness',
    icon: <Dumbbell className="w-4 h-4" />,
  },
  {
    id: 'jobs',
    label: 'Job Applications',
    shortLabel: 'Jobs',
    icon: <Briefcase className="w-4 h-4" />,
  },
  {
    id: 'reports',
    label: 'Weekly Reports',
    shortLabel: 'Reports',
    icon: <BarChart3 className="w-4 h-4" />,
  },
  {
    id: 'settings',
    label: 'Settings',
    shortLabel: 'Settings',
    icon: <Settings className="w-4 h-4" />,
  },
];

const MOBILE_PRIMARY_TABS: NavTab[] = ['dashboard', 'checklist', 'calendar', 'projects'];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    state,
    todayStr,
    activeTab,
    setActiveTab,
    user,
    displayUsername,
    signOut,
  } = useTracker();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const journey = getJourneyDayInfo(
    state.settings.startDate,
    state.settings.targetDays,
    todayStr
  );
  const sequential = computeSequentialSchedule(state, todayStr);

  const dayBadgeText = journey.isBeforeStart
    ? `Starts in ${journey.daysUntilStart}d`
    : sequential.allDaysCompleted
    ? `Day ${journey.targetDays}/${journey.targetDays} · Done`
    : `Learning Day ${sequential.currentLearningDay} of ${journey.targetDays}`;

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-black text-zinc-100 relative selection:bg-white selection:text-black">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-80 z-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 55% -15%, rgba(255,255,255,0.085), transparent 72%)',
        }}
      />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r border-white/[0.08] bg-[#050507]/95 backdrop-blur-xl z-30">
        <div className="p-5 border-b border-white/[0.07] flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white text-black text-xs font-bold tracking-tight shadow-[0_0_20px_rgba(255,255,255,0.18)]">
                A90
              </span>
              <span className="font-semibold text-base tracking-tight text-white">
                AI Dev 90
              </span>
            </div>
            <p className="mt-1.5 text-[11px] font-medium text-zinc-400">
              {dayBadgeText}
            </p>
          </div>
          <SyncStatusBadge />
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer active:scale-[0.98] ${
                  isActive
                    ? 'bg-white text-black font-semibold shadow-[0_0_24px_rgba(255,255,255,0.14)]'
                    : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/[0.07] space-y-2.5">
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
              AI App Dev Roadmap
            </p>
            <p className="mt-1 text-xs font-medium text-white font-mono-num">
              {state.settings.startDate} → {sequential.projectedEndDate}
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-400">
              {sequential.completedDaysCount}/{state.settings.targetDays} days completed
            </p>
          </div>

          {user && (
            <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-white/[0.025] border border-white/[0.08]">
              <div className="flex items-center gap-2 min-w-0">
                <UserCircle2 className="w-4 h-4 text-zinc-300 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">
                    {displayUsername}
                  </p>
                  <p className="text-[10px] text-zinc-400 truncate" title={user.email}>
                    {user.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void signOut()}
                title="Sign out"
                aria-label="Sign out"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.08] cursor-pointer shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-2 px-3 sm:px-4 py-3 border-b border-white/[0.08] bg-black/90 backdrop-blur-xl">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-black text-xs font-bold shadow-[0_0_16px_rgba(255,255,255,0.18)]">
            A90
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white leading-tight truncate">
              AI Dev 90
            </p>
            <p className="text-[11px] text-zinc-400 leading-tight truncate">
              {dayBadgeText}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <SyncStatusBadge />
          <AccountMenu />
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Open navigation menu"
            className="p-2 rounded-xl border border-white/[0.1] bg-white/[0.04] text-white active:scale-95 transition-transform cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Full Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/80 backdrop-blur-md">
          <div className="luxury-enter absolute right-0 top-0 bottom-0 w-72 bg-[#070709] border-l border-white/[0.1] p-4 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <span className="font-semibold text-sm text-white">Menu</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {user && (
              <div className="mt-3 rounded-2xl border border-white/[0.1] bg-white/[0.03] p-3 space-y-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-9 w-9 rounded-full bg-white text-black flex items-center justify-center shrink-0">
                    <UserCircle2 className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-white truncate">
                      {displayUsername}
                    </p>
                    <p className="text-[11px] text-zinc-400 truncate">
                      {user.email}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSelectTab('settings')}
                    className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl border border-white/[0.12] bg-white/[0.04] hover:bg-white/[0.09] text-[11px] font-medium text-white cursor-pointer"
                  >
                    <UserCircle2 className="w-3.5 h-3.5" />
                    <span>Profile</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      void signOut();
                    }}
                    className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl border border-rose-500/35 bg-rose-500/10 text-[11px] font-semibold text-rose-200 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}

            <div className="mt-3 space-y-1 flex-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-white text-black font-semibold'
                        : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="relative z-10 flex-1 lg:pl-64 pb-24 lg:pb-12">
        <div className="hidden lg:flex items-center justify-end gap-2.5 max-w-6xl mx-auto px-8 pt-5 -mb-2">
          <SyncStatusBadge />
          <AccountMenu showEmail />
        </div>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-white/[0.08] bg-black/92 backdrop-blur-xl px-2 py-1.5 grid grid-cols-5 gap-1"
        aria-label="Mobile Navigation"
      >
        {NAV_ITEMS.filter((item) => MOBILE_PRIMARY_TABS.includes(item.id)).map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTab(item.id)}
              className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium transition-all active:scale-95 ${
                isActive
                  ? 'bg-white text-black font-semibold shadow-[0_0_16px_rgba(255,255,255,0.14)]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {item.icon}
              <span className="mt-0.5 truncate max-w-full">{item.shortLabel}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium transition-all active:scale-95 ${
            !MOBILE_PRIMARY_TABS.includes(activeTab)
              ? 'bg-white text-black font-semibold shadow-[0_0_16px_rgba(255,255,255,0.14)]'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Menu className="w-4 h-4" />
          <span className="mt-0.5">More</span>
        </button>
      </nav>
    </div>
  );
};
