import React from 'react';
import {
  Activity,
  MapPin,
  Mic,
  Sliders,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  RefreshCw,
  Power,
  Shield,
  Layers,
  Sparkles,
} from 'lucide-react';
import { SensorState, RiskAssessment } from '../types/sentinel';

interface DeviceMonitoringViewProps {
  sensors: SensorState;
  assessment: RiskAssessment | null;
  activeScenario: string;
  onToggleGps: () => void;
  onToggleMic: () => void;
  onToggleMotion: () => void;
  onSimulateScenario: (scenario: 'live' | 'normal' | 'night_commute' | 'high_distress') => void;
  onRefreshTelemetry: () => void;
}

export const DeviceMonitoringView: React.FC<DeviceMonitoringViewProps> = ({
  sensors,
  assessment,
  activeScenario,
  onToggleGps,
  onToggleMic,
  onToggleMotion,
  onSimulateScenario,
  onRefreshTelemetry,
}) => {
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-lg font-bold text-white tracking-wide">Device Telemetry &amp; Monitoring Center</h1>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 font-mono font-bold">
              Multi-Modal Sensor Fusion
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Physical device sensor status, raw telemetry streaming, and academic simulation harness
          </p>
        </div>

        <button
          onClick={onRefreshTelemetry}
          className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold border border-slate-700 transition-colors self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Poll Sensor Array</span>
        </button>
      </div>

      {/* 3 Physical Sensor Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Sensor 1: Geolocation */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-800/40">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">GPS Receiver</h3>
                  <span className="text-[11px] text-slate-400">W3C Geolocation API</span>
                </div>
              </div>

              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                sensors.gpsActive
                  ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}>
                {sensors.gpsActive ? 'STREAMING' : 'IDLE'}
              </span>
            </div>

            <div className="space-y-2 text-xs font-mono bg-slate-950 p-3.5 rounded-xl border border-slate-850">
              <div className="flex justify-between">
                <span className="text-slate-500">Permission:</span>
                <span className={sensors.gpsPermission === 'granted' ? 'text-emerald-400' : 'text-slate-400'}>
                  {sensors.gpsPermission.toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Latitude:</span>
                <span className="text-slate-200">
                  {sensors.lat !== undefined ? sensors.lat.toFixed(5) : 'No Fix'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Longitude:</span>
                <span className="text-slate-200">
                  {sensors.lng !== undefined ? sensors.lng.toFixed(5) : 'No Fix'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Horizontal Error:</span>
                <span className="text-cyan-300">
                  {sensors.accuracy ? `±${Math.round(sensors.accuracy)} meters` : 'N/A'}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed mt-3">
              High accuracy GPS reading enables spatial cross-referencing against documented crime risk polygons in Bengaluru.
            </p>
          </div>

          <button
            onClick={onToggleGps}
            className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${
              sensors.gpsActive
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/20'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            <span>{sensors.gpsActive ? 'Stop Geolocation Stream' : 'Start GPS Tracking'}</span>
          </button>
        </div>

        {/* Sensor 2: Microphone & Audio Distress */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 rounded-xl bg-teal-950 text-teal-400 border border-teal-800/40">
                  <Mic className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">Acoustic Meter</h3>
                  <span className="text-[11px] text-slate-400">Web Audio API (RMS)</span>
                </div>
              </div>

              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                sensors.micActive
                  ? 'bg-teal-950/60 text-teal-300 border border-teal-500/30'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}>
                {sensors.micActive ? 'LISTENING' : 'IDLE'}
              </span>
            </div>

            <div className="space-y-2.5 bg-slate-950 p-3.5 rounded-xl border border-slate-850">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-500">Decibel Energy:</span>
                <span className="text-teal-300 font-bold">{sensors.currentAudioLevel}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-150 ${
                    sensors.currentAudioLevel > 70
                      ? 'bg-red-500'
                      : sensors.currentAudioLevel > 45
                      ? 'bg-amber-400'
                      : 'bg-teal-400'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(0, sensors.currentAudioLevel))}%` }}
                />
              </div>
              <div className="text-[11px] text-slate-400">
                Keyword Recognizer: <span className="text-slate-200">"Help", "Bachao", "Save me"</span>
              </div>
              {sensors.lastDistressPhrase && (
                <div className="text-[11px] text-red-400 bg-red-950/40 p-1.5 rounded border border-red-500/30">
                  Detected Phrase: &ldquo;{sensors.lastDistressPhrase}&rdquo;
                </div>
              )}
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed mt-3">
              Audio is analyzed directly inside a client-side Web Audio AnalyserNode in RAM. Raw audio is never recorded, transmitted, or stored on disk.
            </p>
          </div>

          <button
            onClick={onToggleMic}
            className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${
              sensors.micActive
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                : 'bg-teal-500 hover:bg-teal-400 text-slate-950 shadow-md shadow-teal-500/20'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            <span>{sensors.micActive ? 'Stop Audio Listener' : 'Start Audio Monitor'}</span>
          </button>
        </div>

        {/* Sensor 3: Motion & Accelerometer */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 rounded-xl bg-purple-950 text-purple-400 border border-purple-800/40">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">Accelerometer</h3>
                  <span className="text-[11px] text-slate-400">DeviceMotionEvent</span>
                </div>
              </div>

              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                sensors.motionActive
                  ? 'bg-purple-950/60 text-purple-300 border border-purple-500/30'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}>
                {sensors.motionActive ? (sensors.simulatedMotion ? 'SIMULATED' : 'LIVE SENSOR') : 'IDLE'}
              </span>
            </div>

            <div className="space-y-2 text-xs font-mono bg-slate-950 p-3.5 rounded-xl border border-slate-850">
              <div className="flex justify-between">
                <span className="text-slate-500">Acceleration Jerk:</span>
                <span className="text-purple-300 font-bold">{sensors.currentMotionMagnitude.toFixed(2)} m/s²</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Walking Cadence:</span>
                <span className="text-slate-200">
                  {sensors.motionActive ? '1.35 m/s (Normal pedestrian)' : 'Inactive'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Struggle / Fall:</span>
                <span className={sensors.currentMotionMagnitude > 15 ? 'text-red-400 font-bold' : 'text-emerald-400'}>
                  {sensors.currentMotionMagnitude > 15 ? 'CRITICAL JERK DETECTED' : 'NOMINAL'}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed mt-3">
              Monitors net 3-axis acceleration jerk vector subtracting baseline gravity (9.8 m/s²) to detect physical struggles, running flight, or sudden impacts.
            </p>
          </div>

          <button
            onClick={onToggleMotion}
            className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${
              sensors.motionActive
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                : 'bg-purple-500 hover:bg-purple-400 text-slate-950 shadow-md shadow-purple-500/20'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            <span>{sensors.motionActive ? 'Stop Motion Sensor' : 'Start Motion Sensor'}</span>
          </button>
        </div>
      </div>

      {/* Academic Simulation Harness Section (Visibly Separated) */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-cyan-800/40 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                Academic Evaluation Mode
              </span>
              <h2 className="text-base font-bold text-white">Isolation Forest Test Vector Harness</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Allows college project examiners to evaluate model classification across deterministic test profiles
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono text-slate-400">
              Active Profile: <strong className="text-cyan-300 uppercase">{activeScenario}</strong>
            </span>
            {activeScenario !== 'live' && (
              <button
                onClick={() => onSimulateScenario('live')}
                className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
              >
                Reset to Live
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <button
            onClick={() => onSimulateScenario('normal')}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
              activeScenario === 'normal'
                ? 'bg-emerald-950/50 border-emerald-500/60 ring-1 ring-emerald-500/40'
                : 'bg-slate-950 border-slate-850 hover:border-slate-750'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-emerald-400">1. Normal Commute Vector</span>
              <span className="text-[10px] font-mono text-emerald-300">LOW RISK</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
              Speed: 1.3 m/s, Accel jerk: 1.4 m/s², Decibels: 18% RMS, Daytime (14:00), Indiranagar.
            </p>
          </button>

          <button
            onClick={() => onSimulateScenario('night_commute')}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
              activeScenario === 'night_commute'
                ? 'bg-amber-950/50 border-amber-500/60 ring-1 ring-amber-500/40'
                : 'bg-slate-950 border-slate-850 hover:border-slate-750'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-amber-400">2. Nocturnal Vulnerability</span>
              <span className="text-[10px] font-mono text-amber-300">MODERATE</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
              Speed: 3.2 m/s, Accel jerk: 6.5 m/s², Decibels: 42% RMS, Late Night (23:30), Silk Board perimeter.
            </p>
          </button>

          <button
            onClick={() => onSimulateScenario('high_distress')}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
              activeScenario === 'high_distress'
                ? 'bg-red-950/50 border-red-500/60 ring-1 ring-red-500/40'
                : 'bg-slate-950 border-slate-850 hover:border-slate-750'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-red-400">3. Acute Struggle & Scream</span>
              <span className="text-[10px] font-mono text-red-300">HIGH RISK</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
              Speed: 4.8 m/s, Accel jerk: 22.0 m/s², Decibels: 84% RMS (Scream), 01:15 AM, Peenya corridor.
            </p>
          </button>
        </div>
      </div>
    </div>
  );
};
