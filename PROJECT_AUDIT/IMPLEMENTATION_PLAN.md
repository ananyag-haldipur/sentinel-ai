# Implementation plan
1. Preserve archive; create isolated test database and test contacts.
2. Fix auth middleware in backend/app.py and corresponding Node routes; add isolation tests.
3. Define shared API contract and choose authoritative backend; update src/services/api.ts.
4. Replace SOS false success in backend/app.py and server.ts; update src/components/SosModal.tsx and Android bridge.
5. Validate permissions and WebView origin handling in Android MainActivity.kt, LocationService.kt and SentinelWebAppInterface.kt.
6. Add privacy, retention, secure transport, migrations and rate limiting.
7. Run automated tests, build frontend and Android, then conduct controlled device and delivery testing.
8. Evaluate ML model with consented, representative data and report false-positive/negative rates.
9. Re-audit and update all status labels only after evidence exists.
