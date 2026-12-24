import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Users,
  MapPin,
  Mic,
  Activity,
  Server,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { SensorState, EmergencyContact } from '../types/sentinel';
import { AppTab } from './shell/AppShell';
import { Button } from './ui/Button';

interface SafetyReadinessViewProps {
  sensors: SensorState;
  contacts: EmergencyContact[];
  backendStatus: {
    status: string;
    geminiConfigured: boolean;
    database: string;
    timestamp?: string;
  } | null;
  onNavigateTab: (tab: AppTab) => void;
  onRequestGps: () => void;
  onRequestMic: () => void;
  onRequestMotion: () => void;
  onRefreshChecks: () => void;
}

export const SafetyReadinessView: React.FC<SafetyReadinessViewProps> = ({
  sensors,
  contacts,
  backendStatus,
  onNavigateTab,
  onRequestGps,
  onRequestMic,
  onRequestMotion,
  onRefreshChecks,
}) => {
  const items = [
    {
      id: 'contacts',
      title: 'Emergency contacts',
      icon: Users,
      isReady: contacts.length > 0,
      statusText:
        contacts.length > 0
          ? `${contacts.length} contact${contacts.length > 1 ? 's' : ''} saved`
          : 'No contacts added',
      actionText: contacts.length > 0 ? 'Manage' : 'Add contact',
      action: () => onNavigateTab('contacts'),
    },
    {
      id: 'gps',
      title: 'Location (GPS)',
      icon: MapPin,
      isReady: sensors.gpsActive && sensors.lat !== undefined,
      statusText:
        sensors.gpsActive && sensors.lat !== undefined
          ? `Active (±${Math.round(sensors.accuracy || 15)}m)`
          : 'Needs permission',
      actionText: sensors.gpsActive ? 'View map' : 'Enable',
      action: () => (sensors.gpsActive ? onNavigateTab('map') : onRequestGps()),
    },
    {
      id: 'mic',
      title: 'Microphone sound guard',
      icon: Mic,
      isReady: sensors.micActive,
      statusText: sensors.micActive
        ? `Active (${sensors.currentAudioLevel} dB)`
        : 'Off — tap to enable',
      actionText: sensors.micActive ? 'Active' : 'Enable',
      action: onRequestMic,
    },
    {
      id: 'motion',
      title: 'Motion sensor',
      icon: Activity,
      isReady: sensors.motionActive,
      statusText: sensors.motionActive
        ? `Active (${sensors.currentMotionMagnitude.toFixed(1)} m/s²)`
        : 'Off — tap to enable',
      actionText: sensors.motionActive ? 'Active' : 'Enable',
      action: onRequestMotion,
    },
    {
      id: 'backend',
      title: 'Cloud backend',
      icon: Server,
      isReady: backendStatus?.status === 'healthy',
      statusText:
        backendStatus?.status === 'healthy'
          ? 'Connected'
          : 'Offline (SOS still works via cache)',
      actionText: 'Recheck',
      action: onRefreshChecks,
    },
    {
      id: 'gemini',
      title: 'AI Guardian service',
      icon: Sparkles,
      isReady: Boolean(backendStatus?.geminiConfigured),
      statusText: backendStatus?.geminiConfigured
        ? 'Live Gemini connected'
        : 'Using offline safety rules',
      actionText: 'Open Guardian',
      action: () => onNavigateTab('guardian'),
    },
  ];

  // Failed items first
  const sorted = [...items].sort((a, b) => Number(a.isReady) - Number(b.isReady));
  const readyCount = items.filter((i) => i.isReady).length;

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] leading-[28px] font-bold text-ink tracking-tight">
            {readyCount} of {items.length} ready
          </h1>
          <p className="text-[14px] text-ink-2 mt-0.5">
            Items needing attention are listed first.
          </p>
        </div>
        <Button variant="secondary" onClick={onRefreshChecks}>
          <RefreshCw className="w-4 h-4 text-accent" />
          <span>Recheck</span>
        </Button>
      </div>

      <div className="bg-surface border border-border rounded-[16px] divide-y divide-border overflow-hidden">
        {sorted.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className="px-4 py-3.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                {item.isReady ? (
                  <CheckCircle2 className="w-5 h-5 text-risk-low shrink-0" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-risk-mod shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-ink flex items-center gap-1.5">
                    <Icon className="w-4 h-4 text-ink-3 shrink-0" />
                    <span className="truncate">{item.title}</span>
                  </div>
                  <div className="text-[13px] text-ink-3 truncate mt-0.5">
                    {item.statusText}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={item.action}
                className={`min-h-[40px] px-3.5 rounded-[12px] text-[13px] font-semibold shrink-0 cursor-pointer ${
                  item.isReady
                    ? 'bg-raised text-ink-2 border border-border'
                    : 'bg-accent text-white'
                }`}
              >
                {item.actionText}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
