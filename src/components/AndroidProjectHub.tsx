import React, { useState } from 'react';
import {
  Smartphone,
  Code,
  FileText,
  Terminal,
  Download,
  Copy,
  Check,
  Layers,
  Cpu,
  Wifi,
  Radio,
  Shield,
} from 'lucide-react';

export const AndroidProjectHub: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<string>('MainActivity.kt');
  const [copied, setCopied] = useState(false);

  const isBridgeConnected = typeof window !== 'undefined' && Boolean((window as any).SentinelAndroidBridge);

  const filesMap: Record<string, { path: string; language: string; content: string }> = {
    'MainActivity.kt': {
      path: 'android/app/src/main/java/com/sentinelai/safety/MainActivity.kt',
      language: 'kotlin',
      content: `package com.sentinelai.safety

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.view.View
import android.webkit.*
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat

class MainActivity : AppCompatActivity() {
    companion object {
        private const val TAG = "SentinelMainActivity"
        private const val PREFS_NAME = "SentinelPrefs"
        private const val KEY_CUSTOM_URL = "custom_backend_url"
    }

    private lateinit var webView: WebView
    private lateinit var progressBar: ProgressBar
    private lateinit var errorLayout: LinearLayout
    private lateinit var errorUrlText: TextView
    private lateinit var btnRetry: Button
    private lateinit var btnUseCloud: Button
    private lateinit var btnCustomIp: Button

    private lateinit var webAppInterface: SentinelWebAppInterface
    private lateinit var motionDetector: MotionDetector
    private lateinit var audioDetector: AudioDistressDetector
    private lateinit var prefs: SharedPreferences

    private val permissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { permissions ->
        val fineLocation = permissions[Manifest.permission.ACCESS_FINE_LOCATION] ?: false
        val recordAudio = permissions[Manifest.permission.RECORD_AUDIO] ?: false

        if (fineLocation && recordAudio) {
            startSafetyServices()
            Toast.makeText(this, "Hardware sensors active for Sentinel Guard.", Toast.LENGTH_SHORT).show()
        } else {
            Toast.makeText(
                this,
                "Location or microphone permission withheld. Operating in standby mode.",
                Toast.LENGTH_LONG
            ).show()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        NotificationHelper.createNotificationChannel(this)

        initViews()
        setupWebView()
        checkAndRequestPermissions()
    }

    private fun initViews() {
        webView = findViewById(R.id.sentinel_webview)
        progressBar = findViewById(R.id.loading_progress)
        errorLayout = findViewById(R.id.error_layout)
        errorUrlText = findViewById(R.id.error_url)
        btnRetry = findViewById(R.id.btn_retry)
        btnUseCloud = findViewById(R.id.btn_use_cloud)
        btnCustomIp = findViewById(R.id.btn_custom_ip)

        btnRetry.setOnClickListener {
            val currentUrl = getActiveBackendUrl()
            errorLayout.visibility = View.GONE
            progressBar.visibility = View.VISIBLE
            webView.loadUrl(currentUrl)
        }

        btnUseCloud.setOnClickListener {
            val cloudUrl = getString(R.string.backend_cloud_url)
            prefs.edit().putString(KEY_CUSTOM_URL, cloudUrl).apply()
            errorLayout.visibility = View.GONE
            progressBar.visibility = View.VISIBLE
            webView.loadUrl(cloudUrl)
        }

        btnCustomIp.setOnClickListener {
            showCustomIpDialog()
        }
    }

    private fun getActiveBackendUrl(): String {
        val saved = prefs.getString(KEY_CUSTOM_URL, null)
        if (!saved.isNullOrEmpty()) return saved
        return getString(R.string.backend_base_url)
    }

    private fun showCustomIpDialog() {
        val input = EditText(this).apply {
            hint = "e.g. http://192.168.1.50:3000"
            setText(getActiveBackendUrl())
            setSingleLine()
        }

        AlertDialog.Builder(this)
            .setTitle("Set Local Backend IP")
            .setMessage("Enter the IP address of your development computer running 'npm run dev' on port 3000:")
            .setView(input)
            .setPositiveButton("Connect") { _, _ ->
                var url = input.text.toString().trim()
                if (!url.startsWith("http://") && !url.startsWith("https://")) {
                    url = "http://$url"
                }
                prefs.edit().putString(KEY_CUSTOM_URL, url).apply()
                errorLayout.visibility = View.GONE
                progressBar.visibility = View.VISIBLE
                webView.loadUrl(url)
            }
            .setNegativeButton("Cancel", null)
            .show()
    }

    private fun setupWebView() {
        val settings: WebSettings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.allowFileAccess = true
        settings.databaseEnabled = true
        settings.mediaPlaybackRequiresUserGesture = false
        settings.setGeolocationEnabled(true)
        settings.cacheMode = WebSettings.LOAD_DEFAULT

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            settings.mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
        }

        webAppInterface = SentinelWebAppInterface(this, webView)
        webView.addJavascriptInterface(webAppInterface, "SentinelAndroidBridge")

        webView.webChromeClient = object : WebChromeClient() {
            override fun onGeolocationPermissionsShowPrompt(
                origin: String,
                callback: GeolocationPermissions.Callback
            ) {
                callback.invoke(origin, true, false)
            }

            override fun onPermissionRequest(request: PermissionRequest) {
                request.grant(request.resources)
            }

            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                if (newProgress >= 100) {
                    progressBar.visibility = View.GONE
                } else if (errorLayout.visibility != View.VISIBLE) {
                    progressBar.visibility = View.VISIBLE
                }
            }
        }

        webView.webViewClient = object : WebViewClient() {
            override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                errorLayout.visibility = View.GONE
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                progressBar.visibility = View.GONE
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                if (request?.isForMainFrame == true) {
                    val failedUrl = request.url.toString()
                    errorUrlText.text = failedUrl
                    errorLayout.visibility = View.VISIBLE
                    progressBar.visibility = View.GONE
                }
            }

            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                val url = request?.url?.toString() ?: return false

                if (url.startsWith("sms:") || url.startsWith("smsto:")) {
                    try {
                        startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)).apply {
                            flags = Intent.FLAG_ACTIVITY_NEW_TASK
                        })
                    } catch (_: Exception) {}
                    return true
                }

                if (url.startsWith("tel:")) {
                    try {
                        startActivity(Intent(Intent.ACTION_DIAL, Uri.parse(url)).apply {
                            flags = Intent.FLAG_ACTIVITY_NEW_TASK
                        })
                    } catch (_: Exception) {}
                    return true
                }

                if (url.contains("whatsapp.com") || url.startsWith("whatsapp:")) {
                    try {
                        startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)).apply {
                            flags = Intent.FLAG_ACTIVITY_NEW_TASK
                        })
                    } catch (_: Exception) {}
                    return true
                }

                return false
            }
        }

        webView.loadUrl(getActiveBackendUrl())
    }

    private fun checkAndRequestPermissions() {
        val permissions = mutableListOf(
            Manifest.permission.ACCESS_FINE_LOCATION,
            Manifest.permission.ACCESS_COARSE_LOCATION,
            Manifest.permission.RECORD_AUDIO,
            Manifest.permission.SEND_SMS
        )
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            permissions.add(Manifest.permission.POST_NOTIFICATIONS)
        }

        val missing = permissions.filter {
            ContextCompat.checkSelfPermission(this, it) != PackageManager.PERMISSION_GRANTED
        }

        if (missing.isNotEmpty()) {
            permissionLauncher.launch(missing.toTypedArray())
        } else {
            startSafetyServices()
        }
    }

    private fun startSafetyServices() {
        val serviceIntent = Intent(this, LocationService::class.java)
        LocationService.locationListener = { location ->
            webAppInterface.dispatchLocationTelemetry(
                location.latitude,
                location.longitude,
                location.accuracy,
                location.speed
            )
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            startForegroundService(serviceIntent)
        } else {
            startService(serviceIntent)
        }

        motionDetector = MotionDetector(this) { jerkMagnitude ->
            webAppInterface.dispatchMotionTelemetry(jerkMagnitude)
        }
        motionDetector.startMonitoring()

        audioDetector = AudioDistressDetector(this) { rmsEnergy, isKeywordDistress ->
            webAppInterface.dispatchAudioTelemetry(rmsEnergy, isKeywordDistress)
        }
        audioDetector.startListening()
    }

    override fun onDestroy() {
        super.onDestroy()
        LocationService.locationListener = null
        if (::motionDetector.isInitialized) motionDetector.stopMonitoring()
        if (::audioDetector.isInitialized) audioDetector.stopListening()
    }
}`,
    },
    'SentinelWebAppInterface.kt': {
      path: 'android/app/src/main/java/com/sentinelai/safety/SentinelWebAppInterface.kt',
      language: 'kotlin',
      content: `package com.sentinelai.safety

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.telephony.SmsManager
import android.util.Log
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.widget.Toast
import org.json.JSONObject
import java.lang.ref.WeakReference

/**
 * Bi-directional JavaScript Bridge between Sentinel AI Webview & Android Native OS
 */
class SentinelWebAppInterface(activity: Activity, private val webView: WebView) {
    private val activityRef = WeakReference(activity)
    private val context: Context get() = activityRef.get()?.applicationContext ?: webView.context

    @JavascriptInterface
    fun triggerNativeSos(latitude: Double, longitude: Double, sosMessage: String, phoneNumbersCsv: String) {
        val phones = phoneNumbersCsv.split(",").map { it.trim() }.filter { it.isNotEmpty() }
        triggerHapticAlert("SOS_ALARM")
        NotificationHelper.triggerDistressNotification(context, sosMessage)

        val act = activityRef.get() ?: return
        act.runOnUiThread {
            try {
                val smsManager = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    context.getSystemService(SmsManager::class.java)
                } else {
                    @Suppress("DEPRECATION")
                    SmsManager.getDefault()
                }

                for (phone in phones) {
                    smsManager.sendTextMessage(phone, null, sosMessage, null, null)
                }
                Toast.makeText(context, "SOS SMS sent directly to \${phones.size} contacts.", Toast.LENGTH_SHORT).show()
            } catch (e: Exception) {
                val smsIntent = Intent(Intent.ACTION_VIEW).apply {
                    data = Uri.parse("sms:" + phones.joinToString(";"))
                    putExtra("sms_body", sosMessage)
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK
                }
                context.startActivity(smsIntent)
            }
        }
    }

    @JavascriptInterface
    fun makeEmergencyCall(phoneNumber: String) {
        try {
            val dialIntent = Intent(Intent.ACTION_DIAL).apply {
                data = Uri.parse("tel:\${phoneNumber.trim()}")
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
            }
            context.startActivity(dialIntent)
        } catch (_: Exception) {}
    }

    @JavascriptInterface
    fun triggerHapticAlert(patternType: String) {
        try {
            val vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                val vm = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
                vm?.defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
            }

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val effect = if (patternType == "SOS_ALARM") {
                    VibrationEffect.createWaveform(longArrayOf(0, 400, 150, 400, 150, 400), -1)
                } else {
                    VibrationEffect.createOneShot(200, VibrationEffect.DEFAULT_AMPLITUDE)
                }
                vibrator?.vibrate(effect)
            }
        } catch (_: Exception) {}
    }

    @JavascriptInterface
    fun isNativeAndroid(): Boolean = true

    @JavascriptInterface
    fun onSessionStateChanged(isActive: Boolean, destination: String) {
        val text = if (isActive) "Active Commute · Heading to $destination" else "Sentinel AI Guard Active · Standby"
        val notif = NotificationHelper.getForegroundServiceNotification(context, text)
        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? android.app.NotificationManager
        manager?.notify(1001, notif)
    }

    fun dispatchLocationTelemetry(latitude: Double, longitude: Double, accuracy: Float, speed: Float) {
        webView.post {
            webView.evaluateJavascript(
                "window.onNativeLocationSample && window.onNativeLocationSample($latitude, $longitude, $accuracy, $speed);",
                null
            )
        }
    }

    fun dispatchMotionTelemetry(magnitude: Float) {
        webView.post {
            webView.evaluateJavascript(
                "window.onNativeMotionSample && window.onNativeMotionSample($magnitude);",
                null
            )
        }
    }

    fun dispatchAudioTelemetry(rmsEnergy: Float, keywordDetected: Boolean) {
        webView.post {
            webView.evaluateJavascript(
                "window.onNativeAudioSample && window.onNativeAudioSample($rmsEnergy, $keywordDetected);",
                null
            )
        }
    }
}`,
    },
    'LocationService.kt': {
      path: 'android/app/src/main/java/com/sentinelai/safety/LocationService.kt',
      language: 'kotlin',
      content: `package com.sentinelai.safety

import android.annotation.SuppressLint
import android.app.Service
import android.content.Intent
import android.location.Location
import android.os.IBinder
import android.os.Looper
import com.google.android.gms.location.*

class LocationService : Service() {
    private lateinit var fusedLocationClient: FusedLocationProviderClient
    private lateinit var locationCallback: LocationCallback

    companion object {
        var locationListener: ((Location) -> Unit)? = null
        var isRunning = false
    }

    override fun onCreate() {
        super.onCreate()
        isRunning = true
        fusedLocationClient = LocationServices.getFusedLocationProviderClient(this)
        val notification = NotificationHelper.getForegroundServiceNotification(this)
        startForeground(1001, notification)
        startLocationTracking()
    }

    @SuppressLint("MissingPermission")
    private fun startLocationTracking() {
        val locationRequest = LocationRequest.Builder(Priority.PRIORITY_HIGH_ACCURACY, 4000)
            .setMinUpdateIntervalMillis(2000)
            .setMinUpdateDistanceMeters(2.0f)
            .build()

        locationCallback = object : LocationCallback() {
            override fun onLocationResult(locationResult: LocationResult) {
                for (location in locationResult.locations) {
                    locationListener?.invoke(location)
                }
            }
        }

        fusedLocationClient.requestLocationUpdates(locationRequest, locationCallback, Looper.getMainLooper())
    }

    override fun onDestroy() {
        super.onDestroy()
        isRunning = false
        if (::locationCallback.isInitialized) {
            fusedLocationClient.removeLocationUpdates(locationCallback)
        }
        locationListener = null
    }

    override fun onBind(intent: Intent?): IBinder? = null
}`,
    },
    'NotificationHelper.kt': {
      path: 'android/app/src/main/java/com/sentinelai/safety/NotificationHelper.kt',
      language: 'kotlin',
      content: `package com.sentinelai.safety

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat

object NotificationHelper {
    const val SOS_CHANNEL_ID = "sentinel_sos_channel"
    const val SERVICE_CHANNEL_ID = "sentinel_service_channel"

    fun createNotificationChannel(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val sosChannel = NotificationChannel(
                SOS_CHANNEL_ID,
                "Sentinel Emergency SOS Alerts",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "High-priority emergency alerts and SOS triggers"
                enableVibration(true)
                vibrationPattern = longArrayOf(0, 500, 200, 500, 200, 500)
            }
            manager.createNotificationChannel(sosChannel)

            val serviceChannel = NotificationChannel(
                SERVICE_CHANNEL_ID,
                "Sentinel Background Safety Guard",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Continuous multi-modal background sensor monitoring"
                setShowBadge(false)
            }
            manager.createNotificationChannel(serviceChannel)
        }
    }

    fun getForegroundServiceNotification(context: Context, statusText: String = "Continuous threat anticipation active in background"): Notification {
        val launchIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_SINGLE_TOP
        }
        val pendingIntent = PendingIntent.getActivity(
            context,
            0,
            launchIntent,
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0
        )

        return NotificationCompat.Builder(context, SERVICE_CHANNEL_ID)
            .setContentTitle("Sentinel AI Safety Guard Active")
            .setContentText(statusText)
            .setSmallIcon(R.drawable.ic_launcher_sentinel)
            .setContentIntent(pendingIntent)
            .setOngoing(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .build()
    }

    fun triggerDistressNotification(context: Context, message: String) {
        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val notification = NotificationCompat.Builder(context, SOS_CHANNEL_ID)
            .setContentTitle("EMERGENCY SOS ALERT ACTIVATED")
            .setContentText(message)
            .setSmallIcon(R.drawable.ic_launcher_sentinel)
            .setAutoCancel(true)
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .build()
        manager.notify(2001, notification)
    }
}`,
    },
    'AudioDistressDetector.kt': {
      path: 'android/app/src/main/java/com/sentinelai/safety/AudioDistressDetector.kt',
      language: 'kotlin',
      content: `package com.sentinelai.safety

import android.annotation.SuppressLint
import android.content.Context
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import kotlin.math.sqrt

class AudioDistressDetector(
    private val context: Context,
    private val onAudioAnalyzed: (rmsEnergy: Float, isKeywordDistress: Boolean) -> Unit
) {
    @Volatile
    private var isRecording = false
    private var audioRecord: AudioRecord? = null
    private var workerThread: Thread? = null
    private val sampleRate = 16000
    private val channelConfig = AudioFormat.CHANNEL_IN_MONO
    private val audioFormat = AudioFormat.ENCODING_PCM_16BIT

    @SuppressLint("MissingPermission")
    fun startListening() {
        if (isRecording) return
        val bufferSize = AudioRecord.getMinBufferSize(sampleRate, channelConfig, audioFormat)
        audioRecord = AudioRecord(
            MediaRecorder.AudioSource.MIC,
            sampleRate,
            channelConfig,
            audioFormat,
            bufferSize * 2
        )
        audioRecord?.startRecording()
        isRecording = true

        workerThread = Thread {
            val audioBuffer = ShortArray(bufferSize)
            while (isRecording) {
                val readSize = audioRecord?.read(audioBuffer, 0, bufferSize) ?: 0
                if (readSize > 0) {
                    var sum = 0.0
                    for (i in 0 until readSize) {
                        sum += (audioBuffer[i] * audioBuffer[i]).toDouble()
                    }
                    val amplitude = sqrt(sum / readSize)
                    val normalizedRms = ((amplitude / 32768.0) * 100.0).toFloat().coerceIn(0f, 100f)
                    val isHighDistress = normalizedRms >= 75.0f
                    onAudioAnalyzed(normalizedRms, isHighDistress)
                }
                Thread.sleep(120)
            }
        }.apply { start() }
    }

    fun stopListening() {
        isRecording = false
        try {
            audioRecord?.stop()
            audioRecord?.release()
            audioRecord = null
        } catch (_: Exception) {}
    }
}`,
    },
    'MotionDetector.kt': {
      path: 'android/app/src/main/java/com/sentinelai/safety/MotionDetector.kt',
      language: 'kotlin',
      content: `package com.sentinelai.safety

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import kotlin.math.sqrt

class MotionDetector(
    context: Context,
    private val onMotionSampled: (jerkMagnitude: Float) -> Unit
) : SensorEventListener {
    private val sensorManager = context.getSystemService(Context.SENSOR_SERVICE) as? SensorManager
    private val accelerometer = sensorManager?.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)
    private var isMonitoring = false

    fun startMonitoring() {
        if (isMonitoring || accelerometer == null) return
        sensorManager?.registerListener(this, accelerometer, SensorManager.SENSOR_DELAY_UI)
        isMonitoring = true
    }

    fun stopMonitoring() {
        if (!isMonitoring) return
        sensorManager?.unregisterListener(this)
        isMonitoring = false
    }

    override fun onSensorChanged(event: SensorEvent) {
        if (event.sensor.type == Sensor.TYPE_ACCELEROMETER) {
            val x = event.values[0]
            val y = event.values[1]
            val z = event.values[2]
            val totalMagnitude = sqrt((x * x + y * y + z * z).toDouble()).toFloat()
            val netJerk = (totalMagnitude - 9.8f).coerceAtLeast(0f)
            onMotionSampled(netJerk)
        }
    }

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}
}`,
    },
    'AndroidManifest.xml': {
      path: 'android/app/src/main/AndroidManifest.xml',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- Essential Hardware & Safety Permissions -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.SEND_SMS" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_LOCATION" />
    <uses-permission android:name="android.permission.VIBRATE" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />

    <!-- Package queries for intent resolution on Android 11+ -->
    <queries>
        <intent>
            <action android:name="android.intent.action.VIEW" />
            <data android:scheme="sms" />
        </intent>
        <intent>
            <action android:name="android.intent.action.DIAL" />
            <data android:scheme="tel" />
        </intent>
        <package android:name="com.whatsapp" />
    </queries>

    <application
        android:allowBackup="true"
        android:icon="@drawable/ic_launcher_sentinel"
        android:label="@string/app_name"
        android:roundIcon="@drawable/ic_launcher_sentinel"
        android:supportsRtl="true"
        android:theme="@style/Theme.SentinelAI"
        android:networkSecurityConfig="@xml/network_security_config">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="orientation|screenSize"
            android:screenOrientation="portrait">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <service
            android:name=".LocationService"
            android:foregroundServiceType="location"
            android:exported="false" />
    </application>
</manifest>`,
    },
    'network_security_config.xml': {
      path: 'android/app/src/main/res/xml/network_security_config.xml',
      language: 'xml',
      content: `<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <base-config cleartextTrafficPermitted="true">
        <trust-anchors>
            <certificates src="system" />
            <certificates src="user" />
        </trust-anchors>
    </base-config>
    <domain-config cleartextTrafficPermitted="true">
        <domain includeSubdomains="true">10.0.2.2</domain>
        <domain includeSubdomains="true">192.168.1.1</domain>
        <domain includeSubdomains="true">localhost</domain>
    </domain-config>
</network-security-config>`,
    },
    'strings.xml': {
      path: 'android/app/src/main/res/values/strings.xml',
      language: 'xml',
      content: `<resources>
    <string name="app_name">Sentinel AI</string>
    <string name="backend_base_url">http://192.168.43.235:3000</string>
    <string name="backend_cloud_url">https://ais-dev-4plm56bceauo3ihekaka7w-653723268713.asia-east1.run.app</string>
    <string name="sos_channel_id">sentinel_sos_channel</string>
    <string name="sos_channel_name">Sentinel Emergency Alerts</string>
    <string name="service_channel_id">sentinel_service_channel</string>
    <string name="service_channel_name">Sentinel Background Safety Guard</string>
</resources>`,
    },
    'build.gradle.kts': {
      path: 'android/app/build.gradle.kts',
      language: 'kotlin',
      content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.sentinelai.safety"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.sentinelai.safety"
        minSdk = 26
        targetSdk = 34
        versionCode = 1
        versionName = "2.1.0"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        debug {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.12.0")
    implementation("androidx.appcompat:appcompat:1.6.1")
    implementation("com.google.android.material:material:1.11.0")
    implementation("androidx.constraintlayout:constraintlayout:2.1.4")
    implementation("com.google.android.gms:play-services-location:21.0.1")
    implementation("com.squareup.okhttp3:okhttp:4.12.0")
}`,
    },
  };

  const handleCopy = () => {
    const text = filesMap[selectedFile]?.content || '';
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-6xl mx-auto pb-12 space-y-6">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-lg font-bold text-white tracking-wide">Native Android Project Architecture</h1>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 font-mono font-bold">
              Kotlin · SDK 34 · Gradle 8.5
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Production-grade native Android Studio codebase located in <code>/android</code> for College Major Project viva
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {isBridgeConnected ? (
            <span className="text-xs font-mono text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded-lg border border-emerald-500/40 flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Android Bridge: Active</span>
            </span>
          ) : (
            <span className="text-xs font-mono text-cyan-300 bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700">
              Package: com.sentinelai.safety
            </span>
          )}
        </div>
      </div>

      {/* Android Architecture Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-md">
          <div className="flex items-center space-x-2 text-cyan-400 mb-2">
            <Cpu className="w-4 h-4" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-white">Hardware Sensors</h2>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Direct integration with Android <code>SensorManager</code> for net accelerometer jerk ($||a|| - 9.8$) and <code>AudioRecord</code> at 16kHz PCM for private on-device RMS decibel calculation.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-md">
          <div className="flex items-center space-x-2 text-teal-400 mb-2">
            <Layers className="w-4 h-4" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-white">Foreground Service</h2>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            <code>LocationService.kt</code> runs as a persistent Foreground Service with <code>foregroundServiceType=&quot;location&quot;</code> to prevent Android 14 battery optimization from throttling GPS fixes.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-md">
          <div className="flex items-center space-x-2 text-purple-400 mb-2">
            <Wifi className="w-4 h-4" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-white">Networking &amp; Failover</h2>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Automatic failover dialog on connection drops. Easily switch between Android Emulator (<code>10.0.2.2:3000</code>), physical phone Wi-Fi IP, and the Cloud Run production URL.
          </p>
        </div>
      </div>

      {/* Source Code Viewer */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden">
        {/* File Tabs */}
        <div className="p-2 bg-slate-950 border-b border-slate-800 flex items-center justify-between overflow-x-auto">
          <div className="flex space-x-1 scrollbar-none">
            {Object.keys(filesMap).map((fileName) => (
              <button
                key={fileName}
                onClick={() => setSelectedFile(fileName)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all whitespace-nowrap cursor-pointer ${
                  selectedFile === fileName
                    ? 'bg-slate-850 text-cyan-300 font-bold border border-slate-700 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {fileName}
              </button>
            ))}
          </div>

          <button
            onClick={handleCopy}
            className="flex items-center space-x-1 px-2.5 py-1 text-xs text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg ml-2 shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
        </div>

        {/* Code Content */}
        <div className="p-4 bg-slate-950/90 overflow-x-auto max-h-[460px]">
          <pre className="text-xs font-mono text-slate-300 leading-relaxed whitespace-pre">
            {filesMap[selectedFile]?.content}
          </pre>
        </div>
      </div>

      {/* Android Build Instructions */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-2">
          <Terminal className="w-4 h-4" />
          <span>How to Build &amp; Run in Android Studio (Windows / Mac / Linux)</span>
        </h2>
        <div className="space-y-2 text-xs text-slate-300">
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-850 font-mono text-[11px] leading-relaxed">
            <span className="text-slate-500"># 1. Open Android Studio:</span><br />
            File &gt; Open &gt; Select folder: <span className="text-cyan-300">sentinel_work/android</span><br /><br />
            <span className="text-slate-500"># 2. Build debug APK using included Gradle wrapper:</span><br />
            <span className="text-emerald-400">On Windows:  gradlew.bat assembleDebug</span><br />
            <span className="text-emerald-400">On Linux/Mac: ./gradlew assembleDebug</span><br /><br />
            <span className="text-slate-500"># 3. Output APK generated at:</span><br />
            android/app/build/outputs/apk/debug/app-debug.apk
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-850 space-y-1">
            <span className="font-bold text-white block mb-1">Testing Options for Physical Phones:</span>
            <ul className="space-y-1 text-slate-400 list-disc list-inside">
              <li><strong>Option A (Local Wi-Fi):</strong> Connect PC and Android phone to same Wi-Fi. Run <code>ipconfig</code> (Windows) to get your local IP (e.g. <code>192.168.1.104</code>). In the app, tap &ldquo;Set Local PC Wi-Fi IP&rdquo; and enter <code>http://192.168.1.104:3000</code>.</li>
              <li><strong>Option B (Cloud URL):</strong> In the app, tap &ldquo;Connect to Cloud URL&rdquo; to connect directly to the Cloud Run deployment over mobile data or any Wi-Fi.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
