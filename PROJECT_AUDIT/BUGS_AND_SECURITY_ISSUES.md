# Bugs and security issues
## Critical
- Python backend/app.py:282-314 and many subsequent routes use `user_id or "user-demo-sentinel-01"`. Unauthenticated requests can access demo data. Reject missing/invalid tokens globally.
- Python backend/app.py:463-504 stores an SOS event and constructs links, but returns `SOS_DISPATCHED` and `contactsNotified` without delivering messages. Rename to alert prepared; add delivery tracking and explicit user confirmation.
- Python backend/app.py:188-191 includes a static demo token. Disable demo credentials in production.
- Python backend/app.py:258-273 stores tokens in process memory; no expiration/revocation mechanism shown.
- Python backend/app.py:760+ permits CORS from `*`; restrict origins.
## High
- Android SentinelWebAppInterface.kt: triggerNativeSos accepts phone numbers and message through WebView bridge. Restrict trusted origins and validate recipients; test delivery and permissions.
- Password comparison uses ordinary string equality in backend/app.py:174-181; use constant-time comparison and current password-hashing parameters.
- SQLite stores sensitive contact and location data; encryption, retention, access controls and deletion need review.
- Review exposed WebView bridge, cleartext network settings and demo credentials before release.
- Verify Node and Python API parity, including SOS, auth, history and session routes.
- No actual exploit or delivery test was performed; findings are static code observations.
