export type RiskLevel = 'LOW' | 'MODERATE' | 'HIGH';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  emergencyMessage: string;
  sampleDataMode: boolean;
  createdAt: string;
}

export interface EmergencyContact {
  id: string;
  userId: string;
  name: string;
  phone: string;
  relationship: string;
  priority: number;
  notifySms: boolean;
  notifyWhatsapp: boolean;
  isPreferred?: boolean;
  createdAt: string;
}

export interface ContributingFactor {
  name: string;
  weight: number;
  score: number;
  severity: 'safe' | 'warning' | 'critical';
  description: string;
}

export interface RiskAssessment {
  riskLevel: RiskLevel;
  anomalyScore: number; // 0.0 - 1.0 (higher = more anomalous/threatening)
  isAnomaly: boolean;
  confidence?: number;
  previousScore?: number;
  model: string;
  timestamp: string;
  factors: ContributingFactor[];
  recommendations: string[];
  featuresUsed: {
    walkingSpeed: number;
    accelVariance: number;
    hourOfDay: number;
    audioRmsEnergy: number;
    crimeZoneProximity: number;
    isolationScore: number;
  };
}

export interface CrimeHotspot {
  id: string;
  name: string;
  zone: string;
  lat: number;
  lng: number;
  radiusMeters: number;
  riskLevel: RiskLevel;
  historicalIncidentsCount: number;
  peakDangerHours: string;
  lightingRating: number; // 1 to 5
  policeStationNearby: string;
  stationDistanceKm: number;
  description: string;
  tips: string[];
}

export type SafetyEventType =
  | 'SOS_TRIGGERED'
  | 'ANOMALY_DETECTED'
  | 'DISTRESS_VOICE'
  | 'MOTION_JERK'
  | 'GEO_FENCE_ALERT'
  | 'MANUAL_CHECKIN'
  | 'SESSION_START'
  | 'SESSION_ARRIVED';

export interface SafetyEvent {
  id: string;
  userId: string;
  eventType: SafetyEventType;
  riskLevel: RiskLevel;
  title: string;
  details: string;
  lat?: number;
  lng?: number;
  accuracy?: number;
  source?: 'LIVE' | 'DEMO';
  timestamp: string;
  resolved: boolean;
}

export interface SensorState {
  gpsAvailable: boolean;
  gpsActive: boolean;
  gpsPermission: 'prompt' | 'granted' | 'denied';
  lat?: number;
  lng?: number;
  accuracy?: number;
  speed?: number;
  lastGpsReadingTime?: string;
  gpsError?: string;

  micAvailable: boolean;
  micActive: boolean;
  micPermission: 'prompt' | 'granted' | 'denied';
  currentAudioLevel: number; // 0-100 RMS
  lastDistressPhrase?: string;
  lastMicReadingTime?: string;
  micError?: string;

  motionAvailable: boolean;
  motionActive: boolean;
  motionPermission: 'prompt' | 'granted' | 'denied';
  currentMotionMagnitude: number; // m/s^2
  simulatedMotion: boolean;
  lastMotionReadingTime?: string;
  motionError?: string;

  lastSyncTime?: string;
}

export interface SafetySession {
  id: string;
  userId: string;
  destination: string;
  expectedArrivalTime?: string;
  startedAt: string;
  endedAt?: string;
  status: 'ACTIVE' | 'COMPLETED' | 'EXPIRED' | 'CANCELLED';
  lastCheckInAt?: string;
  checkInIntervalMinutes: number;
  notes?: string;
  history: Array<{
    timestamp: string;
    action: string;
    note: string;
    lat?: number;
    lng?: number;
  }>;
}

export interface SafetyReadinessItem {
  id: string;
  name: string;
  category: 'HARDWARE' | 'SECURITY' | 'CLOUD';
  status: 'READY' | 'NEEDS_PERMISSION' | 'UNAVAILABLE' | 'NOT_CONFIGURED';
  details: string;
  actionLabel?: string;
  actionTab?: string;
}

export interface IncidentAnalytics {
  totalIncidents: number;
  sosCount: number;
  anomalyCount: number;
  checkInCount: number;
  avgThreatScore: number;
  highRiskPercentage: number;
  timeDistribution: {
    night: number;
    evening: number;
    day: number;
  };
}

export interface GeminiChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  modelUsed?: string;
  isRetry?: boolean;
}

export interface UserSettings {
  autoSosOnCriticalAnomaly: boolean;
  audioDistressThreshold: number; // 0-100 RMS
  motionJerkThreshold: number; // m/s^2
  emergencySmsTemplate: string;
  sampleDataMode: boolean;
  simulateSensors: boolean;
}
