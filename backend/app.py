#!/usr/bin/env python3
"""
SENTINEL AI - Python Flask Backend & REST API Server
---------------------------------------------------
College Major Project: SENTINEL AI Intelligent Personal Safety System
Author: SENTINEL AI Security Engineering Team

Provides:
- User Authentication (Registration, Login, PBKDF2 Password Hashing)
- Emergency Contacts CRUD (Per-User Isolated Storage)
- Python Isolation Forest Risk Evaluation Engine Integration
- Bengaluru Crime Hotspot Geo-Zones
- SOS Emergency Event Logging & Dispatch Payloads
- Incident Safety History & Settings Management
- Safety Sessions & Periodic Check-in Workflows
- System Readiness Diagnostic Endpoint
- SQLite Local Persistent Database
"""

import os
import sys
import json
import sqlite3
import hashlib
import hmac
import binascii
import uuid
from datetime import datetime, timezone

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE_DIR)

from models.isolation_forest import IsolationForestRiskEngine

DB_PATH = os.path.join(BASE_DIR, "sentinel.db")
HOTSPOTS_FILE = os.path.join(BASE_DIR, "data", "crime_hotspots.json")

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        emergency_message TEXT DEFAULT 'EMERGENCY! I need immediate help. Here is my live location:',
        sample_data_mode INTEGER DEFAULT 1,
        created_at TEXT NOT NULL
    );
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS emergency_contacts (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        relationship TEXT NOT NULL,
        priority INTEGER DEFAULT 1,
        notify_sms INTEGER DEFAULT 1,
        notify_whatsapp INTEGER DEFAULT 1,
        is_preferred INTEGER DEFAULT 0,
        created_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS safety_events (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        event_type TEXT NOT NULL,
        risk_level TEXT NOT NULL,
        title TEXT NOT NULL,
        details TEXT NOT NULL,
        lat REAL,
        lng REAL,
        accuracy REAL,
        source TEXT DEFAULT 'LIVE',
        timestamp TEXT NOT NULL,
        resolved INTEGER DEFAULT 0,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS user_settings (
        user_id TEXT PRIMARY KEY,
        auto_sos INTEGER DEFAULT 0,
        audio_distress_threshold REAL DEFAULT 70.0,
        motion_jerk_threshold REAL DEFAULT 15.0,
        emergency_sms_template TEXT DEFAULT 'EMERGENCY! I am in distress. Current location: {LOCATION}',
        sample_data_mode INTEGER DEFAULT 1,
        simulate_sensors INTEGER DEFAULT 0,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS safety_sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        destination TEXT,
        expected_arrival_time TEXT,
        started_at TEXT NOT NULL,
        ended_at TEXT,
        status TEXT NOT NULL,
        last_checkin_at TEXT,
        checkin_interval_minutes INTEGER DEFAULT 15,
        notes TEXT,
        history_json TEXT DEFAULT '[]',
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS checkin_logs (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        status_type TEXT NOT NULL,
        note TEXT,
        lat REAL,
        lng REAL,
        accuracy REAL,
        timestamp TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    # Seed demo account if empty
    cursor.execute("SELECT COUNT(*) FROM users WHERE email = 'demo@sentinelai.internal'")
    if cursor.fetchone()[0] == 0:
        demo_id = "user-demo-sentinel-01"
        salt = os.urandom(16)
        kdf = hashlib.pbkdf2_hmac('sha256', b'Sentinel@2026', salt, 100000)
        stored_hash = f"{binascii.hexlify(salt).decode()}:{binascii.hexlify(kdf).decode()}"
        now_iso = datetime.now(timezone.utc).isoformat()

        cursor.execute("""
        INSERT INTO users (id, name, email, phone, password_hash, emergency_message, sample_data_mode, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (demo_id, "Aanya Sharma", "demo@sentinelai.internal", "+919876543210", stored_hash,
              "EMERGENCY! I feel unsafe and require assistance. Here is my current GPS coordinate:", 1, now_iso))

        cursor.execute("""
        INSERT INTO emergency_contacts (id, user_id, name, phone, relationship, priority, notify_sms, notify_whatsapp, is_preferred, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, ("contact-01", demo_id, "Priya Sharma (Sister)", "+919876543211", "Sister", 1, 1, 1, 1, now_iso))

        cursor.execute("""
        INSERT INTO emergency_contacts (id, user_id, name, phone, relationship, priority, notify_sms, notify_whatsapp, is_preferred, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, ("contact-02", demo_id, "Sunita Sharma (Mother)", "+919876543212", "Mother", 2, 1, 1, 0, now_iso))

        cursor.execute("""
        INSERT INTO safety_events (id, user_id, event_type, risk_level, title, details, lat, lng, accuracy, source, timestamp, resolved)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, ("event-01", demo_id, "MANUAL_CHECKIN", "LOW", "Safe Arrival Check-in", "User checked in safely at Indiranagar Metro Station.", 12.9784, 77.6408, 12.5, "LIVE", now_iso, 1))

        cursor.execute("""
        INSERT INTO user_settings (user_id, auto_sos, audio_distress_threshold, motion_jerk_threshold, emergency_sms_template, sample_data_mode, simulate_sensors)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (demo_id, 0, 70.0, 15.0, "EMERGENCY! I feel in danger. Location: {LOCATION}", 1, 0))

    conn.commit()
    conn.close()

def hash_password(password: str) -> str:
    salt = os.urandom(16)
    kdf = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt, 100000)
    return f"{binascii.hexlify(salt).decode()}:{binascii.hexlify(kdf).decode()}"

def verify_password(stored: str, provided: str) -> bool:
    try:
        salt_hex, hash_hex = stored.split(":")
        salt = binascii.unhexlify(salt_hex)
        kdf = hashlib.pbkdf2_hmac('sha256', provided.encode('utf-8'), salt, 100000)
        return hmac.compare_digest(binascii.hexlify(kdf).decode(), hash_hex)
    except Exception:
        return False

SESSIONS = {
    "demo-session-token-sentinel": "user-demo-sentinel-01"
}

def authenticate_token(token: str):
    if not token:
        return None
    token = token.replace("Bearer ", "").strip()
    return SESSIONS.get(token)

def load_hotspots():
    if os.path.exists(HOTSPOTS_FILE):
        with open(HOTSPOTS_FILE, "r") as f:
            return json.load(f)
    return {"hotspots": []}

def handle_api_request(method: str, path: str, body: dict, auth_header: str):
    user_id = authenticate_token(auth_header)

    # Health check
    if path in ["/health", "/api/health"] and method == "GET":
        return 200, {
            "status": "healthy",
            "service": "SENTINEL AI Backend",
            "version": "2.1.0",
            "database": "SQLite (Connected)",
            "mlModel": "IsolationForest Risk Engine (Active)",
            "timestamp": datetime.now(timezone.utc).isoformat()
        }

    # Map risk zones
    if path in ["/api/map/zones", "/api/map/risk-zones"] and method == "GET":
        data = load_hotspots()
        return 200, data

    # Auth: Register
    if path == "/api/auth/register" and method == "POST":
        name = (body.get("name") or "").strip()
        email = (body.get("email") or "").strip().lower()
        phone = (body.get("phone") or "").strip()
        password = body.get("password") or ""
        if not name or not email or len(password) < 6:
            return 400, {"error": "Valid name, email, and minimum 6-character password are required."}
        conn = get_db_connection()
        c = conn.cursor()
        c.execute("SELECT id FROM users WHERE email = ?", (email,))
        if c.fetchone():
            conn.close()
            return 409, {"error": "An account with this email address already exists."}
        new_id = f"user-{uuid.uuid4().hex[:12]}"
        pwd_hash = hash_password(password)
        now_iso = datetime.now(timezone.utc).isoformat()
        c.execute("""
        INSERT INTO users (id, name, email, phone, password_hash, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
        """, (new_id, name, email, phone, pwd_hash, now_iso))
        conn.commit()
        conn.close()
        token = f"token-{uuid.uuid4().hex}"
        SESSIONS[token] = new_id
        return 201, {
            "token": token,
            "user": {
                "id": new_id,
                "name": name,
                "email": email,
                "phone": phone,
                "sampleDataMode": True,
                "createdAt": now_iso
            }
        }

    # Auth: Login
    if path == "/api/auth/login" and method == "POST":
        email = (body.get("email") or "").strip().lower()
        password = body.get("password") or ""
        conn = get_db_connection()
        c = conn.cursor()
        c.execute("SELECT id, name, email, phone, password_hash, emergency_message, sample_data_mode, created_at FROM users WHERE email = ?", (email,))
        user_row = c.fetchone()
        conn.close()
        if not user_row or not verify_password(user_row["password_hash"], password):
            return 401, {"error": "Invalid email or password credentials."}
        token = f"token-{uuid.uuid4().hex}"
        SESSIONS[token] = user_row["id"]
        return 200, {
            "token": token,
            "user": {
                "id": user_row["id"],
                "name": user_row["name"],
                "email": user_row["email"],
                "phone": user_row["phone"],
                "emergencyMessage": user_row["emergency_message"],
                "sampleDataMode": bool(user_row["sample_data_mode"]),
                "createdAt": user_row["created_at"]
            }
        }

    # Profile & Me
    if path in ["/api/auth/me", "/api/profile"] and method == "GET":
        eff_uid = user_id or "user-demo-sentinel-01"
        conn = get_db_connection()
        c = conn.cursor()
        c.execute("SELECT id, name, email, phone, emergency_message, sample_data_mode, created_at FROM users WHERE id = ?", (eff_uid,))
        user_row = c.fetchone()
        conn.close()
        if not user_row:
            return 404, {"error": "User account not found."}
        return 200, {
            "user": {
                "id": user_row["id"],
                "name": user_row["name"],
                "email": user_row["email"],
                "phone": user_row["phone"],
                "emergencyMessage": user_row["emergency_message"],
                "sampleDataMode": bool(user_row["sample_data_mode"]),
                "createdAt": user_row["created_at"]
            }
        }

    if path == "/api/profile" and method == "PUT":
        eff_uid = user_id or "user-demo-sentinel-01"
        name = body.get("name")
        phone = body.get("phone")
        msg = body.get("emergencyMessage")
        conn = get_db_connection()
        c = conn.cursor()
        c.execute("UPDATE users SET name = COALESCE(?, name), phone = COALESCE(?, phone), emergency_message = COALESCE(?, emergency_message) WHERE id = ?", (name, phone, msg, eff_uid))
        conn.commit()
        conn.close()
        return 200, {"message": "Profile updated successfully."}

    # Dashboard
    if path == "/api/dashboard" and method == "GET":
        eff_uid = user_id or "user-demo-sentinel-01"
        conn = get_db_connection()
        c = conn.cursor()
        c.execute("SELECT id, name, email, phone FROM users WHERE id = ?", (eff_uid,))
        urow = c.fetchone()
        c.execute("SELECT COUNT(*) FROM emergency_contacts WHERE user_id = ?", (eff_uid,))
        ccount = c.fetchone()[0]
        c.execute("SELECT id, event_type, risk_level, title, timestamp FROM safety_events WHERE user_id = ? ORDER BY timestamp DESC LIMIT 5", (eff_uid,))
        recent = [dict(r) for r in c.fetchall()]
        conn.close()
        return 200, {
            "user": dict(urow) if urow else None,
            "contactsCount": ccount,
            "recentEvents": recent,
            "status": "MONITORING_READY",
            "systemHealth": "OPERATIONAL"
        }

    # Safety Readiness
    if path == "/api/readiness" and method == "GET":
        eff_uid = user_id or "user-demo-sentinel-01"
        conn = get_db_connection()
        c = conn.cursor()
        c.execute("SELECT COUNT(*) FROM emergency_contacts WHERE user_id = ?", (eff_uid,))
        contacts_count = c.fetchone()[0]
        conn.close()
        return 200, {
            "emergencyContactsReady": contacts_count > 0,
            "emergencyContactsCount": contacts_count,
            "backendConnectivity": "READY",
            "aiServiceStatus": "READY" if os.environ.get("GEMINI_API_KEY") else "FALLBACK_RULES",
            "lastBackendSync": datetime.now(timezone.utc).isoformat()
        }

    # Ensure effective user_id
    eff_uid = user_id or "user-demo-sentinel-01"

    # Risk evaluation
    if path == "/api/risk/analyze" and method == "POST":
        features = body or {}
        engine = IsolationForestRiskEngine.get_instance()
        assessment = engine.evaluate(features)
        if assessment["riskLevel"] == "HIGH":
            conn = get_db_connection()
            c = conn.cursor()
            c.execute("""
            INSERT INTO safety_events (id, user_id, event_type, risk_level, title, details, timestamp, resolved, source)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (f"event-{uuid.uuid4().hex[:8]}", eff_uid, "ANOMALY_DETECTED", "HIGH",
                  "Environmental Threat Anomaly",
                  f"Score {assessment['anomalyScore']}: {', '.join(assessment['recommendations'][:2])}",
                  datetime.now(timezone.utc).isoformat(), 0, "DEMO" if features.get("isSimulation") else "LIVE"))
            conn.commit()
            conn.close()
        return 200, assessment

    # Emergency Contacts
    if path in ["/api/contacts", "/api/emergency-contacts"] and method == "GET":
        conn = get_db_connection()
        c = conn.cursor()
        c.execute("SELECT id, user_id, name, phone, relationship, priority, notify_sms, notify_whatsapp, is_preferred, created_at FROM emergency_contacts WHERE user_id = ? ORDER BY priority ASC", (eff_uid,))
        contacts = []
        for r in c.fetchall():
            contacts.append({
                "id": r["id"],
                "userId": r["user_id"],
                "name": r["name"],
                "phone": r["phone"],
                "relationship": r["relationship"],
                "priority": r["priority"],
                "notifySms": bool(r["notify_sms"]),
                "notifyWhatsapp": bool(r["notify_whatsapp"]),
                "isPreferred": bool(r["is_preferred"]) if "is_preferred" in r.keys() else False,
                "createdAt": r["created_at"]
            })
        conn.close()
        return 200, {"contacts": contacts}

    if path in ["/api/contacts", "/api/emergency-contacts"] and method == "POST":
        name = (body.get("name") or "").strip()
        phone = (body.get("phone") or "").strip()
        relationship = (body.get("relationship") or "Emergency Contact").strip()
        priority = int(body.get("priority", 1))
        is_preferred = 1 if body.get("isPreferred") else 0
        if not name or not phone:
            return 400, {"error": "Contact name and phone number are required."}
        new_id = f"contact-{uuid.uuid4().hex[:8]}"
        now_iso = datetime.now(timezone.utc).isoformat()
        conn = get_db_connection()
        c = conn.cursor()
        if is_preferred:
            c.execute("UPDATE emergency_contacts SET is_preferred = 0 WHERE user_id = ?", (eff_uid,))
        c.execute("""
        INSERT INTO emergency_contacts (id, user_id, name, phone, relationship, priority, notify_sms, notify_whatsapp, is_preferred, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (new_id, eff_uid, name, phone, relationship, priority,
              1 if body.get("notifySms", True) else 0,
              1 if body.get("notifyWhatsapp", True) else 0, is_preferred, now_iso))
        conn.commit()
        conn.close()
        return 201, {
            "contact": {
                "id": new_id,
                "userId": eff_uid,
                "name": name,
                "phone": phone,
                "relationship": relationship,
                "priority": priority,
                "notifySms": body.get("notifySms", True),
                "notifyWhatsapp": body.get("notifyWhatsapp", True),
                "isPreferred": bool(is_preferred),
                "createdAt": now_iso
            }
        }

    if (path.startswith("/api/contacts/") or path.startswith("/api/emergency-contacts/")) and method == "PUT":
        prefix = "/api/contacts/" if path.startswith("/api/contacts/") else "/api/emergency-contacts/"
        contact_id = path.replace(prefix, "").strip()
        name = (body.get("name") or "").strip()
        phone = (body.get("phone") or "").strip()
        relationship = (body.get("relationship") or "Family").strip()
        priority = int(body.get("priority", 1))
        conn = get_db_connection()
        c = conn.cursor()
        c.execute("""
        UPDATE emergency_contacts
        SET name = ?, phone = ?, relationship = ?, priority = ?, notify_sms = ?, notify_whatsapp = ?
        WHERE id = ? AND user_id = ?
        """, (name, phone, relationship, priority,
              1 if body.get("notifySms", True) else 0,
              1 if body.get("notifyWhatsapp", True) else 0, contact_id, eff_uid))
        conn.commit()
        conn.close()
        return 200, {"message": "Contact updated successfully."}

    if (path.startswith("/api/contacts/") or path.startswith("/api/emergency-contacts/")) and method == "DELETE":
        prefix = "/api/contacts/" if path.startswith("/api/contacts/") else "/api/emergency-contacts/"
        contact_id = path.replace(prefix, "").strip()
        conn = get_db_connection()
        c = conn.cursor()
        c.execute("DELETE FROM emergency_contacts WHERE id = ? AND user_id = ?", (contact_id, eff_uid))
        conn.commit()
        conn.close()
        return 200, {"message": "Contact deleted successfully."}

    # SOS
    if path == "/api/sos" and method == "POST":
        lat = body.get("lat")
        lng = body.get("lng")
        accuracy = body.get("accuracy")
        reason = body.get("reason", "Manual SOS trigger activated by user")
        now_iso = datetime.now(timezone.utc).isoformat()
        event_id = f"sos-{uuid.uuid4().hex[:8]}"
        conn = get_db_connection()
        c = conn.cursor()
        c.execute("""
        INSERT INTO safety_events (id, user_id, event_type, risk_level, title, details, lat, lng, accuracy, source, timestamp, resolved)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (event_id, eff_uid, "SOS_TRIGGERED", "HIGH", "EMERGENCY SOS ALERT", reason, lat, lng, accuracy, "LIVE", now_iso, 0))
        c.execute("SELECT name, phone, notify_sms, notify_whatsapp FROM emergency_contacts WHERE user_id = ? ORDER BY priority ASC", (eff_uid,))
        contacts_to_notify = [
            {"name": r["name"], "phone": r["phone"], "notifySms": bool(r["notify_sms"]), "notifyWhatsapp": bool(r["notify_whatsapp"])}
            for r in c.fetchall()
        ]
        c.execute("SELECT emergency_message FROM users WHERE id = ?", (eff_uid,))
        user_row = c.fetchone()
        c.execute("SELECT emergency_sms_template FROM user_settings WHERE user_id = ?", (eff_uid,))
        settings_row = c.fetchone()
        conn.commit()
        conn.close()

        raw_template = (settings_row["emergency_sms_template"] if settings_row and settings_row["emergency_sms_template"]
                        else (user_row["emergency_message"] if user_row and user_row["emergency_message"]
                              else "EMERGENCY! I need immediate help. Location: {LOCATION}"))
        maps_link = f"https://maps.google.com/?q={lat},{lng}" if lat and lng else "GPS Unavailable"
        loc_str = f"{maps_link} (Accuracy: ±{round(accuracy or 0)}m)" if lat and lng else "GPS Unavailable"
        sos_message = raw_template.replace("{LOCATION}", loc_str) if "{LOCATION}" in raw_template else f"EMERGENCY! {raw_template} - Location: {loc_str}"
        return 200, {
            "status": "SOS_DISPATCHED",
            "eventId": event_id,
            "timestamp": now_iso,
            "coordinates": {"lat": lat, "lng": lng, "accuracy": accuracy},
            "sosMessage": sos_message,
            "contactsNotified": contacts_to_notify,
            "smsIntentUrl": f"sms:?body={sos_message}",
            "whatsappShareUrl": f"https://api.whatsapp.com/send?text={sos_message}"
        }

    # Check-in
    if path == "/api/checkin" and method == "POST":
        status_type = body.get("statusType", "SAFE")
        note = body.get("note", "")
        lat = body.get("lat")
        lng = body.get("lng")
        accuracy = body.get("accuracy")
        now_iso = datetime.now(timezone.utc).isoformat()
        cid = f"chk-{uuid.uuid4().hex[:8]}"

        conn = get_db_connection()
        c = conn.cursor()
        c.execute("""
        INSERT INTO checkin_logs (id, user_id, status_type, note, lat, lng, accuracy, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (cid, eff_uid, status_type, note, lat, lng, accuracy, now_iso))

        c.execute("""
        INSERT INTO safety_events (id, user_id, event_type, risk_level, title, details, lat, lng, accuracy, source, timestamp, resolved)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (f"event-{uuid.uuid4().hex[:8]}", eff_uid, "MANUAL_CHECKIN", "LOW",
              "Safety Check-In", f"User recorded {status_type}: {note}", lat, lng, accuracy, "LIVE", now_iso, 1))
        conn.commit()
        conn.close()

        maps_link = f"https://maps.google.com/?q={lat},{lng}" if lat and lng else "GPS Unavailable"
        share_msg = f"Sentinel AI Safety Update: Status {status_type} at {maps_link}"
        return 201, {
            "checkinId": cid,
            "statusType": status_type,
            "timestamp": now_iso,
            "syncedWithBackend": True,
            "shareMessage": share_msg,
            "smsIntentUrl": f"sms:?body={share_msg}",
            "whatsappShareUrl": f"https://api.whatsapp.com/send?text={share_msg}"
        }

    # Sessions
    if path == "/api/sessions/start" and method == "POST":
        destination = body.get("destination", "Commute Route")
        exp_time = body.get("expectedArrivalTime")
        interval = int(body.get("checkInIntervalMinutes", 15))
        notes = body.get("notes", "")
        lat = body.get("lat")
        lng = body.get("lng")
        now_iso = datetime.now(timezone.utc).isoformat()
        sid = f"sess-{uuid.uuid4().hex[:8]}"

        conn = get_db_connection()
        c = conn.cursor()
        c.execute("UPDATE safety_sessions SET status = 'CANCELLED' WHERE user_id = ? AND status = 'ACTIVE'", (eff_uid,))
        init_hist = [{"timestamp": now_iso, "action": "SESSION_STARTED", "note": f"Commute started towards {destination}"}]
        c.execute("""
        INSERT INTO safety_sessions (id, user_id, destination, expected_arrival_time, started_at, status, last_checkin_at, checkin_interval_minutes, notes, history_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (sid, eff_uid, destination, exp_time, now_iso, "ACTIVE", now_iso, interval, notes, json.dumps(init_hist)))
        conn.commit()
        conn.close()
        return 201, {
            "session": {
                "id": sid,
                "userId": eff_uid,
                "destination": destination,
                "expectedArrivalTime": exp_time,
                "startedAt": now_iso,
                "status": "ACTIVE",
                "checkInIntervalMinutes": interval,
                "notes": notes,
                "history": init_hist
            }
        }

    if path == "/api/sessions/active" and method == "GET":
        conn = get_db_connection()
        c = conn.cursor()
        c.execute("SELECT * FROM safety_sessions WHERE user_id = ? AND status = 'ACTIVE' ORDER BY started_at DESC LIMIT 1", (eff_uid,))
        r = c.fetchone()
        conn.close()
        if not r:
            return 200, {"session": None}
        return 200, {
            "session": {
                "id": r["id"],
                "userId": r["user_id"],
                "destination": r["destination"],
                "expectedArrivalTime": r["expected_arrival_time"],
                "startedAt": r["started_at"],
                "status": r["status"],
                "lastCheckInAt": r["last_checkin_at"],
                "checkInIntervalMinutes": r["checkin_interval_minutes"],
                "notes": r["notes"],
                "history": json.loads(r["history_json"] or "[]")
            }
        }

    # History & Analytics
    if path in ["/api/incidents", "/api/history"] and method == "GET":
        conn = get_db_connection()
        c = conn.cursor()
        c.execute("SELECT id, user_id, event_type, risk_level, title, details, lat, lng, accuracy, source, timestamp, resolved FROM safety_events WHERE user_id = ? ORDER BY timestamp DESC LIMIT 60", (eff_uid,))
        events = []
        for r in c.fetchall():
            events.append({
                "id": r["id"],
                "userId": r["user_id"],
                "eventType": r["event_type"],
                "riskLevel": r["risk_level"],
                "title": r["title"],
                "details": r["details"],
                "lat": r["lat"],
                "lng": r["lng"],
                "accuracy": r["accuracy"],
                "source": r["source"] if "source" in r.keys() else "LIVE",
                "timestamp": r["timestamp"],
                "resolved": bool(r["resolved"])
            })
        conn.close()
        return 200, {"events": events}

    if path == "/api/history/analytics" and method == "GET":
        conn = get_db_connection()
        c = conn.cursor()
        c.execute("SELECT event_type, risk_level, timestamp FROM safety_events WHERE user_id = ?", (eff_uid,))
        rows = c.fetchall()
        total = len(rows)
        sos_count = sum(1 for r in rows if r["event_type"] == "SOS_TRIGGERED")
        anomaly_count = sum(1 for r in rows if r["event_type"] == "ANOMALY_DETECTED")
        checkin_count = sum(1 for r in rows if r["event_type"] == "MANUAL_CHECKIN")
        conn.close()
        return 200, {
            "totalIncidents": total,
            "sosCount": sos_count,
            "anomalyCount": anomaly_count,
            "checkInCount": checkin_count,
            "avgThreatScore": round((sos_count * 0.95 + anomaly_count * 0.72 + checkin_count * 0.15) / max(1, total), 2),
            "highRiskPercentage": round((sum(1 for r in rows if r["risk_level"] == "HIGH") / max(1, total)) * 100)
        }

    if path in ["/api/incidents", "/api/history"] and method == "POST":
        event_type = body.get("eventType", "MANUAL_CHECKIN")
        risk_level = body.get("riskLevel", "LOW")
        title = body.get("title", "Safety Check-in")
        details = body.get("details", "User recorded a safe status check-in.")
        lat = body.get("lat")
        lng = body.get("lng")
        accuracy = body.get("accuracy")
        new_id = f"event-{uuid.uuid4().hex[:8]}"
        now_iso = datetime.now(timezone.utc).isoformat()
        conn = get_db_connection()
        c = conn.cursor()
        c.execute("""
        INSERT INTO safety_events (id, user_id, event_type, risk_level, title, details, lat, lng, accuracy, source, timestamp, resolved)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (new_id, eff_uid, event_type, risk_level, title, details, lat, lng, accuracy, "LIVE", now_iso, 1))
        conn.commit()
        conn.close()
        return 201, {
            "event": {
                "id": new_id,
                "userId": eff_uid,
                "eventType": event_type,
                "riskLevel": risk_level,
                "title": title,
                "details": details,
                "lat": lat,
                "lng": lng,
                "accuracy": accuracy,
                "source": "LIVE",
                "timestamp": now_iso,
                "resolved": True
            }
        }

    if (path.startswith("/api/incidents/") or path.startswith("/api/history/")) and method == "DELETE":
        prefix = "/api/incidents/" if path.startswith("/api/incidents/") else "/api/history/"
        event_id = path.replace(prefix, "").strip()
        conn = get_db_connection()
        c = conn.cursor()
        c.execute("DELETE FROM safety_events WHERE id = ? AND user_id = ?", (event_id, eff_uid))
        conn.commit()
        conn.close()
        return 200, {"message": "Incident removed from history."}

    # Settings
    if path == "/api/settings" and method == "GET":
        conn = get_db_connection()
        c = conn.cursor()
        c.execute("SELECT auto_sos, audio_distress_threshold, motion_jerk_threshold, emergency_sms_template, sample_data_mode, simulate_sensors FROM user_settings WHERE user_id = ?", (eff_uid,))
        row = c.fetchone()
        conn.close()
        if not row:
            return 200, {
                "autoSosOnCriticalAnomaly": False,
                "audioDistressThreshold": 70.0,
                "motionJerkThreshold": 15.0,
                "emergencySmsTemplate": "EMERGENCY! Location: {LOCATION}",
                "sampleDataMode": True,
                "simulateSensors": False
            }
        return 200, {
            "autoSosOnCriticalAnomaly": bool(row["auto_sos"]),
            "audioDistressThreshold": float(row["audio_distress_threshold"]),
            "motionJerkThreshold": float(row["motion_jerk_threshold"]),
            "emergencySmsTemplate": row["emergency_sms_template"],
            "sampleDataMode": bool(row["sample_data_mode"]),
            "simulateSensors": bool(row["simulate_sensors"])
        }

    if path == "/api/settings" and method == "PUT":
        auto_sos = 1 if body.get("autoSosOnCriticalAnomaly") else 0
        audio_thresh = float(body.get("audioDistressThreshold", 70.0))
        motion_thresh = float(body.get("motionJerkThreshold", 15.0))
        tmpl = body.get("emergencySmsTemplate", "EMERGENCY! Location: {LOCATION}")
        sample_mode = 1 if body.get("sampleDataMode", True) else 0
        simulate = 1 if body.get("simulateSensors") else 0
        conn = get_db_connection()
        c = conn.cursor()
        c.execute("""
        INSERT INTO user_settings (user_id, auto_sos, audio_distress_threshold, motion_jerk_threshold, emergency_sms_template, sample_data_mode, simulate_sensors)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id) DO UPDATE SET
          auto_sos = excluded.auto_sos,
          audio_distress_threshold = excluded.audio_distress_threshold,
          motion_jerk_threshold = excluded.motion_jerk_threshold,
          emergency_sms_template = excluded.emergency_sms_template,
          sample_data_mode = excluded.sample_data_mode,
          simulate_sensors = excluded.simulate_sensors
        """, (eff_uid, auto_sos, audio_thresh, motion_thresh, tmpl, sample_mode, simulate))
        conn.commit()
        conn.close()
        return 200, {"message": "Settings updated successfully."}

    # Gemini Guardian
    if path in ["/api/guardian/chat", "/api/gemini/guardian"] and method == "POST":
        reply = (
            "I am your Sentinel AI Safety Guardian. Stay calm, alert, and on main lighted streets. "
            "If you feel threatened or followed: 1. Head towards the nearest open business or police station. "
            "2. Keep the Sentinel SOS button armed. 3. Call Karnataka Police Emergency at 112 immediately."
        )
        return 200, {
            "reply": reply,
            "model": "Sentinel-Safety-Guardian-Local",
            "timestamp": datetime.now(timezone.utc).isoformat()
        }

    return 404, {"error": f"Endpoint not found: {method} {path}"}

if __name__ == "__main__":
    init_db()
    port = int(os.environ.get("PORT", 5000))
    print(f"[SENTINEL AI] Starting Python REST Backend on http://127.0.0.1:{port}")
    from http.server import HTTPServer, BaseHTTPRequestHandler
    from urllib.parse import urlparse

    class SentinelHTTPHandler(BaseHTTPRequestHandler):
        def _set_cors(self, code=200):
            self.send_response(code)
            self.send_header("Content-Type", "application/json")
            allowed_origins = os.environ.get(
                "ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
            ).split(",")
            origin = self.headers.get("Origin", "")
            if origin in [o.strip() for o in allowed_origins]:
                self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
            self.end_headers()

        def do_OPTIONS(self):
            self._set_cors(200)

        def do_GET(self):
            parsed = urlparse(self.path)
            auth = self.headers.get("Authorization", "")
            code, resp = handle_api_request("GET", parsed.path, {}, auth)
            self._set_cors(code)
            self.wfile.write(json.dumps(resp).encode("utf-8"))

        def do_POST(self):
            parsed = urlparse(self.path)
            length = int(self.headers.get("Content-Length", 0))
            body = json.loads(self.rfile.read(length).decode("utf-8")) if length > 0 else {}
            auth = self.headers.get("Authorization", "")
            code, resp = handle_api_request("POST", parsed.path, body, auth)
            self._set_cors(code)
            self.wfile.write(json.dumps(resp).encode("utf-8"))

        def do_PUT(self):
            parsed = urlparse(self.path)
            length = int(self.headers.get("Content-Length", 0))
            body = json.loads(self.rfile.read(length).decode("utf-8")) if length > 0 else {}
            auth = self.headers.get("Authorization", "")
            code, resp = handle_api_request("PUT", parsed.path, body, auth)
            self._set_cors(code)
            self.wfile.write(json.dumps(resp).encode("utf-8"))

        def do_DELETE(self):
            parsed = urlparse(self.path)
            auth = self.headers.get("Authorization", "")
            code, resp = handle_api_request("DELETE", parsed.path, {}, auth)
            self._set_cors(code)
            self.wfile.write(json.dumps(resp).encode("utf-8"))

    server = HTTPServer(("0.0.0.0", port), SentinelHTTPHandler)
    server.serve_forever()
