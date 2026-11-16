import React, { useState } from 'react';
import {
  Shield,
  MapPin,
  Users,
  MessageSquare,
  History,
  Smartphone,
  Settings,
  Activity,
  CheckCircle2,
  Navigation,
  LogOut,
  User as UserIcon,
  Menu,
  X,
  AlertTriangle,
} from 'lucide-react';
import { User, RiskLevel } from '../types/sentinel';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  user: User | null;
  onOpenLogin: () => void;
  onLogout: () => void;
  onTriggerSos: () => void;
  currentRiskLevel: RiskLevel;
  monitoringActive: boolean;
  hasActiveSession: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  user,
  onOpenLogin,
  onLogout,
  onTriggerSos,
  currentRiskLevel,
  monitoringActive,
  hasActiveSession,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Shield },
    { id: 'session', label: 'Safety Session', icon: Navigation, badge: hasActiveSession ? 'Active' : undefined },
    { id: 'readiness', label: 'Readiness', icon: CheckCircle2 },
    { id: 'map', label: 'Safety Map', icon: MapPin },
    { id: 'contacts', label: 'Contacts', icon: Users },
    { id: 'guardian', label: 'Gemini Guardian', icon: MessageSquare },
    { id: 'monitoring', label: 'Device Monitor', icon: Activity },
    { id: 'history', label: 'History & Analytics', icon: History },
    { id: 'android', label: 'Android Setup', icon: Smartphone },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const getRiskColor = (level: RiskLevel) => {
    switch (level) {
      case 'HIGH':
        return 'text-red-400 bg-red-950/60 border border-red-500/50';
      case 'MODERATE':
        return 'text-amber-400 bg-amber-950/50 border border-amber-500/40';
      case 'LOW':
      default:
        return 'text-emerald-400 bg-emerald-950/40 border border-emerald-500/30';
    }
  };

  const handleNavClick = (tabId: string) => {
    setCurrentTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand Wordmark (Zone 1) */}
          <div
            className="flex items-center space-x-3 cursor-pointer shrink-0"
            onClick={() => handleNavClick('dashboard')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && handleNavClick('dashboard')}
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 via-teal-500 to-emerald-400 flex items-center justify-center shadow-md shadow-cyan-500/20">
              <Shield className="w-5 h-5 text-slate-950 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="font-extrabold text-base tracking-wider text-white">
                  SENTINEL<span className="text-cyan-400">AI</span>
                </span>
                <span className="text-[10px] font-mono text-cyan-400 font-semibold">v2.1</span>
              </div>
              <p className="text-[11px] text-slate-400 hidden xl:block leading-none">
                Intelligent Personal Safety &amp; Threat Anticipation
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links (Zone 2) */}
          <nav className="hidden lg:flex items-center space-x-1 xl:space-x-1.5 overflow-x-auto scrollbar-none py-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`relative flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-slate-850 text-cyan-300 font-semibold border border-cyan-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping ml-0.5" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Action Zone (Zone 3) */}
          <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
            {/* Real Hardware Monitoring Indicator */}
            <div className="hidden sm:flex items-center space-x-2 text-xs font-mono">
              <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                monitoringActive ? 'text-cyan-300 bg-cyan-950/60 border border-cyan-500/30' : 'text-slate-400 bg-slate-900 border border-slate-800'
              }`}>
                {monitoringActive ? 'GUARD LIVE' : 'GUARD READY'}
              </span>
              <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${getRiskColor(currentRiskLevel)}`}>
                {currentRiskLevel} RISK
              </span>
            </div>

            {/* Prominent Instant SOS Trigger */}
            <button
              onClick={onTriggerSos}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 active:scale-95 text-white font-bold text-xs uppercase tracking-wider shadow-md shadow-red-600/30 transition-all cursor-pointer"
              title="Activate Emergency SOS Signal"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span className="font-black">SOS</span>
            </button>

            {/* User Profile / Auth */}
            {user ? (
              <div className="flex items-center space-x-1.5 pl-2 border-l border-slate-800">
                <button
                  onClick={() => handleNavClick('settings')}
                  className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors text-xs font-medium flex items-center space-x-1"
                  title={`Logged in as ${user.name}`}
                >
                  <div className="w-6 h-6 rounded-md bg-cyan-950 border border-cyan-500/40 text-cyan-300 flex items-center justify-center font-bold text-[11px]">
                    {user.name.slice(0, 1).toUpperCase()}
                  </div>
                  <span className="hidden md:inline text-xs text-slate-200 max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
                </button>
                <button
                  onClick={onLogout}
                  className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-red-400 transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenLogin}
                className="flex items-center space-x-1 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-850 text-cyan-300 text-xs font-semibold border border-slate-800 transition-colors cursor-pointer"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-850 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-3 border-t border-slate-800/80 space-y-1">
            <div className="flex items-center justify-between px-3 py-1 text-xs text-slate-400 font-mono mb-2">
              <span>Guard: {monitoringActive ? 'ACTIVE' : 'READY'}</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getRiskColor(currentRiskLevel)}`}>
                {currentRiskLevel} RISK
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-medium text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-slate-850 text-cyan-300 font-semibold border border-cyan-500/40'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
