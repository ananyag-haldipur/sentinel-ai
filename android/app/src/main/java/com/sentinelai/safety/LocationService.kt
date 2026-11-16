package com.sentinelai.safety

import android.annotation.SuppressLint
import android.app.Service
import android.content.Intent
import android.location.Location
import android.os.IBinder
import android.os.Looper
import android.util.Log
import com.google.android.gms.location.*

class LocationService : Service() {
    private lateinit var fusedLocationClient: FusedLocationProviderClient
    private lateinit var locationCallback: LocationCallback

    companion object {
        private const val TAG = "SentinelLocationService"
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
        Log.i(TAG, "LocationService foreground service initialized.")
    }

    @SuppressLint("MissingPermission")
    private fun startLocationTracking() {
        try {
            val locationRequest = LocationRequest.Builder(Priority.PRIORITY_HIGH_ACCURACY, 4000)
                .setMinUpdateIntervalMillis(2000)
                .setMinUpdateDistanceMeters(2.0f)
                .build()

            locationCallback = object : LocationCallback() {
                override fun onLocationResult(locationResult: LocationResult) {
                    for (location in locationResult.locations) {
                        onNewLocation(location)
                    }
                }
            }

            fusedLocationClient.requestLocationUpdates(locationRequest, locationCallback, Looper.getMainLooper())
        } catch (e: Exception) {
            Log.e(TAG, "Error starting location tracking: ${e.message}")
        }
    }

    private fun onNewLocation(location: Location) {
        locationListener?.invoke(location)
    }

    override fun onDestroy() {
        super.onDestroy()
        isRunning = false
        if (::locationCallback.isInitialized) {
            fusedLocationClient.removeLocationUpdates(locationCallback)
        }
        locationListener = null
        Log.i(TAG, "LocationService stopped cleanly.")
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
