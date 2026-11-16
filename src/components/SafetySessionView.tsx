import React, { useState, useEffect } from 'react';
import {
  Navigation,
  Clock,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Play,
  Square,
  Share2,
  History,
  Timer,
  ChevronRight,
  Info,
} from 'lucide-react';
import { SafetySession, SensorState } from '../types/sentinel';

interface SafetySessionViewProps {
  activeSession: SafetySession | null;
  sessionHistory: SafetySession[];
  sensors: SensorState;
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
  onStartSession,
  onCheckInSession,
  onCompleteSession,
}) => {
  const [destination, setDestination] = useState('');
  const [arrivalMinutes, setArrivalMinutes] = useState(30);
  const [intervalMinutes, setIntervalMinutes] = useState(15);
  const [notes, setNotes] = useState('');
  const [checkInNote, setCheckInNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Timer loop for active session
  useEffect(() => {
    if (!activeSession) {
      setElapsedSeconds(0);
      return;
    }

    const startTime = new Date(activeSession.startedAt).getTime();
    const interval = setInterval(() => {
      const now = Date.now();
      setElapsedSeconds(Math.max(0, Math.floor((now - startTime) / 1000)));
    }, 1000);

    return () => clearInterval(interval);
  }, [activeSession]);

  const formatTimer = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    const hours = Math.floor(mins / 60);
    const remMins = mins % 60;
    if (hours > 0) {
      return `${hours}h ${remMins.toString().padStart(2, '0')}m ${secs.toString().padStart(2, '0')}s`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) return;

    setSubmitting(true);
    try {
      const expectedTime = new Date(Date.now() + arrivalMinutes * 60000).toISOString();
      await onStartSession({
        destination: destination.trim(),
        expectedArrivalTime: expectedTime,
        checkInIntervalMinutes: intervalMinutes,
        notes: notes.trim(),
        lat: sensors.lat,
        lng: sensors.lng,
      });
      setDestination('');
      setNotes('');
    } catch (err: any) {
      alert('Failed to start session: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckIn = async () => {
    if (!activeSession) return;
    setSubmitting(true);
    try {
      await onCheckInSession(activeSession.id, checkInNote || 'User confirmed status in transit.');
      setCheckInNote('');
    } catch (err: any) {
      alert('Check-in failed: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Check if session has exceeded expected arrival time
  const isOverdue = activeSession?.expectedArrivalTime
    ? Date.now() > new Date(activeSession.expectedArrivalTime).getTime()
    : false;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-lg font-bold text-white tracking-wide">User-Controlled Safety Session</h1>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold uppercase ${
              activeSession
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                : 'bg-slate-800 text-slate-400'
            }`}>
              {activeSession ? 'SESSION ACTIVE' : 'NO ACTIVE SESSION'}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time commute tracking, interval check-in reminders, and safe arrival confirmation
          </p>
        </div>
      </div>

      {/* Active Session Display */}
      {activeSession ? (
        <div className={`p-6 rounded-2xl border shadow-2xl relative overflow-hidden space-y-6 ${
          isOverdue
            ? 'bg-gradient-to-b from-amber-950/40 via-slate-900 to-slate-900 border-amber-500/50'
            : 'bg-gradient-to-b from-cyan-950/30 via-slate-900 to-slate-900 border-cyan-500/40'
        }`}>
          {isOverdue && (
            <div className="p-3.5 rounded-xl bg-amber-950/60 border border-amber-500/50 text-amber-300 text-xs flex items-center space-x-2.5">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-amber-400" />
              <span>
                <strong>Commute Window Exceeded:</strong> Expected arrival time was reached. Please confirm your safe arrival below.
              </span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
            <div>
              <span className="text-[11px] font-mono text-cyan-400 font-semibold uppercase tracking-wider block">
                Destination Target
              </span>
              <h2 className="text-xl font-extrabold text-white mt-0.5">{activeSession.destination}</h2>
              {activeSession.notes && (
                <p className="text-xs text-slate-400 mt-1">{activeSession.notes}</p>
              )}
            </div>

            <div className="sm:text-right">
              <span className="text-[10px] font-mono text-slate-500 uppercase block">Elapsed Time</span>
              <div className="text-3xl font-black text-white font-mono tracking-tight tabular-nums">
                {formatTimer(elapsedSeconds)}
              </div>
            </div>
          </div>

          {/* Telemetry and Milestones */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-850">
              <span className="text-slate-500 font-semibold text-[10px] uppercase block">Started At</span>
              <span className="font-mono text-slate-200 mt-0.5 block">
                {new Date(activeSession.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-850">
              <span className="text-slate-500 font-semibold text-[10px] uppercase block">Expected By</span>
              <span className="font-mono text-cyan-300 mt-0.5 block">
                {activeSession.expectedArrivalTime
                  ? new Date(activeSession.expectedArrivalTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                  : 'Flexible'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-850">
              <span className="text-slate-500 font-semibold text-[10px] uppercase block">GPS Location</span>
              <span className="font-mono text-emerald-400 mt-0.5 block truncate">
                {sensors.lat && sensors.lng
                  ? `${sensors.lat.toFixed(4)}, ${sensors.lng.toFixed(4)}`
                  : 'Location fix unavailable'}
              </span>
            </div>
          </div>

          {/* Action Row */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="text"
                value={checkInNote}
                onChange={(e) => setCheckInNote(e.target.value)}
                placeholder="Optional check-in note (e.g. Boarded Metro at Indiranagar)..."
                className="flex-1 px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
              <button
                onClick={handleCheckIn}
                disabled={submitting}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-xs border border-slate-700 transition-colors cursor-pointer shrink-0"
              >
                Periodic Check-In
              </button>
            </div>

            <div className="flex items-center space-x-3 pt-2">
              <button
                onClick={() => onCompleteSession(activeSession.id, 'COMPLETED')}
                disabled={submitting}
                className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/20 transition-all cursor-pointer flex items-center justify-center space-x-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>I Have Arrived Safely</span>
              </button>
              <button
                onClick={() => {
                  if (window.confirm('Are you sure you want to cancel this safety session?')) {
                    onCompleteSession(activeSession.id, 'CANCELLED');
                  }
                }}
                disabled={submitting}
                className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase transition-colors cursor-pointer"
              >
                End Session
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Start New Session Form */
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
          <div className="pb-3 border-b border-slate-800">
            <h2 className="text-base font-bold text-white flex items-center space-x-2">
              <Play className="w-4 h-4 text-cyan-400" />
              <span>Start New Safety Commute Session</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Specify your destination to enable automatic timer tracking and check-in reminders
            </p>
          </div>

          <form onSubmit={handleStart} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Destination Target *</label>
                <input
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Indiranagar Residence, Office, Metro Station"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Expected Commute Duration</label>
                <select
                  value={arrivalMinutes}
                  onChange={(e) => setArrivalMinutes(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value={15}>15 Minutes</option>
                  <option value={30}>30 Minutes</option>
                  <option value={45}>45 Minutes</option>
                  <option value={60}>60 Minutes (1 Hour)</option>
                  <option value={90}>90 Minutes (1.5 Hours)</option>
                  <option value={120}>120 Minutes (2 Hours)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Check-In Prompt Interval</label>
                <select
                  value={intervalMinutes}
                  onChange={(e) => setIntervalMinutes(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value={10}>Every 10 Minutes</option>
                  <option value={15}>Every 15 Minutes</option>
                  <option value={20}>Every 20 Minutes</option>
                  <option value={30}>Every 30 Minutes</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Optional Commute Note / Route</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Taking Purple Line Metro from MG Road"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={submitting || !destination.trim()}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-md shadow-cyan-500/20 disabled:opacity-50 transition-all cursor-pointer"
              >
                {submitting ? 'Starting Session...' : 'Start Commute Session'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Session History */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-2">
          <History className="w-4 h-4 text-cyan-400" />
          <span>Past Commute Sessions History</span>
        </h3>

        {sessionHistory.length > 0 ? (
          <div className="space-y-2.5">
            {sessionHistory.map((sess) => (
              <div
                key={sess.id}
                className="p-3.5 rounded-xl bg-slate-950 border border-slate-850 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-white">{sess.destination}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                      sess.status === 'COMPLETED'
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/40'
                        : sess.status === 'CANCELLED'
                        ? 'bg-slate-800 text-slate-400'
                        : 'bg-amber-950 text-amber-400'
                    }`}>
                      {sess.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Started: {new Date(sess.startedAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    {sess.endedAt && ` · Completed: ${new Date(sess.endedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                  </div>
                </div>

                <div className="text-right text-[11px] font-mono text-slate-500">
                  {sess.history?.length || 1} milestone updates
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-slate-500 text-xs">
            No past sessions recorded yet.
          </div>
        )}
      </div>
    </div>
  );
};
