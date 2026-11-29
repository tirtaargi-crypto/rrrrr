package com.sabiq.app

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(ctx: Context, intent: Intent) {
        try { Scheduler.restore(ctx) } catch (_: Exception) {}
    }
}
