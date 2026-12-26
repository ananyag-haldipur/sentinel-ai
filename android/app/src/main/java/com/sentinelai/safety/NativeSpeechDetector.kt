package com.sentinelai.safety

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.util.Log

/**
 * Native Android SpeechRecognizer wrapper for real-time multilingual keyword detection
 * inside WebView APKs (where Web Speech API is unavailable).
 */
class NativeSpeechDetector(
    private val context: Context,
    private val onTranscript: (transcript: String, isFinal: Boolean) -> Unit,
    private val onRmsLevel: (rmsPercent: Float) -> Unit,
    private val onFallbackToRms: () -> Unit = {}
) {
    companion object {
        private const val TAG = "NativeSpeechDetector"
    }

    private val mainHandler = Handler(Looper.getMainLooper())
    private var speechRecognizer: SpeechRecognizer? = null
    private var isListening = false
    private var currentLanguage = "en-IN"
    private var isRestartScheduled = false
    private var consecutiveFatalErrors = 0

    fun isAvailable(): Boolean = SpeechRecognizer.isRecognitionAvailable(context)

    fun startListening(languageTag: String = "en-IN") {
        currentLanguage = languageTag.ifBlank { "en-IN" }
        mainHandler.post {
            if (!isAvailable()) {
                Log.w(TAG, "SpeechRecognizer not available on this device.")
                return@post
            }
            if (isListening) {
                // Restart with updated language
                stopInternal()
            }
            isListening = true
            startSession()
        }
    }

    fun stopListening() {
        mainHandler.post {
            isListening = false
            isRestartScheduled = false
            mainHandler.removeCallbacksAndMessages(null)
            stopInternal()
        }
    }

    fun destroy() {
        stopListening()
    }

    private fun stopInternal() {
        try {
            speechRecognizer?.cancel()
            speechRecognizer?.destroy()
        } catch (e: Exception) {
            Log.w(TAG, "Error destroying SpeechRecognizer: ${e.message}")
        } finally {
            speechRecognizer = null
        }
    }

    private fun scheduleRestart(delayMs: Long = 250L) {
        if (!isListening || isRestartScheduled) return
        isRestartScheduled = true
        mainHandler.postDelayed({
            isRestartScheduled = false
            if (isListening) {
                stopInternal()
                startSession()
            }
        }, delayMs)
    }

    private fun startSession() {
        if (!isListening) return
        try {
            val recognizer = SpeechRecognizer.createSpeechRecognizer(context)
            speechRecognizer = recognizer

            recognizer.setRecognitionListener(object : RecognitionListener {
                override fun onReadyForSpeech(params: Bundle?) {}
                override fun onBeginningOfSpeech() {}

                override fun onRmsChanged(rmsdB: Float) {
                    // Android SpeechRecognizer rmsdB typically ranges from -2 to 10
                    val normalized = (((rmsdB + 2f) / 12f) * 100f).coerceIn(0f, 100f)
                    onRmsLevel(normalized)
                }

                override fun onBufferReceived(buffer: ByteArray?) {}
                override fun onEndOfSpeech() {}

                override fun onError(error: Int) {
                    Log.d(TAG, "SpeechRecognizer error code: $error")
                    if (error == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) {
                        isListening = false
                        return
                    }
                    if (error == SpeechRecognizer.ERROR_AUDIO ||
                        error == SpeechRecognizer.ERROR_CLIENT ||
                        error == SpeechRecognizer.ERROR_NETWORK ||
                        error == SpeechRecognizer.ERROR_SERVER ||
                        error == SpeechRecognizer.ERROR_NO_MATCH ||
                        error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT
                    ) {
                        consecutiveFatalErrors++
                        if (consecutiveFatalErrors >= 2) {
                            Log.w(TAG, "SpeechRecognizer did not return words ($error); falling back to AI WAV clip detector")
                            isListening = false
                            stopInternal()
                            onFallbackToRms()
                            return
                        }
                    }
                    // Recoverable errors (NO_MATCH=7, SPEECH_TIMEOUT=6, BUSY=8)
                    val delay = if (error == SpeechRecognizer.ERROR_RECOGNIZER_BUSY) 600L else 250L
                    scheduleRestart(delay)
                }

                override fun onResults(results: Bundle?) {
                    consecutiveFatalErrors = 0
                    val matches = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                    if (!matches.isNullOrEmpty()) {
                        for (phrase in matches) {
                            onTranscript(phrase, true)
                        }
                    }
                    scheduleRestart(200L)
                }

                override fun onPartialResults(partialResults: Bundle?) {
                    val matches = partialResults?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                    if (!matches.isNullOrEmpty()) {
                        onTranscript(matches[0], false)
                    }
                }

                override fun onEvent(eventType: Int, params: Bundle?) {}
            })

            val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                putExtra(RecognizerIntent.EXTRA_LANGUAGE, currentLanguage)
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, currentLanguage)
                putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5)
                putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, context.packageName)
            }

            recognizer.startListening(intent)
            Log.i(TAG, "Native SpeechRecognizer started ($currentLanguage)")
        } catch (e: Exception) {
            Log.e(TAG, "Failed to start SpeechRecognizer: ${e.message}")
            scheduleRestart(500L)
        }
    }
}
