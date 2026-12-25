package com.sentinelai.safety

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.util.Log
import kotlin.math.sqrt

/**
 * Hardware Accelerometer Motion Jerk & Fall Monitor
 */
class MotionDetector(
    context: Context,
    private val onMotionSampled: (jerkMagnitude: Float) -> Unit
) : SensorEventListener {
    companion object {
        private const val TAG = "MotionDetector"
    }

    private val sensorManager = context.getSystemService(Context.SENSOR_SERVICE) as? SensorManager
    private val accelerometer = sensorManager?.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)
    private var isMonitoring = false

    fun isSensorAvailable(): Boolean = accelerometer != null

    fun startMonitoring() {
        if (isMonitoring) return
        if (accelerometer == null) {
            Log.w(TAG, "Hardware accelerometer not available on this device.")
            return
        }

        val registered = sensorManager?.registerListener(
            this,
            accelerometer,
            SensorManager.SENSOR_DELAY_GAME
        ) ?: false

        isMonitoring = registered
        Log.i(TAG, "Motion detector registered: $registered")
    }

    fun stopMonitoring() {
        if (!isMonitoring) return
        sensorManager?.unregisterListener(this)
        isMonitoring = false
        Log.i(TAG, "Motion detector stopped.")
    }

    override fun onSensorChanged(event: SensorEvent) {
        if (event.sensor.type == Sensor.TYPE_ACCELEROMETER) {
            val x = event.values[0]
            val y = event.values[1]
            val z = event.values[2]
            // Calculate net acceleration jerk magnitude relative to gravity (~9.8 m/s²)
            val totalMagnitude = sqrt((x * x + y * y + z * z).toDouble()).toFloat()
            val netJerk = kotlin.math.abs(totalMagnitude - 9.8f)
            onMotionSampled(netJerk)
        }
    }

    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}
}
