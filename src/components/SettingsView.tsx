import React, { useState, useEffect } from 'react';
import {
  Settings,
  Shield,
  Sliders,
  Bell,
  Lock,
  Save,
  CheckCircle2,
  RotateCcw,
  User as UserIcon,
} from 'lucide-react';
import { User, UserSettings } from '../types/sentinel';

interface SettingsViewProps {
  user: User | null;
  settings: UserSettings;
  onSaveSettings: (settings: Partial<UserSettings>) => Promise<void>;
  onClearHistory: () => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  user,
  settings,
  onSaveSettings,
  onClearHistory,
}) => {
  const [autoSos, setAutoSos] = useState(settings.autoSosOnCriticalAnomaly);
  const [audioThreshold, setAudioThreshold] = useState(settings.audioDistressThreshold);
  const [motionThreshold, setMotionThreshold] = useState(settings.motionJerkThreshold);
  const [smsTemplate, setSmsTemplate] = useState(settings.emergencySmsTemplate);
  const [sampleDataMode, setSampleDataMode] = useState(settings.sampleDataMode);
  const [simulateSensors, setSimulateSensors] = useState(settings.simulateSensors);

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    setAutoSos(settings.autoSosOnCriticalAnomaly);
    setAudioThreshold(settings.audioDistressThreshold);
    setMotionThreshold(settings.motionJerkThreshold);
    setSmsTemplate(settings.emergencySmsTemplate);
    setSampleDataMode(settings.sampleDataMode);
    setSimulateSensors(settings.simulateSensors);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(null);
    try {
      await onSaveSettings({
        autoSosOnCriticalAnomaly: autoSos,
        audioDistressThreshold: Number(audioThreshold),
        motionJerkThreshold: Number(motionThreshold),
        emergencySmsTemplate: smsTemplate,
        sampleDataMode,
        simulateSensors,
      });
      setSuccess('Settings persistently saved to database.');
      setTimeout(() => setSuccess(null), 3500);
    } catch (err: any) {
      alert('Failed to save settings: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-12 space-y-6">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-800/40">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-wide">System &amp; Privacy Settings</h1>
            <p className="text-xs text-slate-400">
              Configure telemetry sensitivity, emergency SMS text templates, and data privacy
            </p>
          </div>
        </div>

        {success && (
          <div className="flex items-center space-x-1.5 text-xs text-emerald-400 font-semibold bg-emerald-950/60 px-3 py-1.5 rounded-xl border border-emerald-500/30">
            <CheckCircle2 className="w-4 h-4" />
            <span>{success}</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* User Profile Summary */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-2">
            <Shield className="w-4 h-4" />
            <span>User Identity &amp; Profile Security</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-850">
              <span className="text-slate-500 text-[10px] uppercase font-semibold block">User Name</span>
              <div className="font-bold text-slate-200 mt-0.5">{user ? user.name : 'Aanya Sharma'}</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-850">
              <span className="text-slate-500 text-[10px] uppercase font-semibold block">Registered Email</span>
              <div className="font-bold text-slate-200 mt-0.5 truncate">{user ? user.email : 'demo@sentinelai.internal'}</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-850">
              <span className="text-slate-500 text-[10px] uppercase font-semibold block">Security Token</span>
              <div className="font-mono text-cyan-400 mt-0.5">PBKDF2-HMAC-SHA256 Verified</div>
            </div>
          </div>
        </div>

        {/* Telemetry Sensitivity Sliders */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-2">
            <Sliders className="w-4 h-4" />
            <span>Telemetry Detection Sensitivity</span>
          </h2>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold text-slate-200">Acoustic Distress RMS Threshold</span>
                <span className="font-mono text-cyan-400 font-bold">{audioThreshold}%</span>
              </div>
              <input
                type="range"
                min="30"
                max="95"
                step="5"
                value={audioThreshold}
                onChange={(e) => setAudioThreshold(Number(e.target.value))}
                className="w-full accent-cyan-500 h-1.5 bg-slate-950 rounded-lg cursor-pointer"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Sound levels above this threshold are classified as screaming or vocal distress in the Isolation Forest model.
              </p>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="font-semibold text-slate-200">Motion Jerk &amp; Struggle Threshold</span>
                <span className="font-mono text-purple-400 font-bold">{motionThreshold} m/s²</span>
              </div>
              <input
                type="range"
                min="5"
                max="35"
                step="1"
                value={motionThreshold}
                onChange={(e) => setMotionThreshold(Number(e.target.value))}
                className="w-full accent-purple-500 h-1.5 bg-slate-950 rounded-lg cursor-pointer"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Acceleration spike variance indicating running, struggling, or physical fall.
              </p>
            </div>
          </div>
        </div>

        {/* Automated SOS & SMS Dispatch Settings */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-2">
            <Bell className="w-4 h-4" />
            <span>Automated Emergency Dispatch Options</span>
          </h2>

          <div className="space-y-3">
            <label className="flex items-start space-x-3 p-3.5 rounded-xl bg-slate-950 border border-slate-850 cursor-pointer">
              <input
                type="checkbox"
                checked={autoSos}
                onChange={(e) => setAutoSos(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded text-red-500 bg-slate-900 border-slate-700 focus:ring-red-500"
              />
              <div className="text-xs">
                <span className="font-bold text-white block">Auto-Initiate SOS Countdown on Critical Anomaly</span>
                <span className="text-slate-400 text-[11px]">
                  When simultaneous scream audio &amp; extreme struggle jerk are detected, start a 5-second cancelable SOS dispatch.
                </span>
              </div>
            </label>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Emergency SMS Alert Message Template
              </label>
              <textarea
                rows={2}
                value={smsTemplate}
                onChange={(e) => setSmsTemplate(e.target.value)}
                placeholder="EMERGENCY! I need immediate help. Location: {LOCATION}"
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                The tag <code className="text-cyan-400">{'{LOCATION}'}</code> will be replaced with your live Google Maps URL and coordinates.
              </p>
            </div>
          </div>
        </div>

        {/* Privacy & Academic Mode */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-2">
            <Lock className="w-4 h-4" />
            <span>Privacy &amp; Academic Testing Mode</span>
          </h2>

          <div className="space-y-3">
            <label className="flex items-start space-x-3 p-3.5 rounded-xl bg-slate-950 border border-slate-850 cursor-pointer">
              <input
                type="checkbox"
                checked={sampleDataMode}
                onChange={(e) => setSampleDataMode(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded text-cyan-500 bg-slate-900 border-slate-700 focus:ring-cyan-500"
              />
              <div className="text-xs">
                <span className="font-bold text-white block">Bengaluru Urban Sample-Data Mode</span>
                <span className="text-slate-400 text-[11px]">
                  Clearly labels crime hotspot statistics as sample academic evaluation data for major college project defense.
                </span>
              </div>
            </label>

            <label className="flex items-start space-x-3 p-3.5 rounded-xl bg-slate-950 border border-slate-850 cursor-pointer">
              <input
                type="checkbox"
                checked={simulateSensors}
                onChange={(e) => setSimulateSensors(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded text-purple-500 bg-slate-900 border-slate-700 focus:ring-purple-500"
              />
              <div className="text-xs">
                <span className="font-bold text-white block">Desktop Browser Sensor Simulation</span>
                <span className="text-slate-400 text-[11px]">
                  Enables simulated motion and audio inputs on desktop laptops where hardware accelerometers are unavailable.
                </span>
              </div>
            </label>
          </div>
        </div>

        {/* Save button & History Reset */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3">
          <button
            type="button"
            onClick={async () => {
              if (window.confirm('Clear all safety incident events in SQLite database?')) {
                await onClearHistory();
                alert('History log cleared.');
              }
            }}
            className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-red-950 text-slate-400 hover:text-red-300 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Incident History Log</span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center space-x-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-md shadow-cyan-500/20 active:scale-[0.99] transition-all disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Preferences'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
