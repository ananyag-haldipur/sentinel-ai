import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  Share2,
  AlertTriangle,
  MapPin,
  MessageSquare,
  Clock,
  Shield,
  Send,
} from 'lucide-react';
import { api } from '../services/api';
import { SensorState } from '../types/sentinel';

interface SafetyCheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  sensors: SensorState;
  onSuccess: () => void;
}

export const SafetyCheckInModal: React.FC<SafetyCheckInModalProps> = ({
  isOpen,
  onClose,
  sensors,
  onSuccess,
}) => {
  const [selectedType, setSelectedType] = useState<'SAFE' | 'SHARE_LOCATION' | 'ASSISTANCE'>('SAFE');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);

  if (!isOpen) return null;

  const handleSubmit = async (type: 'SAFE' | 'SHARE_LOCATION' | 'ASSISTANCE') => {
    setSelectedType(type);
    setSubmitting(true);
    try {
      const res = await api.performCheckIn({
        statusType: type,
        note: note.trim() || undefined,
        lat: sensors.lat,
        lng: sensors.lng,
        accuracy: sensors.accuracy,
      });
      setResult(res);
      onSuccess();
    } catch (err: any) {
      alert('Check-in failed: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleNativeShare = async () => {
    if (!result?.shareMessage) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Sentinel AI Safety Check-In',
          text: result.shareMessage,
        });
      } catch (err) {
        // Fallback to SMS
        window.open(result.smsIntentUrl, '_blank');
      }
    } else {
      window.open(result.smsIntentUrl, '_blank');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-7 overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {!result ? (
          <div className="space-y-5">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-500/40 text-cyan-400 flex items-center justify-center">
                <Shield className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Record Safety Check-In</h2>
                <p className="text-xs text-slate-400">
                  Update your safety status and optionally share GPS coordinates
                </p>
              </div>
            </div>

            {/* Note input */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Status Note (Optional)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Arrived at metro station, waiting for friend..."
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* GPS Preview */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-850 text-xs font-mono text-slate-400 flex items-center justify-between">
              <span className="flex items-center space-x-1.5">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                <span>GPS Location:</span>
              </span>
              <span className={sensors.lat && sensors.lng ? 'text-emerald-400' : 'text-slate-500'}>
                {sensors.lat && sensors.lng
                  ? `${sensors.lat.toFixed(4)}, ${sensors.lng.toFixed(4)}`
                  : 'GPS fix unavailable'}
              </span>
            </div>

            {/* Check-In Action Cards */}
            <div className="space-y-2.5 pt-1">
              <button
                onClick={() => handleSubmit('SAFE')}
                disabled={submitting}
                className="w-full p-3.5 rounded-xl bg-slate-950 border border-emerald-500/40 hover:bg-emerald-950/30 text-left transition-all flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-emerald-950 text-emerald-400 border border-emerald-800/40">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-white block">I&apos;m Safe</span>
                    <span className="text-[11px] text-slate-400">Logs verified safety check-in in audit database</span>
                  </div>
                </div>
                <span className="text-xs font-semibold text-emerald-400 group-hover:translate-x-0.5 transition-transform">
                  Confirm
                </span>
              </button>

              <button
                onClick={() => handleSubmit('SHARE_LOCATION')}
                disabled={submitting}
                className="w-full p-3.5 rounded-xl bg-slate-950 border border-cyan-500/40 hover:bg-cyan-950/30 text-left transition-all flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-800/40">
                    <Share2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-white block">Share My Location</span>
                    <span className="text-[11px] text-slate-400">Prepares shareable message with live Google Maps link</span>
                  </div>
                </div>
                <span className="text-xs font-semibold text-cyan-400 group-hover:translate-x-0.5 transition-transform">
                  Share
                </span>
              </button>

              <button
                onClick={() => handleSubmit('ASSISTANCE')}
                disabled={submitting}
                className="w-full p-3.5 rounded-xl bg-slate-950 border border-amber-500/40 hover:bg-amber-950/30 text-left transition-all flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-amber-950 text-amber-400 border border-amber-800/40">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-white block">Need Minor Assistance</span>
                    <span className="text-[11px] text-slate-400">Logs alert status without full red SOS dispatch</span>
                  </div>
                </div>
                <span className="text-xs font-semibold text-amber-400 group-hover:translate-x-0.5 transition-transform">
                  Request
                </span>
              </button>
            </div>
          </div>
        ) : (
          /* Result & Share Links */
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
              <h3 className="text-base font-bold text-white">Check-In Confirmed</h3>
            </div>

            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span>Database Status:</span>
                <span className="text-emerald-400 font-bold font-mono">SYNCHRONIZED</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Check-In ID:</span>
                <span className="font-mono text-cyan-300">{result.checkinId}</span>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-300 block">
                Share Safety Update with Contacts:
              </span>
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-300 leading-relaxed">
                {result.shareMessage}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <a
                  href={result.smsIntentUrl}
                  className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-bold transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Send SMS</span>
                </a>
                <a
                  href={result.whatsappShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Send WhatsApp</span>
                </a>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer mt-2"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
