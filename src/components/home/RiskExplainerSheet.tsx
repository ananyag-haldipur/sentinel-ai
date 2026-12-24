import React from 'react';
import {
  MapPin,
  Mic,
  Activity,
  Gauge,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { Sheet } from '../ui/Sheet';
import { RiskAssessment, SensorState } from '../../types/sentinel';
import { Button } from '../ui/Button';

interface RiskExplainerSheetProps {
  isOpen: boolean;
  onClose: () => void;
  assessment: RiskAssessment | null;
  sensors: SensorState;
  onToggleGps: () => void;
  onToggleMic: () => void;
  onToggleMotion: () => void;
  voiceLang?: string;
  onChangeVoiceLang?: (lang: string) => void;
  geminiConfigured?: boolean;
}

export const RiskExplainerSheet: React.FC<RiskExplainerSheetProps> = ({
  isOpen,
  onClose,
  assessment,
  sensors,
  onToggleGps,
  onToggleMic,
  onToggleMotion,
  voiceLang = 'en-IN',
  onChangeVoiceLang,
  geminiConfigured = false,
}) => {
  const factors = assessment?.factors || [];

  const getPlainFactorSentence = (name: string, severity: string, desc: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('acoustic') || lower.includes('audio') || lower.includes('decibel')) {
      return severity === 'safe'
        ? 'Ambient sound is within normal range.'
        : 'Loud sound detected near your microphone.';
    }
    if (lower.includes('motion') || lower.includes('jerk') || lower.includes('locomotion')) {
      return severity === 'safe'
        ? 'Movement pattern looks steady.'
        : 'Sudden movement or rapid pace change detected.';
    }
    if (lower.includes('nocturnal') || lower.includes('time')) {
      return severity === 'safe'
        ? 'Daytime travel window.'
        : 'Late-night hours carry higher baseline caution.';
    }
    if (lower.includes('crime') || lower.includes('hotspot') || lower.includes('zone')) {
      return severity === 'safe'
        ? 'No high-risk corridor nearby.'
        : 'Near a documented higher-risk transit corridor.';
    }
    return desc;
  };

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title="Permissions & Signals"
      subtitle="Enable location, microphone, and see what sensors detect"
    >
      <div className="space-y-5">
        {/* Contributing Factors as Plain Sentences */}
        <div className="space-y-2.5">
          <div className="text-[13px] font-semibold text-ink-3">
            Observed signals
          </div>
          {factors.length > 0 ? (
            <div className="bg-surface border border-border rounded-[16px] divide-y divide-border overflow-hidden">
              {factors.map((f, idx) => (
                <div key={idx} className="p-3.5 flex items-start gap-3">
                  {f.severity === 'safe' ? (
                    <CheckCircle2 className="w-4 h-4 text-risk-low shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        f.severity === 'critical' ? 'text-risk-high' : 'text-risk-mod'
                      }`}
                    />
                  )}
                  <div className="min-w-0">
                    <div className="text-[15px] font-medium text-ink">
                      {getPlainFactorSentence(f.name, f.severity, f.description)}
                    </div>
                    <div className="text-[13px] text-ink-3 mt-0.5">
                      {f.description}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-surface border border-border rounded-[16px] p-4 text-[14px] text-ink-2">
              Waiting for sensor telemetry to complete the first assessment.
            </div>
          )}
        </div>

        {/* Raw Sensor Readings (Moved out of main Home screen) */}
        <div className="space-y-2.5">
          <div className="text-[13px] font-semibold text-ink-3">
            Sensor details
          </div>
          <div className="bg-surface border border-border rounded-[16px] divide-y divide-border overflow-hidden">
            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-[14px] text-ink">
                <MapPin className="w-4 h-4 text-accent" />
                <span>Location (GPS)</span>
              </div>
              <button
                type="button"
                onClick={onToggleGps}
                className="text-[13px] font-semibold text-accent cursor-pointer"
              >
                {sensors.gpsActive && sensors.lat
                  ? `${sensors.lat.toFixed(4)}, ${sensors.lng?.toFixed(4)}`
                  : 'Enable'}
              </button>
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-[14px] text-ink">
                <Gauge className="w-4 h-4 text-accent" />
                <span>Walking speed</span>
              </div>
              <span className="text-[13px] font-medium text-ink-2 tabular-nums">
                {(sensors.speed || 0).toFixed(1)} m/s
              </span>
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-[14px] text-ink">
                <Activity className="w-4 h-4 text-accent" />
                <span>Motion jerk</span>
              </div>
              <button
                type="button"
                onClick={onToggleMotion}
                className="text-[13px] font-semibold text-accent tabular-nums cursor-pointer"
              >
                {sensors.motionActive
                  ? `${sensors.currentMotionMagnitude.toFixed(1)} m/s²`
                  : 'Enable'}
              </button>
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-[14px] text-ink">
                <Mic className="w-4 h-4 text-accent" />
                <div>
                  <div>Ambient sound</div>
                  {sensors.micActive && sensors.lastDistressPhrase && (
                    <div className="text-[12px] text-ink-3 truncate max-w-[180px]">
                      Heard: “{sensors.lastDistressPhrase}”
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleMic}
                className="text-[13px] font-semibold text-accent tabular-nums cursor-pointer"
              >
                {sensors.micActive ? `${sensors.currentAudioLevel} dB` : 'Enable'}
              </button>
            </div>

            {geminiConfigured ? (
              <div className="px-4 py-3 flex items-center justify-between gap-3">
                <span className="text-[13px] text-ink-2">Voice language</span>
                <span className="text-[13px] font-semibold text-risk-low">
                  Automatic (AI · All languages)
                </span>
              </div>
            ) : (
              onChangeVoiceLang && (
                <div className="px-4 py-3 flex items-center justify-between gap-3">
                  <span className="text-[13px] text-ink-2">Voice language</span>
                  <select
                    value={voiceLang}
                    onChange={(e) => onChangeVoiceLang(e.target.value)}
                    aria-label="Voice recognition language"
                    className="min-h-[36px] px-2.5 bg-bg border border-border rounded-[10px] text-[13px] font-medium text-ink focus:outline-none focus:border-accent"
                  >
                    <option value="en-IN">English (India)</option>
                    <option value="hi-IN">Hindi (हिन्दी)</option>
                    <option value="kn-IN">Kannada (ಕನ್ನಡ)</option>
                    <option value="ta-IN">Tamil (தமிழ்)</option>
                    <option value="te-IN">Telugu (తెలుగు)</option>
                    <option value="ml-IN">Malayalam (മലയാളം)</option>
                    <option value="mr-IN">Marathi (मराठी)</option>
                    <option value="bn-IN">Bengali (বাংলা)</option>
                  </select>
                </div>
              )
            )}
          </div>
          <p className="text-[12px] text-ink-3">
            Note: Anomaly index ({(assessment?.anomalyScore ?? 0).toFixed(2)}) is an indicator of unusual sensor patterns, not a probability of danger.
          </p>
        </div>

        <Button variant="secondary" fullWidth onClick={onClose}>
          Close
        </Button>
      </div>
    </Sheet>
  );
};
