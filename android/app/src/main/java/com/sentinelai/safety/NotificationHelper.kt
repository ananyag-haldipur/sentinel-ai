package com.sentinelai.safety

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

            // 1. High Priority Urgent SOS Alerts Channel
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

            // 2. Low Priority Foreground Service Channel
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
        val launchIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_SINGLE_TOP
        }
        val pendingIntent = PendingIntent.getActivity(
            context,
            0,
            launchIntent,
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0
        )

        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val notification = NotificationCompat.Builder(context, SOS_CHANNEL_ID)
            .setContentTitle("EMERGENCY SOS ALERT ACTIVATED")
            .setContentText(message)
            .setSmallIcon(R.drawable.ic_launcher_sentinel)
            .setContentIntent(pendingIntent)
            .setAutoCancel(true)
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .build()

        manager.notify(2001, notification)
    }
}
