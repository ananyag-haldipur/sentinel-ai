import React, { useEffect, useState } from 'react';
import { CheckCircle2, Share2, AlertTriangle, MapPin } from 'lucide-react';
import { api } from '../services/api';
import { SensorState } from '../types/sentinel';
import { Sheet } from './ui/Sheet';
import { Button } from './ui/Button';

interface SafetyCheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  sensors: SensorState;
  onRequestLocation?: () => Promise<{ lat: number; lng: number; accuracy: number } | null>;
  onSuccess: () => void;
}

export const SafetyCheckInModal: React.FC<SafetyCheckInModalProps> = ({
  isOpen,
  onClose,
  sensors,
  onRequestLocation,
  onSuccess,
}) => {
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [locating, setLocating] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    if (isOpen && (!sensors.lat || !sensors.lng) && onRequestLocation) {
      setLocating(true);
      onRequestLocation().finally(() => setLocating(false));
    }
  }, [isOpen]);

  const handleSubmit = async (type: 'SAFE' | 'SHARE_LOCATION' | 'ASSISTANCE') => {
    setSubmitting(true);
    try {
      let lat = sensors.lat;
      let lng = sensors.lng;
      let accuracy = sensors.accuracy;

      if ((!lat || !lng) && onRequestLocation) {
        const fresh = await onRequestLocation();
        if (fresh) {
          lat = fresh.lat;
          lng = fresh.lng;
          accuracy = fresh.accuracy;
        }
      }

      const res = await api.performCheckIn({
        statusType: type,
        note: note.trim() || undefined,
        lat,
        lng,
        accuracy,
      });
      setResult(res);
      onSuccess();
    } catch (err: any) {
      alert('Check-in failed: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setResult(null);
    setNote('');
    onClose();
  };

  const handleNativeShare = async () => {
    if (!result?.shareMessage) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Sentinel AI Safety Check-In',
          text: result.shareMessage,
        });
      } catch {
        // user cancelled share
      }
    } else {
      navigator.clipboard?.writeText(result.shareMessage);
      alert('Message copied to clipboard.');
    }
  };

  return (
    <Sheet
      isOpen={isOpen}
      onClose={handleClose}
      title="Safety Check-In"
      subtitle="Let your contacts know where you are"
    >
      {!result ? (
        <div className="space-y-4">
          <div className="px-3.5 py-2.5 rounded-[12px] bg-surface border border-border flex items-center justify-between gap-2 text-[13px] text-ink-2">
            <div className="flex items-center gap-2 min-w-0">
              <MapPin className="w-4 h-4 text-accent shrink-0" />
              <span className="truncate">
                {sensors.lat && sensors.lng
                  ? `Location: ${sensors.lat.toFixed(4)}, ${sensors.lng.toFixed(4)}`
                  : locating
                  ? 'Acquiring location…'
                  : 'Location unavailable'}
              </span>
            </div>
            {(!sensors.lat || !sensors.lng) && onRequestLocation && !locating && (
              <button
                type="button"
                onClick={() => {
                  setLocating(true);
                  onRequestLocation().finally(() => setLocating(false));
                }}
                className="text-[12px] font-semibold text-accent shrink-0 cursor-pointer"
              >
                Retry GPS
              </button>
            )}
          </div>

          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional note (e.g. Reached metro station)"
            className="w-full min-h-[48px] px-3.5 bg-bg border border-border rounded-[12px] text-[15px] text-ink placeholder:text-ink-3 focus:outline-none focus:border-accent"
          />

          {/* Three stacked full-width buttons: "I'm safe" first, "Need help" in SOS red */}
          <div className="space-y-2.5 pt-1">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              disabled={submitting}
              onClick={() => handleSubmit('SAFE')}
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>I’m safe</span>
            </Button>

            <Button
              variant="secondary"
              size="lg"
              fullWidth
              disabled={submitting}
              onClick={() => handleSubmit('SHARE_LOCATION')}
            >
              <Share2 className="w-5 h-5 text-accent" />
              <span>Share location</span>
            </Button>

            <Button
              variant="sos"
              size="lg"
              fullWidth
              disabled={submitting}
              onClick={() => handleSubmit('ASSISTANCE')}
            >
              <AlertTriangle className="w-5 h-5" />
              <span>Need help</span>
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="p-4 rounded-[16px] bg-risk-low/12 border border-risk-low/30 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-risk-low shrink-0" />
            <div>
              <div className="text-[15px] font-semibold text-ink">
                Check-in saved
              </div>
              <div className="text-[13px] text-ink-2">
                Send your location update via SMS or WhatsApp below.
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <a
              href={result.smsIntentUrl}
              className="w-full min-h-[48px] px-4 rounded-[12px] bg-accent text-white font-semibold text-[15px] flex items-center justify-center gap-2"
            >
              Open SMS app
            </a>

            <a
              href={result.whatsappShareUrl || result.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full min-h-[48px] px-4 rounded-[12px] bg-surface border border-border text-ink font-semibold text-[15px] flex items-center justify-center gap-2"
            >
              Open WhatsApp
            </a>

            <Button variant="secondary" fullWidth onClick={handleNativeShare}>
              Share via device
            </Button>
          </div>

          <Button variant="ghost" fullWidth onClick={handleClose}>
            Done
          </Button>
        </div>
      )}
    </Sheet>
  );
};
