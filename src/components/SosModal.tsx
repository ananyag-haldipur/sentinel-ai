import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  X,
  Phone,
  MessageSquare,
  Share2,
  MapPin,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { EmergencyContact } from '../types/sentinel';

interface SosModalProps {
  isOpen: boolean;
  onClose: () => void;
  lat?: number;
  lng?: number;
  accuracy?: number;
  contacts: EmergencyContact[];
  onConfirmDispatch: () => Promise<any>;
}

export const SosModal: React.FC<SosModalProps> = ({
  isOpen,
  onClose,
  lat,
  lng,
  accuracy,
  contacts,
  onConfirmDispatch,
}) => {
  const [countdown, setCountdown] = useState<number>(3);
  const [dispatched, setDispatched] = useState(false);
  const [sosResult, setSosResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [userConfirmedSent, setUserConfirmedSent] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCountdown(3);
      setDispatched(false);
      setSosResult(null);
      setLoading(false);
      setUserConfirmedSent(false);
      return;
    }

    if (countdown > 0 && !dispatched) {
      const timer = setTimeout(() => {
        setCountdown((c) => c - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0 && !dispatched) {
      handleDispatch();
    }
  }, [isOpen, countdown, dispatched]);

  const handleDispatch = async () => {
    setLoading(true);
    try {
      const res = await onConfirmDispatch();
      setSosResult(res);
      setDispatched(true);
    } catch (err: any) {
      alert('Error triggering SOS: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const mapsUrl = lat && lng ? `https://maps.google.com/?q=${lat},${lng}` : 'GPS coordinates unavailable';
  const defaultMessage = `EMERGENCY! I need immediate help. Current Location: ${mapsUrl} (Accuracy: ±${Math.round(accuracy || 15)}m)`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-red-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-slate-900 border-2 border-red-500 rounded-3xl shadow-2xl p-6 sm:p-8 overflow-hidden text-center">
        {/* Ambient Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-red-500/15 rounded-full blur-3xl pointer-events-none" />

        {!dispatched ? (
          /* Countdown / Abort Screen */
          <div className="space-y-5">
            <div className="w-20 h-20 mx-auto rounded-full bg-red-500/20 border-2 border-red-500 flex items-center justify-center">
              <AlertTriangle className="w-10 h-10 text-red-500" />
            </div>

            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-red-400">
                Accidental Activation Guard
              </span>
              <h2 className="text-2xl font-black text-white mt-1">EMERGENCY SOS INITIATED</h2>
              <p className="text-xs text-slate-400 mt-1">
                Dispatches alert notification and live GPS coordinates in:
              </p>
            </div>

            {/* Countdown Number */}
            <div className="py-2">
              <span className="text-6xl font-black text-red-500 font-mono tracking-tighter tabular-nums">
                {countdown}
              </span>
            </div>

            {/* Location snapshot */}
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono text-slate-300 flex items-center justify-center space-x-2">
              <MapPin className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>
                {lat && lng ? `${lat.toFixed(4)}, ${lng.toFixed(4)} (±${Math.round(accuracy || 15)}m)` : 'Acquiring GPS fix...'}
              </span>
            </div>

            {/* Selected Contacts Preview */}
            <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl text-left text-xs space-y-1">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">
                Target Responders ({contacts.length}):
              </span>
              <div className="text-slate-300 text-[11px] truncate">
                {contacts.length > 0
                  ? contacts.map((c) => `${c.name} (${c.relationship})`).join(', ')
                  : 'No contacts configured yet.'}
              </div>
            </div>

            <div className="flex items-center space-x-3 pt-2">
              <button
                onClick={onClose}
                className="flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Cancel / Abort SOS
              </button>
              <button
                onClick={handleDispatch}
                disabled={loading}
                className="flex-1 py-3 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-red-600/30 transition-colors cursor-pointer"
              >
                Send Immediately
              </button>
            </div>
          </div>
        ) : (
          /* Dispatched Confirmation & Sharing Hub */
          <div className="space-y-5 text-left">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">SOS Alert Dispatched</h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-300">
              SOS incident recorded persistently with ID: <span className="font-mono font-bold">{sosResult?.eventId || 'EV-SOS-1'}</span>.
            </div>

            {/* Generated SOS message box */}
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block mb-1">
                Prepared Emergency Dispatch Message:
              </span>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono text-slate-200 leading-relaxed whitespace-pre-wrap">
                {sosResult?.sosMessage || defaultMessage}
              </div>
            </div>

            {/* Sharing Intent Triggers */}
            <div className="space-y-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block">
                Instant Messaging Channels:
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <a
                  href={sosResult?.smsIntentUrl || `sms:?body=${encodeURIComponent(defaultMessage)}`}
                  onClick={() => setUserConfirmedSent(true)}
                  className="flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold shadow-md shadow-cyan-600/20"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Launch SMS App</span>
                </a>
                <a
                  href={sosResult?.whatsappShareUrl || `https://api.whatsapp.com/send?text=${encodeURIComponent(defaultMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setUserConfirmedSent(true)}
                  className="flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md shadow-emerald-600/20"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Launch WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Honest Delivery Status Reporting Notice */}
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-[11px] text-slate-400 space-y-1">
              <div className="font-semibold text-slate-300 flex items-center space-x-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                <span>Honest Delivery Verification:</span>
              </div>
              <p className="leading-relaxed">
                In web browser environments, emergency alerts launch your device&apos;s native messaging applications with pre-filled coordinates. Carrier transmission occurs when you press <strong>Send</strong> in the messaging application.
              </p>
              <div className="pt-1 flex items-center justify-between">
                <span className="text-[10px] text-slate-500">Device Carrier Transmission:</span>
                {userConfirmedSent ? (
                  <span className="text-emerald-400 font-bold flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>App Launched</span>
                  </span>
                ) : (
                  <button
                    onClick={() => setUserConfirmedSent(true)}
                    className="text-[10px] text-cyan-400 hover:underline cursor-pointer"
                  >
                    Mark as Launched on Phone
                  </button>
                )}
              </div>
            </div>

            {/* Hotlines */}
            <div className="pt-3 border-t border-slate-800 flex justify-between items-center text-xs">
              <span className="text-slate-400">Police Emergency Hotline:</span>
              <a href="tel:112" className="text-red-400 font-bold hover:underline">
                Call Karnataka 112
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
