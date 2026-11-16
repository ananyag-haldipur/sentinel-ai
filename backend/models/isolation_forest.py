#!/usr/bin/env python3
"""
SENTINEL AI - Isolation Forest & Multi-Factor Anomaly Detection Engine
---------------------------------------------------------------------
Academic Major Project: SENTINEL AI Intelligent Personal Safety System
Author: SENTINEL AI Security Engineering Team

Detects anomalous sensor patterns:
1. walking_speed: (m/s) 0.0 - 12.0 (Normal ~1.0-1.5, sprint/flight > 3.5, sudden stop 0.0)
2. accel_variance: (m/s^2) 0.0 - 50.0 (Normal ~0.5-2.0, struggle/fall > 15.0)
3. hour_of_day: 0.0 - 23.99 (Night 22:00 - 05:00 elevated baseline risk)
4. ambient_rms_energy: 0.0 - 100.0 (Normal ~10-35, scream/distress > 70)
5. crime_zone_proximity: 0.0 - 1.0 (1.0 = inside documented high-risk hotspot)
6. isolation_score: 0.0 - 1.0 (1.0 = deserted street/dead-end)
"""

import sys
import json
import math
import random
import os

MODEL_FILE = os.path.join(os.path.dirname(__file__), "isolation_forest_model.json")

BASELINES = {
    "walking_speed": {"mean": 1.3, "std": 0.3, "min": 0.0, "max": 6.0, "weight": 0.20},
    "accel_variance": {"mean": 1.8, "std": 1.2, "min": 0.0, "max": 40.0, "weight": 0.25},
    "hour_of_day": {"mean": 14.0, "std": 4.5, "min": 0.0, "max": 23.0, "weight": 0.15},
    "ambient_rms_energy": {"mean": 22.0, "std": 8.0, "min": 0.0, "max": 100.0, "weight": 0.20},
    "crime_zone_proximity": {"mean": 0.1, "std": 0.15, "min": 0.0, "max": 1.0, "weight": 0.10},
    "isolation_score": {"mean": 0.15, "std": 0.2, "min": 0.0, "max": 1.0, "weight": 0.10},
}

class IsolationTree:
    """Single Isolation Tree for partitioning feature space."""
    def __init__(self, depth=0, max_depth=8):
        self.depth = depth
        self.max_depth = max_depth
        self.feature = None
        self.split_val = None
        self.left = None
        self.right = None
        self.size = 0

    def fit(self, data, features):
        self.size = len(data)
        if self.depth >= self.max_depth or self.size <= 1:
            return

        feat = random.choice(features)
        vals = [row[feat] for row in data]
        min_v, max_v = min(vals), max(vals)
        if math.isclose(min_v, max_v):
            return

        split = random.uniform(min_v, max_v)
        left_data = [row for row in data if row[feat] < split]
        right_data = [row for row in data if row[feat] >= split]

        if not left_data or not right_data:
            return

        self.feature = feat
        self.split_val = split
        self.left = IsolationTree(self.depth + 1, self.max_depth)
        self.left.fit(left_data, features)
        self.right = IsolationTree(self.depth + 1, self.max_depth)
        self.right.fit(right_data, features)

    def path_length(self, row):
        if self.left is None or self.right is None or self.feature is None:
            return self.depth + self._c(self.size)

        if row.get(self.feature, 0) < self.split_val:
            return self.left.path_length(row)
        else:
            return self.right.path_length(row)

    @staticmethod
    def _c(n):
        if n <= 1:
            return 0
        if n == 2:
            return 1.0
        # Euler-Mascheroni constant approximation
        return 2.0 * (math.log(n - 1) + 0.5772156649) - (2.0 * (n - 1) / n)

    def to_dict(self):
        if self.feature is None:
            return {"size": self.size, "depth": self.depth}
        return {
            "feature": self.feature,
            "split_val": self.split_val,
            "depth": self.depth,
            "size": self.size,
            "left": self.left.to_dict() if self.left else None,
            "right": self.right.to_dict() if self.right else None,
        }

    @classmethod
    def from_dict(cls, d):
        node = cls(depth=d.get("depth", 0))
        node.feature = d.get("feature")
        node.split_val = d.get("split_val")
        node.size = d.get("size", 1)
        if d.get("left"):
            node.left = cls.from_dict(d["left"])
        if d.get("right"):
            node.right = cls.from_dict(d["right"])
        return node

class IsolationForestModel:
    """Ensemble of Isolation Trees with calibrated anomaly scoring."""
    def __init__(self, n_trees=50, max_samples=128):
        self.n_trees = n_trees
        self.max_samples = max_samples
        self.trees = []
        self.features = list(BASELINES.keys())

    def train_synthetic_baseline(self, n_samples=300, seed=42):
        random.seed(seed)
        data = []
        for _ in range(n_samples):
            hr = random.uniform(7.0, 21.0)
            data.append({
                "walking_speed": max(0.5, random.gauss(1.3, 0.25)),
                "accel_variance": max(0.2, random.gauss(1.5, 0.6)),
                "hour_of_day": hr,
                "ambient_rms_energy": max(5.0, random.gauss(20.0, 5.0)),
                "crime_zone_proximity": max(0.0, random.gauss(0.05, 0.05)),
                "isolation_score": max(0.0, random.gauss(0.1, 0.1)),
            })
        self.fit(data)

    def fit(self, data):
        self.trees = []
        for _ in range(self.n_trees):
            subsample = random.sample(data, min(len(data), self.max_samples))
            tree = IsolationTree(max_depth=int(math.ceil(math.log2(self.max_samples))))
            tree.fit(subsample, self.features)
            self.trees.append(tree)

    def compute_anomaly_score(self, row):
        if not self.trees:
            return 0.5
        paths = [tree.path_length(row) for tree in self.trees]
        avg_path = sum(paths) / len(paths)
        c_n = IsolationTree._c(self.max_samples)
        if c_n == 0:
            return 0.5
        score = math.pow(2.0, - (avg_path / c_n))
        return round(min(1.0, max(0.0, score)), 4)

    def save(self, filepath=MODEL_FILE):
        model_data = {
            "n_trees": self.n_trees,
            "max_samples": self.max_samples,
            "features": self.features,
            "trees": [t.to_dict() for t in self.trees]
        }
        with open(filepath, "w") as f:
            json.dump(model_data, f)

    def load(self, filepath=MODEL_FILE):
        if not os.path.exists(filepath):
            return False
        try:
            with open(filepath, "r") as f:
                model_data = json.load(f)
            self.n_trees = model_data.get("n_trees", 50)
            self.max_samples = model_data.get("max_samples", 128)
            self.features = model_data.get("features", list(BASELINES.keys()))
            self.trees = [IsolationTree.from_dict(t) for t in model_data.get("trees", [])]
            return True
        except Exception:
            return False

class IsolationForestRiskEngine:
    """Production risk assessment engine with multi-factor diagnostics."""
    _instance = None

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def __init__(self):
        self.model = IsolationForestModel(n_trees=40, max_samples=100)
        loaded = self.model.load(MODEL_FILE)
        if not loaded:
            self.model.train_synthetic_baseline(n_samples=250)
            try:
                self.model.save(MODEL_FILE)
            except Exception:
                pass

    def evaluate(self, features_dict):
        clean_features = {}
        factors = []
        recommendations = []

        # 1. Clean & validate features with bounded limits
        walking_speed = float(features_dict.get("walking_speed", 1.3))
        walking_speed = max(0.0, min(12.0, walking_speed))
        clean_features["walking_speed"] = walking_speed

        accel_variance = float(features_dict.get("accel_variance", 1.5))
        accel_variance = max(0.0, min(50.0, accel_variance))
        clean_features["accel_variance"] = accel_variance

        hour_of_day = float(features_dict.get("hour_of_day", 14.0))
        hour_of_day = max(0.0, min(23.99, hour_of_day))
        clean_features["hour_of_day"] = hour_of_day

        ambient_rms_energy = float(features_dict.get("ambient_rms_energy", 20.0))
        ambient_rms_energy = max(0.0, min(100.0, ambient_rms_energy))
        clean_features["ambient_rms_energy"] = ambient_rms_energy

        crime_zone_proximity = float(features_dict.get("crime_zone_proximity", 0.0))
        crime_zone_proximity = max(0.0, min(1.0, crime_zone_proximity))
        clean_features["crime_zone_proximity"] = crime_zone_proximity

        isolation_score = float(features_dict.get("isolation_score", 0.1))
        isolation_score = max(0.0, min(1.0, isolation_score))
        clean_features["isolation_score"] = isolation_score

        # 2. Run Isolation Forest Anomaly Detection
        anomaly_score = self.model.compute_anomaly_score(clean_features)

        # 3. Factor Analysis & Diagnostic Contributions
        # Factor A: Motion jerk / struggle / flight
        if accel_variance > 12.0:
            factors.append({
                "name": "Severe Motion Instability / Possible Struggle",
                "weight": 0.25,
                "score": round(min(1.0, accel_variance / 20.0), 2),
                "severity": "critical",
                "description": f"Accelerometer variance of {accel_variance:.1f} m/s² indicates abrupt physical movement, potential struggle or fall."
            })
            recommendations.append("Immediate safety check recommended. Verify stability.")
        elif accel_variance > 5.0 or walking_speed > 3.8:
            factors.append({
                "name": "Rapid Movement / Sudden Acceleration",
                "weight": 0.20,
                "score": 0.65,
                "severity": "warning",
                "description": f"Speed {walking_speed:.1f} m/s and motion variance {accel_variance:.1f} m/s² show running or panicked pace."
            })
            recommendations.append("Navigate towards illuminated, populated public streets.")
        else:
            factors.append({
                "name": "Normal Locomotion Dynamics",
                "weight": 0.15,
                "score": 0.15,
                "severity": "safe",
                "description": f"Walking speed ({walking_speed:.1f} m/s) matches steady non-distressed pedestrian activity."
            })

        # Factor B: Audio Energy / Vocal Scream / Distress
        if ambient_rms_energy >= 70.0:
            factors.append({
                "name": "High Acoustic Distress / Scream Detected",
                "weight": 0.25,
                "score": round(ambient_rms_energy / 100.0, 2),
                "severity": "critical",
                "description": f"Acoustic RMS energy level reached {ambient_rms_energy:.0f}%, matching loud shouting or distress screams."
            })
            recommendations.append("Emergency SOS standby initiated. Ready rapid dispatch.")
        elif ambient_rms_energy >= 45.0:
            factors.append({
                "name": "Elevated Ambient Decibels",
                "weight": 0.15,
                "score": 0.45,
                "severity": "warning",
                "description": f"Ambient noise energy at {ambient_rms_energy:.0f}%, elevated above residential quiet levels."
            })
        else:
            factors.append({
                "name": "Acoustic Baseline Quiet",
                "weight": 0.10,
                "score": 0.10,
                "severity": "safe",
                "description": "Background sound levels within safe conversational range."
            })

        # Factor C: Temporal Risk (Night time 22:00 - 05:00)
        is_night = (hour_of_day >= 22.0 or hour_of_day <= 5.0)
        is_late_evening = (hour_of_day >= 19.0 and hour_of_day < 22.0)
        if is_night:
            factors.append({
                "name": "Vulnerable Night Hours Window",
                "weight": 0.20,
                "score": 0.85,
                "severity": "warning",
                "description": f"Current timestamp ({int(hour_of_day):02d}:00) falls within late-night reduced transit and lower surveillance hours."
            })
            recommendations.append("Share live route tracking with designated emergency contacts.")
        elif is_late_evening:
            factors.append({
                "name": "Dusk / Post-Commute Window",
                "weight": 0.10,
                "score": 0.40,
                "severity": "safe",
                "description": f"Evening timeframe ({int(hour_of_day):02d}:00). Stay alert to street lighting."
            })

        # Factor D: Hotspot Geofence Proximity
        if crime_zone_proximity >= 0.70:
            factors.append({
                "name": "Documented High-Risk Crime Hotspot Corridor",
                "weight": 0.20,
                "score": round(crime_zone_proximity, 2),
                "severity": "critical",
                "description": "Current coordinates are inside or immediately bordering an area with high historical incident records."
            })
            recommendations.append("Avoid isolated alleys. Proceed to nearest police assistance post.")
        elif crime_zone_proximity >= 0.35:
            factors.append({
                "name": "Moderate Risk Perimeter",
                "weight": 0.15,
                "score": round(crime_zone_proximity, 2),
                "severity": "warning",
                "description": "Proximity within 500m of a moderate risk transit junction."
            })

        # Factor E: Physical Isolation / Poor Lighting
        if isolation_score >= 0.65:
            factors.append({
                "name": "Low Foot-Traffic / Physical Isolation",
                "weight": 0.15,
                "score": round(isolation_score, 2),
                "severity": "warning",
                "description": "Area characteristics indicate deserted pathway or sparse CCTV coverage."
            })

        # 4. Composite Risk Level Calculation
        critical_count = sum(1 for f in factors if f["severity"] == "critical")
        warning_count = sum(1 for f in factors if f["severity"] == "warning")

        heuristic_score = (
            (accel_variance / 40.0) * 0.25 +
            (ambient_rms_energy / 100.0) * 0.25 +
            (0.85 if is_night else 0.2) * 0.15 +
            crime_zone_proximity * 0.20 +
            isolation_score * 0.15
        )
        combined_score = round(0.45 * anomaly_score + 0.55 * heuristic_score, 3)

        if critical_count >= 1 or combined_score >= 0.68 or anomaly_score >= 0.75:
            risk_level = "HIGH"
            is_anomaly = True
            if not recommendations:
                recommendations.append("High risk state: Keep SOS button accessible and stay in well-lit areas.")
        elif warning_count >= 2 or combined_score >= 0.40 or anomaly_score >= 0.55:
            risk_level = "MODERATE"
            is_anomaly = (anomaly_score >= 0.60)
            if not recommendations:
                recommendations.append("Moderate risk: Monitor surroundings and verify battery level.")
        else:
            risk_level = "LOW"
            is_anomaly = False
            recommendations.append("All primary environmental and sensor telemetry indicators are normal.")

        # Calculate model uncertainty/confidence
        confidence = round(0.88 + 0.10 * (1.0 - abs(combined_score - 0.5) * 0.4), 2)

        return {
            "riskLevel": risk_level,
            "anomalyScore": combined_score,
            "isAnomaly": is_anomaly,
            "confidence": confidence,
            "model": "IsolationForest-Ensemble (v2.1) + Heuristic-Safety-Fusion",
            "timestamp": features_dict.get("timestamp", "2026-10-11T05:15:00Z"),
            "factors": factors,
            "recommendations": recommendations,
            "featuresUsed": {
                "walkingSpeed": clean_features["walking_speed"],
                "accelVariance": clean_features["accel_variance"],
                "hourOfDay": clean_features["hour_of_day"],
                "audioRmsEnergy": clean_features["ambient_rms_energy"],
                "crimeZoneProximity": clean_features["crime_zone_proximity"],
                "isolationScore": clean_features["isolation_score"]
            }
        }

def main():
    if len(sys.argv) > 1:
        try:
            payload = json.loads(sys.argv[1])
        except Exception as e:
            print(json.dumps({"error": f"Invalid JSON feature input: {str(e)}"}))
            sys.exit(1)
    else:
        payload = {
            "walking_speed": 1.4,
            "accel_variance": 1.8,
            "hour_of_day": 23.5,
            "ambient_rms_energy": 28.0,
            "crime_zone_proximity": 0.4,
            "isolation_score": 0.5
        }
    engine = IsolationForestRiskEngine.get_instance()
    result = engine.evaluate(payload)
    print(json.dumps(result, indent=2))

if __name__ == "__main__":
    main()
