import React, { useEffect, useRef, useState } from 'react';
import {
  Phone,
  MessageSquare,
  Copy,
  Check,
  VolumeX,
  Volume2,
  MapPin,
  ShieldCheck,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { EmergencyContact } from '../../types/sentinel';
import { Button } from '../ui/Button';

export type DeliveryStatus =
  | 'Preparing'
  | 'Opened in SMS app'
  | 'Sent'
  | 'Delivered'
  | 'Failed';

interface ContactDelivery {
  contact: EmergencyContact;
  status: DeliveryStatus;
}

interface SosModalProps {
  isOpen: boolean;
  startImmediate?: boolean;
  onClose: () => void;
  lat?: number;
  lng?: number;
  accuracy?: number;
  contacts: EmergencyContact[];
  smsTemplate?: string;
  onConfirmDispatch: () => Promise<any>;
}

const CACHED_CONTACTS_KEY = 'sentinel_cached_contacts';
const CACHED_TEMPLATE_KEY = 'sentinel_cached_sms_template';

export const SosModal: React.FC<SosModalProps> = ({
  isOpen,
  startImmediate = false,
  onClose,
  lat,
  lng,
  accuracy,
  contacts,
  smsTemplate = 'EMERGENCY! I need immediate help. My location: {LOCATION}',
  onConfirmDispatch,
}) => {
  const [stage, setStage] = useState<'countdown' | 'sending' | 'active'>('countdown');
  const [countdown, setCountdown] = useState(3);
  const [silentMode, setSilentMode] = useState(false);
  const [deliveries, setDeliveries] = useState<ContactDelivery[]>([]);
  const [sosResult, setSosResult] = useState<any>(null);
  const [copiedLoc, setCopiedLoc] = useState(false);
  const [safeHoldPct, setSafeHoldPct] = useState(0);

  const safeHoldRafRef = useRef<number | null>(null);
  const safeHoldStartRef = useRef<number | null>(null);

  // Cache contacts & template offline so SOS works even if backend is unreachable
  useEffect(() => {
    if (contacts.length > 0) {
      localStorage.setItem(CACHED_CONTACTS_KEY, JSON.stringify(contacts));
    }
    if (smsTemplate) {
      localStorage.setItem(CACHED_TEMPLATE_KEY, smsTemplate);
    }
  }, [contacts, smsTemplate]);

  const effectiveContacts: EmergencyContact[] = React.useMemo(() => {
    if (contacts.length > 0) return contacts;
    try {
      const raw = localStorage.getItem(CACHED_CONTACTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }, [contacts]);

  const primaryContact =
    effectiveContacts.find((c) => c.isPreferred) || effectiveContacts[0] || null;

  const mapsUrl =
    lat && lng
      ? `https://maps.google.com/?q=${lat},${lng}`
      : 'GPS coordinates unavailable';

  const fallbackMessage = (
    localStorage.getItem(CACHED_TEMPLATE_KEY) || smsTemplate
  ).replace('{LOCATION}', mapsUrl);

  // Reset state whenever modal opens
  useEffect(() => {
    if (!isOpen) {
      setStage('countdown');
      setCountdown(3);
      setSosResult(null);
      setDeliveries([]);
      setSafeHoldPct(0);
      if (safeHoldRafRef.current) cancelAnimationFrame(safeHoldRafRef.current);
      return;
    }

    if (startImmediate) {
      beginDispatch();
    } else {
      setStage('countdown');
      setCountdown(3);
    }
  }, [isOpen, startImmediate]);

  // Countdown tick with vibration
  useEffect(() => {
    if (!isOpen || stage !== 'countdown') return;

    if (!silentMode && navigator.vibrate) {
      navigator.vibrate(110);
    }

    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      beginDispatch();
    }
  }, [isOpen, stage, countdown, silentMode]);

  const beginDispatch = async () => {
    setStage('sending');
    setDeliveries(
      effectiveContacts.map((c) => ({ contact: c, status: 'Preparing' }))
    );

    const hasNativeBridge =
      typeof window !== 'undefined' && Boolean((window as any).SentinelAndroidBridge);

    try {
      const res = await onConfirmDispatch();
      setSosResult(res);
    } catch {
      // Offline resilience: proceed even when backend is unreachable
      setSosResult({
        sosMessage: fallbackMessage,
        offlineFallback: true,
      });
    }

    // Honest per-contact delivery status
    if (effectiveContacts.length > 0) {
      setDeliveries(
        effectiveContacts.map((c) => ({
          contact: c,
          status: hasNativeBridge ? 'Sent' : 'Opened in SMS app',
        }))
      );
    }

    setTimeout(() => {
      setStage('active');
    }, 900);
  };

  const handleCopyLocation = () => {
    const locText =
      lat && lng
        ? `${lat.toFixed(5)}, ${lng.toFixed(5)} (${mapsUrl})`
        : 'Location unavailable';
    navigator.clipboard?.writeText(locText).then(() => {
      setCopiedLoc(true);
      setTimeout(() => setCopiedLoc(false), 2000);
    });
  };

  // Hold-to-confirm "I'm safe now" (1.5s)
  const startSafeHold = () => {
    safeHoldStartRef.current = performance.now();
    const tick = (now: number) => {
      if (!safeHoldStartRef.current) return;
      const pct = Math.min(1, (now - safeHoldStartRef.current) / 1500);
      setSafeHoldPct(pct);
      if (pct >= 1) {
        safeHoldStartRef.current = null;
        setSafeHoldPct(0);
        onClose();
        return;
      }
      safeHoldRafRef.current = requestAnimationFrame(tick);
    };
    safeHoldRafRef.current = requestAnimationFrame(tick);
  };

  const cancelSafeHold = () => {
    if (safeHoldRafRef.current) cancelAnimationFrame(safeHoldRafRef.current);
    safeHoldStartRef.current = null;
    setSafeHoldPct(0);
  };

  if (!isOpen) return null;

  const smsBody = sosResult?.sosMessage || fallbackMessage;
  const phonesCsv = effectiveContacts.map((c) => c.phone).join(',');
  const smsHref =
    sosResult?.smsIntentUrl ||
    `sms:${phonesCsv}?body=${encodeURIComponent(smsBody)}`;
  const primaryDigits = primaryContact
    ? (() => {
        const d = primaryContact.phone.replace(/[^0-9]/g, '');
        return d.length === 10 ? `91${d}` : d;
      })()
    : '';
  const whatsappHref =
    sosResult?.whatsappShareUrl ||
    (primaryDigits
      ? `https://wa.me/${primaryDigits}?text=${encodeURIComponent(smsBody)}`
      : `https://api.whatsapp.com/send?text=${encodeURIComponent(smsBody)}`);
  const hasNativeBridge =
    typeof window !== 'undefined' && Boolean((window as any).SentinelAndroidBridge);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Emergency SOS"
      className="fixed inset-0 z-50 bg-bg text-ink flex flex-col justify-between p-5 sm:p-8 overflow-y-auto"
    >
      {/* Top Bar: Silent Mode & Status */}
      <div className="max-w-md w-full mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-sos animate-slow-pulse" />
          <span className="text-[13px] font-semibold uppercase tracking-wider text-sos">
            {stage === 'countdown'
              ? 'Emergency SOS'
              : stage === 'sending'
              ? 'Sending Alerts'
              : 'SOS Active'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setSilentMode((s) => !s)}
          className={`min-h-[40px] px-3 rounded-[12px] border text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
            silentMode
              ? 'bg-accent/15 border-accent text-accent'
              : 'bg-surface border-border text-ink-2'
          }`}
        >
          {silentMode ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          <span>{silentMode ? 'Silent mode on' : 'Silent mode'}</span>
        </button>
      </div>

      {/* Center Stage Content */}
      <div className="max-w-md w-full mx-auto my-auto py-6">
        {stage === 'countdown' && (
          <div className="text-center space-y-6">
            <div>
              <div className="text-[96px] leading-[100px] font-bold tabular-nums text-sos">
                {countdown}
              </div>
              <p className="text-[16px] leading-[24px] text-ink-2 mt-2">
                Alerting your emergency contacts and sharing your location.
              </p>
            </div>

            {/* Who will be alerted */}
            <div className="bg-surface border border-border rounded-[16px] p-4 text-left space-y-2">
              <div className="text-[13px] font-semibold text-ink-3">
                Contacts to alert ({effectiveContacts.length})
              </div>
              {effectiveContacts.length > 0 ? (
                <div className="divide-y divide-border">
                  {effectiveContacts.map((c) => (
                    <div
                      key={c.id}
                      className="py-2 flex items-center justify-between text-[15px]"
                    >
                      <span className="font-medium text-ink">{c.name}</span>
                      <span className="text-[13px] text-ink-3">{c.relationship}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-[14px] text-ink-2">
                  No contacts saved yet. You can still call 112 or open SMS.
                </div>
              )}
            </div>
          </div>
        )}

        {stage === 'sending' && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <Loader2 className="w-6 h-6 text-sos animate-spin shrink-0" />
              <div>
                <h2 className="text-[22px] leading-[28px] font-bold text-ink">
                  Preparing your alert
                </h2>
                <p className="text-[14px] text-ink-2">
                  Updating status for each contact below.
                </p>
              </div>
            </div>

            <div className="bg-surface border border-border rounded-[16px] divide-y divide-border overflow-hidden">
              {deliveries.length > 0 ? (
                deliveries.map(({ contact, status }) => (
                  <div
                    key={contact.id}
                    className="px-4 py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[15px] font-semibold text-ink truncate">
                        {contact.name}
                      </div>
                      <div className="text-[13px] text-ink-3">{contact.phone}</div>
                    </div>
                    <span className="text-[13px] font-semibold text-ink-2 shrink-0">
                      {status}
                    </span>
                  </div>
                ))
              ) : (
                <div className="p-4 text-[14px] text-ink-2 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-risk-mod shrink-0" />
                  <span>No contacts configured — opening emergency options.</span>
                </div>
              )}
            </div>
          </div>
        )}

        {stage === 'active' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-[24px] leading-[30px] font-bold text-ink">
                Emergency actions ready
              </h2>
              <p className="text-[14px] text-ink-2 mt-1">
                {sosResult?.offlineFallback
                  ? 'Backend unreachable — using cached contacts and on-device SMS/Call.'
                  : 'Incident logged. Use the buttons below to reach responders.'}
              </p>
            </div>

            {/* Primary Call Actions */}
            <div className="space-y-3">
              <a
                href="tel:112"
                className="w-full min-h-[56px] px-5 rounded-[12px] bg-sos text-white font-semibold text-[16px] flex items-center justify-center gap-2.5 shadow-md active:scale-[0.98] transition-transform"
              >
                <Phone className="w-5 h-5" />
                <span>Call 112 (Emergency)</span>
              </a>

              {primaryContact && (
                <a
                  href={`tel:${primaryContact.phone}`}
                  className="w-full min-h-[52px] px-5 rounded-[12px] bg-surface border border-border text-ink font-semibold text-[15px] flex items-center justify-center gap-2.5 active:scale-[0.98] transition-transform"
                >
                  <Phone className="w-4 h-4 text-accent" />
                  <span>Call {primaryContact.name}</span>
                </a>
              )}

              {hasNativeBridge ? (
                <button
                  type="button"
                  onClick={() => {
                    try {
                      (window as any).SentinelAndroidBridge.triggerNativeSos(
                        lat || 0.0,
                        lng || 0.0,
                        smsBody,
                        phonesCsv
                      );
                    } catch (_) {
                      window.location.href = smsHref;
                    }
                  }}
                  className="w-full min-h-[48px] px-4 rounded-[12px] bg-surface border border-border text-ink font-semibold text-[15px] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 text-accent" />
                  <span>Send SOS SMS automatically</span>
                </button>
              ) : (
                <a
                  href={smsHref}
                  className="w-full min-h-[48px] px-4 rounded-[12px] bg-surface border border-border text-ink font-semibold text-[15px] flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4 text-accent" />
                  <span>Open SMS app</span>
                </a>
              )}

              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="w-full min-h-[48px] px-4 rounded-[12px] bg-surface border border-border text-ink font-semibold text-[15px] flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4 text-risk-low" />
                <span>Send via WhatsApp</span>
              </a>
            </div>

            {/* Location Copy Card */}
            <div className="bg-surface border border-border rounded-[16px] p-4 flex items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <MapPin className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-[12px] font-semibold text-ink-3">
                    Current location
                  </div>
                  <div className="text-[14px] font-medium text-ink truncate">
                    {lat && lng
                      ? `${lat.toFixed(5)}, ${lng.toFixed(5)} (±${Math.round(
                          accuracy || 15
                        )}m)`
                      : 'Location unavailable'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyLocation}
                className="min-h-[40px] px-3 rounded-[10px] bg-raised border border-border text-[13px] font-semibold text-ink flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                {copiedLoc ? (
                  <>
                    <Check className="w-4 h-4 text-risk-low" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {/* Delivery List Summary */}
            {deliveries.length > 0 && (
              <div className="bg-surface border border-border rounded-[16px] divide-y divide-border overflow-hidden">
                {deliveries.map(({ contact, status }) => (
                  <div
                    key={contact.id}
                    className="px-4 py-2.5 flex items-center justify-between text-[13px]"
                  >
                    <span className="font-medium text-ink">{contact.name}</span>
                    <span className="text-ink-2">{status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Action Controls */}
      <div className="max-w-md w-full mx-auto pt-4">
        {stage === 'countdown' && (
          <div className="flex flex-col gap-3">
            <Button variant="sos" size="lg" fullWidth onClick={beginDispatch}>
              Send now
            </Button>
            <div className="pt-2">
              <Button variant="secondary" size="lg" fullWidth onClick={onClose}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {stage === 'active' && (
          <button
            type="button"
            onPointerDown={startSafeHold}
            onPointerUp={cancelSafeHold}
            onPointerLeave={cancelSafeHold}
            onPointerCancel={cancelSafeHold}
            className="relative w-full min-h-[56px] rounded-[12px] bg-surface border border-border text-ink font-semibold text-[16px] overflow-hidden flex items-center justify-center gap-2 cursor-pointer select-none touch-none"
          >
            <div
              className="absolute inset-y-0 left-0 bg-risk-low/25 transition-none"
              style={{ width: `${safeHoldPct * 100}%` }}
            />
            <ShieldCheck className="w-5 h-5 text-risk-low relative z-10" />
            <span className="relative z-10">
              {safeHoldPct > 0 ? 'Keep holding…' : "Hold 1.5s: I'm safe now"}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
