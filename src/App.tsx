import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { MapView } from './components/MapView';
import { ContactsView } from './components/ContactsView';
import { GeminiGuardianView } from './components/GeminiGuardianView';
import { IncidentHistoryView } from './components/IncidentHistoryView';
import { SettingsView } from './components/SettingsView';
import { AndroidProjectHub } from './components/AndroidProjectHub';
import { SafetyReadinessView } from './components/SafetyReadinessView';
import { SafetySessionView } from './components/SafetySessionView';
import { DeviceMonitoringView } from './components/DeviceMonitoringView';
import { LoginModal } from './components/LoginModal';
import { SosModal } from './components/SosModal';
import { SafetyCheckInModal } from './components/SafetyCheckInModal';
import { api } from './services/api';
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

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [user, setUser] = useState<User | null>(null);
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
    motionJerkThreshold: 15.0,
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

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Initial Data Fetch
  useEffect(() => {
    async function initData() {
      // 1. Health check
      try {
        const health = await api.checkHealth();
        setBackendHealth(health);
      } catch (err) {
        console.warn('Backend health check error:', err);
      }

      // 2. Fetch current user
      const currentUser = await api.getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
      }

      // 3. Fetch crime hotspots
      try {
        const hotspotRes = await api.getRiskHotspots();
        setHotspots(hotspotRes.hotspots || []);
      } catch (e) {
        console.error('Failed to load hotspots', e);
      }

      // 4. Fetch contacts
      try {
        const contactList = await api.getEmergencyContacts();
        setContacts(contactList);
      } catch (e) {
        console.error('Failed to load contacts', e);
      }

      // 5. Fetch history
      try {
        const eventList = await api.getSafetyHistory();
        setHistoryEvents(eventList);
      } catch (e) {
        console.error('Failed to load history', e);
      }

      // 6. Fetch analytics
      try {
        const stats = await api.getHistoryAnalytics();
        setAnalytics(stats);
      } catch (e) {
        console.error('Failed to load analytics', e);
      }

      // 7. Fetch active safety session
      try {
        const session = await api.getActiveSafetySession();
        setActiveSession(session);
        const sessHistory = await api.getSafetySessionHistory();
        setSessionHistory(sessHistory);
      } catch (e) {
        console.error('Failed to load session info', e);
      }

      // 8. Fetch settings
      try {
        const userSettings = await api.getUserSettings();
        setSettings(userSettings);
      } catch (e) {
        console.error('Failed to load settings', e);
      }

      // 9. Run initial ML evaluation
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

        if (settings.autoSosOnCriticalAnomaly && magnitude >= settings.motionJerkThreshold) {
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

        if (keywordDetected || (settings.autoSosOnCriticalAnomaly && rmsEnergy >= settings.audioDistressThreshold)) {
          setSosModalOpen(true);
        }
      };

      if ((window as any).SentinelAndroidBridge) {
        showToast('Native Android Hardware Bridge Connected.');
      }
    }
  }, [settings.autoSosOnCriticalAnomaly, settings.motionJerkThreshold, settings.audioDistressThreshold]);

  // Geolocation Handler
  const requestLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation API is not supported in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nowIso = new Date().toISOString();
        setSensors((prev) => ({
          ...prev,
          gpsActive: true,
          gpsPermission: 'granted',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          speed: pos.coords.speed || 1.3,
          lastGpsReadingTime: nowIso,
        }));
        showToast(`GPS fix acquired (±${Math.round(pos.coords.accuracy)}m)`);
      },
      (err) => {
        console.warn('Geolocation denied or unavailable:', err.message);
        setSensors((prev) => ({
          ...prev,
          gpsPermission: 'denied',
          gpsError: err.message,
        }));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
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

  // Microphone Audio RMS & Speech Distress Detection
  const handleToggleMic = async () => {
    if (sensors.micActive) {
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (speechRecognizerRef.current) {
        try { speechRecognizerRef.current.stop(); } catch (_) {}
      }
      setSensors((prev) => ({ ...prev, micActive: false, currentAudioLevel: 0 }));
      showToast('Microphone decibel monitoring stopped.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      audioStreamRef.current = stream;
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const checkAudioLevel = () => {
        if (!audioStreamRef.current?.active) return;
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        const rmsPercent = Math.min(100, Math.round((avg / 128.0) * 100));

        setSensors((prev) => ({
          ...prev,
          currentAudioLevel: rmsPercent,
          lastMicReadingTime: new Date().toISOString(),
        }));

        if (settings.autoSosOnCriticalAnomaly && rmsPercent >= settings.audioDistressThreshold) {
          setSosModalOpen(true);
        }
        requestAnimationFrame(checkAudioLevel);
      };
      checkAudioLevel();

      // Web Speech API for distress words
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognizer = new SpeechRecognition();
        recognizer.continuous = true;
        recognizer.interimResults = false;
        recognizer.lang = 'en-IN';
        recognizer.onresult = (event: any) => {
          const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
          const distressKeywords = ['help', 'bachao', 'save me', 'stop', 'emergency', 'police'];
          const matched = distressKeywords.some((kw) => transcript.includes(kw));
          if (matched) {
            setSensors((prev) => ({ ...prev, lastDistressPhrase: transcript }));
            setSosModalOpen(true);
          }
        };
        recognizer.start();
        speechRecognizerRef.current = recognizer;
      }

      setSensors((prev) => ({ ...prev, micActive: true, micPermission: 'granted' }));
      showToast('Live microphone decibel metering active.');
    } catch (err: any) {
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

        if (settings.autoSosOnCriticalAnomaly && jerkVal >= settings.motionJerkThreshold) {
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
    const res = await api.triggerSos({
      lat: sensors.lat,
      lng: sensors.lng,
      accuracy: sensors.accuracy,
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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 p-3.5 rounded-xl bg-slate-900 border border-cyan-500/40 text-cyan-300 text-xs font-semibold shadow-2xl animate-in slide-in-from-bottom-2 flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Sticky Navigation Bar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        user={user}
        onOpenLogin={() => setLoginModalOpen(true)}
        onLogout={() => {
          api.logout();
          setUser(null);
          showToast('Signed out successfully.');
        }}
        onTriggerSos={() => setSosModalOpen(true)}
        currentRiskLevel={currentRiskLevel}
        monitoringActive={sensors.gpsActive || sensors.micActive || sensors.motionActive}
        hasActiveSession={Boolean(activeSession)}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {currentTab === 'dashboard' && (
          <Dashboard
            user={user}
            assessment={assessment}
            sensors={sensors}
            contacts={contacts}
            recentEvents={historyEvents}
            hotspots={hotspots}
            activeSession={activeSession}
            activeScenario={activeScenario}
            onTriggerSos={() => setSosModalOpen(true)}
            onRefreshTelemetry={handleReScanTelemetry}
            onNavigateTab={(tab) => setCurrentTab(tab)}
            onSimulateScenario={handleSimulateScenario}
            onOpenCheckIn={() => setCheckInModalOpen(true)}
            onToggleMic={handleToggleMic}
            onToggleMotion={handleToggleMotion}
            onToggleGps={handleToggleGps}
          />
        )}

        {currentTab === 'session' && (
          <SafetySessionView
            activeSession={activeSession}
            sessionHistory={sessionHistory}
            sensors={sensors}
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
            onNavigateTab={(tab) => setCurrentTab(tab)}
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

        {currentTab === 'monitoring' && (
          <DeviceMonitoringView
            sensors={sensors}
            assessment={assessment}
            activeScenario={activeScenario}
            onToggleGps={handleToggleGps}
            onToggleMic={handleToggleMic}
            onToggleMotion={handleToggleMotion}
            onSimulateScenario={handleSimulateScenario}
            onRefreshTelemetry={handleReScanTelemetry}
          />
        )}

        {currentTab === 'map' && (
          <MapView
            hotspots={hotspots}
            userLat={sensors.lat}
            userLng={sensors.lng}
            onLocateUser={requestLocation}
          />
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
            onTriggerSos={() => setSosModalOpen(true)}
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

        {currentTab === 'android' && <AndroidProjectHub />}

        {currentTab === 'settings' && (
          <SettingsView
            user={user}
            settings={settings}
            onSaveSettings={handleSaveSettings}
            onClearHistory={handleClearHistory}
          />
        )}
      </main>

      {/* Login & Registration Modal */}
      <LoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onSuccess={(newUser) => {
          setUser(newUser);
          showToast(`Welcome, ${newUser.name}!`);
        }}
      />

      {/* Emergency SOS Countdown & Dispatch Modal */}
      <SosModal
        isOpen={sosModalOpen}
        onClose={() => setSosModalOpen(false)}
        lat={sensors.lat}
        lng={sensors.lng}
        accuracy={sensors.accuracy}
        contacts={contacts}
        onConfirmDispatch={handleConfirmSos}
      />

      {/* Safety Check-In Modal */}
      <SafetyCheckInModal
        isOpen={checkInModalOpen}
        onClose={() => setCheckInModalOpen(false)}
        sensors={sensors}
        onSuccess={async () => {
          const refreshed = await api.getSafetyHistory();
          setHistoryEvents(refreshed);
          const stats = await api.getHistoryAnalytics();
          setAnalytics(stats);
        }}
      />
    </div>
  );
}
