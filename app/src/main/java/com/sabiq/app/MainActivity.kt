package com.sabiq.app

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.hardware.GeomagneticField
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.net.Uri
import android.provider.Settings
import android.os.Build
import android.os.Bundle
import android.os.VibrationEffect
import android.os.Vibrator
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.util.Base64
import android.webkit.GeolocationPermissions
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.webkit.WebViewAssetLoader
import org.json.JSONObject
import java.io.File
import java.util.Locale
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.sin

class MainActivity : Activity(), SensorEventListener {

    companion object {
        @Volatile
        var instance: MainActivity? = null
        const val EXTRA_NAME = "ring_name"
        const val EXTRA_KEY = "ring_key"
        private const val REQ_NOTIF = 11
        private const val REQ_LOC = 12
        private const val REQ_FILE = 13
        private const val HOST = "appassets.androidplatform.net"
    }

    private lateinit var web: WebView
    private var fileCb: ValueCallback<Array<Uri>>? = null
    private var geoOrigin: String? = null
    private var geoCb: GeolocationPermissions.Callback? = null
    private var pageLoaded = false
    private var pendingRing: Pair<String, String>? = null

    // kompas
    private var sm: SensorManager? = null
    private var compassWanted = false
    private var declination = 0f
    private var sinA = 0f
    private var cosA = 0f
    private var hasA = false
    private var lastPush = 0L

    // suara Arab untuk Doa Harian (TextToSpeech bawaan perangkat)
    private var tts: TextToSpeech? = null
    private var ttsLangOk = false
    private var ttsInit = false
    private var ttsPending: String? = null

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        web = WebView(this)
        setContentView(web)
        web.setBackgroundColor(Color.parseColor("#07110e"))

        val s = web.settings
        s.javaScriptEnabled = true
        s.domStorageEnabled = true
        s.mediaPlaybackRequiresUserGesture = false
        s.allowFileAccess = false
        s.allowContentAccess = false
        s.setGeolocationEnabled(true)

        val loader = WebViewAssetLoader.Builder()
            .setDomain(HOST)
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView, request: WebResourceRequest
            ): WebResourceResponse? = loader.shouldInterceptRequest(request.url)

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                if (request.url.host == HOST) return false
                try { startActivity(Intent(Intent.ACTION_VIEW, request.url)) } catch (_: Exception) {}
                return true
            }

            override fun onPageFinished(view: WebView, url: String) {
                pageLoaded = true
                pendingRing?.let { showRing(it.first, it.second) }
                pendingRing = null
            }
        }

        web.webChromeClient = object : WebChromeClient() {
            override fun onGeolocationPermissionsShowPrompt(
                origin: String, callback: GeolocationPermissions.Callback
            ) {
                if (hasLocation()) {
                    callback.invoke(origin, true, false)
                } else {
                    geoOrigin = origin
                    geoCb = callback
                    requestPermissions(
                        arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION),
                        REQ_LOC
                    )
                }
            }

            override fun onShowFileChooser(
                w: WebView, cb: ValueCallback<Array<Uri>>, params: FileChooserParams
            ): Boolean {
                fileCb?.onReceiveValue(null)
                fileCb = cb
                val i = Intent(Intent.ACTION_GET_CONTENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "audio/*"
                }
                return try {
                    startActivityForResult(Intent.createChooser(i, "Pilih file adzan"), REQ_FILE)
                    true
                } catch (e: Exception) {
                    fileCb = null
                    false
                }
            }
        }

        web.addJavascriptInterface(Bridge(), "AndroidBridge")
        handleIntent(intent)
        web.loadUrl("https://$HOST/assets/index.html")

        if (Build.VERSION.SDK_INT >= 33 &&
            checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), REQ_NOTIF)
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleIntent(intent)
    }

    private fun handleIntent(i: Intent?) {
        val n = i?.getStringExtra(EXTRA_NAME) ?: return
        val k = i.getStringExtra(EXTRA_KEY) ?: ""
        i.removeExtra(EXTRA_NAME)
        i.removeExtra(EXTRA_KEY)
        if (pageLoaded) showRing(n, k) else pendingRing = Pair(n, k)
    }

    fun showRing(name: String, key: String) {
        if (!pageLoaded) { pendingRing = Pair(name, key); return }
        web.evaluateJavascript("window.nativeRing&&nativeRing(${JSONObject.quote(name)},${JSONObject.quote(key)})", null)
    }

    fun hideRing() {
        if (!pageLoaded) return
        web.evaluateJavascript("try{document.getElementById('ov').classList.remove('on')}catch(e){}", null)
    }

    private fun hasLocation() =
        checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED ||
            checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED

    override fun onRequestPermissionsResult(code: Int, perms: Array<out String>, res: IntArray) {
        super.onRequestPermissionsResult(code, perms, res)
        if (code == REQ_LOC) {
            val ok = res.isNotEmpty() && res.any { it == PackageManager.PERMISSION_GRANTED }
            geoCb?.invoke(geoOrigin, ok, false)
            geoCb = null
            geoOrigin = null
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == REQ_FILE) {
            fileCb?.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultCode, data))
            fileCb = null
        }
    }

    // ---------- kompas ----------
    private fun startCompass(lat: Double, lng: Double) {
        declination = try {
            GeomagneticField(lat.toFloat(), lng.toFloat(), 0f, System.currentTimeMillis()).declination
        } catch (_: Exception) { 0f }
        compassWanted = true
        hasA = false
        registerCompass()
    }

    private fun registerCompass() {
        val m = sm ?: (getSystemService(SENSOR_SERVICE) as SensorManager).also { sm = it }
        val rv = m.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR) ?: return
        m.unregisterListener(this)
        m.registerListener(this, rv, SensorManager.SENSOR_DELAY_UI)
    }

    override fun onSensorChanged(e: SensorEvent) {
        val r = FloatArray(9)
        SensorManager.getRotationMatrixFromVector(r, e.values)
        val m = if (abs(r[8]) > 0.75f) r else {
            val out = FloatArray(9)
            SensorManager.remapCoordinateSystem(r, SensorManager.AXIS_X, SensorManager.AXIS_Z, out)
            out
        }
        val o = FloatArray(3)
        SensorManager.getOrientation(m, o)
        val az = o[0]
        if (!hasA) { sinA = sin(az); cosA = cos(az); hasA = true }
        else { sinA = sinA * 0.8f + sin(az) * 0.2f; cosA = cosA * 0.8f + cos(az) * 0.2f }

        val now = System.currentTimeMillis()
        if (now - lastPush < 60 || !pageLoaded) return
        lastPush = now
        var deg = Math.toDegrees(atan2(sinA, cosA).toDouble()) + declination
        deg = ((deg % 360) + 360) % 360
        web.evaluateJavascript("window.nativeHeading&&nativeHeading(${"%.1f".format(java.util.Locale.US, deg)})", null)
    }

    override fun onAccuracyChanged(s: Sensor?, a: Int) {}

    // ---------- tombol kembali: tutup sub-halaman dulu ----------
    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (!pageLoaded) { moveTaskToBack(true); return }
        web.evaluateJavascript("(function(){try{return !!(window.V2&&V2.back())}catch(e){return false}})()") { r ->
            if (r != "true") moveTaskToBack(true)
        }
    }

    // ---------- suara Arab ----------
    private fun jsTts(state: String) {
        if (pageLoaded) web.evaluateJavascript("window.nativeTts&&nativeTts('$state')", null)
    }

    private fun ttsSpeakNow(text: String) {
        val t = tts ?: return
        t.setSpeechRate(0.85f)
        val r = t.speak(text, TextToSpeech.QUEUE_FLUSH, null, "doa")
        if (r == TextToSpeech.ERROR) jsTts("error")
    }

    private fun ttsSpeak(text: String) {
        if (tts != null) {
            if (!ttsInit) ttsPending = text
            else if (ttsLangOk) ttsSpeakNow(text)
            else jsTts("nolang")
            return
        }
        ttsPending = text
        tts = TextToSpeech(applicationContext) { status ->
            if (status != TextToSpeech.SUCCESS) {
                tts = null
                ttsInit = false
                jsTts("error")
            } else {
                ttsInit = true
                val t = tts
                val r = t?.setLanguage(Locale("ar")) ?: TextToSpeech.LANG_NOT_SUPPORTED
                ttsLangOk = r != TextToSpeech.LANG_MISSING_DATA && r != TextToSpeech.LANG_NOT_SUPPORTED
                if (ttsLangOk) {
                    t?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                        override fun onStart(utteranceId: String?) {}
                        override fun onDone(utteranceId: String?) { runOnUiThread { jsTts("done") } }
                        @Deprecated("Deprecated in Java")
                        override fun onError(utteranceId: String?) { runOnUiThread { jsTts("error") } }
                    })
                    ttsSpeakNow(ttsPending ?: text)
                } else {
                    jsTts("nolang")
                }
            }
        }
    }

    // ---------- lifecycle ----------
    override fun onStart() { super.onStart(); instance = this }
    override fun onStop() { if (instance === this) instance = null; super.onStop() }

    override fun onResume() {
        super.onResume()
        if (compassWanted) registerCompass()
        web.onResume()
    }

    override fun onPause() {
        sm?.unregisterListener(this)
        try { tts?.stop() } catch (_: Exception) {}
        super.onPause()
    }

    override fun onDestroy() {
        try { tts?.shutdown() } catch (_: Exception) {}
        tts = null
        web.removeJavascriptInterface("AndroidBridge")
        web.destroy()
        super.onDestroy()
    }

    // ---------- jembatan JS -> native ----------
    inner class Bridge {
        @JavascriptInterface
        fun schedule(json: String) {
            try { Scheduler.schedule(applicationContext, json) } catch (_: Exception) {}
        }

        @JavascriptInterface
        fun stopAdzan() { AdzanService.stopNow() }

        @JavascriptInterface
        fun requestPermissions() {
            runOnUiThread {
                if (Build.VERSION.SDK_INT >= 33 &&
                    checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
                ) {
                    this@MainActivity.requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), REQ_NOTIF)
                }
            }
        }

        @JavascriptInterface
        fun startCompass(lat: Double, lng: Double) {
            runOnUiThread { this@MainActivity.startCompass(lat, lng) }
        }

        @JavascriptInterface
        fun stopCompass() {
            runOnUiThread {
                compassWanted = false
                sm?.unregisterListener(this@MainActivity)
            }
        }

        @JavascriptInterface
        fun status(): String = try { Scheduler.status(applicationContext) } catch (e: Exception) { "{}" }

        @JavascriptInterface
        fun testAlarm() {
            try { Scheduler.test(applicationContext) } catch (_: Exception) {}
        }

        @JavascriptInterface
        fun openSettings(kind: String) {
            runOnUiThread {
                val pkg = Uri.parse("package:$packageName")
                try {
                    val i = when (kind) {
                        "notif" -> Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                            .putExtra(Settings.EXTRA_APP_PACKAGE, packageName)
                        "battery" -> Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).setData(pkg)
                        else -> if (Build.VERSION.SDK_INT >= 34)
                            Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT).setData(pkg)
                        else Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).setData(pkg)
                    }
                    startActivity(i)
                } catch (e: Exception) {
                    try { startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).setData(pkg)) } catch (_: Exception) {}
                }
            }
        }

        /** getaran singkat untuk tasbih (lebih terasa daripada navigator.vibrate) */
        @JavascriptInterface
        fun haptic(ms: Int) {
            try {
                @Suppress("DEPRECATION")
                val v = getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
                val d = ms.toLong().coerceIn(18L, 500L)
                v.vibrate(VibrationEffect.createOneShot(d, VibrationEffect.DEFAULT_AMPLITUDE))
            } catch (_: Exception) {}
        }

        /** navigasi Google Maps ke koordinat; mode: driving | walking | two-wheeler */
        @JavascriptInterface
        fun openMaps(lat: Double, lng: Double, mode: String) {
            runOnUiThread {
                val m = if (mode == "walking" || mode == "two-wheeler") mode else "driving"
                val uri = Uri.parse("https://www.google.com/maps/dir/?api=1&destination=$lat,$lng&travelmode=$m")
                try {
                    startActivity(Intent(Intent.ACTION_VIEW, uri).setPackage("com.google.android.apps.maps"))
                } catch (e: Exception) {
                    try { startActivity(Intent(Intent.ACTION_VIEW, uri)) } catch (_: Exception) {}
                }
            }
        }

        /** buka tautan https di aplikasi/peramban luar */
        @JavascriptInterface
        fun openUrl(url: String) {
            if (!url.startsWith("https://")) return
            runOnUiThread {
                try { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url))) } catch (_: Exception) {}
            }
        }

        @JavascriptInterface
        fun speak(text: String) { runOnUiThread { ttsSpeak(text) } }

        @JavascriptInterface
        fun stopSpeak() { runOnUiThread { try { tts?.stop() } catch (_: Exception) {} } }

        @JavascriptInterface
        fun ttsSettings() {
            runOnUiThread {
                try {
                    startActivity(Intent("com.android.settings.TTS_SETTINGS"))
                } catch (e: Exception) {
                    try { startActivity(Intent(Settings.ACTION_SETTINGS)) } catch (_: Exception) {}
                }
            }
        }

        @JavascriptInterface
        fun saveCustomAudio(b64: String) {
            val dir = filesDir
            Thread {
                try { File(dir, "custom_adzan").writeBytes(Base64.decode(b64, Base64.DEFAULT)) } catch (_: Exception) {}
            }.start()
        }
    }
}
