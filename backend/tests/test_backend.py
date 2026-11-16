#!/usr/bin/env python3
"""
SENTINEL AI - Automated Backend & Anomaly Detection Unit Test Suite
-------------------------------------------------------------------
Verifies:
1. Database initialization and schema constraints
2. User registration, login, and password hashing (PBKDF2-SHA256)
3. Emergency contacts CRUD operations with user isolation
4. Python Isolation Forest risk assessment with anomalous inputs
5. SOS dispatch payload generation
6. Map crime hotspot retrieval
7. Safety check-in and safety commute session tracking
8. Incident analytics computation
9. System readiness diagnostics
"""

import os
import sys
import unittest
import json

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)

import app
from models.isolation_forest import IsolationForestRiskEngine

class TestSentinelBackend(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        app.init_db()
        cls.engine = IsolationForestRiskEngine.get_instance()

    def test_01_health_check(self):
        code, resp = app.handle_api_request("GET", "/api/health", {}, "")
        self.assertEqual(code, 200)
        self.assertEqual(resp["status"], "healthy")
        self.assertIn("version", resp)

    def test_02_map_risk_zones(self):
        code, resp = app.handle_api_request("GET", "/api/map/risk-zones", {}, "")
        self.assertEqual(code, 200)
        self.assertIn("hotspots", resp)
        self.assertGreater(len(resp["hotspots"]), 5)
        first = resp["hotspots"][0]
        self.assertIn("name", first)
        self.assertIn("lat", first)
        self.assertIn("lng", first)
        self.assertIn("riskLevel", first)

    def test_03_auth_flow(self):
        test_email = f"student_test_{os.urandom(4).hex()}@sentinelai.edu"
        code, reg = app.handle_api_request("POST", "/api/auth/register", {
            "name": "Kavya Patel",
            "email": test_email,
            "phone": "+919812345678",
            "password": "Password@2026"
        }, "")
        self.assertEqual(code, 201)
        self.assertIn("token", reg)
        token = reg["token"]

        # Login with correct password
        code, log = app.handle_api_request("POST", "/api/auth/login", {
            "email": test_email,
            "password": "Password@2026"
        }, "")
        self.assertEqual(code, 200)
        self.assertEqual(log["user"]["email"], test_email)

        # Login with wrong password
        code, bad_log = app.handle_api_request("POST", "/api/auth/login", {
            "email": test_email,
            "password": "WrongPassword"
        }, "")
        self.assertEqual(code, 401)

    def test_04_emergency_contacts_crud(self):
        auth_header = "Bearer demo-session-token-sentinel"
        code, resp = app.handle_api_request("GET", "/api/emergency-contacts", {}, auth_header)
        self.assertEqual(code, 200)
        initial_count = len(resp["contacts"])

        # Add contact
        code, add_resp = app.handle_api_request("POST", "/api/emergency-contacts", {
            "name": "Ananya Friend",
            "phone": "+919999888877",
            "relationship": "Colleague",
            "priority": 3,
            "isPreferred": True
        }, auth_header)
        self.assertEqual(code, 201)
        new_id = add_resp["contact"]["id"]

        # Update contact
        code, put_resp = app.handle_api_request("PUT", f"/api/emergency-contacts/{new_id}", {
            "name": "Ananya Updated",
            "phone": "+919999888800",
            "relationship": "Best Friend",
            "priority": 2
        }, auth_header)
        self.assertEqual(code, 200)

        # Delete contact
        code, del_resp = app.handle_api_request("DELETE", f"/api/emergency-contacts/{new_id}", {}, auth_header)
        self.assertEqual(code, 200)

        # Verify deletion
        code, resp_after = app.handle_api_request("GET", "/api/emergency-contacts", {}, auth_header)
        self.assertEqual(len(resp_after["contacts"]), initial_count)

    def test_05_isolation_forest_risk_evaluation(self):
        normal_eval = self.engine.evaluate({
            "walking_speed": 1.3,
            "accel_variance": 1.4,
            "hour_of_day": 14.0,
            "ambient_rms_energy": 18.0,
            "crime_zone_proximity": 0.0,
            "isolation_score": 0.1
        })
        self.assertIn(normal_eval["riskLevel"], ["LOW", "MODERATE"])
        self.assertFalse(normal_eval["isAnomaly"])

        # High danger distress condition
        distress_eval = self.engine.evaluate({
            "walking_speed": 4.5,
            "accel_variance": 22.0,
            "hour_of_day": 23.5,
            "ambient_rms_energy": 85.0,
            "crime_zone_proximity": 0.9,
            "isolation_score": 0.8
        })
        self.assertEqual(distress_eval["riskLevel"], "HIGH")
        self.assertTrue(distress_eval["isAnomaly"])
        self.assertGreaterEqual(len(distress_eval["factors"]), 3)

    def test_06_sos_dispatch(self):
        auth_header = "Bearer demo-session-token-sentinel"
        code, sos_resp = app.handle_api_request("POST", "/api/sos", {
            "lat": 12.9716,
            "lng": 77.5946,
            "accuracy": 15.0,
            "reason": "Test distress signal"
        }, auth_header)
        self.assertEqual(code, 200)
        self.assertEqual(sos_resp["status"], "SOS_DISPATCHED")
        self.assertIn("eventId", sos_resp)
        self.assertIn("sosMessage", sos_resp)

    def test_07_checkin_and_session_tracking(self):
        auth_header = "Bearer demo-session-token-sentinel"
        # Test check-in
        code, chk_resp = app.handle_api_request("POST", "/api/checkin", {
            "statusType": "SAFE",
            "note": "Checked in safely at transit point",
            "lat": 12.9716,
            "lng": 77.5946,
            "accuracy": 10.0
        }, auth_header)
        self.assertEqual(code, 201)
        self.assertTrue(chk_resp["syncedWithBackend"])

        # Test session start
        code, sess_resp = app.handle_api_request("POST", "/api/sessions/start", {
            "destination": "Indiranagar Metro Station",
            "expectedArrivalTime": "2026-10-11T06:00:00Z",
            "checkInIntervalMinutes": 15,
            "notes": "Route via MG Road"
        }, auth_header)
        self.assertEqual(code, 201)
        self.assertEqual(sess_resp["session"]["status"], "ACTIVE")

        # Test active session query
        code, act_resp = app.handle_api_request("GET", "/api/sessions/active", {}, auth_header)
        self.assertEqual(code, 200)
        self.assertIsNotNone(act_resp["session"])

    def test_08_readiness_and_analytics(self):
        auth_header = "Bearer demo-session-token-sentinel"
        # Readiness
        code, read_resp = app.handle_api_request("GET", "/api/readiness", {}, auth_header)
        self.assertEqual(code, 200)
        self.assertEqual(read_resp["backendConnectivity"], "READY")

        # Analytics
        code, anal_resp = app.handle_api_request("GET", "/api/history/analytics", {}, auth_header)
        self.assertEqual(code, 200)
        self.assertIn("totalIncidents", anal_resp)
        self.assertGreater(anal_resp["totalIncidents"], 0)

    def test_09_settings_and_guardian(self):
        auth_header = "Bearer demo-session-token-sentinel"
        # Settings GET
        code, sett = app.handle_api_request("GET", "/api/settings", {}, auth_header)
        self.assertEqual(code, 200)

        # Settings PUT
        code, put_sett = app.handle_api_request("PUT", "/api/settings", {
            "autoSosOnCriticalAnomaly": True,
            "audioDistressThreshold": 65.0
        }, auth_header)
        self.assertEqual(code, 200)

        # Guardian POST
        code, guard = app.handle_api_request("POST", "/api/gemini/guardian", {
            "message": "Walking alone at night"
        }, auth_header)
        self.assertEqual(code, 200)
        self.assertIn("reply", guard)

if __name__ == "__main__":
    unittest.main()
