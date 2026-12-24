import React from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  AlertOctagon,
  ShieldAlert,
  ChevronRight,
} from 'lucide-react';
import { RiskLevel, SafetySession } from '../../types/sentinel';

interface StatusRingProps {
  riskLevel: RiskLevel;
  sensorsLimited: boolean;
  updatedSecondsAgo: number;
  activeSession: SafetySession | null;
  onOpenExplainer: () => void;
  onFixSensors: () => void;
}

export const StatusRing: React.FC<StatusRingProps> = ({
  riskLevel,
  sensorsLimited,
  updatedSecondsAgo,
  activeSession,
  onOpenExplainer,
  onFixSensors,
}) => {
  // Compute commute progress if active
  const commuteProgress = React.useMemo(() => {
    if (!activeSession) return null;
    const start = new Date(activeSession.startedAt).getTime();
    const expectedMin = 30; // fallback duration if ETA is HH:MM
    let totalMs = expectedMin * 60 * 1000;
    if (activeSession.expectedArrivalTime) {
      const [hh, mm] = activeSession.expectedArrivalTime.split(':').map(Number);
      if (!isNaN(hh) && !isNaN(mm)) {
        const eta = new Date(start);
        eta.setHours(hh, mm, 0, 0);
        if (eta.getTime() < start) eta.setDate(eta.getDate() + 1);
        totalMs = Math.max(5 * 60 * 1000, eta.getTime() - start);
      }
    }
    const elapsed = Math.max(0, Date.now() - start);
    return Math.min(1, elapsed / totalMs);
  }, [activeSession, updatedSecondsAgo]);

  const getVisualState = () => {
    if (sensorsLimited) {
      return {
        colorClass: 'text-ink-3',
        strokeColor: 'var(--ink-3)',
        headline: 'Limited protection',
        subline: 'Sensors are off or paused',
        Icon: ShieldAlert,
      };
    }
    switch (riskLevel) {
      case 'HIGH':
        return {
          colorClass: 'text-risk-high',
          strokeColor: 'var(--risk-high)',
          headline: 'Strong unusual signals',
          subline: 'High risk level',
          Icon: AlertOctagon,
        };
      case 'MODERATE':
        return {
          colorClass: 'text-risk-mod',
          strokeColor: 'var(--risk-mod)',
          headline: 'Some unusual signals',
          subline: 'Moderate risk level',
          Icon: AlertTriangle,
        };
      case 'LOW':
      default:
        return {
          colorClass: 'text-risk-low',
          strokeColor: 'var(--risk-low)',
          headline: 'No unusual signals',
          subline: 'Low risk level',
          Icon: ShieldCheck,
        };
    }
  };

  const { colorClass, strokeColor, headline, subline, Icon } = getVisualState();

  const size = 184;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = commuteProgress !== null ? Math.max(0.08, commuteProgress) : 1;
  const dashOffset = circumference * (1 - progressRatio);

  return (
    <div className="flex flex-col items-center text-center py-3">
      {/* Signature Status Ring */}
      <div className="relative w-[184px] h-[184px] flex items-center justify-center">
        <svg className="w-full h-full -rotate-90" viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--border)"
            strokeWidth={strokeWidth}
            opacity={0.45}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            style={{ transition: 'stroke 300ms ease, stroke-dashoffset 400ms ease' }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
          <Icon className={`w-8 h-8 mb-1.5 ${colorClass}`} />
          <span className={`text-[13px] font-semibold ${colorClass}`}>
            {subline}
          </span>
          {activeSession && (
            <span className="text-[11px] font-medium text-ink-3 mt-1">
              Commute active
            </span>
          )}
        </div>
      </div>

      {/* Status Headline */}
      <h1 className="text-[28px] leading-[34px] font-bold text-ink tracking-tight mt-4">
        {headline}
      </h1>

      {/* Honest Freshness */}
      <p className="text-[13px] leading-[18px] text-ink-3 mt-1 tabular-nums">
        {sensorsLimited
          ? 'Enable location, mic, or motion for live checks'
          : `Updated ${updatedSecondsAgo} s ago`}
      </p>

      {/* Action Link */}
      <div className="mt-3 flex items-center gap-3">
        {sensorsLimited && (
          <button
            type="button"
            onClick={onFixSensors}
            className="min-h-[40px] px-4 rounded-[12px] bg-accent text-white text-[13px] font-semibold cursor-pointer"
          >
            Fix sensors
          </button>
        )}
        <button
          type="button"
          onClick={onOpenExplainer}
          className="min-h-[40px] px-3 rounded-[12px] text-[14px] font-semibold text-accent hover:bg-accent/10 inline-flex items-center gap-1 transition-colors cursor-pointer"
        >
          <span>Permissions &amp; Signals</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
