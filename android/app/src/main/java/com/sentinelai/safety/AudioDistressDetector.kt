package com.sentinelai.safety

import android.annotation.SuppressLint
import android.content.Context
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import android.util.Log
import kotlin.math.sqrt

/**
 * Privacy-Conscious Native Audio Distress Energy Detector
 * Analyzes RMS decibels locally on-device without storing raw audio recordings.
 */
class AudioDistressDetector(
    private val context: Context,
    private val onAudioAnalyzed: (rmsEnergy: Float, isKeywordDistress: Boolean) -> Unit
) {
    companion object {
        private const val TAG = "AudioDistressDetector"
    }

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

        try {
            val bufferSize = AudioRecord.getMinBufferSize(sampleRate, channelConfig, audioFormat)
            if (bufferSize <= 0) {
                Log.e(TAG, "Invalid buffer size for audio recording.")
                return
            }

            audioRecord = AudioRecord(
                MediaRecorder.AudioSource.MIC,
                sampleRate,
                channelConfig,
                audioFormat,
                bufferSize * 2
            )

            if (audioRecord?.state != AudioRecord.STATE_INITIALIZED) {
                Log.e(TAG, "AudioRecord initialization failed.")
                return
            }

            audioRecord?.startRecording()
            isRecording = true

            workerThread = Thread {
                val audioBuffer = ShortArray(bufferSize)
                var consecutiveHighFrames = 0
                while (isRecording) {
                    val readSize = audioRecord?.read(audioBuffer, 0, bufferSize) ?: 0
                    if (readSize > 0) {
                        var sum = 0.0
                        for (i in 0 until readSize) {
                            sum += (audioBuffer[i] * audioBuffer[i]).toDouble()
                        }
                        val amplitude = sqrt(sum / readSize)
                        // Normalize RMS energy to 0 - 100 scale
                        val normalizedRms = ((amplitude / 32768.0) * 100.0).toFloat().coerceIn(0f, 100f)
                        if (normalizedRms >= 75.0f) {
                            consecutiveHighFrames++
                        } else {
                            consecutiveHighFrames = 0
                        }
                        // Require sustained loudness (~360ms) to avoid false triggers on taps/coughs
                        val isHighDistress = consecutiveHighFrames >= 3
                        onAudioAnalyzed(normalizedRms, isHighDistress)
                    }
                    try {
                        Thread.sleep(120)
                    } catch (_: InterruptedException) {
                        break
                    }
                }
            }.apply {
                name = "SentinelAudioProcessor"
                start()
            }
            Log.i(TAG, "Audio distress detector started.")
        } catch (e: Exception) {
            Log.e(TAG, "Failed to start AudioDistressDetector: ${e.message}")
            isRecording = false
        }
    }

    fun stopListening() {
        if (!isRecording) return
        isRecording = false
        try {
            workerThread?.interrupt()
            workerThread = null
            audioRecord?.stop()
            audioRecord?.release()
            audioRecord = null
            Log.i(TAG, "Audio distress detector stopped cleanly.")
        } catch (e: Exception) {
            Log.w(TAG, "Exception releasing audio record: ${e.message}")
        }
    }

    fun isListening(): Boolean = isRecording
}
