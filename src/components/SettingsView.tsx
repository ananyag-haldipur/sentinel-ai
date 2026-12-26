import React, { useState, useEffect, Suspense } from 'react';
import {
  Save,
  CheckCircle2,
  Sun,
  Moon,
  Monitor,
  Activity,
  Code2,
  ChevronDown,
  ChevronUp,
  Sliders,
} from 'lucide-react';
import { User, UserSettings, SensorState, RiskAssessment } from '../types/sentinel';
import { useTheme, ThemeMode } from './ui/ThemeContext';
import { Button } from './ui/Button';

const DeviceMonitoringView = React.lazy(() =>
  import('./DeviceMonitoringView').then((m) => ({
    default: m.DeviceMonitoringView,
  }))
);
const AndroidProjectHub = React.lazy(() =>
  import('./AndroidProjectHub').then((m) => ({
    default: m.AndroidProjectHub,
  }))
);

interface SettingsViewProps {
  user: User | null;
  settings: UserSettings;
  sensors?: SensorState;
  assessment?: RiskAssessment | null;
  activeScenario?: string;
  onSaveSettings: (settings: Partial<UserSettings>) => Promise<void>;
  onClearHistory: () => Promise<void>;
  onToggleGps?: () => void;
  onToggleMic?: () => void;
  onToggleMotion?: () => void;
  onSimulateScenario?: (
    scenario: 'live' | 'normal' | 'night_commute' | 'high_distress'
  ) => void;
  onRefreshTelemetry?: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  sensors,
  assessment,
  activeScenario = 'live',
  onSaveSettings,
  onToggleGps,
  onToggleMic,
  onToggleMotion,
  onSimulateScenario,
  onRefreshTelemetry,
}) => {
  const { mode, setMode, developerMode, setDeveloperMode } = useTheme();
  const [autoSos, setAutoSos] = useState(settings.autoSosOnCriticalAnomaly);
  const [audioThreshold, setAudioThreshold] = useState(settings.audioDistressThreshold);
  const [motionThreshold, setMotionThreshold] = useState(settings.motionJerkThreshold);
  const [smsTemplate, setSmsTemplate] = useState(settings.emergencySmsTemplate);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const [diagnosticsOpen, setDiagnosticsOpen] = useState(false);
  const [apkHubOpen, setApkHubOpen] = useState(false);

  useEffect(() => {
    setAutoSos(settings.autoSosOnCriticalAnomaly);
    setAudioThreshold(settings.audioDistressThreshold);
    setMotionThreshold(settings.motionJerkThreshold);
    setSmsTemplate(settings.emergencySmsTemplate);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await onSaveSettings({
        autoSosOnCriticalAnomaly: autoSos,
        audioDistressThreshold: Number(audioThreshold),
        motionJerkThreshold: Number(motionThreshold),
        emergencySmsTemplate: smsTemplate,
      });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-[22px] leading-[28px] font-bold text-ink tracking-tight">
          Settings
        </h1>
        <p className="text-[14px] text-ink-2 mt-0.5">
          Appearance, SOS behavior, sensor diagnostics, and developer tools.
        </p>
      </div>

      {/* Appearance */}
      <div className="bg-surface border border-border rounded-[16px] p-4 space-y-3">
        <div className="text-[15px] font-semibold text-ink">Appearance</div>
        <div className="grid grid-cols-3 gap-2">
          {([
            { id: 'system', label: 'System', icon: Monitor },
            { id: 'dark', label: 'Night indigo', icon: Moon },
            { id: 'light', label: 'Daylight', icon: Sun },
          ] as Array<{ id: ThemeMode; label: string; icon: React.FC<{ className?: string }> }>).map(
            (opt) => {
              const Icon = opt.icon;
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMode(opt.id)}
                  className={`min-h-[48px] px-2 rounded-[12px] flex items-center justify-center gap-1.5 text-[13px] font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-accent/15 border-accent text-accent'
                      : 'bg-bg border-border text-ink-2 hover:text-ink'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{opt.label}</span>
                </button>
              );
            }
          )}
        </div>
      </div>

      {/* SOS & Thresholds */}
      <form
        onSubmit={handleSave}
        className="bg-surface border border-border rounded-[16px] p-4 sm:p-5 space-y-5"
      >
        <div className="text-[15px] font-semibold text-ink">
          SOS &amp; Sensor Thresholds
        </div>

        <label className="flex items-start justify-between gap-3 cursor-pointer">
          <div>
            <div className="text-[14px] font-medium text-ink">
              Auto-start SOS countdown on critical anomaly
            </div>
            <div className="text-[12px] text-ink-3 mt-0.5">
              Starts the 3-second cancelable countdown when thresholds are exceeded.
            </div>
          </div>
          <input
            type="checkbox"
            checked={autoSos}
            onChange={(e) => setAutoSos(e.target.checked)}
            className="w-5 h-5 mt-0.5 rounded accent-accent shrink-0"
          />
        </label>

        <div className="space-y-1.5">
          <div className="flex justify-between text-[13px]">
            <span className="text-ink-2">Loud sound threshold</span>
            <span className="font-semibold text-ink tabular-nums">
              {audioThreshold} dB
            </span>
          </div>
          <input
            type="range"
            min={40}
            max={95}
            value={audioThreshold}
            onChange={(e) => setAudioThreshold(Number(e.target.value))}
            className="w-full accent-accent cursor-pointer"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-[13px]">
            <span className="text-ink-2">Sudden motion threshold</span>
            <span className="font-semibold text-ink tabular-nums">
              {motionThreshold} m/s²
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={25}
            step={0.5}
            value={motionThreshold}
            onChange={(e) => setMotionThreshold(Number(e.target.value))}
            className="w-full accent-accent cursor-pointer"
          />
          <p className="text-[12px] text-ink-3">
            Requires “Auto-start SOS countdown on critical anomaly” above to be checked.
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="text-[13px] font-semibold text-ink-2 block">
            Emergency SMS message
          </label>
          <textarea
            rows={2}
            value={smsTemplate}
            onChange={(e) => setSmsTemplate(e.target.value)}
            className="w-full p-3 bg-bg border border-border rounded-[12px] text-[14px] text-ink focus:outline-none focus:border-accent"
          />
        </div>

        {savedNotice && (
          <div className="flex items-center gap-2 text-[13px] font-semibold text-risk-low">
            <CheckCircle2 className="w-4 h-4" />
            <span>Settings saved</span>
          </div>
        )}

        <Button type="submit" variant="primary" fullWidth disabled={saving}>
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving…' : 'Save settings'}</span>
        </Button>
      </form>

      {/* Diagnostics (Device Telemetry) */}
      <div className="bg-surface border border-border rounded-[16px] overflow-hidden">
        <button
          type="button"
          onClick={() => setDiagnosticsOpen((o) => !o)}
          className="w-full min-h-[56px] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Activity className="w-5 h-5 text-accent" />
            <div>
              <div className="text-[15px] font-semibold text-ink">Diagnostics</div>
              <div className="text-[12px] text-ink-3">
                Live GPS, microphone, and accelerometer streams
              </div>
            </div>
          </div>
          {diagnosticsOpen ? (
            <ChevronUp className="w-5 h-5 text-ink-3" />
          ) : (
            <ChevronDown className="w-5 h-5 text-ink-3" />
          )}
        </button>

        {diagnosticsOpen &&
          sensors &&
          onToggleGps &&
          onToggleMic &&
          onToggleMotion &&
          onSimulateScenario &&
          onRefreshTelemetry && (
            <div className="p-4 border-t border-border">
              <Suspense
                fallback={
                  <div className="text-[13px] text-ink-3 py-4">
                    Loading diagnostics…
                  </div>
                }
              >
                <DeviceMonitoringView
                  sensors={sensors}
                  assessment={assessment || null}
                  activeScenario={activeScenario}
                  onToggleGps={onToggleGps}
                  onToggleMic={onToggleMic}
                  onToggleMotion={onToggleMotion}
                  onSimulateScenario={onSimulateScenario}
                  onRefreshTelemetry={onRefreshTelemetry}
                />
              </Suspense>
            </div>
          )}
      </div>

      {/* Developer Mode (APK Setup Hub & Scenario Simulator) */}
      <div className="bg-surface border border-border rounded-[16px] p-4 space-y-4">
        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <div className="flex items-center gap-3">
            <Code2 className="w-5 h-5 text-accent" />
            <div>
              <div className="text-[15px] font-semibold text-ink">
                Developer mode
              </div>
              <div className="text-[12px] text-ink-3">
                Show scenario simulator chip and Android APK setup tools
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={developerMode}
            onChange={(e) => setDeveloperMode(e.target.checked)}
            className="w-5 h-5 rounded accent-accent shrink-0"
          />
        </label>

        {developerMode && (
          <div className="pt-3 border-t border-border space-y-4">
            {onSimulateScenario && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[13px] font-semibold text-ink-2">
                  <Sliders className="w-4 h-4 text-accent" />
                  <span>Scenario simulator</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: 'live', label: 'Live sensors' },
                      { id: 'normal', label: 'Normal walk' },
                      { id: 'night_commute', label: 'Night commute' },
                      { id: 'high_distress', label: 'High distress' },
                    ] as const
                  ).map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => onSimulateScenario(sc.id)}
                      className={`min-h-[40px] px-2.5 rounded-[10px] text-[12px] font-semibold border cursor-pointer ${
                        activeScenario === sc.id
                          ? 'bg-accent/15 border-accent text-accent'
                          : 'bg-bg border-border text-ink-2'
                      }`}
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setApkHubOpen((o) => !o)}
              className="w-full min-h-[44px] px-3.5 rounded-[12px] bg-bg border border-border text-[13px] font-semibold text-ink flex items-center justify-between cursor-pointer"
            >
              <span>Android APK Setup Hub</span>
              {apkHubOpen ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {apkHubOpen && (
              <Suspense
                fallback={
                  <div className="text-[13px] text-ink-3 py-4">
                    Loading Android setup hub…
                  </div>
                }
              >
                <AndroidProjectHub />
              </Suspense>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
