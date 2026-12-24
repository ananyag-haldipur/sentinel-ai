import React, { useState } from 'react';
import {
  Shield,
  Navigation,
  MapPin,
  MessageSquare,
  Users,
  History,
  Settings,
  CheckCircle2,
  Sun,
  Moon,
  Monitor,
  LogOut,
  LogIn,
  WifiOff,
  Sliders,
} from 'lucide-react';
import { User } from '../../types/sentinel';
import { SosButton } from './SosButton';
import { Sheet } from '../ui/Sheet';
import { ListRow } from '../ui/ListRow';
import { useTheme, ThemeMode } from '../ui/ThemeContext';

export type AppTab =
  | 'home'
  | 'commute'
  | 'map'
  | 'guardian'
  | 'contacts'
  | 'history'
  | 'readiness'
  | 'settings';

interface AppShellProps {
  currentTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  user: User | null;
  onOpenLogin: () => void;
  onLogout: () => void;
  onTapSos: () => void;
  onHoldSosImmediate: () => void;
  hasActiveSession: boolean;
  isOffline: boolean;
  activeScenario?: string;
  onOpenSimulator?: () => void;
  readinessPendingCount: number;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  currentTab,
  onSelectTab,
  user,
  onOpenLogin,
  onLogout,
  onTapSos,
  onHoldSosImmediate,
  hasActiveSession,
  isOffline,
  activeScenario = 'live',
  onOpenSimulator,
  readinessPendingCount,
  children,
}) => {
  const [avatarSheetOpen, setAvatarSheetOpen] = useState(false);
  const { mode, setMode, developerMode } = useTheme();

  const navSlots: Array<{
    id: 'home' | 'commute' | 'map' | 'guardian';
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: boolean;
  }> = [
    { id: 'home', label: 'Home', icon: Shield },
    { id: 'commute', label: 'Commute', icon: Navigation, badge: hasActiveSession },
    { id: 'map', label: 'Map', icon: MapPin },
    { id: 'guardian', label: 'Guardian', icon: MessageSquare },
  ];

  const handleAvatarNav = (tab: AppTab) => {
    setAvatarSheetOpen(false);
    onSelectTab(tab);
  };

  const isSimulated = activeScenario !== 'live';

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-bg text-ink flex flex-col lg:flex-row">
      {/* Desktop Left Rail (5 slots: Home, Commute, SOS, Map, Guardian) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-surface border-r border-border sticky top-0 h-screen justify-between p-4">
        <div className="space-y-6">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="flex items-center gap-3 px-2 py-1 text-left cursor-pointer"
          >
            <div className="w-9 h-9 rounded-[12px] bg-accent/15 border border-accent/30 flex items-center justify-center text-accent shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[17px] font-bold tracking-tight text-ink block leading-none">
                Sentinel
              </span>
              <span className="text-[12px] text-ink-3 mt-1 block leading-none">
                Personal Safety
              </span>
            </div>
          </button>

          {/* 5-slot Navigation */}
          <nav className="space-y-1.5">
            {navSlots.slice(0, 2).map((item) => {
              const Icon = item.icon;
              const active = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full min-h-[48px] px-3.5 rounded-[12px] flex items-center justify-between text-[15px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-accent/12 text-accent'
                      : 'text-ink-2 hover:text-ink hover:bg-raised/60'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span className="w-2 h-2 rounded-full bg-risk-low animate-slow-pulse" />
                  )}
                </button>
              );
            })}

            {/* SOS Center Slot in Rail */}
            <div className="py-4 flex justify-center">
              <SosButton
                variant="rail"
                onTap={onTapSos}
                onHoldImmediate={onHoldSosImmediate}
              />
            </div>

            {navSlots.slice(2).map((item) => {
              const Icon = item.icon;
              const active = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full min-h-[48px] px-3.5 rounded-[12px] flex items-center gap-3 text-[15px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-accent/12 text-accent'
                      : 'text-ink-2 hover:text-ink hover:bg-raised/60'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Desktop Avatar & Settings Trigger */}
        <div className="pt-4 border-t border-border space-y-2">
          {(developerMode || isSimulated) && onOpenSimulator && (
            <button
              type="button"
              onClick={onOpenSimulator}
              className="w-full min-h-[40px] px-3 rounded-[12px] bg-risk-mod/12 border border-risk-mod/30 text-risk-mod text-[13px] font-semibold flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Sliders className="w-4 h-4" />
                <span>{isSimulated ? 'Simulated data' : 'Simulator'}</span>
              </span>
              <span className="text-[11px] uppercase">{activeScenario.replace('_', ' ')}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setAvatarSheetOpen(true)}
            className="w-full min-h-[52px] px-3 py-2 rounded-[12px] hover:bg-raised/70 flex items-center justify-between gap-2 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-accent text-white flex items-center justify-center font-bold text-[14px] shrink-0">
                {user ? user.name.slice(0, 1).toUpperCase() : '?'}
              </div>
              <div className="min-w-0 text-left">
                <div className="text-[14px] font-semibold text-ink truncate">
                  {user ? user.name : 'Not signed in'}
                </div>
                <div className="text-[12px] text-ink-3 truncate">
                  {user ? 'Contacts, History, Settings' : 'Sign in or register'}
                </div>
              </div>
            </div>
            {readinessPendingCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-risk-mod shrink-0" />
            )}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile TopBar */}
        <header className="lg:hidden sticky top-0 z-30 bg-bg/92 backdrop-blur-md border-b border-border px-4 h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer"
          >
            <div className="w-8 h-8 rounded-[10px] bg-accent/15 border border-accent/30 flex items-center justify-center text-accent shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <span className="text-[17px] font-bold tracking-tight text-ink">
              Sentinel
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            {(developerMode || isSimulated) && onOpenSimulator && (
              <button
                type="button"
                onClick={onOpenSimulator}
                className="px-2.5 py-1 rounded-[10px] bg-risk-mod/15 border border-risk-mod/35 text-risk-mod text-[12px] font-semibold cursor-pointer"
              >
                {isSimulated ? 'Simulated data' : 'Sim'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setAvatarSheetOpen(true)}
              aria-label="Open account and settings menu"
              className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-accent text-white flex items-center justify-center font-bold text-[14px]">
                {user ? user.name.slice(0, 1).toUpperCase() : '?'}
              </div>
              {readinessPendingCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-risk-mod border-2 border-bg" />
              )}
            </button>
          </div>
        </header>

        {/* Connectivity Banner */}
        {isOffline && (
          <div className="bg-surface border-b border-border px-4 py-2.5 flex items-center justify-center gap-2 text-[13px] text-ink-2">
            <WifiOff className="w-4 h-4 text-risk-mod shrink-0" />
            <span>
              Offline mode — SOS still works using your cached contacts and SMS.
            </span>
          </div>
        )}

        {/* Viewport Content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-5 py-5 pb-28 lg:pb-8 min-w-0">
          {children}
        </main>
      </div>

      {/* Mobile BottomNav (5 slots with 72px center SOS button and 12px+ clearance) */}
      <nav
        aria-label="Primary navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-border px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-1.5"
      >
        <div className="max-w-md mx-auto flex items-center justify-around">
          {navSlots.slice(0, 2).map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative min-w-[52px] min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-[12px] transition-colors cursor-pointer ${
                  active ? 'text-accent' : 'text-ink-3 hover:text-ink'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-semibold leading-none">{item.label}</span>
                {item.badge && (
                  <span className="absolute top-1.5 right-2.5 w-2 h-2 rounded-full bg-risk-low animate-slow-pulse" />
                )}
              </button>
            );
          })}

          <SosButton
            variant="bottom-nav"
            onTap={onTapSos}
            onHoldImmediate={onHoldSosImmediate}
          />

          {navSlots.slice(2).map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`min-w-[52px] min-h-[48px] flex flex-col items-center justify-center gap-0.5 rounded-[12px] transition-colors cursor-pointer ${
                  active ? 'text-accent' : 'text-ink-3 hover:text-ink'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-semibold leading-none">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Avatar Menu Sheet */}
      <Sheet
        isOpen={avatarSheetOpen}
        onClose={() => setAvatarSheetOpen(false)}
        title={user ? user.name : 'Not signed in'}
        subtitle={user ? user.email : 'Sign in to sync your personal safety data'}
      >
        <div className="space-y-4">
          <div className="bg-surface border border-border rounded-[16px] divide-y divide-border overflow-hidden">
            <ListRow
              icon={<Users className="w-5 h-5" />}
              title="Emergency contacts"
              subtitle="Manage trusted responders"
              onClick={() => handleAvatarNav('contacts')}
            />
            <ListRow
              icon={<History className="w-5 h-5" />}
              title="History"
              subtitle="Past check-ins, commutes, and alerts"
              onClick={() => handleAvatarNav('history')}
            />
            <ListRow
              icon={<CheckCircle2 className="w-5 h-5" />}
              title="Readiness"
              subtitle={
                readinessPendingCount > 0
                  ? `${readinessPendingCount} item${readinessPendingCount > 1 ? 's' : ''} need attention`
                  : 'All safety checks ready'
              }
              onClick={() => handleAvatarNav('readiness')}
            />
            <ListRow
              icon={<Settings className="w-5 h-5" />}
              title="Settings"
              subtitle="Thresholds, Diagnostics, Developer mode"
              onClick={() => handleAvatarNav('settings')}
            />
          </div>

          {/* Theme Switcher */}
          <div className="bg-surface border border-border rounded-[16px] p-3.5">
            <div className="text-[13px] font-semibold text-ink-2 mb-2.5">Appearance</div>
            <div className="grid grid-cols-3 gap-2">
              {([
                { id: 'system', label: 'System', icon: Monitor },
                { id: 'dark', label: 'Dark', icon: Moon },
                { id: 'light', label: 'Light', icon: Sun },
              ] as Array<{ id: ThemeMode; label: string; icon: React.FC<{ className?: string }> }>).map(
                (opt) => {
                  const Icon = opt.icon;
                  const active = mode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setMode(opt.id)}
                      className={`min-h-[44px] rounded-[12px] flex items-center justify-center gap-1.5 text-[13px] font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-accent/15 border-accent text-accent'
                          : 'bg-bg border-border text-ink-2 hover:text-ink'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{opt.label}</span>
                    </button>
                  );
                }
              )}
            </div>
          </div>

          {/* Auth Action */}
          <div className="bg-surface border border-border rounded-[16px] overflow-hidden">
            {user ? (
              <ListRow
                icon={<LogOut className="w-5 h-5 text-risk-high" />}
                title="Sign out"
                onClick={() => {
                  setAvatarSheetOpen(false);
                  onLogout();
                }}
              />
            ) : (
              <ListRow
                icon={<LogIn className="w-5 h-5 text-accent" />}
                title="Sign in or create account"
                onClick={() => {
                  setAvatarSheetOpen(false);
                  onOpenLogin();
                }}
              />
            )}
          </div>
        </div>
      </Sheet>
    </div>
  );
};
