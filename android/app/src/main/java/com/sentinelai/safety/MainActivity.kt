package com.sentinelai.safety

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
    private lateinit var speechDetector: NativeSpeechDetector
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
        settings.useWideViewPort = true
        settings.loadWithOverviewMode = true
        settings.setSupportZoom(false)
        settings.builtInZoomControls = false
        settings.displayZoomControls = false
        webView.isHorizontalScrollBarEnabled = false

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
                // Grant geolocation directly to our trusted app webview
                callback.invoke(origin, true, false)
            }

            override fun onPermissionRequest(request: PermissionRequest) {
                // Grant Web Audio / mic permissions requested by our webview
                request.grant(request.resources)
            }

            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                if (newProgress >= 100) {
                    progressBar.visibility = View.GONE
                } else if (errorLayout.visibility != View.VISIBLE) {
                    progressBar.visibility = View.VISIBLE
                }
            }

            override fun onConsoleMessage(consoleMessage: ConsoleMessage?): Boolean {
                Log.d(TAG, "[WebView Console] ${consoleMessage?.message()}")
                return true
            }
        }

        webView.webViewClient = object : WebViewClient() {
            
override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
    Log.i(TAG, "PAGE STARTED: $url")
    errorLayout.visibility = View.GONE
    progressBar.visibility = View.VISIBLE
}

override fun onPageFinished(view: WebView?, url: String?) {
    Log.i(TAG, "PAGE FINISHED: $url")
    Log.i(TAG, "WEBVIEW TITLE: ${view?.title}")
    Log.i(TAG, "WEBVIEW URL: ${view?.url}")
    progressBar.visibility = View.GONE
}


            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                // Only show custom error screen if the main frame page fails
                if (request?.isForMainFrame == true) {
                    val failedUrl = request.url.toString()
                    errorUrlText.text = failedUrl
                    errorLayout.visibility = View.VISIBLE
                    progressBar.visibility = View.GONE
                    Log.e(TAG, "Failed loading: $failedUrl (error: ${error?.description})")
                }
            }

            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                val url = request?.url?.toString() ?: return false

                // Intercept SMS intents and preserve sms_body for Android Messages apps
                if (url.startsWith("sms:") || url.startsWith("smsto:")) {
                    try {
                        val parsed = Uri.parse(url)
                        val bodyParam = parsed.getQueryParameter("body")
                        val recipientPart = url.substringAfter(":").substringBefore("?")
                        val smsIntent = Intent(Intent.ACTION_SENDTO).apply {
                            data = Uri.parse("smsto:$recipientPart")
                            if (!bodyParam.isNullOrEmpty()) {
                                putExtra("sms_body", bodyParam)
                            }
                            flags = Intent.FLAG_ACTIVITY_NEW_TASK
                        }
                        startActivity(smsIntent)
                    } catch (e: Exception) {
                        Toast.makeText(this@MainActivity, "No SMS app found.", Toast.LENGTH_SHORT).show()
                    }
                    return true
                }

                // Intercept phone call intents
                if (url.startsWith("tel:")) {
                    try {
                        val dialIntent = Intent(Intent.ACTION_DIAL, Uri.parse(url)).apply {
                            flags = Intent.FLAG_ACTIVITY_NEW_TASK
                        }
                        startActivity(dialIntent)
                    } catch (e: Exception) {
                        Toast.makeText(this@MainActivity, "No phone app found.", Toast.LENGTH_SHORT).show()
                    }
                    return true
                }

                // Intercept WhatsApp links and open WhatsApp directly with pre-filled draft
                if (url.contains("whatsapp.com") || url.contains("wa.me") || url.startsWith("whatsapp:")) {
                    try {
                        val parsed = Uri.parse(url)
                        var phoneParam = parsed.getQueryParameter("phone") ?: ""
                        if (phoneParam.isEmpty() && url.contains("wa.me/")) {
                            phoneParam = (parsed.path ?: "").trim('/').replace(Regex("[^0-9]"), "")
                        }
                        val textParam = parsed.getQueryParameter("text") ?: ""

                        val waIntent = if (phoneParam.isNotEmpty()) {
                            // Official api.whatsapp.com/send?phone=...&text=... preserves draft message reliably
                            val officialUrl = "https://api.whatsapp.com/send?phone=$phoneParam&text=${Uri.encode(textParam)}"
                            Intent(Intent.ACTION_VIEW, Uri.parse(officialUrl)).apply {
                                setPackage("com.whatsapp")
                                flags = Intent.FLAG_ACTIVITY_NEW_TASK
                            }
                        } else {
                            Intent(Intent.ACTION_SEND).apply {
                                type = "text/plain"
                                putExtra(Intent.EXTRA_TEXT, textParam)
                                setPackage("com.whatsapp")
                                flags = Intent.FLAG_ACTIVITY_NEW_TASK
                            }
                        }
                        try {
                            startActivity(waIntent)
                        } catch (_: Exception) {
                            // Fallback if WhatsApp Business or another handler is used
                            waIntent.setPackage(null)
                            startActivity(waIntent)
                        }
                    } catch (e: Exception) {
                        Toast.makeText(this@MainActivity, "WhatsApp not installed.", Toast.LENGTH_SHORT).show()
                    }
                    return true
                }

                return false
            }
        }

        val targetUrl = getActiveBackendUrl()
        Log.i(TAG, "Loading Sentinel AI WebView at: $targetUrl")
        webView.loadUrl(targetUrl)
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
        // 1. Foreground Location Service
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

        // 2. Hardware Motion Accelerometer Listener
        motionDetector = MotionDetector(this) { jerkMagnitude ->
            webAppInterface.dispatchMotionTelemetry(jerkMagnitude)
        }
        motionDetector.startMonitoring()

        // 3. Hardware Microphone Audio Distress Listener (with WAV speech-clip capture for AI recognition)
        audioDetector = AudioDistressDetector(
            this,
            onAudioAnalyzed = { rmsEnergy, isKeywordDistress ->
                webAppInterface.dispatchAudioTelemetry(rmsEnergy, isKeywordDistress)
            },
            onSpeechClipReady = { base64Wav ->
                webAppInterface.dispatchAudioClip(base64Wav)
            }
        )

        // 4. Native Android SpeechRecognizer (used when user enables Voice Keyword Guard)
        speechDetector = NativeSpeechDetector(
            this,
            onTranscript = { transcript, isFinal ->
                webAppInterface.dispatchNativeSpeechResult(transcript, isFinal)
            },
            onRmsLevel = { rmsPercent ->
                webAppInterface.dispatchAudioTelemetry(rmsPercent, false)
            },
            onFallbackToRms = {
                if (::audioDetector.isInitialized) audioDetector.startListening()
            }
        )
    }

    fun startSpeechRecognition(languageTag: String) {
        // Free the hardware mic from AudioRecord before starting SpeechRecognizer
        if (::audioDetector.isInitialized) {
            audioDetector.stopListening()
        }
        if (::speechDetector.isInitialized) {
            if (speechDetector.isAvailable()) {
                speechDetector.startListening(languageTag)
            } else {
                // Fallback to RMS acoustic detector if SpeechRecognizer service is missing
                if (::audioDetector.isInitialized) audioDetector.startListening()
            }
        }
    }

    fun stopSpeechRecognition() {
        if (::speechDetector.isInitialized) {
            speechDetector.stopListening()
        }
    }

    fun setAudioMonitoringEnabled(enabled: Boolean) {
        if (!::audioDetector.isInitialized) return
        if (enabled) {
            audioDetector.startListening()
        } else {
            audioDetector.stopListening()
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        LocationService.locationListener = null
        if (::motionDetector.isInitialized) motionDetector.stopMonitoring()
        if (::audioDetector.isInitialized) audioDetector.stopListening()
        if (::speechDetector.isInitialized) speechDetector.destroy()
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }
}
