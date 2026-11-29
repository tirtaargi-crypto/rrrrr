package com.sabiq.app

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import org.json.JSONArray

object Scheduler {
    private const val PREFS = "sabiq_native"

    private fun pi(ctx: Context, i: Int, name: String?, key: String?, ts: Long): PendingIntent {
        val it = Intent(ctx, AlarmReceiver::class.java)
            .putExtra(MainActivity.EXTRA_NAME, name)
            .putExtra(MainActivity.EXTRA_KEY, key)
            .putExtra("ts", ts)
        return PendingIntent.getBroadcast(
            ctx, i, it, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
    }

    /** json: [{k:"subuh", n:"Subuh", t:epochMillis}, ...] dari halaman web */
    @Synchronized
    fun schedule(ctx: Context, json: String) {
        val p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val am = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val old = p.getInt("count", 0)
        for (i in 0 until old) am.cancel(pi(ctx, i, null, null, 0))

        val arr = try { JSONArray(json) } catch (e: Exception) { JSONArray() }
        val n = minOf(arr.length(), 100)
        val show = PendingIntent.getActivity(
            ctx, 99, Intent(ctx, MainActivity::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val now = System.currentTimeMillis()
        for (i in 0 until n) {
            val o = arr.getJSONObject(i)
            val ts = o.getLong("t")
            if (ts <= now) continue
            am.setAlarmClock(
                AlarmManager.AlarmClockInfo(ts, show),
                pi(ctx, i, o.optString("n", "Adzan"), o.optString("k", ""), ts)
            )
        }
        p.edit().putInt("count", n).putString("json", json).apply()
    }

    fun restore(ctx: Context) {
        val p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val j = p.getString("json", null) ?: return
        schedule(ctx, j)
    }
}
