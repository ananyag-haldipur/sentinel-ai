# Feature status report
## Authentication and User Profile / User registration
Status: [~]
Evidence: backend/app.py:218,219; server.ts:265,266; src/services/api.ts:47,48; src/components/LoginModal.tsx:13,34,101
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Authentication and User Profile / User login
Status: [~]
Evidence: backend/app.py:9,255,256; server.ts:307,308,333; src/services/api.ts:62,63,69; src/components/LoginModal.tsx:6,12,13
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Authentication and User Profile / Password hashing
Status: [~]
Evidence: backend/app.py:169,233
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Authentication and User Profile / Session or token authentication
Status: [~]
Evidence: backend/app.py:15,102,183; server.ts:80,390,685; src/services/api.ts:223,233,243; src/components/SafetySessionView.tsx:329,366
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Authentication and User Profile / Logout
Status: [ ]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Authentication and User Profile / Profile management
Status: [~]
Evidence: backend/app.py:281,282,303; server.ts:337,357,361; src/services/api.ts:90,91,94; src/components/DeviceMonitoringView.tsx:274,280
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Authentication and User Profile / User-specific data isolation
Status: [!]
Evidence: backend/app.py:283,286,304
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Authentication and User Profile / Password recovery
Status: [ ]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency SOS / One-click SOS activation
Status: [~]
Evidence: src/components/SosModal.tsx:16,26
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency SOS / Emergency alert generation
Status: [~]
Evidence: backend/app.py:475,630; server.ts:605,875; src/components/IncidentHistoryView.tsx:42,94,199
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency SOS / Live location capture
Status: [~]
Evidence: src/components/DeviceMonitoringView.tsx:66,76,130; src/components/SafetyReadinessView.tsx:62; src/components/Dashboard.tsx:336; android/app/src/main/java/com/sentinelai/safety/MainActivity.kt:143,154,156
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency SOS / Emergency contact notification
Status: [!]
Evidence: backend/app.py:500; server.ts:625
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency SOS / SMS integration
Status: [~]
Evidence: backend/app.py:501,538; server.ts:632,680; src/components/SosModal.tsx:182; src/components/SafetyCheckInModal.tsx:66,69,214
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency SOS / WhatsApp integration
Status: [~]
Evidence: backend/app.py:502,539; server.ts:633,681; src/components/SosModal.tsx:190; src/components/SafetyCheckInModal.tsx:221
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency SOS / Emergency calling
Status: [~]
Evidence: src/components/SosModal.tsx:232; src/components/Dashboard.tsx:308
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency SOS / Emergency audio recording
Status: [~]
Evidence: android/app/src/main/java/com/sentinelai/safety/AudioDistressDetector.kt:55
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency SOS / Emergency video recording
Status: [ ]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency SOS / Alert cancellation
Status: [~]
Evidence: backend/app.py:555; server.ts:87,692,693; src/services/api.ts:242; src/components/SosModal.tsx:134
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency SOS / SOS confirmation feedback
Status: [!]
Evidence: backend/app.py:495; server.ts:620
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency SOS / Background SOS functionality
Status: [?]
Evidence: android/app/src/main/java/com/sentinelai/safety/SentinelWebAppInterface.kt:38,40
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## AI Threat Detection / Isolation Forest model
Status: [~]
Evidence: backend/models/isolation_forest.py:112
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## AI Threat Detection / Real-time anomaly detection
Status: [~]
Evidence: backend/app.py:355; server.ts:427; src/services/api.ts:124
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## AI Threat Detection / Heuristic safety analysis
Status: [ ]
Evidence: backend/models/isolation_forest.py:373
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## AI Threat Detection / Threat-level classification
Status: [~]
Evidence: backend/app.py:359,611,645; server.ts:399,447,450; backend/models/isolation_forest.py:369; src/services/api.ts:311,337,341
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## AI Threat Detection / Safety score calculation
Status: [ ]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## AI Threat Detection / Environmental risk assessment
Status: [~]
Evidence: backend/app.py:366; server.ts:493; backend/models/isolation_forest.py:363; src/components/SosModal.tsx:209
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## AI Threat Detection / Crime hotspot analysis
Status: [~]
Evidence: backend/app.py:35,193,194; server.ts:15,254,255; src/services/api.ts:107; src/components/MapView.tsx:17,24,61
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## AI Threat Detection / Multiple-input threat prediction
Status: [~]
Evidence: backend/app.py:356,358,368; server.ts:475; backend/models/isolation_forest.py:45,50,66; src/services/api.ts:115,127
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## AI Threat Detection / Automatic emergency alert triggering
Status: [?]
Evidence: backend/app.py:697,705,714; server.ts:983,992,1003; src/components/SettingsView.tsx:28,39,53
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## AI Threat Detection / False-alarm prevention
Status: [?]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## AI Threat Detection / AI model training and evaluation
Status: [~]
Evidence: backend/models/isolation_forest.py:120,192
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Live Location and Safety Map / GPS integration
Status: [~]
Evidence: src/components/DeviceMonitoringView.tsx:66,76,130; src/components/SafetyReadinessView.tsx:62; src/components/Dashboard.tsx:336; android/app/src/main/java/com/sentinelai/safety/MainActivity.kt:143,154,156
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Live Location and Safety Map / Live location tracking
Status: [?]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Live Location and Safety Map / Interactive map
Status: [~]
Evidence: src/components/MapView.tsx:30,45
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Live Location and Safety Map / Crime hotspot visualization
Status: [~]
Evidence: backend/app.py:214; server.ts:252; src/services/api.ts:108
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Live Location and Safety Map / Nearby police stations
Status: [~]
Evidence: backend/app.py:741,742; server.ts:195,221,971; backend/models/isolation_forest.py:317; src/components/SosModal.tsx:231
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Live Location and Safety Map / Nearby hospitals
Status: [~]
Evidence: server.ts:188,195,221
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Live Location and Safety Map / Safe-route recommendation
Status: [~]
Evidence: backend/app.py:544; server.ts:706,721; backend/models/isolation_forest.py:298; src/components/SafetySessionView.tsx:301
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Live Location and Safety Map / Unsafe-area detection
Status: [~]
Evidence: backend/app.py:11,32,77; server.ts:57,153,251; backend/models/isolation_forest.py:11,13,178; src/services/api.ts:4,107,108
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Live Location and Safety Map / Location sharing
Status: [~]
Evidence: backend/app.py:502,539; server.ts:633,681; src/components/SosModal.tsx:190; src/components/SafetyCheckInModal.tsx:221
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Live Location and Safety Map / Background location tracking
Status: [?]
Evidence: android/app/src/main/java/com/sentinelai/safety/LocationService.kt:27; android/app/src/main/java/com/sentinelai/safety/MainActivity.kt:298
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Live Location and Safety Map / Location update accuracy
Status: [~]
Evidence: backend/app.py:82,125,157; server.ts:62,102,153; src/services/api.ts:187,204,316; src/components/SosModal.tsx:21,31,77
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency Contact Management / Add emergency contact
Status: [~]
Evidence: src/components/ContactsView.tsx:21,36,112
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency Contact Management / Edit emergency contact
Status: [~]
Evidence: src/components/ContactsView.tsx:30,37,101
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency Contact Management / Delete emergency contact
Status: [~]
Evidence: src/components/ContactsView.tsx:31,38,134
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency Contact Management / Primary contact selection
Status: [~]
Evidence: backend/app.py:64,147,152; server.ts:45,143,148; src/services/api.ts:149; src/components/ContactsView.tsx:25,47,61
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency Contact Management / Multiple emergency contacts
Status: [~]
Evidence: backend/app.py:58,147,152; server.ts:39,143,148
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency Contact Management / Phone number validation
Status: [~]
Evidence: backend/app.py:50,62,141; server.ts:32,43,137; src/services/api.ts:47,90,147; src/components/LoginModal.tsx:2,16,34
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency Contact Management / Direct calling
Status: [~]
Evidence: src/components/SosModal.tsx:232; src/components/ContactsView.tsx:383; src/components/Dashboard.tsx:308,315,613; android/app/src/main/java/com/sentinelai/safety/MainActivity.kt:229
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency Contact Management / SMS sharing
Status: [~]
Evidence: backend/app.py:501,538; server.ts:516,551,629; src/components/SosModal.tsx:182; src/components/ContactsView.tsx:26,390
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency Contact Management / WhatsApp sharing
Status: [~]
Evidence: backend/app.py:66,147,152; server.ts:47,143,148; src/services/api.ts:151; src/components/SosModal.tsx:190,197
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Emergency Contact Management / Notification preferences
Status: [~]
Evidence: backend/app.py:65,147,152; server.ts:46,143,148
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Session and Journey Monitoring / Start safety session
Status: [~]
Evidence: backend/app.py:543; server.ts:686; src/services/api.ts:223
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Session and Journey Monitoring / Destination entry
Status: [~]
Evidence: backend/app.py:105,544,556; server.ts:83,412,688; src/services/api.ts:216; src/components/SafetySessionView.tsx:23,42,79
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Session and Journey Monitoring / Expected arrival time
Status: [~]
Evidence: backend/app.py:106,545,558; server.ts:84,413,688; src/services/api.ts:217; src/components/SafetySessionView.tsx:24,83,86
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Session and Journey Monitoring / Journey duration tracking
Status: [~]
Evidence: src/components/SafetySessionView.tsx:44,58,290
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Session and Journey Monitoring / Periodic safety check-ins
Status: [~]
Evidence: backend/app.py:546,571,594; server.ts:417,688,706; src/services/api.ts:218; src/components/SafetySessionView.tsx:25,44,87
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Session and Journey Monitoring / Missed check-in detection
Status: [ ]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Session and Journey Monitoring / Safe-arrival confirmation
Status: [~]
Evidence: server.ts:756; src/services/api.ts:243
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Session and Journey Monitoring / Journey delay warning
Status: [~]
Evidence: src/components/SafetySessionView.tsx:115,143,147
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Session and Journey Monitoring / Automatic emergency escalation
Status: [~]
Evidence: server.ts:183,185; src/components/GeminiGuardianView.tsx:53,229; src/components/SafetyReadinessView.tsx:127
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Session and Journey Monitoring / Session history
Status: [~]
Evidence: server.ts:813; src/services/api.ts:267
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Session and Journey Monitoring / Background journey monitoring
Status: [?]
Evidence: android/app/src/main/java/com/sentinelai/safety/LocationService.kt:27; android/app/src/main/java/com/sentinelai/safety/MainActivity.kt:298
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Device and Sensor Monitoring / Microphone integration
Status: [~]
Evidence: android/app/src/main/java/com/sentinelai/safety/MainActivity.kt:50,267
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Device and Sensor Monitoring / Distress voice detection
Status: [~]
Evidence: android/app/src/main/java/com/sentinelai/safety/AudioDistressDetector.kt:15,20,85; android/app/src/main/java/com/sentinelai/safety/MainActivity.kt:43,310
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Device and Sensor Monitoring / Accelerometer monitoring
Status: [~]
Evidence: android/app/src/main/java/com/sentinelai/safety/MotionDetector.kt:23,53
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Device and Sensor Monitoring / Gyroscope monitoring
Status: [ ]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Device and Sensor Monitoring / Shake detection
Status: [ ]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Device and Sensor Monitoring / Fall detection
Status: [~]
Evidence: backend/app.py:347; server.ts:174,182,216; backend/models/isolation_forest.py:10,239,296; src/services/api.ts:282
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Device and Sensor Monitoring / Sudden movement detection
Status: [~]
Evidence: android/app/src/main/java/com/sentinelai/safety/MainActivity.kt:42,304,307; android/app/src/main/java/com/sentinelai/safety/MotionDetector.kt:14,19
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Device and Sensor Monitoring / Walking-speed analysis
Status: [~]
Evidence: server.ts:440,476; backend/models/isolation_forest.py:9,26,126; src/services/api.ts:116; src/components/DeviceMonitoringView.tsx:307,324,341
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Device and Sensor Monitoring / Ambient sound analysis
Status: [~]
Evidence: android/app/src/main/java/com/sentinelai/safety/AudioDistressDetector.kt:15,20,85; android/app/src/main/java/com/sentinelai/safety/MainActivity.kt:43,310
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Device and Sensor Monitoring / Camera integration
Status: [ ]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Device and Sensor Monitoring / Battery optimization handling
Status: [ ]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Device and Sensor Monitoring / Continuous background monitoring
Status: [?]
Evidence: android/app/src/main/java/com/sentinelai/safety/LocationService.kt:27; android/app/src/main/java/com/sentinelai/safety/MainActivity.kt:298
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Gemini Guardian AI Assistant / Gemini API integration
Status: [~]
Evidence: server.ts:8,165
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Gemini Guardian AI Assistant / AI chatbot interface
Status: [~]
Evidence: src/components/GeminiGuardianView.tsx:15,21
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Gemini Guardian AI Assistant / Personal safety guidance
Status: [~]
Evidence: backend/app.py:737,738,740; server.ts:182,183,216; src/services/api.ts:337,338,344; src/components/GeminiGuardianView.tsx:15,21,30
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Gemini Guardian AI Assistant / Emergency instructions
Status: [~]
Evidence: backend/app.py:742; server.ts:189,195,221; src/components/SosModal.tsx:232,233; src/components/MapView.tsx:364
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Gemini Guardian AI Assistant / Context-aware responses
Status: [~]
Evidence: server.ts:204
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Gemini Guardian AI Assistant / Quick safety prompts
Status: [~]
Evidence: server.ts:182,204; src/components/SafetySessionView.tsx:287; src/components/GeminiGuardianView.tsx:37,49,60; android/app/src/main/java/com/sentinelai/safety/MainActivity.kt:154
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Gemini Guardian AI Assistant / Offline fallback responses
Status: [~]
Evidence: backend/app.py:746
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Gemini Guardian AI Assistant / Conversation history
Status: [~]
Evidence: src/components/SosModal.tsx:6,186; src/components/ContactsView.tsx:8,393; src/components/GeminiGuardianView.tsx:26,39,42; src/components/SafetyCheckInModal.tsx:8,217
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Gemini Guardian AI Assistant / Crisis escalation handling
Status: [~]
Evidence: server.ts:183,185; src/components/GeminiGuardianView.tsx:53,229; src/components/SafetyReadinessView.tsx:127
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Check-In / I'm Safe button
Status: [~]
Evidence: backend/app.py:5,14,15; server.ts:53,80,98; backend/models/isolation_forest.py:5,241,256; src/services/api.ts:6,8,200
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Check-In / Need Assistance button
Status: [~]
Evidence: backend/app.py:144; server.ts:98,140,647; backend/models/isolation_forest.py:317; src/services/api.ts:200
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Check-In / Location sharing button
Status: [~]
Evidence: backend/app.py:502,531,537; server.ts:98,633,646; backend/models/isolation_forest.py:298; src/services/api.ts:200
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Check-In / Safety status updates
Status: [~]
Evidence: backend/app.py:506; server.ts:638; src/services/api.ts:206
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Check-In / Scheduled check-in reminders
Status: [~]
Evidence: backend/app.py:546,571,594; server.ts:417,688,706; src/services/api.ts:218; src/components/SafetySessionView.tsx:25,44,87
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Check-In / Missed check-in alerts
Status: [ ]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Incident History and Analytics / SOS incident records
Status: [~]
Evidence: backend/app.py:475,630; server.ts:605,875; src/components/IncidentHistoryView.tsx:42,94,199
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Incident History and Analytics / Threat detection history
Status: [~]
Evidence: backend/app.py:365,631; server.ts:493,876; src/components/IncidentHistoryView.tsx:43,100,200
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Incident History and Analytics / Safety session history
Status: [~]
Evidence: backend/app.py:102,555,558; server.ts:80,390,693
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Incident History and Analytics / Date and time records
Status: [~]
Evidence: backend/app.py:84,126,157; server.ts:64,103,153; backend/models/isolation_forest.py:296,374; src/services/api.ts:337
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Incident History and Analytics / Location records
Status: [~]
Evidence: backend/app.py:10,11,32; server.ts:16,44,60; backend/models/isolation_forest.py:3,14,23; src/services/api.ts:121,122,148
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Incident History and Analytics / Incident statistics
Status: [~]
Evidence: backend/app.py:624; server.ts:871; src/services/api.ts:302
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Incident History and Analytics / Safety analytics dashboard
Status: [~]
Evidence: backend/app.py:600,624; server.ts:849,871; src/services/api.ts:9,301,302; src/components/IncidentHistoryView.tsx:21,25,32
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Incident History and Analytics / CSV report export
Status: [~]
Evidence: src/components/IncidentHistoryView.tsx:56,71,72; android/app/src/main/java/com/sentinelai/safety/SentinelWebAppInterface.kt:38,39
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Incident History and Analytics / JSON report export
Status: [~]
Evidence: backend/app.py:22,35,113; server.ts:15,91,228; backend/models/isolation_forest.py:18,23,162; src/services/api.ts:17,41,50
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Incident History and Analytics / Incident filtering and search
Status: [~]
Evidence: server.ts:875,876,877; src/components/MapView.tsx:36,66,67; src/components/IncidentHistoryView.tsx:10,36,42; src/components/SafetyReadinessView.tsx:133
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Readiness Center / Emergency contact readiness
Status: [~]
Evidence: backend/app.py:10,58,147; server.ts:39,143,148; backend/models/isolation_forest.py:298; src/services/api.ts:136,137,140
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Readiness Center / GPS permission status
Status: [~]
Evidence: src/components/DeviceMonitoringView.tsx:66,76,130; src/components/SafetyReadinessView.tsx:62; src/components/Dashboard.tsx:336; android/app/src/main/java/com/sentinelai/safety/MainActivity.kt:143,154,156
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Readiness Center / Microphone permission status
Status: [~]
Evidence: src/components/DeviceMonitoringView.tsx:134; src/components/SafetyReadinessView.tsx:79,87,257; src/components/Dashboard.tsx:384; android/app/src/main/java/com/sentinelai/safety/MainActivity.kt:58,309
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Readiness Center / Camera permission status
Status: [ ]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Readiness Center / Motion sensor availability
Status: [~]
Evidence: backend/app.py:97,162,692; server.ts:76,158,285; backend/models/isolation_forest.py:8,363; src/components/SafetySessionView.tsx:16,21,37
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Readiness Center / Internet connectivity
Status: [ ]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Readiness Center / Backend connectivity
Status: [~]
Evidence: backend/app.py:203; server.ts:239; src/services/api.ts:40
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Readiness Center / AI service availability
Status: [~]
Evidence: server.ts:246; src/components/SafetyReadinessView.tsx:24,123,124
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Readiness Center / Overall readiness score
Status: [ ]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Safety Readiness Center / Permission troubleshooting
Status: [~]
Evidence: src/components/DeviceMonitoringView.tsx:91,92,93; src/components/SafetyReadinessView.tsx:68,69,70; android/app/src/main/java/com/sentinelai/safety/AudioDistressDetector.kt:31; android/app/src/main/java/com/sentinelai/safety/LocationService.kt:32
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Android Application / Native Android project
Status: [ ]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Android Application / Required Android permissions
Status: [~]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Android Application / Foreground services
Status: [~]
Evidence: android/app/src/main/java/com/sentinelai/safety/LocationService.kt:27; android/app/src/main/java/com/sentinelai/safety/MainActivity.kt:298
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Android Application / Background services
Status: [~]
Evidence: backend/app.py:206,347; server.ts:190,242,844; src/services/api.ts:14,282,368; src/components/LoginModal.tsx:3
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Android Application / GPS sensor integration
Status: [~]
Evidence: android/app/src/main/java/com/sentinelai/safety/LocationService.kt:12,17,25; android/app/src/main/java/com/sentinelai/safety/MainActivity.kt:287,288,318; android/app/src/main/java/com/sentinelai/safety/SentinelWebAppInterface.kt:143
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Android Application / Microphone integration
Status: [~]
Evidence: android/app/src/main/java/com/sentinelai/safety/AudioDistressDetector.kt:15,20,85; android/app/src/main/java/com/sentinelai/safety/MainActivity.kt:43,310
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Android Application / Accelerometer integration
Status: [~]
Evidence: android/app/src/main/java/com/sentinelai/safety/MainActivity.kt:42,304,307; android/app/src/main/java/com/sentinelai/safety/MotionDetector.kt:14,19
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Android Application / Push notifications
Status: [~]
Evidence: android/app/src/main/java/com/sentinelai/safety/LocationService.kt:26; android/app/src/main/java/com/sentinelai/safety/MainActivity.kt:69; android/app/src/main/java/com/sentinelai/safety/NotificationHelper.kt:12; android/app/src/main/java/com/sentinelai/safety/SentinelWebAppInterface.kt:46,159
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Android Application / Battery optimization exemptions
Status: [ ]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Android Application / Background emergency detection
Status: [~]
Evidence: android/app/src/main/java/com/sentinelai/safety/SentinelWebAppInterface.kt:38,40
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Android Application / APK build configuration
Status: [ ]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Android Application / Android API compatibility
Status: [~]
Evidence: android/app/src/main/java/com/sentinelai/safety/MainActivity.kt:146,270,297; android/app/src/main/java/com/sentinelai/safety/NotificationHelper.kt:17,53,74; android/app/src/main/java/com/sentinelai/safety/SentinelWebAppInterface.kt:53,104,112
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Security and Privacy / Secure password storage
Status: [~]
Evidence: backend/app.py:136,171,178
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Security and Privacy / API authentication
Status: [!]
Evidence: backend/app.py:187,200
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Security and Privacy / Input validation
Status: [~]
Evidence: backend/app.py:224
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Security and Privacy / Sensitive API key protection
Status: [~]
Evidence: server.ts:164
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Security and Privacy / Environment variable configuration
Status: [~]
Evidence: backend/app.py:347,754
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Security and Privacy / Secure location data storage
Status: [~]
Evidence: backend/app.py:80,123; server.ts:60,100
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Security and Privacy / User consent for tracking
Status: [?]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Security and Privacy / Audio recording consent
Status: [?]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Security and Privacy / Database security
Status: [!]
Evidence: backend/app.py:23,38,39
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Security and Privacy / Rate limiting
Status: [ ]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Security and Privacy / CORS configuration
Status: [!]
Evidence: backend/app.py:763
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Security and Privacy / Data deletion functionality
Status: [~]
Evidence: backend/app.py:69,86,98; server.ts:50,66,77; src/services/api.ts:176,178,181; src/components/ContactsView.tsx:31,38,55
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Security and Privacy / Emergency contact privacy
Status: [~]
Evidence: backend/app.py:60,69,75; server.ts:41,50,55
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Security and Privacy / Production security configuration
Status: [ ]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## User Interface and Experience / Responsive mobile interface
Status: [~]
Evidence: src/components/MapView.tsx:180; src/components/ContactsView.tsx:323; src/components/DeviceMonitoringView.tsx:65,293; src/components/IncidentHistoryView.tsx:182
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## User Interface and Experience / Responsive desktop interface
Status: [~]
Evidence: src/components/MapView.tsx:243,245; src/components/Dashboard.tsx:173,175,575
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## User Interface and Experience / Dashboard
Status: [~]
Evidence: backend/app.py:315,316; server.ts:384,385; src/services/api.ts:99,100,103; src/components/Dashboard.tsx:36,55,132
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## User Interface and Experience / Dark mode
Status: [ ]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## User Interface and Experience / Loading indicators
Status: [~]
Evidence: src/components/LoginModal.tsx:19,26,41; src/components/SosModal.tsx:38,46,62; src/components/GeminiGuardianView.tsx:36,47,58; android/app/src/main/java/com/sentinelai/safety/MainActivity.kt:78,208,212
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## User Interface and Experience / Error messages
Status: [~]
Evidence: backend/app.py:225,231,265; server.ts:261,270,274; backend/models/isolation_forest.py:392; src/services/api.ts:43,54,55
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## User Interface and Experience / Success notifications
Status: [~]
Evidence: backend/app.py:313,450,460; server.ts:381,584,591; src/components/LoginModal.tsx:9,12,31; src/components/ContactsView.tsx:53,85,110
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## User Interface and Experience / Emergency button accessibility
Status: [~]
Evidence: src/components/MapView.tsx:253,260
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## User Interface and Experience / Navigation between pages
Status: [ ]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## User Interface and Experience / Form validation
Status: [~]
Evidence: backend/app.py:225,402; server.ts:270,312,528; src/components/LoginModal.tsx:127,141,158; src/components/ContactsView.tsx:88,217,229
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## User Interface and Experience / Permission request interface
Status: [~]
Evidence: android/app/src/main/java/com/sentinelai/safety/MainActivity.kt:73,263
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## User Interface and Experience / Offline status indication
Status: [~]
Evidence: server.ts:196,222; src/services/api.ts:43; src/components/GeminiGuardianView.tsx:87; src/components/SafetyReadinessView.tsx:111,124
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Database and Backend / User database
Status: [~]
Evidence: backend/app.py:46; server.ts:28
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Database and Backend / Emergency contacts table
Status: [~]
Evidence: backend/app.py:58; server.ts:39
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Database and Backend / Incidents table
Status: [~]
Evidence: backend/app.py:73; server.ts:53
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Database and Backend / Safety sessions table
Status: [~]
Evidence: backend/app.py:102; server.ts:80
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Database and Backend / Check-in records
Status: [~]
Evidence: backend/app.py:118; server.ts:95
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Database and Backend / Location records
Status: [~]
Evidence: backend/app.py:80,123; server.ts:60,100
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Database and Backend / Database initialization
Status: [~]
Evidence: backend/app.py:42,753
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Database and Backend / CRUD operations
Status: [~]
Evidence: backend/app.py:374,395,432; server.ts:505,524,559; src/services/api.ts:137,154,168
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Database and Backend / API error handling
Status: [~]
Evidence: backend/app.py:180; backend/models/isolation_forest.py:175,195,391; android/app/src/main/java/com/sentinelai/safety/AudioDistressDetector.kt:75,84,100; android/app/src/main/java/com/sentinelai/safety/LocationService.kt:49
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Database and Backend / Backend health-check endpoint
Status: [~]
Evidence: backend/app.py:203; server.ts:239; src/services/api.ts:40
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Database and Backend / Database migrations
Status: [ ]
Evidence: No direct match for audit keyword; absence is not conclusive.
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.

## Database and Backend / Backup and recovery
Status: [~]
Evidence: src/components/ContactsView.tsx:263
Limitation: Static inspection only; verify the relevant workflow, permissions and negative cases before production.
