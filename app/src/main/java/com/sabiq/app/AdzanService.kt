package com.sabiq.app

import android.app.*
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.graphics.drawable.Icon
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import java.io.File

class AdzanService : Service() {

    companion object {
        const val CH = "adzan"
        const val ID = 7
        const val ACT_STOP = "com.sabiq.app.STOP"

        @Volatile
        var current: AdzanService? = null

        fun stopNow() { current?.finishAdzan() }
    }

    private var mp: MediaPlayer? = null
    private var wl: PowerManager.WakeLock? = null

    override fun onBind(i: Intent?): IBinder? = null

    override fun onStartCommand(i: Intent?, flags: Int, startId: Int): Int {
        if (i?.action == ACT_STOP) {
            finishAdzan()
            return START_NOT_STICKY
        }
        val name = i?.getStringExtra(MainActivity.EXTRA_NAME) ?: "Adzan"
        val key = i?.getStringExtra(MainActivity.EXTRA_KEY) ?: ""
        current = this
        createChannel()

        val open = Intent(this, MainActivity::class.java)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            .putExtra(MainActivity.EXTRA_NAME, name)
            .putExtra(MainActivity.EXTRA_KEY, key)
        val tap = PendingIntent.getActivity(
            this, 1, open, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val stop = PendingIntent.getService(
            this, 2, Intent(this, AdzanService::class.java).setAction(ACT_STOP),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val n = Notification.Builder(this, CH)
            .setSmallIcon(R.drawable.ic_stat)
            .setContentTitle("SABIQ · $name")
            .setContentText("Waktunya salat. Segerakan.")
            .setCategory(Notification.CATEGORY_ALARM)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setOngoing(true)
            .setContentIntent(tap)
            .setFullScreenIntent(tap, true)
            .addAction(
                Notification.Action.Builder(
                    Icon.createWithResource(this, R.drawable.ic_stat), "Hentikan", stop
                ).build()
            )
            .build()

        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK)
        } else {
            startForeground(ID, n)
        }

        try {
            val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
            wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "sabiq:adzan").apply { acquire(5 * 60_000L) }
        } catch (_: Exception) {}

        MainActivity.instance?.let { a -> a.runOnUiThread { a.showRing(name, key) } }
        play()
        return START_NOT_STICKY
    }

    private fun createChannel() {
        val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        if (nm.getNotificationChannel(CH) == null) {
            val c = NotificationChannel(CH, "Adzan", NotificationManager.IMPORTANCE_HIGH)
            c.setSound(null, null)
            c.lockscreenVisibility = Notification.VISIBILITY_PUBLIC
            nm.createNotificationChannel(c)
        }
    }

    private fun source(): File {
        val custom = File(filesDir, "custom_adzan")
        if (custom.exists() && custom.length() > 0) return custom
        val f = File(filesDir, "adzan_builtin.mp3")
        if (!f.exists() || f.length() == 0L) {
            assets.open("adzan.mp3").use { ins -> f.outputStream().use { ins.copyTo(it) } }
        }
        return f
    }

    private fun play() {
        try {
            mp?.release()
            mp = MediaPlayer().apply {
                setAudioAttributes(
                    AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_ALARM)
                        .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                        .build()
                )
                setDataSource(source().absolutePath)
                setOnCompletionListener { finishAdzan() }
                setOnErrorListener { _, _, _ -> finishAdzan(); true }
                prepare()
                start()
            }
        } catch (e: Exception) {
            finishAdzan()
        }
    }

    fun finishAdzan() {
        if (current == null && mp == null) { stopSelf(); return }
        current = null
        try { mp?.stop() } catch (_: Exception) {}
        try { mp?.release() } catch (_: Exception) {}
        mp = null
        try { if (wl?.isHeld == true) wl?.release() } catch (_: Exception) {}
        MainActivity.instance?.let { a -> a.runOnUiThread { a.hideRing() } }
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    override fun onDestroy() {
        current = null
        try { mp?.release() } catch (_: Exception) {}
        mp = null
        super.onDestroy()
    }
}
