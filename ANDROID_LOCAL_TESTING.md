# Android Local Device & Emulator Testing Guide

This document details how to build, test, and connect the **SENTINEL AI** Android application to the local backend during development, testing, and college major project viva demonstrations.

---

## 1. Prerequisites
- **Android Studio:** Hedgehog (2023.1.1) or newer
- **Android SDK:** API 34 (Android 14) and Build-Tools 34.0.0
- **Java Development Kit (JDK):** JDK 17 (bundled with Android Studio)
- **Node.js:** v20.x or v22.x running the Sentinel AI backend on port 3000

---

## 2. Opening the Project in Android Studio
1. Launch **Android Studio**.
2. Click **File > Open...**
3. Select the `android` folder within this repository:
   ```
   path/to/sentinel_work/android
   ```
4. Let Gradle sync project dependencies automatically (uses Gradle 8.5 and Android Gradle Plugin 8.2.2).

---

## 3. Connecting to the Backend

### Scenario A: Official Android Studio Emulator
The Android Studio Emulator runs behind an internal virtual router:
- **`10.0.2.2`** maps to the host machine's loopback interface (`127.0.0.1`).
- The default backend address configured in `strings.xml` is:
  ```xml
  <string name="backend_base_url">http://192.168.43.235:3000</string>
  ```
- Simply start the Node server on your computer:
  ```bash
  npm run dev
  ```
- Launch the app in the emulator. It will connect immediately to `http://10.0.2.2:3000`.

### Scenario B: Physical Android Phone (Over Local Wi-Fi)
When running on a real smartphone:
1. Ensure both your computer and your phone are connected to the **same Wi-Fi network**.
2. Find your computer's local IPv4 address:
   - **Windows:** Open Command Prompt and run `ipconfig`. Look for `IPv4 Address` (e.g. `192.168.1.104`).
   - **macOS / Linux:** Open Terminal and run `ip addr` or `ifconfig` (e.g. `192.168.1.104`).
3. If the app fails to connect or is showing the error screen:
   - Tap **"Set Local PC Wi-Fi IP"**.
   - Enter your computer's IP with port 3000:
     ```
     http://192.168.1.104:3000
     ```
   - Tap **Connect**. The app saves this preference and connects directly.
4. Verify your Windows Firewall allows inbound connections on port 3000.

### Scenario C: Cloud Deployment (Mobile Data / Remote)
If your phone is on cellular data or an external network:
- Tap **"Connect to Cloud URL"** on the connection screen.
- The app connects to the production Cloud Run deployment:
  ```
  https://ais-dev-4plm56bceauo3ihekaka7w-653723268713.asia-east1.run.app
  ```

---

## 4. Building the Debug APK

### Option 1: Using Android Studio
1. In Android Studio, go to the top menu: **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
2. Once the build completes, a notification will appear:
   *`APK(s) generated successfully: locate`*.
3. Click **locate** to find `app-debug.apk`.

### Option 2: Using the Command Line
From the `android` directory:

- **On Windows:**
  ```cmd
  cd android
  gradlew.bat assembleDebug
  ```

- **On macOS / Linux:**
  ```bash
  cd android
  ./gradlew assembleDebug
  ```

The generated APK output is placed at:
```
android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 5. Installing on a Connected Android Phone via ADB
If you have Developer Options and USB Debugging enabled on your phone:
```bash
adb devices
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 6. Native Hardware Features Tested on Device

| Feature | Android API | Behavior on Device |
| :--- | :--- | :--- |
| **Foreground GPS Tracking** | `LocationServices.getFusedLocationProviderClient` | Runs as `LocationService` with `foregroundServiceType="location"`, delivering high accuracy coordinates every 2-4 seconds. Dispatched into React state via `window.onNativeLocationSample`. |
| **Acoustic Decibel Metering** | `AudioRecord` (16kHz Mono PCM) | Evaluates RMS amplitude locally in device RAM. Never records or writes audio files to disk. Dispatched via `window.onNativeAudioSample`. |
| **Motion Jerk Monitoring** | `Sensor.TYPE_ACCELEROMETER` | Measures 3-axis net acceleration vector minus gravity. Spikes $> 15 \text{m/s}^2$ trigger struggle detection. Dispatched via `window.onNativeMotionSample`. |
| **Direct SOS SMS Dispatch** | `SmsManager.sendTextMessage` | Sends SMS directly to emergency numbers if `SEND_SMS` permission is granted. Fallback to native SMS Intent chooser if denied. |
| **Emergency Phone Dialing** | `Intent(Intent.ACTION_DIAL, Uri.parse("tel:..."))` | Pre-fills dialing keypad without requiring dangerous `CALL_PHONE` permission. |
| **Distress Haptics** | `Vibrator` / `VibrationEffect.createWaveform` | Distinct 3-pulse vibration alarm pattern on SOS trigger. |
