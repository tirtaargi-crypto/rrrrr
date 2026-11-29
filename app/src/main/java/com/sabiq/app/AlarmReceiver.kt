package com.sabiq.app

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class AlarmReceiver : BroadcastReceiver() {
    override fun onReceive(ctx: Context, intent: Intent) {
        val ts = intent.getLongExtra("ts", 0L)
        // alarm yang terlambat >10 menit (mis. HP baru nyala) diabaikan
        if (ts > 0 && System.currentTimeMillis() - ts > 10 * 60_000L) return
        val name = intent.getStringExtra(MainActivity.EXTRA_NAME) ?: "Adzan"
        val key = intent.getStringExtra(MainActivity.EXTRA_KEY) ?: ""
        Scheduler.log(ctx, null)
        if (intent.getStringExtra("mode") == "note") {
            try {
                Scheduler.note(ctx, name, intent.getStringExtra("body") ?: "")
            } catch (e: Exception) {
                Scheduler.log(ctx, "note: " + e.javaClass.simpleName)
            }
            return
        }
        val s = Intent(ctx, AdzanService::class.java)
            .putExtra(MainActivity.EXTRA_NAME, name)
            .putExtra(MainActivity.EXTRA_KEY, key)
        try {
            ctx.startForegroundService(s)
        } catch (e: Exception) {
            Scheduler.log(ctx, "service: " + e.javaClass.simpleName)
            try { AdzanService.fallbackNotify(ctx, name, key) } catch (_: Exception) {}
        }
    }
}
