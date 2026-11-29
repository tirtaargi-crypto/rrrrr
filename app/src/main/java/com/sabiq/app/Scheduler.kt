package com.sabiq.app

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.app.NotificationManager
import android.os.PowerManager
import org.json.JSONArray
import org.json.JSONObject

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
        val n = minOf(arr.length(), 90)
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

    /** alarm uji: berbunyi 10 detik lagi lewat jalur yang sama dengan alarm adzan */
    fun test(ctx: Context) {
        val am = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val ts = System.currentTimeMillis() + 10_000
        val show = PendingIntent.getActivity(
            ctx, 99, Intent(ctx, MainActivity::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        am.setAlarmClock(AlarmManager.AlarmClockInfo(ts, show), pi(ctx, 9000, "Tes Alarm", "", ts))
    }

    fun status(ctx: Context): String {
        val p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val now = System.currentTimeMillis()
        var next = 0L
        var nn = ""
        var cnt = 0
        try {
            val arr = JSONArray(p.getString("json", "[]"))
            for (i in 0 until arr.length()) {
                val o = arr.getJSONObject(i)
                val t = o.getLong("t")
                if (t > now) {
                    cnt++
                    if (next == 0L || t < next) { next = t; nn = o.optString("n") }
                }
            }
        } catch (_: Exception) {}
        val nm = ctx.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val pm = ctx.getSystemService(Context.POWER_SERVICE) as PowerManager
        return JSONObject()
            .put("next", next).put("nextName", nn).put("count", cnt)
            .put("lastFire", p.getLong("lastFire", 0L))
            .put("lastErr", p.getString("lastErr", "") ?: "")
            .put("notif", nm.areNotificationsEnabled())
            .put("battery", pm.isIgnoringBatteryOptimizations(ctx.packageName))
            .toString()
    }

    fun log(ctx: Context, err: String?) {
        val e = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
        if (err == null) e.putLong("lastFire", System.currentTimeMillis()).putString("lastErr", "")
        else e.putString("lastErr", err.take(80))
        e.apply()
    }
}
