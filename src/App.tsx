import React, { useState, useEffect, useRef, Suspense } from 'react';
import { AppShell, AppTab } from './components/shell/AppShell';
import { HomeView } from './components/home/HomeView';
import { ContactsView } from './components/ContactsView';
import { GeminiGuardianView } from './components/GeminiGuardianView';
import { IncidentHistoryView } from './components/IncidentHistoryView';
import { SettingsView } from './components/SettingsView';
import { SafetyReadinessView } from './components/SafetyReadinessView';
import { SafetySessionView } from './components/SafetySessionView';
import { LoginModal } from './components/LoginModal';
import { AuthLandingPage } from './components/AuthLandingPage';
import { SosModal } from './components/emergency/SosModal';
import { SafetyCheckInModal } from './components/SafetyCheckInModal';
import { ThemeProvider } from './components/ui/ThemeContext';
import { Toast } from './components/ui/Toast';
import { Sheet } from './components/ui/Sheet';
import { Button } from './components/ui/Button';
import { api } from './services/api';
import { scoreDistressContext } from './services/voiceSosMatcher';
import {
  User,
  EmergencyContact,
  RiskAssessment,
  CrimeHotspot,
  SafetyEvent,
  SensorState,
  UserSettings,
  RiskLevel,
  SafetySession,
  IncidentAnalytics,
} from './types/sentinel';

const MapView = React.lazy(() =>
  import('./components/MapView').then((m) => ({ default: m.MapView }))
);

export default function App() {
  const [currentTab, setCurrentTab] = useState<AppTab>('home');
  const [sosImmediate, setSosImmediate] = useState(false);
  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const [voiceLang, setVoiceLang] = useState<string>(
    () => localStorage.getItem('sentinel_voice_lang') || 'en-IN'
  );
  const [user, setUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState<boolean>(false);
  const [assessment, setAssessment] = useState<RiskAssessment | null>(null);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [hotspots, setHotspots] = useState<CrimeHotspot[]>([]);
  const [historyEvents, setHistoryEvents] = useState<SafetyEvent[]>([]);
  const [analytics, setAnalytics] = useState<IncidentAnalytics | null>(null);
  const [activeSession, setActiveSession] = useState<SafetySession | null>(null);
  const [sessionHistory, setSessionHistory] = useState<SafetySession[]>([]);
  const [backendHealth, setBackendHealth] = useState<{
    status: string;
    geminiConfigured: boolean;
    database: string;
    timestamp?: string;
  } | null>(null);

  const [settings, setSettings] = useState<UserSettings>({
    autoSosOnCriticalAnomaly: false,
    audioDistressThreshold: 70.0,
    motionJerkThreshold: 4.5,
    emergencySmsTemplate: 'EMERGENCY! I feel in danger. Location: {LOCATION}',
    sampleDataMode: true,
    simulateSensors: false,
  });

  // Modal Dialogs
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [checkInModalOpen, setCheckInModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeScenario, setActiveScenario] = useState<'live' | 'normal' | 'night_commute' | 'high_distress'>('live');

  // Sensor State
  const [sensors, setSensors] = useState<SensorState>({
    gpsAvailable: typeof navigator !== 'undefined' && 'geolocation' in navigator,
    gpsActive: false,
    gpsPermission: 'prompt',
    lat: undefined,
    lng: undefined,
    accuracy: undefined,
    speed: 0,
    micAvailable: typeof navigator !== 'undefined' && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
    micActive: false,
    micPermission: 'prompt',
    currentAudioLevel: 0,
    motionAvailable: typeof window !== 'undefined' && 'DeviceMotionEvent' in window,
    motionActive: false,
    motionPermission: 'prompt',
    currentMotionMagnitude: 0,
    simulatedMotion: false,
  });

  // Audio Processing Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const speechRecognizerRef = useRef<any>(null);
  const micDesiredActiveRef = useRef<boolean>(false);
  const lastVoiceTriggerRef = useRef<number>(0);
  const lastMotionTriggerRef = useRef<number>(0);
  const voiceClipInFlightRef = useRef<boolean>(false);
  const settingsRef = useRef<UserSettings>(settings);
  const sensorsRef = useRef<SensorState>(sensors);
  const assessmentRef = useRef<RiskAssessment | null>(assessment);
  const activeSessionRef = useRef<SafetySession | null>(activeSession);
  const voiceLangRef = useRef<string>(voiceLang);

  const handleChangeVoiceLang = (lang: string) => {
    setVoiceLang(lang);
    voiceLangRef.current = lang;
    localStorage.setItem('sentinel_voice_lang', lang);
    const bridge = typeof window !== 'undefined' ? (window as any).SentinelAndroidBridge : null;
    if (bridge && typeof bridge.startNativeSpeechRecognition === 'function' && micDesiredActiveRef.current) {
      try {
        bridge.startNativeSpeechRecognition(lang);
      } catch (_) {}
      return;
    }
    if (speechRecognizerRef.current && micDesiredActiveRef.current) {
      try {
        speechRecognizerRef.current.stop();
      } catch (_) {}
    }
  };

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    sensorsRef.current = sensors;
  }, [sensors]);

  useEffect(() => {
    assessmentRef.current = assessment;
  }, [assessment]);

  useEffect(() => {
    activeSessionRef.current = activeSession;
  }, [activeSession]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Load user-specific isolated data (contacts, history, analytics, sessions, settings)
  const loadUserData = async () => {
    try {
      const contactList = await api.getEmergencyContacts();
      setContacts(contactList);
    } catch (e) {
      console.error('Failed to load contacts', e);
    }

    try {
      const eventList = await api.getSafetyHistory();
      setHistoryEvents(eventList);
    } catch (e) {
      console.error('Failed to load history', e);
    }

    try {
      const stats = await api.getHistoryAnalytics();
      setAnalytics(stats);
    } catch (e) {
      console.error('Failed to load analytics', e);
    }

    try {
      const session = await api.getActiveSafetySession();
      setActiveSession(session);
      const sessHistory = await api.getSafetySessionHistory();
      setSessionHistory(sessHistory);
    } catch (e) {
      console.error('Failed to load session info', e);
    }

    try {
      const userSettings = await api.getUserSettings();
      setSettings(userSettings);
    } catch (e) {
      console.error('Failed to load settings', e);
    }
  };

  // Initial Data Fetch (strictly gated behind authenticated session)
  useEffect(() => {
    async function initData() {
      try {
        try {
          const health = await api.checkHealth();
          setBackendHealth(health);
        } catch (err) {
          console.warn('Backend health check error:', err);
        }

        const currentUser = await api.getCurrentUser();
        if (!currentUser) {
          setUser(null);
          return;
        }

        setUser(currentUser);

        try {
          const hotspotRes = await api.getRiskHotspots();
          setHotspots(hotspotRes.hotspots || []);
        } catch (e) {
          console.error('Failed to load hotspots', e);
        }

        await loadUserData();

        try {
          const initialRisk = await api.evaluateRisk({
            walking_speed: 1.3,
            accel_variance: 1.5,
            hour_of_day: new Date().getHours() + new Date().getMinutes() / 60,
            ambient_rms_energy: 20.0,
            crime_zone_proximity: 0.1,
            isolation_score: 0.15,
          });
          setAssessment(initialRisk);
        } catch (e) {
          console.error('Failed initial risk evaluation', e);
        }
      } finally {
        setAuthChecked(true);
      }
    }

    initData();

    // 10. Register native Android WebView Bridge Listeners
    if (typeof window !== 'undefined') {
      (window as any).onNativeLocationSample = (lat: number, lng: number, accuracy: number, speed: number) => {
        setSensors((prev) => ({
          ...prev,
          gpsActive: true,
          gpsPermission: 'granted',
          lat,
          lng,
          accuracy,
          speed,
          lastGpsReadingTime: new Date().toISOString(),
        }));
      };

      (window as any).onNativeMotionSample = (magnitude: number) => {
        setSensors((prev) => ({
          ...prev,
          motionActive: true,
          motionPermission: 'granted',
          currentMotionMagnitude: magnitude,
          simulatedMotion: false,
          lastMotionReadingTime: new Date().toISOString(),
        }));

        const cur = settingsRef.current;
        if (
          cur.autoSosOnCriticalAnomaly &&
          magnitude >= cur.motionJerkThreshold &&
          Date.now() - lastMotionTriggerRef.current >= 5000
        ) {
          lastMotionTriggerRef.current = Date.now();
          showToast(`Sudden motion detected (${magnitude.toFixed(1)} m/s²)`);
          setSosModalOpen(true);
        }
      };

      (window as any).onNativeAudioSample = (rmsEnergy: number, keywordDetected: boolean) => {
        setSensors((prev) => ({
          ...prev,
          micActive: true,
          micPermission: 'granted',
          currentAudioLevel: Math.round(rmsEnergy),
          lastMicReadingTime: new Date().toISOString(),
        }));

        const cur = settingsRef.current;
        if (
          (keywordDetected || (cur.autoSosOnCriticalAnomaly && rmsEnergy >= cur.audioDistressThreshold)) &&
          Date.now() - lastVoiceTriggerRef.current >= 5000
        ) {
          lastVoiceTriggerRef.current = Date.now();
          setSosModalOpen(true);
        }
      };

      (window as any).onNativeAudioClip = async (base64Wav: string) => {
        if (!base64Wav || voiceClipInFlightRef.current) return;
        if (Date.now() - lastVoiceTriggerRef.current < 5000) return;

        voiceClipInFlightRef.current = true;
        try {
          const res = await api.analyzeVoiceAudio(base64Wav, 'audio/wav');
          if (res.transcript) {
            setSensors((prev) => ({ ...prev, lastDistressPhrase: res.transcript }));
            const scored = scoreDistressContext({
              transcript: res.transcript,
              asrConfidence: res.confidence ?? 0.85,
              isFinal: true,
              audioRms: sensorsRef.current.currentAudioLevel,
              motionJerk: sensorsRef.current.currentMotionMagnitude,
              currentRiskLevel: assessmentRef.current?.riskLevel || 'LOW',
              hourOfDay: new Date().getHours(),
              inActiveSession: Boolean(activeSessionRef.current),
            });
            if (scored.shouldTriggerSos || (res.isDistress && (res.confidence ?? 0) >= 0.7)) {
              lastVoiceTriggerRef.current = Date.now();
              showToast(`AI Voice SOS (${res.language || scored.languageName}): "${res.transcript}"`);
              setSosModalOpen(true);
            }
          }
        } catch (_) {
        } finally {
          voiceClipInFlightRef.current = false;
        }
      };

      (window as any).onNativeSpeechResult = (transcript: string, isFinal: boolean) => {
        const clean = (transcript || '').trim();
        if (!clean) return;
        setSensors((prev) => ({
          ...prev,
          micActive: true,
          micPermission: 'granted',
          lastDistressPhrase: clean,
          lastMicReadingTime: new Date().toISOString(),
        }));

        if (Date.now() - lastVoiceTriggerRef.current < 5000) return;

        const scored = scoreDistressContext({
          transcript: clean,
          asrConfidence: isFinal ? 0.9 : 0.75,
          isFinal,
          audioRms: sensorsRef.current.currentAudioLevel,
          motionJerk: sensorsRef.current.currentMotionMagnitude,
          currentRiskLevel: assessmentRef.current?.riskLevel || 'LOW',
          hourOfDay: new Date().getHours(),
          inActiveSession: Boolean(activeSessionRef.current),
        });

        if (scored.shouldTriggerSos) {
          lastVoiceTriggerRef.current = Date.now();
          showToast(`Voice SOS (${scored.languageName}): "${scored.phrase}"`);
          setSosModalOpen(true);
        }
      };

      if ((window as any).SentinelAndroidBridge) {
        showToast('Native Android Hardware Bridge Connected.');
      }
    }
  }, []);

  // Geolocation Handler with automatic Wi-Fi/Network fallback for indoor & desktop devices
  const requestLocation = (): Promise<{ lat: number; lng: number; accuracy: number } | null> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        alert('Geolocation API is not supported in this browser.');
        resolve(null);
        return;
      }

      const onSuccess = (pos: GeolocationPosition) => {
        const nowIso = new Date().toISOString();
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        };
        setSensors((prev) => ({
          ...prev,
          gpsActive: true,
          gpsPermission: 'granted',
          lat: coords.lat,
          lng: coords.lng,
          accuracy: coords.accuracy,
          speed: pos.coords.speed || 1.3,
          lastGpsReadingTime: nowIso,
          gpsError: undefined,
        }));
        showToast(`GPS fix acquired (±${Math.round(pos.coords.accuracy)}m)`);
        resolve(coords);
      };

      navigator.geolocation.getCurrentPosition(
        onSuccess,
        (err) => {
          // If high-accuracy GPS timed out or is unavailable (common indoors / on laptops), retry with network location
          if (err.code === err.TIMEOUT || err.code === err.POSITION_UNAVAILABLE) {
            navigator.geolocation.getCurrentPosition(
              onSuccess,
              (fallbackErr) => {
                console.warn('Geolocation fallback unavailable:', fallbackErr.message);
                setSensors((prev) => ({
                  ...prev,
                  gpsPermission: fallbackErr.code === fallbackErr.PERMISSION_DENIED ? 'denied' : prev.gpsPermission,
                  gpsError: fallbackErr.message,
                }));
                resolve(null);
              },
              { enableHighAccuracy: false, timeout: 6000, maximumAge: 180000 }
            );
          } else {
            console.warn('Geolocation denied:', err.message);
            setSensors((prev) => ({
              ...prev,
              gpsPermission: 'denied',
              gpsError: err.message,
            }));
            resolve(null);
          }
        },
        { enableHighAccuracy: true, timeout: 6000, maximumAge: 60000 }
      );
    });
  };

  const handleToggleGps = () => {
    if (sensors.gpsActive) {
      setSensors((prev) => ({
        ...prev,
        gpsActive: false,
        lat: undefined,
        lng: undefined,
        accuracy: undefined,
        speed: 0,
      }));
      showToast('GPS geolocation paused.');
    } else {
      requestLocation();
    }
  };

  // Microphone Audio RMS & Multilingual Speech Distress Detection
  const handleToggleMic = async () => {
    const bridge = typeof window !== 'undefined' ? (window as any).SentinelAndroidBridge : null;

    if (sensors.micActive) {
      micDesiredActiveRef.current = false;
      if (bridge && typeof bridge.stopNativeSpeechRecognition === 'function') {
        try { bridge.stopNativeSpeechRecognition(); } catch (_) {}
      }
      if (bridge && typeof bridge.stopNativeAudioMonitoring === 'function') {
        try { bridge.stopNativeAudioMonitoring(); } catch (_) {}
      }
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach((t) => t.stop());
        audioStreamRef.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }
      if (speechRecognizerRef.current) {
        try { speechRecognizerRef.current.stop(); } catch (_) {}
        speechRecognizerRef.current = null;
      }
      setSensors((prev) => ({ ...prev, micActive: false, currentAudioLevel: 0 }));
      showToast('Microphone monitoring stopped.');
      return;
    }

    // Inside native Android APK, use native SpeechRecognizer + AudioBridge instead of WebView Web Speech API
    if (bridge && typeof bridge.startNativeSpeechRecognition === 'function') {
      micDesiredActiveRef.current = true;
      try {
        bridge.startNativeSpeechRecognition(voiceLangRef.current || 'en-IN');
        setSensors((prev) => ({ ...prev, micActive: true, micPermission: 'granted' }));
        showToast('Native Android voice & keyword guard active.');
        return;
      } catch (_) {}
    }

    if (bridge && typeof bridge.startNativeAudioMonitoring === 'function') {
      try { bridge.startNativeAudioMonitoring(); } catch (_) {}
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      audioStreamRef.current = stream;
      micDesiredActiveRef.current = true;

      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }
      audioContextRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      const timeDomainData = new Uint8Array(analyser.fftSize);
      let sustainedLoudStart: number | null = null;

      const checkAudioLevel = () => {
        if (!audioStreamRef.current?.active || !micDesiredActiveRef.current) return;
        analyser.getByteTimeDomainData(timeDomainData);
        let sumSq = 0;
        for (let i = 0; i < timeDomainData.length; i++) {
          const normalized = (timeDomainData[i] - 128) / 128;
          sumSq += normalized * normalized;
        }
        const rms = Math.sqrt(sumSq / timeDomainData.length);
        // Scale true time-domain RMS to 0-100 (normal speech ~15-45, loud shout >70)
        const rmsPercent = Math.min(100, Math.round(rms * 350));

        setSensors((prev) => ({
          ...prev,
          currentAudioLevel: rmsPercent,
          lastMicReadingTime: new Date().toISOString(),
        }));

        const currentSettings = settingsRef.current;
        if (currentSettings.autoSosOnCriticalAnomaly && rmsPercent >= currentSettings.audioDistressThreshold) {
          if (sustainedLoudStart === null) {
            sustainedLoudStart = Date.now();
          } else if (
            Date.now() - sustainedLoudStart >= 600 &&
            Date.now() - lastVoiceTriggerRef.current >= 5000
          ) {
            lastVoiceTriggerRef.current = Date.now();
            sustainedLoudStart = null;
            setSosModalOpen(true);
          }
        } else {
          sustainedLoudStart = null;
        }
        requestAnimationFrame(checkAudioLevel);
      };
      checkAudioLevel();

      // Web Speech API for fast, accurate distress keyword detection
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const startRecognizer = () => {
          if (!micDesiredActiveRef.current || !audioStreamRef.current?.active) return;

          const recognizer = new SpeechRecognition();
          recognizer.continuous = true;
          recognizer.interimResults = true;
          recognizer.maxAlternatives = 5;
          recognizer.lang = voiceLangRef.current || 'en-IN';

          recognizer.onresult = (event: any) => {
            if (Date.now() - lastVoiceTriggerRef.current < 5000) return;

            for (let i = event.resultIndex; i < event.results.length; i++) {
              const result = event.results[i];
              const topTranscript = (result[0]?.transcript || '').trim();
              if (topTranscript) {
                setSensors((prev) => ({ ...prev, lastDistressPhrase: topTranscript }));
              }

              // Check all 5 alternatives with multilingual + contextual distress scorer
              for (let altIdx = 0; altIdx < result.length; altIdx++) {
                const alt = result[altIdx];
                const transcript = (alt?.transcript || '').trim();
                if (!transcript) continue;

                const scored = scoreDistressContext({
                  transcript,
                  asrConfidence: typeof alt?.confidence === 'number' ? alt.confidence : 0.85,
                  isFinal: Boolean(result.isFinal),
                  audioRms: sensorsRef.current.currentAudioLevel,
                  motionJerk: sensorsRef.current.currentMotionMagnitude,
                  currentRiskLevel: assessmentRef.current?.riskLevel || 'LOW',
                  hourOfDay: new Date().getHours(),
                  inActiveSession: Boolean(activeSessionRef.current),
                });

                if (scored.shouldTriggerSos) {
                  lastVoiceTriggerRef.current = Date.now();
                  setSensors((prev) => ({ ...prev, lastDistressPhrase: transcript }));
                  showToast(
                    `Voice SOS (${scored.languageName}): "${scored.phrase}" (${Math.round(
                      scored.confidenceScore * 100
                    )}%)`
                  );
                  setSosModalOpen(true);
                  return;
                }
              }
            }
          };

          recognizer.onerror = (ev: any) => {
            if (ev?.error === 'not-allowed' || ev?.error === 'service-not-allowed') {
              micDesiredActiveRef.current = false;
              showToast('Microphone speech permission blocked.');
            }
          };

          recognizer.onend = () => {
            // Brief 150ms delay prevents Chrome InvalidStateError on restart
            if (micDesiredActiveRef.current && audioStreamRef.current?.active) {
              setTimeout(() => {
                startRecognizer();
              }, 150);
            }
          };

          try {
            recognizer.start();
            speechRecognizerRef.current = recognizer;
          } catch (_) {}
        };

        startRecognizer();
      } else {
        showToast('Speech keywords not supported in this browser; decibel guard active.');
      }

      setSensors((prev) => ({ ...prev, micActive: true, micPermission: 'granted' }));
      showToast('Live microphone & keyword guard active.');
    } catch (err: any) {
      micDesiredActiveRef.current = false;
      console.warn('Microphone permission denied:', err.message);
      setSensors((prev) => ({ ...prev, micPermission: 'denied', micActive: false, currentAudioLevel: 0, micError: err.message }));
    }
  };

  // Device Motion Handler
  const handleToggleMotion = () => {
    if (sensors.motionActive) {
      setSensors((prev) => ({ ...prev, motionActive: false, currentMotionMagnitude: 0 }));
      showToast('Accelerometer monitoring paused.');
      return;
    }

    if (window.DeviceMotionEvent) {
      if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
        (DeviceMotionEvent as any).requestPermission().then((state: string) => {
          if (state === 'granted') {
            attachMotionListener();
          } else {
            fallbackSimulatedMotion();
          }
        });
      } else {
        attachMotionListener();
      }
    } else {
      fallbackSimulatedMotion();
    }
  };

  const attachMotionListener = () => {
    window.addEventListener('devicemotion', (e) => {
      const acc = e.accelerationIncludingGravity;
      if (acc && acc.x !== null && acc.y !== null && acc.z !== null) {
        const total = Math.sqrt(acc.x * acc.x + acc.y * acc.y + acc.z * acc.z);
        const netJerk = Math.max(0, total - 9.8);
        const jerkVal = parseFloat(netJerk.toFixed(2));
        setSensors((prev) => ({
          ...prev,
          motionActive: true,
          motionPermission: 'granted',
          currentMotionMagnitude: jerkVal,
          simulatedMotion: false,
          lastMotionReadingTime: new Date().toISOString(),
        }));

        const currentSettings = settingsRef.current;
        if (currentSettings.autoSosOnCriticalAnomaly && jerkVal >= currentSettings.motionJerkThreshold) {
          setSosModalOpen(true);
        }
      }
    });
    setSensors((prev) => ({ ...prev, motionActive: true, motionPermission: 'granted' }));
    showToast('Accelerometer motion detection active.');
  };

  const fallbackSimulatedMotion = () => {
    setSensors((prev) => ({
      ...prev,
      motionActive: true,
      simulatedMotion: true,
      currentMotionMagnitude: 1.85,
      lastMotionReadingTime: new Date().toISOString(),
    }));
    showToast('Desktop sensor simulation harness enabled.');
  };

  // Re-scan Telemetry
  const handleReScanTelemetry = async () => {
    const speed = sensors.speed || (sensors.gpsActive ? 1.3 : 0);
    const jerk = sensors.currentMotionMagnitude || 0;
    const hour = new Date().getHours() + new Date().getMinutes() / 60;
    const rms = sensors.currentAudioLevel || 0;
    let crimeProximity = 0.1;
    let isolationScore = 0.15;

    if (sensors.lat && sensors.lng && hotspots.length > 0) {
      let minDistKm = 9999;
      for (const h of hotspots) {
        const dLat = (h.lat - sensors.lat) * 111;
        const dLng = (h.lng - sensors.lng) * 111 * Math.cos((sensors.lat * Math.PI) / 180);
        const dist = Math.sqrt(dLat * dLat + dLng * dLng);
        if (dist < minDistKm) minDistKm = dist;
      }
      if (minDistKm <= 0.6) {
        crimeProximity = 0.85;
        isolationScore = 0.75;
      } else if (minDistKm <= 1.5) {
        crimeProximity = 0.5;
        isolationScore = 0.4;
      } else {
        crimeProximity = 0.15;
        isolationScore = 0.2;
      }
    }

    try {
      const result = await api.evaluateRisk({
        walking_speed: speed,
        accel_variance: jerk,
        hour_of_day: hour,
        ambient_rms_energy: rms,
        crime_zone_proximity: crimeProximity,
        isolation_score: isolationScore,
        isSimulation: false,
      });
      setAssessment(result);
      setActiveScenario('live');
      showToast('Live telemetry evaluated by Isolation Forest.');
    } catch (err) {
      console.error('Failed to re-scan telemetry:', err);
    }
  };

  // Scenario Simulation
  const handleSimulateScenario = async (scenario: 'live' | 'normal' | 'night_commute' | 'high_distress') => {
    if (scenario === 'live') {
      await handleReScanTelemetry();
      return;
    }
    setActiveScenario(scenario);

    let payload = {
      walking_speed: 1.3,
      accel_variance: 1.4,
      hour_of_day: 14.0,
      ambient_rms_energy: 18.0,
      crime_zone_proximity: 0.05,
      isolation_score: 0.1,
      isSimulation: true,
    };

    if (scenario === 'night_commute') {
      payload = {
        walking_speed: 3.2,
        accel_variance: 6.5,
        hour_of_day: 23.5,
        ambient_rms_energy: 42.0,
        crime_zone_proximity: 0.65,
        isolation_score: 0.7,
        isSimulation: true,
      };
      setSensors((prev) => ({ ...prev, currentAudioLevel: 42, currentMotionMagnitude: 6.5 }));
    } else if (scenario === 'high_distress') {
      payload = {
        walking_speed: 4.8,
        accel_variance: 22.0,
        hour_of_day: 1.5,
        ambient_rms_energy: 84.0,
        crime_zone_proximity: 0.9,
        isolation_score: 0.85,
        isSimulation: true,
      };
      setSensors((prev) => ({ ...prev, currentAudioLevel: 84, currentMotionMagnitude: 22.0 }));
    } else {
      setSensors((prev) => ({ ...prev, currentAudioLevel: 18, currentMotionMagnitude: 1.4 }));
    }

    try {
      const result = await api.evaluateRisk(payload);
      setAssessment(result);
      const refreshedEvents = await api.getSafetyHistory();
      setHistoryEvents(refreshedEvents);
      const stats = await api.getHistoryAnalytics();
      setAnalytics(stats);
      showToast(`Simulation test vector loaded: ${scenario}`);
    } catch (err) {
      console.error('Failed to simulate scenario:', err);
    }
  };

  // SOS Execution
  const handleConfirmSos = async () => {
    let lat = sensors.lat;
    let lng = sensors.lng;
    let accuracy = sensors.accuracy;
    if ((!lat || !lng)) {
      const fresh = await requestLocation();
      if (fresh) {
        lat = fresh.lat;
        lng = fresh.lng;
        accuracy = fresh.accuracy;
      }
    }
    const res = await api.triggerSos({
      lat,
      lng,
      accuracy,
      reason: 'Manual SOS button activated by user',
    });
    const refreshed = await api.getSafetyHistory();
    setHistoryEvents(refreshed);
    const stats = await api.getHistoryAnalytics();
    setAnalytics(stats);
    showToast('Emergency SOS alert recorded in database.');

    // If running in native Android app, invoke native hardware dispatch & haptics
    if (typeof window !== 'undefined' && (window as any).SentinelAndroidBridge) {
      try {
        const phonesCsv = contacts.map((c) => c.phone).join(',');
        const messageText = res.sosMessage || 'EMERGENCY! I need immediate help.';
        (window as any).SentinelAndroidBridge.triggerNativeSos(
          sensors.lat || 0.0,
          sensors.lng || 0.0,
          messageText,
          phonesCsv
        );
      } catch (err) {
        console.warn('Native Android SOS bridge dispatch error:', err);
      }
    }

    return res;
  };

  // Safety Session Handlers
  const handleStartSession = async (data: any) => {
    const res = await api.startSafetySession(data);
    setActiveSession(res.session);
    const refreshed = await api.getSafetyHistory();
    setHistoryEvents(refreshed);
    showToast(`Commute session to ${data.destination} started.`);

    if (typeof window !== 'undefined' && (window as any).SentinelAndroidBridge) {
      try {
        (window as any).SentinelAndroidBridge.onSessionStateChanged(true, data.destination || 'Commute');
      } catch (_) {}
    }
  };

  const handleCheckInSession = async (sessionId: string, note?: string) => {
    await api.checkInSafetySession(sessionId, note, sensors.lat, sensors.lng);
    const refreshed = await api.getActiveSafetySession();
    setActiveSession(refreshed);
    showToast('Session check-in milestone confirmed.');
  };

  const handleCompleteSession = async (sessionId: string, status: 'COMPLETED' | 'CANCELLED') => {
    await api.completeSafetySession(sessionId, status, sensors.lat, sensors.lng);
    setActiveSession(null);
    const sessHistory = await api.getSafetySessionHistory();
    setSessionHistory(sessHistory);
    const refreshed = await api.getSafetyHistory();
    setHistoryEvents(refreshed);
    showToast(status === 'COMPLETED' ? 'Safe arrival confirmed! Session closed.' : 'Session stopped.');

    if (typeof window !== 'undefined' && (window as any).SentinelAndroidBridge) {
      try {
        (window as any).SentinelAndroidBridge.onSessionStateChanged(false, '');
      } catch (_) {}
    }
  };

  // Contacts Handlers
  const handleAddContact = async (contactData: any) => {
    const newContact = await api.addEmergencyContact(contactData);
    setContacts((prev) => [...prev, newContact]);
    showToast('Emergency contact added.');
  };

  const handleUpdateContact = async (id: string, contactData: any) => {
    await api.updateEmergencyContact(id, contactData);
    const refreshed = await api.getEmergencyContacts();
    setContacts(refreshed);
    showToast('Emergency contact updated.');
  };

  const handleDeleteContact = async (id: string) => {
    await api.deleteEmergencyContact(id);
    setContacts((prev) => prev.filter((c) => c.id !== id));
    showToast('Contact removed.');
  };

  // History Handlers
  const handleDeleteEvent = async (id: string) => {
    await api.deleteHistoryEvent(id);
    setHistoryEvents((prev) => prev.filter((e) => e.id !== id));
    const stats = await api.getHistoryAnalytics();
    setAnalytics(stats);
    showToast('Incident entry removed.');
  };

  const handleClearHistory = async () => {
    for (const ev of historyEvents) {
      await api.deleteHistoryEvent(ev.id).catch(() => {});
    }
    setHistoryEvents([]);
    const stats = await api.getHistoryAnalytics();
    setAnalytics(stats);
    showToast('History log cleared.');
  };

  // Settings Handler
  const handleSaveSettings = async (newSettings: Partial<UserSettings>) => {
    await api.updateUserSettings(newSettings);
    setSettings((prev) => ({ ...prev, ...newSettings }));
    showToast('Preferences updated in database.');
  };

  const currentRiskLevel: RiskLevel = assessment?.riskLevel || 'LOW';
  const readinessPendingCount =
    (contacts.length === 0 ? 1 : 0) +
    (!sensors.gpsActive ? 1 : 0) +
    (!sensors.micActive ? 1 : 0) +
    (!sensors.motionActive ? 1 : 0);

  if (!authChecked) {
    return (
      <ThemeProvider>
        <div className="min-h-screen w-full bg-bg text-ink flex items-center justify-center p-6">
          <div className="text-[14px] text-ink-3 font-medium">Loading Sentinel…</div>
        </div>
      </ThemeProvider>
    );
  }

  if (!user) {
    return (
      <ThemeProvider>
        <Toast message={toastMessage} />
        <AuthLandingPage
          onSuccess={async (newUser) => {
            setUser(newUser);
            try {
              const hotspotRes = await api.getRiskHotspots();
              setHotspots(hotspotRes.hotspots || []);
            } catch (_) {}
            await loadUserData();
            try {
              const initialRisk = await api.evaluateRisk({
                walking_speed: 1.3,
                accel_variance: 1.5,
                hour_of_day: new Date().getHours() + new Date().getMinutes() / 60,
                ambient_rms_energy: 20.0,
                crime_zone_proximity: 0.1,
                isolation_score: 0.15,
              });
              setAssessment(initialRisk);
            } catch (_) {}
            showToast(`Welcome, ${newUser.name}!`);
          }}
        />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <Toast message={toastMessage} />

      <AppShell
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        user={user}
        onOpenLogin={() => setLoginModalOpen(true)}
        onLogout={() => {
          api.logout();
          localStorage.removeItem('sentinel_cached_contacts');
          setUser(null);
          setContacts([]);
          setHistoryEvents([]);
          setAnalytics(null);
          setActiveSession(null);
          setSessionHistory([]);
          setAssessment(null);
          setCurrentTab('home');
          showToast('Signed out.');
        }}
        onTapSos={() => {
          setSosImmediate(false);
          setSosModalOpen(true);
        }}
        onHoldSosImmediate={() => {
          setSosImmediate(true);
          setSosModalOpen(true);
        }}
        hasActiveSession={Boolean(activeSession)}
        isOffline={backendHealth?.status === 'offline'}
        activeScenario={activeScenario}
        onOpenSimulator={() => setSimulatorOpen(true)}
        readinessPendingCount={readinessPendingCount}
      >
        {currentTab === 'home' && (
          <HomeView
            assessment={assessment}
            sensors={sensors}
            contacts={contacts}
            recentEvents={historyEvents}
            hotspots={hotspots}
            activeSession={activeSession}
            readinessPendingCount={readinessPendingCount}
            onNavigateTab={setCurrentTab}
            onOpenCheckIn={() => setCheckInModalOpen(true)}
            onToggleGps={handleToggleGps}
            onToggleMic={handleToggleMic}
            onToggleMotion={handleToggleMotion}
            onRefreshTelemetry={handleReScanTelemetry}
            voiceLang={voiceLang}
            onChangeVoiceLang={handleChangeVoiceLang}
            geminiConfigured={Boolean(backendHealth?.geminiConfigured)}
          />
        )}

        {currentTab === 'commute' && (
          <SafetySessionView
            activeSession={activeSession}
            sessionHistory={sessionHistory}
            sensors={sensors}
            contacts={contacts}
            onStartSession={handleStartSession}
            onCheckInSession={handleCheckInSession}
            onCompleteSession={handleCompleteSession}
          />
        )}

        {currentTab === 'readiness' && (
          <SafetyReadinessView
            sensors={sensors}
            contacts={contacts}
            backendStatus={backendHealth}
            onNavigateTab={setCurrentTab}
            onRequestGps={requestLocation}
            onRequestMic={handleToggleMic}
            onRequestMotion={handleToggleMotion}
            onRefreshChecks={async () => {
              const h = await api.checkHealth();
              setBackendHealth(h);
              showToast('System diagnostics re-verified.');
            }}
          />
        )}

        {currentTab === 'map' && (
          <Suspense
            fallback={
              <div className="p-6 text-center text-[14px] text-ink-3">
                Loading Safety Map…
              </div>
            }
          >
            <MapView
              hotspots={hotspots}
              userLat={sensors.lat}
              userLng={sensors.lng}
              onLocateUser={requestLocation}
            />
          </Suspense>
        )}

        {currentTab === 'contacts' && (
          <ContactsView
            contacts={contacts}
            onAddContact={handleAddContact}
            onUpdateContact={handleUpdateContact}
            onDeleteContact={handleDeleteContact}
          />
        )}

        {currentTab === 'guardian' && (
          <GeminiGuardianView
            currentRiskLevel={currentRiskLevel}
            userLocationName="Bengaluru (Central Metro Corridor)"
            onTriggerSos={() => {
              setSosImmediate(false);
              setSosModalOpen(true);
            }}
          />
        )}

        {currentTab === 'history' && (
          <IncidentHistoryView
            events={historyEvents}
            analytics={analytics}
            onDeleteEvent={handleDeleteEvent}
            onClearAll={handleClearHistory}
          />
        )}

        {currentTab === 'settings' && (
          <SettingsView
            user={user}
            settings={settings}
            sensors={sensors}
            assessment={assessment}
            activeScenario={activeScenario}
            onSaveSettings={handleSaveSettings}
            onClearHistory={handleClearHistory}
            onToggleGps={handleToggleGps}
            onToggleMic={handleToggleMic}
            onToggleMotion={handleToggleMotion}
            onSimulateScenario={handleSimulateScenario}
            onRefreshTelemetry={handleReScanTelemetry}
          />
        )}
      </AppShell>

      {/* Scenario Simulator Sheet (Developer Mode) */}
      <Sheet
        isOpen={simulatorOpen}
        onClose={() => setSimulatorOpen(false)}
        title="Scenario simulator"
        subtitle="Test how Sentinel responds to different signal levels"
      >
        <div className="space-y-2.5">
          {(
            [
              { id: 'live', label: 'Use live phone sensors' },
              { id: 'normal', label: 'Simulate normal walk (Low)' },
              { id: 'night_commute', label: 'Simulate night commute (Moderate)' },
              { id: 'high_distress', label: 'Simulate high distress (High)' },
            ] as const
          ).map((sc) => (
            <Button
              key={sc.id}
              variant={activeScenario === sc.id ? 'primary' : 'secondary'}
              fullWidth
              onClick={() => {
                handleSimulateScenario(sc.id);
                setSimulatorOpen(false);
              }}
            >
              {sc.label}
            </Button>
          ))}
        </div>
      </Sheet>

      {/* Login & Registration Modal */}
      <LoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onSuccess={async (newUser) => {
          setUser(newUser);
          await loadUserData();
          showToast(`Welcome, ${newUser.name}!`);
        }}
      />

      {/* 3-Stage Emergency SOS Flow */}
      <SosModal
        isOpen={sosModalOpen}
        startImmediate={sosImmediate}
        onClose={() => {
          setSosModalOpen(false);
          setSosImmediate(false);
        }}
        lat={sensors.lat}
        lng={sensors.lng}
        accuracy={sensors.accuracy}
        contacts={contacts}
        smsTemplate={settings.emergencySmsTemplate}
        onConfirmDispatch={handleConfirmSos}
      />

      {/* Safety Check-In Sheet */}
      <SafetyCheckInModal
        isOpen={checkInModalOpen}
        onClose={() => setCheckInModalOpen(false)}
        sensors={sensors}
        onRequestLocation={requestLocation}
        onSuccess={async () => {
          const refreshed = await api.getSafetyHistory();
          setHistoryEvents(refreshed);
          const stats = await api.getHistoryAnalytics();
          setAnalytics(stats);
        }}
      />
    </ThemeProvider>
  );
}
