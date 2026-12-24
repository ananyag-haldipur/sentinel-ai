import React, { useEffect, useState } from 'react';
import {
  Navigation,
  Share2,
  Phone,
  MapPin,
  Users,
  Clock,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import {
  RiskAssessment,
  SensorState,
  EmergencyContact,
  SafetyEvent,
  CrimeHotspot,
  SafetySession,
} from '../../types/sentinel';
import { StatusRing } from './StatusRing';
import { RiskExplainerSheet } from './RiskExplainerSheet';
import { Button } from '../ui/Button';
import { ListRow } from '../ui/ListRow';
import { AppTab } from '../shell/AppShell';

interface HomeViewProps {
  assessment: RiskAssessment | null;
  sensors: SensorState;
  contacts: EmergencyContact[];
  recentEvents: SafetyEvent[];
  hotspots: CrimeHotspot[];
  activeSession: SafetySession | null;
  readinessPendingCount: number;
  onNavigateTab: (tab: AppTab) => void;
  onOpenCheckIn: () => void;
  onToggleGps: () => void;
  onToggleMic: () => void;
  onToggleMotion: () => void;
  onRefreshTelemetry: () => void;
  voiceLang?: string;
  onChangeVoiceLang?: (lang: string) => void;
  geminiConfigured?: boolean;
}

export const HomeView: React.FC<HomeViewProps> = ({
  assessment,
  sensors,
  contacts,
  recentEvents,
  hotspots,
  activeSession,
  readinessPendingCount,
  onNavigateTab,
  onOpenCheckIn,
  onToggleGps,
  onToggleMic,
  onToggleMotion,
  onRefreshTelemetry,
  voiceLang = 'en-IN',
  onChangeVoiceLang,
  geminiConfigured = false,
}) => {
  const [explainerOpen, setExplainerOpen] = useState(false);
  const [updatedSecondsAgo, setUpdatedSecondsAgo] = useState(0);

  useEffect(() => {
    setUpdatedSecondsAgo(0);
    const id = setInterval(() => {
      setUpdatedSecondsAgo((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [assessment?.timestamp]);

  const sensorsLimited =
    !sensors.gpsActive && !sensors.micActive && !sensors.motionActive;

  const nearestHotspot = React.useMemo(() => {
    if (!sensors.lat || !sensors.lng || hotspots.length === 0) return null;
    let best: { spot: CrimeHotspot; distKm: number } | null = null;
    for (const spot of hotspots) {
      const dLat = (spot.lat - sensors.lat) * 111;
      const dLng =
        (spot.lng - sensors.lng) * 111 * Math.cos((sensors.lat * Math.PI) / 180);
      const distKm = Math.sqrt(dLat * dLat + dLng * dLng);
      if (!best || distKm < best.distKm) best = { spot, distKm };
    }
    return best;
  }, [sensors.lat, sensors.lng, hotspots]);

  const lastCheckIn = recentEvents.find(
    (e) => e.eventType === 'MANUAL_CHECKIN'
  );

  const lastCheckInText = lastCheckIn
    ? new Date(lastCheckIn.timestamp).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'None yet';

  return (
    <div className="space-y-6">
      {/* Readiness Banner — shown ONLY when something needs fixing */}
      {readinessPendingCount > 0 && (
        <button
          type="button"
          onClick={() => onNavigateTab('readiness')}
          className="w-full p-3.5 rounded-[16px] bg-risk-mod/12 border border-risk-mod/35 flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <AlertTriangle className="w-5 h-5 text-risk-mod shrink-0" />
            <div className="min-w-0">
              <div className="text-[14px] font-semibold text-ink">
                {readinessPendingCount} safety check{readinessPendingCount > 1 ? 's' : ''} need attention
              </div>
              <div className="text-[12px] text-ink-2 truncate">
                Tap to review contacts or enable permissions
              </div>
            </div>
          </div>
          <span className="text-[13px] font-semibold text-risk-mod shrink-0">
            Fix
          </span>
        </button>
      )}

      {/* Desktop 2-column layout: Status + Actions (Left), Context + Activity (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <div className="lg:col-span-6 space-y-6 min-w-0">
          {/* Status Ring */}
          <StatusRing
            riskLevel={assessment?.riskLevel || 'LOW'}
            sensorsLimited={sensorsLimited}
            updatedSecondsAgo={updatedSecondsAgo}
            activeSession={activeSession}
            onOpenExplainer={() => setExplainerOpen(true)}
            onFixSensors={() => {
              if (!sensors.gpsActive) onToggleGps();
              onRefreshTelemetry();
            }}
          />

          {/* Quick Actions */}
          <div className="space-y-3">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => onNavigateTab('commute')}
            >
              <Navigation className="w-5 h-5" />
              <span>
                {activeSession ? 'View active commute' : 'Start safe commute'}
              </span>
            </Button>

            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={onOpenCheckIn}>
                <Share2 className="w-4 h-4 text-accent" />
                <span>Share location</span>
              </Button>
              <a
                href="tel:112"
                className="min-h-[48px] px-4 py-2.5 rounded-[12px] bg-raised text-ink border border-border font-semibold text-[15px] flex items-center justify-center gap-2 transition-transform duration-100 active:scale-[0.97]"
              >
                <Phone className="w-4 h-4 text-accent" />
                <span>Call 112</span>
              </a>
            </div>
          </div>

          {/* Summary Rows (clean dividers, no heavy cards) */}
          <div className="bg-surface border border-border rounded-[16px] divide-y divide-border overflow-hidden">
            <ListRow
              icon={<MapPin className="w-5 h-5 text-accent" />}
              title={
                nearestHotspot
                  ? `Nearby: ${nearestHotspot.spot.name.split('(')[0].trim()}`
                  : 'Nearby safety corridors'
              }
              subtitle={
                nearestHotspot
                  ? `${nearestHotspot.distKm.toFixed(1)} km away · ${nearestHotspot.spot.riskLevel} caution`
                  : 'View documented corridors on map'
              }
              trailing="Map"
              onClick={() => onNavigateTab('map')}
            />
            <ListRow
              icon={<Users className="w-5 h-5 text-accent" />}
              title={`Contacts: ${contacts.length} ready`}
              subtitle={
                contacts.length > 0
                  ? `Primary: ${
                      contacts.find((c) => c.isPreferred)?.name || contacts[0].name
                    }`
                  : 'Add at least one emergency contact'
              }
              trailing="Manage"
              onClick={() => onNavigateTab('contacts')}
            />
            <ListRow
              icon={<Clock className="w-5 h-5 text-ink-3" />}
              title={`Last check-in ${lastCheckInText}`}
              subtitle={lastCheckIn ? lastCheckIn.title : 'Tap Share location to check in'}
              onClick={onOpenCheckIn}
            />
          </div>
        </div>

        {/* Right Column (Desktop Context & Recent Activity) */}
        <div className="lg:col-span-6 space-y-6 min-w-0">
          {/* Active Commute Banner or Map Preview Card */}
          <div className="bg-surface border border-border rounded-[16px] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[18px] leading-[24px] font-bold text-ink">
                {activeSession ? 'Active commute' : 'Area overview'}
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab(activeSession ? 'commute' : 'map')}
                className="text-[13px] font-semibold text-accent cursor-pointer"
              >
                {activeSession ? 'Open commute' : 'Open full map'}
              </button>
            </div>

            {activeSession ? (
              <div className="space-y-2 text-[14px] text-ink-2">
                <div>
                  Heading to{' '}
                  <span className="font-semibold text-ink">
                    {activeSession.destination}
                  </span>
                </div>
                {activeSession.expectedArrivalTime && (
                  <div className="text-[13px] text-ink-3">
                    Expected arrival: {activeSession.expectedArrivalTime}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-[14px] leading-[21px] text-ink-2">
                {nearestHotspot
                  ? `Nearest documented corridor is ${nearestHotspot.spot.name} (${nearestHotspot.distKm.toFixed(
                      1
                    )} km away). Nearest police station: ${
                      nearestHotspot.spot.policeStationNearby
                    }.`
                  : 'Open the Safety Map to inspect documented Bengaluru transit corridors, lighting ratings, and nearby police stations.'}
              </p>
            )}
          </div>

          {/* Recent Activity */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-[18px] leading-[24px] font-bold text-ink">
                Recent activity
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab('history')}
                className="text-[13px] font-semibold text-accent cursor-pointer"
              >
                See all
              </button>
            </div>

            <div className="bg-surface border border-border rounded-[16px] divide-y divide-border overflow-hidden">
              {recentEvents.slice(0, 4).map((ev) => (
                <div
                  key={ev.id}
                  className="px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        ev.riskLevel === 'HIGH'
                          ? 'text-risk-high'
                          : ev.riskLevel === 'MODERATE'
                          ? 'text-risk-mod'
                          : 'text-risk-low'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-[14px] font-medium text-ink truncate">
                        {ev.title}
                      </div>
                      <div className="text-[12px] text-ink-3 truncate">
                        {ev.details}
                      </div>
                    </div>
                  </div>
                  <span className="text-[12px] text-ink-3 tabular-nums shrink-0">
                    {new Date(ev.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))}
              {recentEvents.length === 0 && (
                <div className="p-4 text-[14px] text-ink-3">
                  No recent events recorded.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Why This Level? Explainer Sheet */}
      <RiskExplainerSheet
        isOpen={explainerOpen}
        onClose={() => setExplainerOpen(false)}
        assessment={assessment}
        sensors={sensors}
        onToggleGps={onToggleGps}
        onToggleMic={onToggleMic}
        onToggleMotion={onToggleMotion}
        voiceLang={voiceLang}
        onChangeVoiceLang={onChangeVoiceLang}
        geminiConfigured={geminiConfigured}
      />
    </div>
  );
};
