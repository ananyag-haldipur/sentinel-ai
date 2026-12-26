package com.sentinelai.safety

import android.annotation.SuppressLint
import android.content.Context
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import android.util.Base64
import android.util.Log
import java.io.ByteArrayOutputStream
import kotlin.math.sqrt

/**
 * Privacy-Conscious Native Audio Distress & Speech-Clip Detector
 * - Analyzes RMS decibels locally on-device.
 * - When speech loudness is detected, buffers a short 2.0s WAV clip in RAM (never saved to disk)
 *   for multilingual AI keyword analysis.
 */
class AudioDistressDetector(
    private val context: Context,
    private val onAudioAnalyzed: (rmsEnergy: Float, isKeywordDistress: Boolean) -> Unit,
    private val onSpeechClipReady: ((base64Wav: String) -> Unit)? = null
) {
    companion object {
        private const val TAG = "AudioDistressDetector"
        private const val SAMPLE_RATE = 16000
        private const val CLIP_SAMPLES = SAMPLE_RATE * 2 // 2.0 seconds at 16kHz
    }

    @Volatile
    private var isRecording = false
    private var audioRecord: AudioRecord? = null
    private var workerThread: Thread? = null
    private val channelConfig = AudioFormat.CHANNEL_IN_MONO
    private val audioFormat = AudioFormat.ENCODING_PCM_16BIT

    @SuppressLint("MissingPermission")
    fun startListening() {
        if (isRecording) return

        try {
            val bufferSize = AudioRecord.getMinBufferSize(SAMPLE_RATE, channelConfig, audioFormat)
            if (bufferSize <= 0) {
                Log.e(TAG, "Invalid buffer size for audio recording.")
                return
            }

            audioRecord = AudioRecord(
                MediaRecorder.AudioSource.MIC,
                SAMPLE_RATE,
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
                val clipBuffer = ByteArrayOutputStream()
                var clipSampleCount = 0
                var capturingSpeechClip = false
                var lastClipSentMs = 0L

                while (isRecording) {
                    val readSize = audioRecord?.read(audioBuffer, 0, bufferSize) ?: 0
                    if (readSize > 0) {
                        var sum = 0.0
                        for (i in 0 until readSize) {
                            sum += (audioBuffer[i] * audioBuffer[i]).toDouble()
                        }
                        val amplitude = sqrt(sum / readSize)
                        val normalizedRms = ((amplitude / 16384.0) * 100.0).toFloat().coerceIn(0f, 100f)

                        if (normalizedRms >= 75.0f) {
                            consecutiveHighFrames++
                        } else {
                            consecutiveHighFrames = 0
                        }
                        val isHighDistress = consecutiveHighFrames >= 3
                        onAudioAnalyzed(normalizedRms, isHighDistress)

                        // Voice-activated 2s WAV clip capture in RAM for AI recognition
                        val nowMs = System.currentTimeMillis()
                        if (onSpeechClipReady != null) {
                            if (!capturingSpeechClip && normalizedRms >= 14.0f && (nowMs - lastClipSentMs) >= 2600L) {
                                capturingSpeechClip = true
                                clipBuffer.reset()
                                clipSampleCount = 0
                            }
                            if (capturingSpeechClip) {
                                for (i in 0 until readSize) {
                                    val s = audioBuffer[i].toInt()
                                    clipBuffer.write(s and 0xFF)
                                    clipBuffer.write((s shr 8) and 0xFF)
                                }
                                clipSampleCount += readSize
                                if (clipSampleCount >= CLIP_SAMPLES) {
                                    val pcmBytes = clipBuffer.toByteArray()
                                    val wavBytes = wrapPcmInWav(pcmBytes, SAMPLE_RATE, 1, 16)
                                    val b64 = Base64.encodeToString(wavBytes, Base64.NO_WRAP)
                                    lastClipSentMs = nowMs
                                    capturingSpeechClip = false
                                    clipBuffer.reset()
                                    clipSampleCount = 0
                                    onSpeechClipReady.invoke(b64)
                                }
                            }
                        }
                    }
                    try {
                        Thread.sleep(60)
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

    private fun wrapPcmInWav(pcmData: ByteArray, sampleRate: Int, channels: Int, bitsPerSample: Int): ByteArray {
        val byteRate = sampleRate * channels * bitsPerSample / 8
        val dataSize = pcmData.size
        val totalDataLen = dataSize + 36
        val header = ByteArray(44)

        header[0] = 'R'.code.toByte(); header[1] = 'I'.code.toByte()
        header[2] = 'F'.code.toByte(); header[3] = 'F'.code.toByte()
        header[4] = (totalDataLen and 0xff).toByte()
        header[5] = ((totalDataLen shr 8) and 0xff).toByte()
        header[6] = ((totalDataLen shr 16) and 0xff).toByte()
        header[7] = ((totalDataLen shr 24) and 0xff).toByte()
        header[8] = 'W'.code.toByte(); header[9] = 'A'.code.toByte()
        header[10] = 'V'.code.toByte(); header[11] = 'E'.code.toByte()
        header[12] = 'f'.code.toByte(); header[13] = 'm'.code.toByte()
        header[14] = 't'.code.toByte(); header[15] = ' '.code.toByte()
        header[16] = 16; header[17] = 0; header[18] = 0; header[19] = 0
        header[20] = 1; header[21] = 0
        header[22] = channels.toByte(); header[23] = 0
        header[24] = (sampleRate and 0xff).toByte()
        header[25] = ((sampleRate shr 8) and 0xff).toByte()
        header[26] = ((sampleRate shr 16) and 0xff).toByte()
        header[27] = ((sampleRate shr 24) and 0xff).toByte()
        header[28] = (byteRate and 0xff).toByte()
        header[29] = ((byteRate shr 8) and 0xff).toByte()
        header[30] = ((byteRate shr 16) and 0xff).toByte()
        header[31] = ((byteRate shr 24) and 0xff).toByte()
        header[32] = (channels * bitsPerSample / 8).toByte(); header[33] = 0
        header[34] = bitsPerSample.toByte(); header[35] = 0
        header[36] = 'd'.code.toByte(); header[37] = 'a'.code.toByte()
        header[38] = 't'.code.toByte(); header[39] = 'a'.code.toByte()
        header[40] = (dataSize and 0xff).toByte()
        header[41] = ((dataSize shr 8) and 0xff).toByte()
        header[42] = ((dataSize shr 16) and 0xff).toByte()
        header[43] = ((dataSize shr 24) and 0xff).toByte()

        return header + pcmData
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
            Log.e(TAG, "Error stopping AudioDistressDetector: ${e.message}")
        }
    }
}
