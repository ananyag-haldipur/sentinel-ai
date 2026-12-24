# Technology stack
- Frontend: React 19, TypeScript, Vite, Tailwind CSS, Leaflet, Lucide, Motion (package.json).
- Node server: Express, dotenv, @google/genai, Python subprocess integration (server.ts).
- Python backend: standard-library HTTPServer, SQLite, hashlib PBKDF2, JSON (backend/app.py).
- ML: custom Python Isolation Forest ensemble, serialized JSON model and synthetic fallback training (backend/models/isolation_forest.py). No assumption of scikit-learn.
- Android: Kotlin, WebView bridge, foreground location service, accelerometer and audio detector (android/app/src/main/java/com/sentinelai/safety/).
- Python database: users, emergency_contacts, safety_events, user_settings, safety_sessions, checkin_logs (backend/app.py:init_db).
- Two backend paths exist; inspect server.ts proxy/route selection before deployment. They do not have identical behavior.
