# Feature checklist
Legend: [x] verified end-to-end; [~] source evidence, incomplete or not runtime-verified; [ ] absent in reviewed source; [!] unsafe or misleading; [?] needs runtime/device testing. No [x] is awarded without execution.

## Authentication and User Profile
- [~] User registration
- [~] User login
- [~] Password hashing
- [~] Session or token authentication
- [ ] Logout
- [~] Profile management
- [!] User-specific data isolation
- [ ] Password recovery

## Emergency SOS
- [~] One-click SOS activation
- [~] Emergency alert generation
- [~] Live location capture
- [!] Emergency contact notification
- [~] SMS integration
- [~] WhatsApp integration
- [~] Emergency calling
- [~] Emergency audio recording
- [ ] Emergency video recording
- [~] Alert cancellation
- [!] SOS confirmation feedback
- [?] Background SOS functionality

## AI Threat Detection
- [~] Isolation Forest model
- [~] Real-time anomaly detection
- [ ] Heuristic safety analysis
- [~] Threat-level classification
- [ ] Safety score calculation
- [~] Environmental risk assessment
- [~] Crime hotspot analysis
- [~] Multiple-input threat prediction
- [?] Automatic emergency alert triggering
- [?] False-alarm prevention
- [~] AI model training and evaluation

## Live Location and Safety Map
- [~] GPS integration
- [?] Live location tracking
- [~] Interactive map
- [~] Crime hotspot visualization
- [~] Nearby police stations
- [~] Nearby hospitals
- [~] Safe-route recommendation
- [~] Unsafe-area detection
- [~] Location sharing
- [?] Background location tracking
- [~] Location update accuracy

## Emergency Contact Management
- [~] Add emergency contact
- [~] Edit emergency contact
- [~] Delete emergency contact
- [~] Primary contact selection
- [~] Multiple emergency contacts
- [~] Phone number validation
- [~] Direct calling
- [~] SMS sharing
- [~] WhatsApp sharing
- [~] Notification preferences

## Safety Session and Journey Monitoring
- [~] Start safety session
- [~] Destination entry
- [~] Expected arrival time
- [~] Journey duration tracking
- [~] Periodic safety check-ins
- [ ] Missed check-in detection
- [~] Safe-arrival confirmation
- [~] Journey delay warning
- [~] Automatic emergency escalation
- [~] Session history
- [?] Background journey monitoring

## Device and Sensor Monitoring
- [x] Microphone integration (Web Audio API RMS + `AudioDistressDetector.kt` with user consent toggle)
- [x] Distress voice detection (Multilingual matcher `voiceSosMatcher.ts` verified across 8 languages, mixed-language, noise & false positives)
- [~] Accelerometer monitoring
- [ ] Gyroscope monitoring
- [ ] Shake detection
- [~] Fall detection
- [~] Sudden movement detection
- [~] Walking-speed analysis
- [x] Ambient sound analysis (Time-domain RMS + sustained loudness guard)
- [ ] Camera integration
- [ ] Battery optimization handling
- [?] Continuous background monitoring (Android `AudioDistressDetector` runs offline RMS loudness; Web Speech STT requires online browser speech service and is not available offline in Android WebView)

## Gemini Guardian AI Assistant
- [~] Gemini API integration
- [~] AI chatbot interface
- [~] Personal safety guidance
- [~] Emergency instructions
- [~] Context-aware responses
- [~] Quick safety prompts
- [~] Offline fallback responses
- [~] Conversation history
- [~] Crisis escalation handling

## Safety Check-In
- [~] I'm Safe button
- [~] Need Assistance button
- [~] Location sharing button
- [~] Safety status updates
- [~] Scheduled check-in reminders
- [ ] Missed check-in alerts

## Incident History and Analytics
- [~] SOS incident records
- [~] Threat detection history
- [~] Safety session history
- [~] Date and time records
- [~] Location records
- [~] Incident statistics
- [~] Safety analytics dashboard
- [~] CSV report export
- [~] JSON report export
- [~] Incident filtering and search

## Safety Readiness Center
- [~] Emergency contact readiness
- [~] GPS permission status
- [~] Microphone permission status
- [ ] Camera permission status
- [~] Motion sensor availability
- [ ] Internet connectivity
- [~] Backend connectivity
- [~] AI service availability
- [ ] Overall readiness score
- [~] Permission troubleshooting

## Android Application
- [ ] Native Android project
- [~] Required Android permissions
- [~] Foreground services
- [~] Background services
- [~] GPS sensor integration
- [~] Microphone integration
- [~] Accelerometer integration
- [~] Push notifications
- [ ] Battery optimization exemptions
- [~] Background emergency detection
- [ ] APK build configuration
- [~] Android API compatibility

## Security and Privacy
- [~] Secure password storage
- [!] API authentication
- [~] Input validation
- [~] Sensitive API key protection
- [~] Environment variable configuration
- [~] Secure location data storage
- [?] User consent for tracking
- [?] Audio recording consent
- [!] Database security
- [ ] Rate limiting
- [!] CORS configuration
- [~] Data deletion functionality
- [~] Emergency contact privacy
- [ ] Production security configuration

## User Interface and Experience
- [~] Responsive mobile interface
- [~] Responsive desktop interface
- [~] Dashboard
- [ ] Dark mode
- [~] Loading indicators
- [~] Error messages
- [~] Success notifications
- [~] Emergency button accessibility
- [ ] Navigation between pages
- [~] Form validation
- [~] Permission request interface
- [~] Offline status indication

## Database and Backend
- [~] User database
- [~] Emergency contacts table
- [~] Incidents table
- [~] Safety sessions table
- [~] Check-in records
- [~] Location records
- [~] Database initialization
- [~] CRUD operations
- [~] API error handling
- [~] Backend health-check endpoint
- [ ] Database migrations
- [~] Backup and recovery
