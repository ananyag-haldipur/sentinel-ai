# SENTINEL AI — Intelligent Personal Safety & Threat Anticipation System

*An Intelligent Real-Time Threat Anticipation and Personal Safety System for Women*  
*College of Engineering & Technology — Final-Year Computer Science Engineering Major Project*

---

## 1. Project Overview

**SENTINEL AI** is an intelligent personal safety and threat anticipation system engineered to protect women commuters by proactively analyzing multi-modal sensory telemetry (accelerometer jerk, vocal distress energy, nocturnal time windows, and geographic crime-risk proximity). Unlike passive alarm buttons, Sentinel AI employs an active threat anticipation architecture powered by an **Unsupervised Isolation Forest ML Ensemble**, real-time **Bengaluru Crime-Risk Geofencing**, privacy-conscious on-device decibel metering, cancelable **Instant SOS dispatch** with location accuracy halos, **Safety Readiness Center**, user-controlled **Safety Sessions**, and an intelligent **Gemini Guardian AI** safety advisor.

---

## 2. Threat Modeling & Security Review Table

Threat modeling was conducted across five core operational zones following OWASP Top 10 Web Application Security and OWASP Top 10 for LLM Applications:

| Zone | Threat | Attack Surface | Severity | Mitigation Implemented |
| :--- | :--- | :--- | :--- | :--- |
| **1. Input Surfaces** | SQL Injection & Form Tampering | Registration, login, contact CRUD, telemetry numbers | **HIGH** | Parameterized queries with SQLite prepared statements (`db.prepare(...)`), boundary clamping on all numerical features (`0.0 <= speed <= 12.0`, `0 <= rms <= 100`, `0.0 <= jerk <= 50.0`). |
| **2. Planning & Reasoning** | Prompt Injection & De-escalation Bypass | Gemini Guardian multi-turn conversation input | **HIGH** | Strict system instruction anchoring the AI role to defensive de-escalation; server-side sanitization; immediate SOS trigger fallback if violence or imminent harm is detected. |
| **3. Tool Execution** | Unauthorized Record Modification & Accidental SOS | Emergency contact deletion, SOS dispatch trigger | **MEDIUM** | Per-user session isolation; 3-second accidental activation guard with abort countdown; explicit confirmation before deleting contacts or history logs. |
| **4. Memory & State** | Cross-User Data Leakage & Session Hijacking | Emergency contact list, private incident logs, password storage | **CRITICAL** | Strict tenant isolation via `WHERE user_id = ?` on every query; PBKDF2-SHA256 password hashing with unique 16-byte random cryptographic salts; bearer session authentication. |
| **5. Inter-System Communication** | Gemini API Key Exposure & Plaintext Network Sniffing | Client-server communication, external GenAI API | **CRITICAL** | API keys stored purely server-side (`process.env.GEMINI_API_KEY`); user agent set to `aistudio-build`; client never touches AI secrets; Android network security config configured for controlled domains. |

---

## 3. Core Features

1. **Safety Readiness Center:**
   - Real-time diagnostic verification of emergency contacts, geolocation, microphone, motion sensor, backend connectivity, and AI service status.
   - Useful actionable buttons for any unverified capability.
2. **User-Controlled Safety Sessions:**
   - Start and stop commute sessions with destination and expected arrival time.
   - Visible session stopwatch timer and periodic check-in reminders.
   - Manual safe-arrival confirmation with automatic session history logging.
   - Warning banner if session duration exceeds expected arrival window.
3. **Safety Check-In Workflow:**
   - One-tap check-in buttons: "I'm Safe", "Share My Location", and "Need Assistance".
   - Generates Google Maps coordinates link with instant SMS, WhatsApp, and Web Share intents.
   - Honest synchronization indicator (verified against persistent database).
4. **Explainable AI Risk Engine:**
   - Unsupervised Isolation Forest model evaluates telemetry vectors (speed, jerk, nocturnal hour, ambient decibels, crime hotspot proximity, isolation score).
   - Generates composite score (LOW, MODERATE, HIGH) with contributing factor weights, diagnostic explanations, and recommended actions.
5. **Interactive Bengaluru Safety Map:**
   - Built on Leaflet.js and OpenStreetMap.
   - Visualizes 10 documented high-risk transit corridors (Majestic, Silk Board, Peenya, Kalasipalya, Indiranagar, etc.).
   - Interactive inspection of peak danger hours, street lighting ratings (1 to 5 stars), and nearest police stations.
   - Filter by risk level and instant "My GPS" locator button.
6. **Emergency Contacts Management:**
   - Initials avatars with distinct badge styling.
   - Preferred contact selection (primary responder).
   - Full CRUD operations with validation and deletion confirmations.
   - Quick dial, SMS, and WhatsApp test actions.
7. **Incident History & Real Computed Analytics:**
   - Filterable timeline of SOS dispatches, anomaly alerts, check-ins, and commute sessions.
   - Computed statistics (total incidents, SOS count, anomalies, safe check-ins, time-of-day distribution).
   - Export audit trail to CSV and JSON for reporting.
8. **Gemini Guardian AI Safety Advisor:**
   - Multi-turn safety guidance powered by `@google/genai` with primary model `gemini-3.6-flash`.
   - Automated 4-tier fallback ladder (`gemini-3.1-flash-lite`, `gemini-flash-latest`, `gemini-3.7-flash`, and offline deterministic safety rules).
   - Quick safety prompts, clear retry states, and immediate SOS trigger.
9. **Device Monitoring Center:**
   - Real-time hardware telemetry streams for GPS coordinates, microphone decibels (Web Audio API RMS in RAM), and accelerometer jerk.
   - Dedicated demonstration vector simulator (Normal Walk, Nocturnal Commute, Acute Distress) for project examiners.
10. **Native Android Architecture Hub:**
    - Complete Android Studio Kotlin project in `/android` featuring foreground `LocationService`, `SensorManager`, `AudioRecord`, and bi-directional JavaScript bridge.

---

## 4. System Architecture

```
                                +-----------------------------------+
                                |     SENTINEL AI CLIENT LAYER      |
                                |  Responsive Web (React 19/Vite)   |
                                |  Native Android (Kotlin/SDK 34)   |
                                +-----------------+-----------------+
                                                  |
                                       HTTP REST API (Port 3000)
                                                  |
                                +-----------------v-----------------+
                                |      UNIFIED SERVER (server.ts)   |
                                |       Express 4 + Vite Engine     |
                                +--------+-----------------+--------+
                                         |                 |
                   +---------------------+                 +---------------------+
                   |                                                             |
+------------------v--------------------+                     +------------------v------------------+
|      ISOLATION FOREST ML ENGINE       |                     |     GEMINI GUARDIAN AI ENGINE       |
|    (backend/models/isolation_forest)  |                     |        (@google/genai SDK)          |
|  - Walking speed cadence              |                     |  Primary: gemini-3.6-flash          |
|  - Accelerometer jerk variance        |                     |  Fallback 1: gemini-3.1-flash-lite  |
|  - Ambient RMS decibel energy         |                     |  Fallback 2: gemini-flash-latest    |
|  - Nocturnal hour baseline            |                     |  Fallback 3: gemini-3.7-flash       |
|  - Bengaluru crime hotspot geofence   |                     |  Fallback 4: Offline Rule Engine    |
+------------------+--------------------+                     +-------------------------------------+
                   |
+------------------v--------------------+
|       SQLITE ACID DATABASE            |
|       (backend/sentinel.db)           |
|  - users (PBKDF2-SHA256 hashed)       |
|  - emergency_contacts (per-user)      |
|  - safety_events (audit trail)        |
|  - safety_sessions (commute tracks)   |
|  - checkin_logs                       |
|  - user_settings                      |
+---------------------------------------+
```

---

## 5. Technology Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Leaflet.js
- **Full-Stack Unified Server:** Node.js 22, Express 4, `node:sqlite`, `@google/genai`
- **Standalone Academic Backend:** Python 3.10, SQLite3, Pure Python / scikit-learn Isolation Forest
- **Native Android:** Kotlin, Android SDK 34, AndroidX, FusedLocationProviderClient
- **Database:** SQLite 3 (Persistent local ACID database)
- **Deployment:** Google Cloud Run (Containerized SPA + API)

---

## 6. Prerequisites

- **Node.js:** v20.x or v22.x LTS ([nodejs.org](https://nodejs.org/))
- **Python:** 3.10 or newer ([python.org](https://www.python.org/downloads/))
- **Modern Web Browser:** Chrome, Edge, or Firefox with Geolocation and Microphone support
- **Android Studio (Optional for Mobile APK):** Hedgehog (2023.1.1) or newer with Android SDK 34

---

## 7. Local Development Instructions

### Step 1: Clone and Install Dependencies
```bash
npm install
```

### Step 2: Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Ensure `GEMINI_API_KEY` is provided if you want live Gemini AI Guardian replies (the app automatically falls back to offline safety rules if the key is unset).

### Step 3: Run Full-Stack Unified Development Server (Port 3000)
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Step 4: Standalone Python Backend (Optional for Viva)
```bash
python3 backend/app.py
```
Starts Python REST backend on [http://127.0.0.1:5000](http://127.0.0.1:5000).

---

## 8. Automated Test Execution

Execute the automated backend unit test suite:
```bash
python3 -m unittest backend/tests/test_backend.py
```
Output:
```
Ran 9 tests in 0.274s
OK
```

Execute frontend TypeScript build verification:
```bash
npm run build
```

---

## 9. Android Project Setup & Build

The complete native Android Kotlin codebase is located in `/android`:
1. Launch **Android Studio**.
2. Select **Open** and choose the `android` folder.
3. In `android/app/src/main/res/values/strings.xml`, verify:
   - For Android Emulator: `<string name="backend_base_url">http://192.168.43.235:3000</string>`
   - For Physical Phone over Wi-Fi: `<string name="backend_base_url">http://192.168.1.x:3000</string>`
4. Build the debug APK via Gradle wrapper:
   - On Windows: `gradlew.bat assembleDebug`
   - On Linux/macOS: `./gradlew assembleDebug`
5. Output APK is placed in `android/app/build/outputs/apk/debug/app-debug.apk`.

---

## 10. Google Cloud Project Setup & Secret Manager

### Google Cloud Project Setup
```bash
# 1. Set Google Cloud project
gcloud config set project YOUR_PROJECT_ID

# 2. Enable required APIs
gcloud services enable run.googleapis.com \
  secretmanager.googleapis.com \
  firestore.googleapis.com \
  generativelanguage.googleapis.com
```

### Secret Manager Configuration
Store privileged credentials securely in Google Cloud Secret Manager:
```bash
# Store Gemini API Key in Secret Manager
echo -n "YOUR_GEMINI_API_KEY_VALUE" | gcloud secrets create GEMINI_API_KEY \
  --data-file=- \
  --replication-policy="automatic"

# Grant Cloud Run service account access
gcloud secrets add-iam-policy-binding GEMINI_API_KEY \
  --member="serviceAccount:YOUR_SERVICE_ACCOUNT@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

In production Python microservices, retrieve via:
```python
from google.cloud import secretmanager

client = secretmanager.SecretManagerServiceClient()
name = "projects/PROJECT_ID/secrets/GEMINI_API_KEY/versions/latest"
response = client.access_secret_version(request={"name": name})
gemini_key = response.payload.data.decode("UTF-8")
```

---

## 11. Cloud Firestore Setup & Security Rules

When multi-device synchronization is enabled, Cloud Firestore is configured with strict owner-based access control.

### Firestore Security Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Isolated user profile and emergency preferences
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      // Isolated multi-turn safety interactions and reflections
      match /interactions/{interactionId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }

      // Isolated emergency contacts
      match /contacts/{contactId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }

      // Isolated safety incident logs
      match /incidents/{incidentId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }

      // Isolated commute safety sessions
      match /sessions/{sessionId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

**CRITICAL SECURITY ENFORCEMENT:** Wildcard `allow read, write: if true;` is strictly prohibited. Data is always isolated to the authenticated user's `request.auth.uid`.

---

## 12. Google Cloud Run Deployment

To deploy Sentinel AI to Google Cloud Run:

```bash
# 1. Build production bundle
npm run build

# 2. Deploy to Cloud Run with Secret Manager binding
gcloud run deploy sentinel-ai \
  --source . \
  --platform managed \
  --region asia-east1 \
  --allow-unauthenticated \
  --set-secrets=GEMINI_API_KEY=GEMINI_API_KEY:latest

# 3. Apply Mandatory Cloud Run AI Challenge Label
gcloud run services update sentinel-ai \
  --update-labels=dev-tutorial=cloud-run-ai-challenge \
  --region asia-east1
```

---

## 13. Security Considerations & Hardening Summary

1. **Least Privilege & Role-Based Access Control:** All queries enforce tenant isolation via `WHERE user_id = ?`.
2. **Defensive Prompt Engineering:** The Gemini Guardian prompt prevents jailbreak and prompt manipulation by strictly enforcing safety de-escalation protocols and immediate SOS fallback triggers.
3. **No Raw Audio Storage:** Ambient decibel metering calculates RMS amplitude strictly on-device in volatile audio buffers. Audio streams are immediately discarded upon calculation.
4. **Input Clamping:** All sensor features (speed: 0–12 m/s, RMS: 0–100%, jerk: 0–50 m/s²) undergo mathematical validation.
5. **Rate Limiting & Password Hashing:** PBKDF2-HMAC-SHA256 with 100,000 iterations and unique 16-byte cryptographic salts protects against brute force and dictionary attacks.
6. **Required Cloud Run Label:** Tagged with `dev-tutorial=cloud-run-ai-challenge`.

---

## 14. Academic Demonstration Walkthrough for College Examiners

1. **Sign In:** Use the preloaded demo credentials:
   - Email: `demo@sentinelai.internal`
   - Password: `Sentinel@2026`
   - *Or click "Load Demo Account (Aanya Sharma)" on the login modal.*
2. **Safety Readiness Center:** Click the **Readiness** tab to see verified diagnostic checks for contacts, GPS, mic, motion sensor, backend connectivity, and AI service status.
3. **User-Controlled Safety Session:** Click the **Safety Session** tab, enter a destination (e.g., "Indiranagar Residence"), set expected duration, and observe the live commute timer and check-in options.
4. **Interactive ML Threat Simulation:**
   - On the Dashboard, click **"1. Normal Daytime Walk"** → Anomaly score is low, status is **LOW RISK**.
   - Click **"2. Late Night Commute"** → Nocturnal window and speed increase score to **MODERATE RISK**.
   - Click **"3. Acute Distress / Struggle"** → Extreme jerk variance and vocal screaming triggers **HIGH RISK**, automatically recording an anomaly event in SQLite.
5. **Bengaluru Crime Map:** Click the **Safety Map** tab to inspect the 10 documented zones, search areas, inspect lighting scores, and view nearby police stations.
6. **Emergency SOS:** Tap the red **SOS** button to observe the 3-second accidental trigger countdown and instant SMS/WhatsApp sharing links.
7. **Gemini Guardian:** Chat with the AI safety advisor to review situational guidance for walking alone at night.
