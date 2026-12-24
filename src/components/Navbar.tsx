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
  LayoutGrid,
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
    { id: 'dashboard', label: 'Overview', icon: Shield },
    { id: 'session', label: 'Session', icon: Navigation, badge: hasActiveSession ? 'Active' : undefined },
    { id: 'readiness', label: 'Readiness', icon: CheckCircle2 },
    { id: 'map', label: 'Safety Map', icon: MapPin },
    { id: 'contacts', label: 'Contacts', icon: Users },
    { id: 'guardian', label: 'AI Guardian', icon: MessageSquare },
    { id: 'monitoring', label: 'Telemetry', icon: Activity },
    { id: 'history', label: 'Analytics', icon: History },
    { id: 'android', label: 'Android APK', icon: Smartphone },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const getRiskBadgeStyle = (level: RiskLevel) => {
    switch (level) {
      case 'HIGH':
        return 'text-red-400 bg-red-500/10 border border-red-500/30';
      case 'MODERATE':
        return 'text-amber-400 bg-amber-500/10 border border-amber-500/30';
      case 'LOW':
      default:
        return 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/25';
    }
  };

  const handleNavClick = (tabId: string) => {
    setCurrentTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#09090b]/90 backdrop-blur-xl border-b border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 gap-2 sm:gap-4">
            {/* Brand Wordmark */}
            <div
              className="flex items-center space-x-2.5 cursor-pointer shrink-0 min-w-0"
              onClick={() => handleNavClick('dashboard')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && handleNavClick('dashboard')}
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-zinc-100 flex items-center justify-center shadow-sm shrink-0">
                <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-zinc-950 stroke-[2.4]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center space-x-1.5">
                  <span className="font-bold text-sm sm:text-base tracking-tight text-white">
                    SENTINEL
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-medium">
                    PRO
                  </span>
                </div>
                <p className="text-[11px] text-zinc-500 hidden xl:block leading-none mt-0.5">
                  Personal Safety &amp; Threat Intelligence
                </p>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center space-x-0.5 xl:space-x-1 overflow-x-auto scrollbar-none py-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`relative flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                      isActive
                        ? 'bg-zinc-800/90 text-white border border-zinc-700/80 shadow-xs'
                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-blue-400' : 'text-zinc-500'}`} />
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 ml-0.5" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right Action Zone */}
            <div className="flex items-center space-x-1.5 sm:space-x-2.5 shrink-0">
              {/* Live Risk Indicator */}
              <div className="flex items-center space-x-1.5 text-[11px] font-mono">
                <span className={`hidden sm:inline-flex items-center gap-1.5 px-2 py-1 rounded-md font-medium ${
                  monitoringActive
                    ? 'text-blue-400 bg-blue-500/10 border border-blue-500/25'
                    : 'text-zinc-400 bg-zinc-900 border border-zinc-800'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${monitoringActive ? 'bg-blue-400 animate-pulse' : 'bg-zinc-500'}`} />
                  {monitoringActive ? 'ACTIVE' : 'STANDBY'}
                </span>
                <span className={`px-2 py-1 rounded-md font-semibold tracking-tight ${getRiskBadgeStyle(currentRiskLevel)}`}>
                  {currentRiskLevel}
                </span>
              </div>

              {/* Desktop SOS Button */}
              <button
                onClick={onTriggerSos}
                className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 active:scale-95 text-white font-semibold text-xs uppercase tracking-wider shadow-sm transition-all cursor-pointer"
                title="Activate Emergency SOS Signal"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>SOS</span>
              </button>

              {/* User Profile / Auth */}
              {user ? (
                <div className="flex items-center space-x-1 pl-1.5 sm:pl-2 border-l border-zinc-800">
                  <button
                    onClick={() => handleNavClick('settings')}
                    className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 transition-colors text-xs font-medium flex items-center space-x-1.5 cursor-pointer"
                    title={`Logged in as ${user.name}`}
                  >
                    <div className="w-5 h-5 rounded bg-blue-600 text-white flex items-center justify-center font-semibold text-[11px]">
                      {user.name.slice(0, 1).toUpperCase()}
                    </div>
                    <span className="hidden md:inline text-xs text-zinc-200 max-w-[90px] truncate">{user.name.split(' ')[0]}</span>
                  </button>
                  <button
                    onClick={onLogout}
                    className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-red-400 transition-colors cursor-pointer"
                    title="Sign Out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={onOpenLogin}
                  className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs font-medium border border-zinc-800 transition-colors cursor-pointer"
                >
                  <UserIcon className="w-3.5 h-3.5 text-zinc-400" />
                  <span className="hidden xs:inline">Sign In</span>
                </button>
              )}

              {/* Mobile Hamburger Toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Mobile Full Menu Drawer */}
          {mobileMenuOpen && (
            <div className="lg:hidden py-3 border-t border-zinc-800/80 space-y-2 animate-in fade-in duration-150">
              <div className="flex items-center justify-between px-2 py-1 text-[11px] text-zinc-400 font-mono">
                <span>MONITORING: {monitoringActive ? 'LIVE' : 'STANDBY'}</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${getRiskBadgeStyle(currentRiskLevel)}`}>
                  {currentRiskLevel} RISK
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item.id)}
                      className={`flex items-center space-x-2 px-3 py-2.5 rounded-lg text-xs font-medium text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-zinc-800 text-white font-semibold border border-zinc-700'
                          : 'text-zinc-400 hover:text-zinc-100 bg-zinc-900/60 border border-zinc-800/60'
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-blue-400' : 'text-zinc-500'}`} />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Mobile Bottom Native App Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#09090b]/95 backdrop-blur-xl border-t border-zinc-800/90 px-2 py-1.5">
        <div className="grid grid-cols-5 items-center max-w-md mx-auto">
          <button
            onClick={() => handleNavClick('dashboard')}
            className={`flex flex-col items-center justify-center py-1 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'dashboard' ? 'text-blue-400' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span className="text-[10px] font-medium mt-0.5">Home</span>
          </button>

          <button
            onClick={() => handleNavClick('session')}
            className={`relative flex flex-col items-center justify-center py-1 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'session' ? 'text-blue-400' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Navigation className="w-4 h-4" />
            <span className="text-[10px] font-medium mt-0.5">Session</span>
            {hasActiveSession && (
              <span className="absolute top-1 right-4 w-1.5 h-1.5 rounded-full bg-emerald-400" />
            )}
          </button>

          <div className="flex justify-center">
            <button
              onClick={onTriggerSos}
              className="flex flex-col items-center justify-center w-12 h-12 -mt-4 rounded-full bg-red-600 hover:bg-red-500 active:scale-95 text-white shadow-lg shadow-red-600/30 border-4 border-[#09090b] transition-transform cursor-pointer"
              aria-label="Emergency SOS"
            >
              <span className="text-[11px] font-black tracking-wider">SOS</span>
            </button>
          </div>

          <button
            onClick={() => handleNavClick('map')}
            className={`flex flex-col items-center justify-center py-1 rounded-lg transition-colors cursor-pointer ${
              currentTab === 'map' ? 'text-blue-400' : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span className="text-[10px] font-medium mt-0.5">Map</span>
          </button>

          <button
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className={`flex flex-col items-center justify-center py-1 rounded-lg transition-colors cursor-pointer ${
              mobileMenuOpen || !['dashboard', 'session', 'map'].includes(currentTab)
                ? 'text-blue-400'
                : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span className="text-[10px] font-medium mt-0.5">More</span>
          </button>
        </div>
      </nav>
    </>
  );
};
