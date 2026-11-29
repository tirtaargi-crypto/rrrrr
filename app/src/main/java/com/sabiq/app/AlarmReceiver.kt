package com.sabiq.app

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class AlarmReceiver : BroadcastReceiver() {
    override fun onReceive(ctx: Context, intent: Intent) {
        val ts = intent.getLongExtra("ts", 0L)
        // alarm yang terlambat >10 menit (mis. HP baru nyala) diabaikan
        if (ts > 0 && System.currentTimeMillis() - ts > 10 * 60_000L) return
        val s = Intent(ctx, AdzanService::class.java)
            .putExtra(MainActivity.EXTRA_NAME, intent.getStringExtra(MainActivity.EXTRA_NAME))
            .putExtra(MainActivity.EXTRA_KEY, intent.getStringExtra(MainActivity.EXTRA_KEY))
        ctx.startForegroundService(s)
    }
}
