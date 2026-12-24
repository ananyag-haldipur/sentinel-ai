import React, { useState, useEffect } from 'react';
import {
  Navigation,
  Clock,
  CheckCircle2,
  Plus,
  Users,
  AlertTriangle,
  History,
} from 'lucide-react';
import { SafetySession, SensorState, EmergencyContact } from '../types/sentinel';
import { Button } from './ui/Button';

interface SafetySessionViewProps {
  activeSession: SafetySession | null;
  sessionHistory: SafetySession[];
  sensors: SensorState;
  contacts?: EmergencyContact[];
  onStartSession: (data: {
    destination: string;
    expectedArrivalTime?: string;
    checkInIntervalMinutes?: number;
    notes?: string;
    lat?: number;
    lng?: number;
  }) => Promise<void>;
  onCheckInSession: (sessionId: string, note?: string) => Promise<void>;
  onCompleteSession: (sessionId: string, status: 'COMPLETED' | 'CANCELLED') => Promise<void>;
}

export const SafetySessionView: React.FC<SafetySessionViewProps> = ({
  activeSession,
  sessionHistory,
  sensors,
  contacts = [],
  onStartSession,
  onCheckInSession,
  onCompleteSession,
}) => {
  const [destination, setDestination] = useState('');
  const [arrivalMinutes, setArrivalMinutes] = useState(30);
  const [extraMinutes, setExtraMinutes] = useState(0);
  const [intervalMinutes, setIntervalMinutes] = useState(15);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [nowMs, setNowMs] = useState(Date.now());

  useEffect(() => {
    setExtraMinutes(0);
    if (!activeSession) return;
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [activeSession?.id]);

  // Compute remaining seconds from expectedArrivalTime + extraMinutes
  const remainingInfo = React.useMemo(() => {
    if (!activeSession) return { remainingSec: 0, overdue: false };
    const start = new Date(activeSession.startedAt).getTime();
    let targetMs = start + (30 + extraMinutes) * 60 * 1000;

    if (activeSession.expectedArrivalTime) {
      const [hh, mm] = activeSession.expectedArrivalTime.split(':').map(Number);
      if (!isNaN(hh) && !isNaN(mm)) {
        const eta = new Date(start);
        eta.setHours(hh, mm, 0, 0);
        if (eta.getTime() < start) eta.setDate(eta.getDate() + 1);
        targetMs = eta.getTime() + extraMinutes * 60 * 1000;
      }
    }

    const diffSec = Math.floor((targetMs - nowMs) / 1000);
    return {
      remainingSec: Math.abs(diffSec),
      overdue: diffSec < 0,
    };
  }, [activeSession, nowMs, extraMinutes]);

  const formatCountdown = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hrs > 0) {
      return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) return;
    setSubmitting(true);
    try {
      const arrivalDate = new Date(Date.now() + arrivalMinutes * 60000);
      const arrivalFormatted = arrivalDate.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });

      await onStartSession({
        destination: destination.trim(),
        expectedArrivalTime: arrivalFormatted,
        checkInIntervalMinutes: intervalMinutes,
        notes: notes.trim() || undefined,
        lat: sensors.lat,
        lng: sensors.lng,
      });
      setDestination('');
      setNotes('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdd10Minutes = async () => {
    if (!activeSession) return;
    setExtraMinutes((m) => m + 10);
    await onCheckInSession(activeSession.id, 'Extended commute ETA by 10 minutes');
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-[22px] leading-[28px] font-bold text-ink tracking-tight">
          Safe Commute
        </h1>
        <p className="text-[14px] text-ink-2 mt-1">
          Set your destination and arrival time so Sentinel can watch your trip.
        </p>
      </div>

      {activeSession ? (
        /* Active Commute View */
        <div className="bg-surface border border-border rounded-[16px] p-5 sm:p-6 space-y-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-risk-low">
                <span className="w-2 h-2 rounded-full bg-risk-low animate-slow-pulse" />
                <span>Commute active</span>
              </div>
              <h2 className="text-[20px] font-bold text-ink mt-1">
                {activeSession.destination}
              </h2>
              {activeSession.expectedArrivalTime && (
                <p className="text-[13px] text-ink-3 mt-0.5">
                  Expected arrival: {activeSession.expectedArrivalTime}
                  {extraMinutes > 0 ? ` (+${extraMinutes} min)` : ''}
                </p>
              )}
            </div>
          </div>

          {/* Large Time Remaining */}
          <div className="py-4 border-y border-border text-center">
            <div className="text-[13px] font-semibold text-ink-3 mb-1">
              {remainingInfo.overdue ? 'Past expected arrival by' : 'Time remaining'}
            </div>
            <div
              className={`text-[52px] leading-[58px] font-bold tabular-nums tracking-tight ${
                remainingInfo.overdue ? 'text-risk-mod' : 'text-ink'
              }`}
            >
              {formatCountdown(remainingInfo.remainingSec)}
            </div>
            {remainingInfo.overdue && (
              <div className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-risk-mod">
                <AlertTriangle className="w-4 h-4" />
                <span>Tap “I’ve arrived” or add 10 minutes</span>
              </div>
            )}
          </div>

          {/* Plain Missed Check-In Policy */}
          <p className="text-[13px] leading-[19px] text-ink-2">
            If you miss a check-in ({activeSession.checkInIntervalMinutes || 15} min interval) or pass your expected arrival without confirming, Sentinel marks this commute overdue and readies an alert for your emergency contacts.
          </p>

          {/* 56px Primary "I've arrived" + Secondary "Add 10 minutes" */}
          <div className="space-y-3">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              disabled={submitting}
              onClick={async () => {
                setSubmitting(true);
                try {
                  await onCompleteSession(activeSession.id, 'COMPLETED');
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>I’ve arrived</span>
            </Button>

            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={handleAdd10Minutes}>
                <Plus className="w-4 h-4 text-accent" />
                <span>Add 10 minutes</span>
              </Button>
              <Button
                variant="outline"
                onClick={() => onCompleteSession(activeSession.id, 'CANCELLED')}
              >
                <span>Cancel commute</span>
              </Button>
            </div>
          </div>
        </div>
      ) : (
        /* Pre-Start Commute Form */
        <form
          onSubmit={handleStart}
          className="bg-surface border border-border rounded-[16px] p-5 space-y-5"
        >
          <div className="space-y-1.5">
            <label className="text-[13px] font-semibold text-ink-2 block">
              Destination
            </label>
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="e.g. Indiranagar Metro Station"
              required
              className="w-full min-h-[48px] px-3.5 bg-bg border border-border rounded-[12px] text-[15px] text-ink placeholder:text-ink-3 focus:outline-none focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[13px] font-semibold text-ink-2 block">
                Expected arrival
              </label>
              <select
                value={arrivalMinutes}
                onChange={(e) => setArrivalMinutes(Number(e.target.value))}
                className="w-full min-h-[48px] px-3.5 bg-bg border border-border rounded-[12px] text-[15px] text-ink focus:outline-none focus:border-accent"
              >
                <option value={15}>In 15 minutes</option>
                <option value={30}>In 30 minutes</option>
                <option value={45}>In 45 minutes</option>
                <option value={60}>In 1 hour</option>
                <option value={90}>In 1 hour 30 min</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[13px] font-semibold text-ink-2 block">
                Check-in reminder
              </label>
              <select
                value={intervalMinutes}
                onChange={(e) => setIntervalMinutes(Number(e.target.value))}
                className="w-full min-h-[48px] px-3.5 bg-bg border border-border rounded-[12px] text-[15px] text-ink focus:outline-none focus:border-accent"
              >
                <option value={10}>Every 10 minutes</option>
                <option value={15}>Every 15 minutes</option>
                <option value={30}>Every 30 minutes</option>
              </select>
            </div>
          </div>

          {/* Who Gets Alerted */}
          <div className="p-3.5 rounded-[12px] bg-bg border border-border space-y-1.5">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-ink">
              <Users className="w-4 h-4 text-accent" />
              <span>Who gets alerted if a check-in is missed</span>
            </div>
            <p className="text-[13px] text-ink-2">
              {contacts.length > 0
                ? contacts.map((c) => `${c.name} (${c.relationship})`).join(', ')
                : 'No emergency contacts added yet. Add a contact in the avatar menu so someone can be notified.'}
            </p>
            <p className="text-[12px] text-ink-3">
              If a check-in is missed or your arrival passes unconfirmed, Sentinel prepares an alert for these contacts.
            </p>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            disabled={submitting || !destination.trim()}
          >
            <Navigation className="w-5 h-5" />
            <span>{submitting ? 'Starting…' : 'Start safe commute'}</span>
          </Button>
        </form>
      )}

      {/* Past Commutes */}
      {sessionHistory.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 px-1 text-[14px] font-semibold text-ink-2">
            <History className="w-4 h-4" />
            <span>Past commutes</span>
          </div>
          <div className="bg-surface border border-border rounded-[16px] divide-y divide-border overflow-hidden">
            {sessionHistory.slice(0, 5).map((s) => (
              <div
                key={s.id}
                className="px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-[15px] font-medium text-ink truncate">
                    {s.destination}
                  </div>
                  <div className="text-[12px] text-ink-3 flex items-center gap-1.5 mt-0.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {new Date(s.startedAt).toLocaleDateString()} ·{' '}
                      {new Date(s.startedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
                <span
                  className={`text-[12px] font-semibold px-2.5 py-1 rounded-[10px] ${
                    s.status === 'COMPLETED'
                      ? 'bg-risk-low/12 text-risk-low'
                      : 'bg-raised text-ink-3'
                  }`}
                >
                  {s.status === 'COMPLETED' ? 'Arrived safely' : s.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
