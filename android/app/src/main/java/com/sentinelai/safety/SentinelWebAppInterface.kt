package com.sentinelai.safety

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
 * Exposed to JavaScript under window.SentinelAndroidBridge
 */
class SentinelWebAppInterface(
    activity: Activity,
    private val webView: WebView
) {
    companion object {
        private const val TAG = "SentinelBridge"
    }

    private val activityRef = WeakReference(activity)
    private val context: Context get() = activityRef.get()?.applicationContext ?: webView.context

    private fun isTrustedWebViewOrigin(url: String?): Boolean {
        if (url.isNullOrBlank()) return false
        val uri = try { Uri.parse(url) } catch (_: Exception) { return false }
        val host = uri.host?.lowercase() ?: return false
        val scheme = uri.scheme?.lowercase() ?: return false
        if (scheme != "https" && scheme != "http") return false
        return host == "localhost" ||
            host == "10.0.2.2" ||
            host.startsWith("192.168.") ||
            host.endsWith(".onrender.com")
    }

    /**
     * Dispatches native SOS SMS messages and high-priority system alerts
     */
    @JavascriptInterface
    fun triggerNativeSos(latitude: Double, longitude: Double, sosMessage: String, phoneNumbersCsv: String) {
        val phones = phoneNumbersCsv.split(",").map { it.trim() }.filter { it.isNotEmpty() && it.length <= 20 }
        val act = activityRef.get() ?: return
        act.runOnUiThread {
            if (!isTrustedWebViewOrigin(webView.url)) {
                Log.w(TAG, "Blocked triggerNativeSos from untrusted origin: ${webView.url}")
                return@runOnUiThread
            }
            Log.i(TAG, "triggerNativeSos called for ${phones.size} contacts at ($latitude, $longitude)")

            // 1. Trigger haptic distress buzz
            triggerHapticAlert("SOS_ALARM")

            // 2. High-priority Android notification
            NotificationHelper.triggerDistressNotification(context, sosMessage)

            // 3. Attempt direct SMS dispatch if permitted, or launch intent
            var sentDirectCount = 0
            try {
                val smsManager = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    context.getSystemService(SmsManager::class.java)
                } else {
                    @Suppress("DEPRECATION")
                    SmsManager.getDefault()
                }

                for (phone in phones) {
                    smsManager.sendTextMessage(phone, null, sosMessage, null, null)
                    sentDirectCount++
                }
                Toast.makeText(context, "SOS SMS sent directly to $sentDirectCount contacts.", Toast.LENGTH_SHORT).show()
            } catch (e: Exception) {
                Log.w(TAG, "Direct SmsManager failed (${e.message}), launching native SMS Intent chooser...")
                try {
                    val smsIntent = Intent(Intent.ACTION_VIEW).apply {
                        data = Uri.parse("sms:" + phones.joinToString(";"))
                        putExtra("sms_body", sosMessage)
                        flags = Intent.FLAG_ACTIVITY_NEW_TASK
                    }
                    context.startActivity(smsIntent)
                } catch (intentEx: Exception) {
                    Log.e(TAG, "Failed to launch SMS intent: ${intentEx.message}")
                    Toast.makeText(context, "Please open messaging app to confirm alert.", Toast.LENGTH_LONG).show()
                }
            }
        }
    }

    /**
     * Dials an emergency phone number via Intent.ACTION_DIAL (safe, no dangerous CALL_PHONE requirement)
     */
    @JavascriptInterface
    fun makeEmergencyCall(phoneNumber: String) {
        try {
            val dialIntent = Intent(Intent.ACTION_DIAL).apply {
                data = Uri.parse("tel:${phoneNumber.trim()}")
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
            }
            context.startActivity(dialIntent)
        } catch (e: Exception) {
            Log.e(TAG, "Failed to dial $phoneNumber: ${e.message}")
        }
    }

    /**
     * Triggers vibration effects on physical Android devices
     */
    @JavascriptInterface
    fun triggerHapticAlert(patternType: String) {
        try {
            val vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                val vibratorManager = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
                vibratorManager?.defaultVibrator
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
            } else {
                @Suppress("DEPRECATION")
                vibrator?.vibrate(400)
            }
        } catch (e: Exception) {
            Log.w(TAG, "Vibration unavailable: ${e.message}")
        }
    }

    /**
     * Returns true to indicate this is running inside the native Android Sentinel app
     */
    @JavascriptInterface
    fun isNativeAndroid(): Boolean = true

    /**
     * Returns JSON string of actual hardware capabilities on this phone
     */
    @JavascriptInterface
    fun getDeviceCapabilities(): String {
        val json = JSONObject().apply {
            put("platform", "Android")
            put("sdkVersion", Build.VERSION.SDK_INT)
            put("deviceModel", "${Build.MANUFACTURER} ${Build.MODEL}")
            put("hasForegroundLocation", LocationService.isRunning)
            put("hasNotificationPermission", Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU)
        }
        return json.toString()
    }

    /**
     * Updates foreground notification when user begins or finishes a Safety Session
     */
    @JavascriptInterface
    fun onSessionStateChanged(isActive: Boolean, destination: String) {
        val text = if (isActive) {
            "Active Commute Session · Heading to $destination"
        } else {
            "Sentinel AI Guard Active · Standby"
        }
        val notif = NotificationHelper.getForegroundServiceNotification(context, text)
        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? android.app.NotificationManager
        manager?.notify(1001, notif)
    }

    /**
     * Allows user to explicitly start/stop native microphone monitoring from the UI
     */
    @JavascriptInterface
    fun startNativeAudioMonitoring() {
        val act = activityRef.get() as? MainActivity ?: return
        act.runOnUiThread {
            if (!isTrustedWebViewOrigin(webView.url)) return@runOnUiThread
            act.setAudioMonitoringEnabled(true)
        }
    }

    @JavascriptInterface
    fun stopNativeAudioMonitoring() {
        val act = activityRef.get() as? MainActivity ?: return
        act.runOnUiThread {
            if (!isTrustedWebViewOrigin(webView.url)) return@runOnUiThread
            act.setAudioMonitoringEnabled(false)
        }
    }

    /**
     * Starts native Android SpeechRecognizer for multilingual keyword SOS detection
     */
    @JavascriptInterface
    fun startNativeSpeechRecognition(languageTag: String) {
        val act = activityRef.get() as? MainActivity ?: return
        act.runOnUiThread {
            if (!isTrustedWebViewOrigin(webView.url)) return@runOnUiThread
            act.startSpeechRecognition(languageTag)
        }
    }

    @JavascriptInterface
    fun stopNativeSpeechRecognition() {
        val act = activityRef.get() as? MainActivity ?: return
        act.runOnUiThread {
            if (!isTrustedWebViewOrigin(webView.url)) return@runOnUiThread
            act.stopSpeechRecognition()
        }
    }

    /**
     * Dispatches recognized speech transcript from Android SpeechRecognizer into React web state
     */
    fun dispatchNativeSpeechResult(transcript: String, isFinal: Boolean) {
        val safeJsonString = JSONObject.quote(transcript)
        webView.post {
            webView.evaluateJavascript(
                "window.onNativeSpeechResult && window.onNativeSpeechResult($safeJsonString, $isFinal);",
                null
            )
        }
    }

    /**
     * Dispatches native GPS location fix directly into React web state
     */
    fun dispatchLocationTelemetry(latitude: Double, longitude: Double, accuracy: Float, speed: Float) {
        webView.post {
            webView.evaluateJavascript(
                "window.onNativeLocationSample && window.onNativeLocationSample($latitude, $longitude, $accuracy, $speed);",
                null
            )
        }
    }

    /**
     * Dispatches native accelerometer jerk magnitude into React web state
     */
    fun dispatchMotionTelemetry(magnitude: Float) {
        webView.post {
            webView.evaluateJavascript(
                "window.onNativeMotionSample && window.onNativeMotionSample($magnitude);",
                null
            )
        }
    }

    /**
     * Dispatches a 2-second WAV audio clip (Base64) to Gemini Audio AI in the WebView
     */
    fun dispatchAudioClip(base64Wav: String) {
        val safeJson = JSONObject.quote(base64Wav)
        webView.post {
            webView.evaluateJavascript(
                "window.onNativeAudioClip && window.onNativeAudioClip($safeJson);",
                null
            )
        }
    }

    /**
     * Dispatches native microphone RMS energy into React web state
     */
    fun dispatchAudioTelemetry(rmsEnergy: Float, keywordDetected: Boolean) {
        webView.post {
            webView.evaluateJavascript(
                "window.onNativeAudioSample && window.onNativeAudioSample($rmsEnergy, $keywordDetected);",
                null
            )
        }
    }
}
