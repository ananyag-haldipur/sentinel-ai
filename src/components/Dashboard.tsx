import React from 'react';
import {
  Shield,
  AlertTriangle,
  MapPin,
  Mic,
  Activity,
  Users,
  Clock,
  Phone,
  MessageSquare,
  Sparkles,
  RefreshCw,
  Sliders,
  CheckCircle2,
  AlertOctagon,
  ChevronRight,
  Navigation,
  Share2,
  Check,
  Radio,
  Timer,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  User,
  EmergencyContact,
  RiskAssessment,
  SensorState,
  SafetyEvent,
  CrimeHotspot,
  SafetySession,
} from '../types/sentinel';

interface DashboardProps {
  user: User | null;
  assessment: RiskAssessment | null;
  sensors: SensorState;
  contacts: EmergencyContact[];
  recentEvents: SafetyEvent[];
  hotspots?: CrimeHotspot[];
  activeSession: SafetySession | null;
  activeScenario?: string;
  onTriggerSos: () => void;
  onRefreshTelemetry: () => void;
  onNavigateTab: (tab: string) => void;
  onSimulateScenario: (scenario: 'live' | 'normal' | 'night_commute' | 'high_distress') => void;
  onOpenCheckIn: () => void;
  onToggleMic: () => void;
  onToggleMotion: () => void;
  onToggleGps: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  user,
  assessment,
  sensors,
  contacts,
  recentEvents,
  hotspots = [],
  activeSession,
  activeScenario = 'live',
  onTriggerSos,
  onRefreshTelemetry,
  onNavigateTab,
  onSimulateScenario,
  onOpenCheckIn,
  onToggleMic,
  onToggleMotion,
  onToggleGps,
}) => {
  // Nearest hotspot calculation
  const nearestHotspotInfo = React.useMemo(() => {
    if (!sensors.lat || !sensors.lng || hotspots.length === 0) {
      return null;
    }
    let nearest: { spot: CrimeHotspot; distKm: number } | null = null;
    for (const spot of hotspots) {
      const dLat = (spot.lat - sensors.lat) * 111;
      const dLng = (spot.lng - sensors.lng) * 111 * Math.cos((sensors.lat * Math.PI) / 180);
      const distKm = Math.sqrt(dLat * dLat + dLng * dLng);
      if (!nearest || distKm < nearest.distKm) {
        nearest = { spot, distKm };
      }
    }
    return nearest;
  }, [sensors.lat, sensors.lng, hotspots]);

  const riskLevel = assessment?.riskLevel || 'LOW';
  const score = assessment?.anomalyScore ?? 0.15;

  const getRiskCardStyles = () => {
    switch (riskLevel) {
      case 'HIGH':
        return {
          border: 'border-red-500/40 bg-gradient-to-b from-red-950/30 via-slate-900 to-slate-900',
          badge: 'bg-red-950 text-red-400 border border-red-800/40',
          gaugeColor: '#ef4444',
          titleColor: 'text-red-400',
        };
      case 'MODERATE':
        return {
          border: 'border-amber-500/40 bg-gradient-to-b from-amber-950/25 via-slate-900 to-slate-900',
          badge: 'bg-amber-950 text-amber-400 border border-amber-800/40',
          gaugeColor: '#f59e0b',
          titleColor: 'text-amber-400',
        };
      case 'LOW':
      default:
        return {
          border: 'border-emerald-500/30 bg-gradient-to-b from-emerald-950/20 via-slate-900 to-slate-900',
          badge: 'bg-emerald-950 text-emerald-400 border border-emerald-800/30',
          gaugeColor: '#10b981',
          titleColor: 'text-emerald-400',
        };
    }
  };

  const cardStyle = getRiskCardStyles();

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Welcome / Status Hero */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-11 h-11 rounded-xl bg-cyan-950 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
            <Shield className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-base font-bold text-white">Sentinel Personal Safety Dashboard</h1>
              <span className="text-xs text-slate-400 hidden sm:inline">·</span>
              <span className="text-xs font-medium text-slate-300 hidden sm:inline">{user ? user.name : 'Aanya Sharma'}</span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Unsupervised Isolation Forest anomaly engine and live multi-modal sensor fusion active
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenCheckIn}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Check-In</span>
          </button>
          <button
            onClick={() => onNavigateTab('session')}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              activeSession
                ? 'bg-cyan-950 text-cyan-300 border-cyan-500/40 shadow-sm'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
          >
            <Navigation className="w-4 h-4 text-cyan-400" />
            <span>{activeSession ? 'Active Session' : 'Start Session'}</span>
          </button>
          <button
            onClick={onRefreshTelemetry}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
            title="Poll fresh telemetry"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="hidden sm:inline">Poll Array</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Risk Card & SOS Emergency Control */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk Assessment Card (2 cols) */}
        <div className={`lg:col-span-2 rounded-2xl p-6 border shadow-2xl relative overflow-hidden flex flex-col justify-between ${cardStyle.border}`}>
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-800/80">
              <div>
                <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 block">
                  Threat Anticipation Engine (AI)
                </span>
                <div className="flex items-center space-x-3 mt-1">
                  <span className={`text-2xl sm:text-3xl font-black tracking-tight ${cardStyle.titleColor}`}>
                    {riskLevel} RISK LEVEL
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold ${cardStyle.badge}`}>
                    Threat Score: {score.toFixed(3)}
                  </span>
                </div>
              </div>

              <div className="sm:text-right">
                <span className="text-[10px] text-slate-500 font-mono block">Model</span>
                <span className="text-xs font-mono text-cyan-300">
                  {assessment?.model || 'IsolationForest-Ensemble (v2.1)'}
                </span>
              </div>
            </div>

            {/* Segmented Risk Meter Bar */}
            <div className="mt-4 space-y-1.5">
              <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                <span>0.00 Nominal</span>
                <span>0.40 Moderate Threshold</span>
                <span>0.68 Critical Anomaly</span>
                <span>1.00 Max</span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-950 border border-slate-800 p-0.5 overflow-hidden flex">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, Math.max(5, score * 100))}%`,
                    backgroundColor: cardStyle.gaugeColor,
                  }}
                />
              </div>
            </div>

            {/* Contributing Factors Breakdown */}
            <div className="mt-5">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Contributing Telemetry Factors
                </span>
                <span className="text-[11px] text-slate-500">Updated from hardware array</span>
              </div>

              <div className="space-y-2">
                {assessment?.factors && assessment.factors.length > 0 ? (
                  assessment.factors.map((factor, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-950 border border-slate-850 flex items-start justify-between gap-3 text-xs"
                    >
                      <div className="flex items-start space-x-2.5">
                        <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${
                          factor.severity === 'critical'
                            ? 'bg-red-500'
                            : factor.severity === 'warning'
                            ? 'bg-amber-400'
                            : 'bg-emerald-400'
                        }`} />
                        <div>
                          <div className="font-semibold text-slate-200">{factor.name}</div>
                          <div className="text-slate-400 text-[11px] mt-0.5 leading-relaxed">{factor.description}</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 shrink-0">
                        Weight: {Math.round(factor.weight * 100)}%
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="p-3 rounded-xl bg-slate-950 text-slate-500 text-xs">
                    Polling sensor telemetry vectors...
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Recommendation */}
          {assessment?.recommendations && assessment.recommendations.length > 0 && (
            <div className="mt-5 p-3.5 rounded-xl bg-cyan-950/40 border border-cyan-800/40 flex items-start space-x-3 text-xs">
              <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-cyan-300">Action Recommendation: </span>
                <span className="text-slate-300">{assessment.recommendations.join(' · ')}</span>
              </div>
            </div>
          )}
        </div>

        {/* SOS Emergency Control Box (1 col) */}
        <div className="rounded-2xl p-6 bg-gradient-to-b from-red-950/30 via-slate-900 to-slate-900 border border-red-500/30 shadow-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-1.5">
              <AlertOctagon className="w-5 h-5 text-red-500" />
              <span className="text-xs font-black uppercase tracking-widest text-red-400">Emergency Dispatch</span>
            </div>
            <h2 className="text-lg font-extrabold text-white">Instant SOS Button</h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Dispatches coordinates to emergency contacts via SMS and WhatsApp intents with a 3-second abort guard.
            </p>
          </div>

          {/* SOS Trigger Button */}
          <div className="py-6 flex flex-col items-center justify-center">
            <button
              onClick={onTriggerSos}
              className="relative w-36 h-36 rounded-full bg-gradient-to-tr from-red-700 via-red-600 to-rose-500 p-1 shadow-2xl shadow-red-600/40 active:scale-95 hover:scale-105 transition-all cursor-pointer"
              title="Activate Emergency SOS"
            >
              <div className="w-full h-full rounded-full border-4 border-red-400/40 flex flex-col items-center justify-center text-white">
                <AlertTriangle className="w-9 h-9 text-white animate-bounce" />
                <span className="text-xl font-black tracking-widest mt-1">SOS</span>
                <span className="text-[9px] font-bold uppercase tracking-wider text-red-200">Hold / Tap</span>
              </div>
            </button>
            <span className="text-[11px] text-slate-400 mt-3 text-center">Tap to initiate 3-second countdown</span>
          </div>

          {/* Emergency Quick Hotlines */}
          <div className="pt-4 border-t border-slate-800">
            <span className="text-[10px] font-mono text-slate-500 uppercase block mb-2">Instant Helplines (India):</span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <a
                href="tel:112"
                className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-red-400 font-bold border border-slate-700"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>112 (National)</span>
              </a>
              <a
                href="tel:1091"
                className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-pink-400 font-bold border border-slate-700"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>1091 (Women)</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Sensor Array & Live Telemetry Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Sensor 1: Location & GPS */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-800/40">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">GPS Geolocation</h3>
                <span className="text-[11px] text-slate-400">Position &amp; Geofencing</span>
              </div>
            </div>
            <button
              onClick={onToggleGps}
              className={`text-[10px] px-2.5 py-1 rounded-full font-bold border transition-colors cursor-pointer ${
                sensors.gpsActive
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}
            >
              {sensors.gpsActive ? 'TRACKING ON' : 'START GPS'}
            </button>
          </div>

          <div className="space-y-1.5 text-xs text-slate-300 font-mono bg-slate-950 p-3 rounded-xl border border-slate-850">
            <div className="flex justify-between">
              <span className="text-slate-500">Coordinates:</span>
              <span className={sensors.gpsActive && sensors.lat ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                {sensors.gpsActive && sensors.lat && sensors.lng
                  ? `${sensors.lat.toFixed(4)}, ${sensors.lng.toFixed(4)}`
                  : 'GPS Standby'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Accuracy:</span>
              <span className="text-cyan-300">
                {sensors.gpsActive && sensors.accuracy ? `±${Math.round(sensors.accuracy)}m` : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Corridor:</span>
              <span className="text-amber-400 truncate max-w-[170px]">
                {nearestHotspotInfo ? `${nearestHotspotInfo.spot.name} (${nearestHotspotInfo.distKm.toFixed(1)}km)` : 'Bengaluru Grid'}
              </span>
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('map')}
            className="w-full mt-3 text-xs text-cyan-400 hover:text-cyan-300 flex items-center justify-center space-x-1 py-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <span>Open Bengaluru Crime Map</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Sensor 2: Microphone & Audio Distress */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-teal-950 text-teal-400 border border-teal-800/40">
                <Mic className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Distress Audio</h3>
                <span className="text-[11px] text-slate-400">RMS &amp; Keyword Guard</span>
              </div>
            </div>
            <button
              onClick={onToggleMic}
              className={`text-[10px] px-2.5 py-1 rounded-full font-bold border transition-colors cursor-pointer ${
                sensors.micActive
                  ? 'bg-teal-950 text-teal-300 border-teal-500/40'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}
            >
              {sensors.micActive ? 'LISTENING' : 'START MIC'}
            </button>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500 font-mono">RMS Decibels:</span>
              <span className="font-mono text-teal-300 font-bold">{sensors.currentAudioLevel}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${
                  sensors.currentAudioLevel > 70
                    ? 'bg-red-500'
                    : sensors.currentAudioLevel > 40
                    ? 'bg-amber-400'
                    : 'bg-teal-400'
                }`}
                style={{ width: `${Math.min(100, Math.max(0, sensors.currentAudioLevel))}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-400">
              Trigger keywords: <span className="text-slate-200">"Help", "Bachao", "Save me"</span>
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('monitoring')}
            className="w-full mt-3 text-xs text-teal-400 hover:text-teal-300 flex items-center justify-center space-x-1 py-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <span>Audio Telemetry Details</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Sensor 3: Device Motion */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-purple-950 text-purple-400 border border-purple-800/40">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Motion Telemetry</h3>
                <span className="text-[11px] text-slate-400">Accelerometer &amp; Jerk</span>
              </div>
            </div>
            <button
              onClick={onToggleMotion}
              className={`text-[10px] px-2.5 py-1 rounded-full font-bold border transition-colors cursor-pointer ${
                sensors.motionActive
                  ? 'bg-purple-950 text-purple-300 border-purple-500/40'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}
            >
              {sensors.motionActive ? 'ACTIVE' : 'START SENSOR'}
            </button>
          </div>

          <div className="space-y-1.5 text-xs text-slate-300 font-mono bg-slate-950 p-3 rounded-xl border border-slate-850">
            <div className="flex justify-between">
              <span className="text-slate-500">Acceleration Jerk:</span>
              <span className="text-purple-300">{sensors.currentMotionMagnitude.toFixed(2)} m/s²</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Locomotion:</span>
              <span>{sensors.motionActive ? 'Pedestrian Cadence' : 'Sensor paused'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Impact / Fall:</span>
              <span className={sensors.currentMotionMagnitude > 15 ? 'text-red-400 font-bold' : 'text-emerald-400'}>
                {sensors.currentMotionMagnitude > 15 ? 'CRITICAL JERK' : 'NOMINAL'}
              </span>
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('monitoring')}
            className="w-full mt-3 text-xs text-purple-400 hover:text-purple-300 flex items-center justify-center space-x-1 py-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <span>Motion Telemetry Details</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* College Project Evaluation Scenario Simulator */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-1.5">
                <Sliders className="w-4 h-4" />
                <span>Demonstration Scenario Simulator (College Major Project Evaluation)</span>
              </h3>
              {activeScenario !== 'live' && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-950 text-amber-400 border border-amber-800/40 uppercase">
                  DEMO VECTOR ACTIVE
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Evaluates Isolation Forest ML reaction across reproducible test vectors for major project viva
            </p>
          </div>

          {activeScenario !== 'live' && (
            <button
              onClick={() => onSimulateScenario('live')}
              className="text-xs px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold cursor-pointer"
            >
              Reset to Live Telemetry
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={() => onSimulateScenario('normal')}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              activeScenario === 'normal'
                ? 'bg-emerald-950/40 border-emerald-500/60 ring-1 ring-emerald-500/40'
                : 'bg-slate-950 border-slate-850 hover:border-slate-750'
            }`}
          >
            <div className="font-bold text-xs text-emerald-400 flex items-center justify-between">
              <span>1. Normal Daytime Walk</span>
              <span className="text-[10px] font-mono text-emerald-300">LOW RISK</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Speed: 1.3 m/s, Quiet decibels (20%), Indiranagar commercial zone, 14:00.
            </p>
          </button>

          <button
            onClick={() => onSimulateScenario('night_commute')}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              activeScenario === 'night_commute'
                ? 'bg-amber-950/40 border-amber-500/60 ring-1 ring-amber-500/40'
                : 'bg-slate-950 border-slate-850 hover:border-slate-750'
            }`}
          >
            <div className="font-bold text-xs text-amber-400 flex items-center justify-between">
              <span>2. Late Night Commute</span>
              <span className="text-[10px] font-mono text-amber-300">MODERATE</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Hour: 23:30, Silk Board junction boundary, rapid walking pace (3.2 m/s).
            </p>
          </button>

          <button
            onClick={() => onSimulateScenario('high_distress')}
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
              activeScenario === 'high_distress'
                ? 'bg-red-950/40 border-red-500/60 ring-1 ring-red-500/40'
                : 'bg-slate-950 border-slate-850 hover:border-slate-750'
            }`}
          >
            <div className="font-bold text-xs text-red-400 flex items-center justify-between">
              <span>3. Acute Distress / Struggle</span>
              <span className="text-[10px] font-mono text-red-300">HIGH RISK</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Scream RMS: 84%, extreme jerk (22 m/s²), Peenya industrial area, 01:15 AM.
            </p>
          </button>
        </div>
      </div>

      {/* Bottom Row: Emergency Contacts Summary & Recent Events */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Emergency Contacts Circle */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4 text-cyan-400" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Emergency Responders Network</h3>
            </div>
            <button
              onClick={() => onNavigateTab('contacts')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold cursor-pointer"
            >
              Manage ({contacts.length})
            </button>
          </div>

          <div className="space-y-2.5">
            {contacts.length > 0 ? (
              contacts.slice(0, 3).map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-850 flex items-center justify-between"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-800/40 font-bold text-xs flex items-center justify-center shrink-0">
                      {c.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-200 flex items-center space-x-1">
                        <span>{c.name}</span>
                        {c.isPreferred && <Star className="w-3 h-3 text-amber-400 fill-amber-400" />}
                      </div>
                      <div className="text-[11px] text-slate-400">{c.relationship} · {c.phone}</div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5">
                    <a
                      href={`tel:${c.phone}`}
                      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300"
                      title="Direct Call"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={`sms:${c.phone}?body=Sentinel%20AI%20Alert`}
                      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-teal-300"
                      title="Direct SMS"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-4 rounded-xl bg-slate-950 text-slate-500 text-xs text-center">
                No emergency contacts registered yet.
              </div>
            )}
          </div>
        </div>

        {/* Recent Safety Incident Feed */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Recent Activity Log</h3>
            </div>
            <button
              onClick={() => onNavigateTab('history')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold cursor-pointer"
            >
              Full Log ({recentEvents.length})
            </button>
          </div>

          <div className="space-y-2.5">
            {recentEvents.length > 0 ? (
              recentEvents.slice(0, 3).map((ev) => (
                <div
                  key={ev.id}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-850 flex items-start justify-between text-xs"
                >
                  <div>
                    <div className="font-semibold text-slate-200 flex items-center space-x-2">
                      <span>{ev.title}</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-bold uppercase ${
                        ev.riskLevel === 'HIGH' ? 'bg-red-950 text-red-400' : 'bg-slate-800 text-slate-300'
                      }`}>
                        {ev.riskLevel}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{ev.details}</div>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono whitespace-nowrap ml-2">
                    {new Date(ev.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-4 rounded-xl bg-slate-950 text-slate-500 text-xs text-center">
                No safety events recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
