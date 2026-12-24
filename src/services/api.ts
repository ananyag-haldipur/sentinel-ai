import {
  User,
  EmergencyContact,
  RiskAssessment,
  CrimeHotspot,
  SafetyEvent,
  UserSettings,
  SafetySession,
  IncidentAnalytics,
} from '../types/sentinel';

const TOKEN_KEY = 'sentinel_auth_token';

class SentinelApiService {
  private getHeaders(): HeadersInit {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  setToken(token: string) {
    localStorage.setItem(TOKEN_KEY, token);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  logout() {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    localStorage.removeItem(TOKEN_KEY);
  }

  async checkHealth() {
    try {
      const res = await fetch('/api/health');
      return await res.json();
    } catch (e) {
      return { status: 'offline', error: String(e) };
    }
  }

  async register(data: { name: string; email: string; phone?: string; password: string }): Promise<{ token: string; user: User }> {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Registration failed' }));
      throw new Error(err.error || 'Registration failed');
    }
    const result = await res.json();
    this.setToken(result.token);
    return result;
  }

  async login(data: { email: string; password: string }): Promise<{ token: string; user: User }> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Invalid login credentials' }));
      throw new Error(err.error || 'Invalid credentials');
    }
    const result = await res.json();
    this.setToken(result.token);
    return result;
  }

  async getCurrentUser(): Promise<User | null> {
    if (!this.getToken()) return null;
    try {
      const res = await fetch('/api/auth/me', {
        headers: this.getHeaders(),
      });
      if (res.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        return null;
      }
      if (!res.ok) return null;
      const data = await res.json();
      return data.user;
    } catch {
      return null;
    }
  }

  async updateProfile(profile: { name?: string; phone?: string; emergencyMessage?: string }): Promise<void> {
    const res = await fetch('/api/profile', {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(profile),
    });
    if (!res.ok) throw new Error('Failed to update profile');
  }

  async getDashboard() {
    const res = await fetch('/api/dashboard', {
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to load dashboard state');
    return await res.json();
  }

  async getRiskHotspots(): Promise<{ metadata?: any; hotspots: CrimeHotspot[] }> {
    const res = await fetch('/api/map/risk-zones', {
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to load risk zones');
    return await res.json();
  }

  async evaluateRisk(features: {
    walking_speed: number;
    accel_variance: number;
    hour_of_day: number;
    ambient_rms_energy: number;
    crime_zone_proximity: number;
    isolation_score: number;
    isSimulation?: boolean;
  }): Promise<RiskAssessment> {
    const res = await fetch('/api/risk/analyze', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(features),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Analysis failed' }));
      throw new Error(err.error || 'Risk evaluation error');
    }
    return await res.json();
  }

  async getEmergencyContacts(): Promise<EmergencyContact[]> {
    const res = await fetch('/api/emergency-contacts', {
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch emergency contacts');
    const data = await res.json();
    return data.contacts || [];
  }

  async addEmergencyContact(contact: {
    name: string;
    phone: string;
    relationship: string;
    priority: number;
    notifySms?: boolean;
    notifyWhatsapp?: boolean;
    isPreferred?: boolean;
  }): Promise<EmergencyContact> {
    const res = await fetch('/api/emergency-contacts', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(contact),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Failed to add contact' }));
      throw new Error(err.error || 'Failed to add contact');
    }
    const data = await res.json();
    return data.contact;
  }

  async updateEmergencyContact(id: string, contact: Partial<EmergencyContact>): Promise<void> {
    const res = await fetch(`/api/emergency-contacts/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(contact),
    });
    if (!res.ok) throw new Error('Failed to update contact');
  }

  async deleteEmergencyContact(id: string): Promise<void> {
    const res = await fetch(`/api/emergency-contacts/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete contact');
  }

  async triggerSos(payload: {
    lat?: number;
    lng?: number;
    accuracy?: number;
    reason?: string;
  }) {
    const res = await fetch('/api/sos', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to dispatch SOS alert');
    return await res.json();
  }

  async performCheckIn(payload: {
    statusType: 'SAFE' | 'SHARE_LOCATION' | 'ASSISTANCE';
    note?: string;
    lat?: number;
    lng?: number;
    accuracy?: number;
  }) {
    const res = await fetch('/api/checkin', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Check-in failed');
    return await res.json();
  }

  async startSafetySession(payload: {
    destination: string;
    expectedArrivalTime?: string;
    checkInIntervalMinutes?: number;
    notes?: string;
    lat?: number;
    lng?: number;
  }): Promise<{ session: SafetySession }> {
    const res = await fetch('/api/sessions/start', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to start safety session');
    return await res.json();
  }

  async checkInSafetySession(sessionId: string, note?: string, lat?: number, lng?: number) {
    const res = await fetch('/api/sessions/checkin', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ sessionId, note, lat, lng }),
    });
    if (!res.ok) throw new Error('Failed to record session check-in');
    return await res.json();
  }

  async completeSafetySession(sessionId: string, status: 'COMPLETED' | 'CANCELLED', lat?: number, lng?: number) {
    const res = await fetch('/api/sessions/complete', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ sessionId, status, lat, lng }),
    });
    if (!res.ok) throw new Error('Failed to update session status');
    return await res.json();
  }

  async getActiveSafetySession(): Promise<SafetySession | null> {
    try {
      const res = await fetch('/api/sessions/active', {
        headers: this.getHeaders(),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data.session;
    } catch {
      return null;
    }
  }

  async getSafetySessionHistory(): Promise<SafetySession[]> {
    try {
      const res = await fetch('/api/sessions/history', {
        headers: this.getHeaders(),
      });
      if (!res.ok) return [];
      const data = await res.json();
      return data.sessions || [];
    } catch {
      return [];
    }
  }

  async getSafetyReadiness(): Promise<{
    emergencyContactsReady: boolean;
    emergencyContactsCount: number;
    backendConnectivity: 'READY' | 'UNAVAILABLE';
    aiServiceStatus: 'READY' | 'FALLBACK_RULES' | 'UNAVAILABLE';
    lastBackendSync: string;
  }> {
    const res = await fetch('/api/readiness', {
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to fetch readiness');
    return await res.json();
  }

  async getSafetyHistory(): Promise<SafetyEvent[]> {
    const res = await fetch('/api/history', {
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to load safety history');
    const data = await res.json();
    return data.events || [];
  }

  async getHistoryAnalytics(): Promise<IncidentAnalytics> {
    const res = await fetch('/api/history/analytics', {
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to load analytics');
    return await res.json();
  }

  async addHistoryEvent(event: {
    eventType: string;
    riskLevel?: string;
    title: string;
    details: string;
    lat?: number;
    lng?: number;
    accuracy?: number;
    source?: 'LIVE' | 'DEMO';
  }): Promise<SafetyEvent> {
    const res = await fetch('/api/history', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(event),
    });
    if (!res.ok) throw new Error('Failed to record safety event');
    const data = await res.json();
    return data.event;
  }

  async deleteHistoryEvent(id: string): Promise<void> {
    const res = await fetch(`/api/history/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete incident log');
  }

  async askGeminiGuardian(message: string, locationContext?: string, currentRiskLevel?: string): Promise<{ reply: string; model: string; timestamp: string }> {
    const res = await fetch('/api/gemini/guardian', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ message, locationContext, currentRiskLevel }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Guardian unavailable' }));
      throw new Error(err.error || 'Guardian request error');
    }
    return await res.json();
  }

  async analyzeVoiceAudio(audioBase64: string, mimeType: string): Promise<{
    configured: boolean;
    transcript: string;
    language?: string;
    isDistress: boolean;
    confidence?: number;
  }> {
    const res = await fetch('/api/voice/analyze', {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ audioBase64, mimeType }),
    });
    if (!res.ok) return { configured: false, transcript: '', isDistress: false };
    return await res.json();
  }

  async getUserSettings(): Promise<UserSettings> {
    const res = await fetch('/api/settings', {
      headers: this.getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to load settings');
    return await res.json();
  }

  async updateUserSettings(settings: Partial<UserSettings>): Promise<void> {
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(settings),
    });
    if (!res.ok) throw new Error('Failed to save settings');
  }
}

export const api = new SentinelApiService();
