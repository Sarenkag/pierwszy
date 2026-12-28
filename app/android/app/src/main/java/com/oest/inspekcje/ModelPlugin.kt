package com.oest.inspekcje

import android.app.DownloadManager
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.media.ExifInterface
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.util.Base64
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.google.ai.edge.litertlm.Backend
import com.google.ai.edge.litertlm.Content
import com.google.ai.edge.litertlm.Contents
import com.google.ai.edge.litertlm.Conversation
import com.google.ai.edge.litertlm.ConversationConfig
import com.google.ai.edge.litertlm.Engine
import com.google.ai.edge.litertlm.EngineConfig
import com.google.ai.edge.litertlm.Message
import com.google.ai.edge.litertlm.SamplerConfig
import com.google.ai.edge.litertlm.SpeculativeDecodingConfig
import com.google.ai.edge.litertlm.SpeculativeDecodingMode
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.withTimeoutOrNull
import java.io.ByteArrayOutputStream
import java.io.File
import java.util.concurrent.Executors

/**
 * Model tekstowy na telefonie (LiteRT-LM, Gemma 4 E2B/E4B). Jeden plik na telefonie (Grzegorz 25/11/2026): najpierw folder
 * „Modele” w pamięci telefonu (czytany na miejscu, bez kopii; wymaga zgody „Dostęp do wszystkich plików”), a gdy go tam nie ma –
 * plik pobrany raz przez Wi-Fi (DownloadManager) do katalogu apki. Potem wszystko offline. Jedno zadanie naraz.
 * Silnik ładowany przy otwarciu OEST (preload) i zwalniany dopiero przy wyjściu z apki (Grzegorz 28/11/2026).
 */
@CapacitorPlugin(name = "OESTModel")
class ModelPlugin : Plugin() {
    private val worker = Executors.newSingleThreadExecutor()
    private var engine: Engine? = null
    private var engineFile: String = ""
    /** Czat z Gemmą (Grzegorz 27/11/2026): jedna trwała rozmowa biblioteki – każda wiadomość to kolejna tura (wzór Google LiteRT-LM). */
    private var chat: Conversation? = null
    private var chatKey: String = ""

    private fun dir(): File = File(context.getExternalFilesDir(null) ?: context.filesDir, "models").also { it.mkdirs() }
    /** Plik, z którego czytamy: folder Modele (Modele.kt), a gdy go tam nie ma – kopia pobrana przez apkę. */
    private fun fileFor(name: String): File = if (Modele.ok(name)) Modele.file(name) else File(dir(), name)
    private fun safeName(n: String): String { require(Regex("^[A-Za-z0-9._-]{1,80}\\.litertlm$").matches(n)) { "MODEL_NAME" }; return n }
    private fun prefs() = context.getSharedPreferences("oest-model", Context.MODE_PRIVATE)
    private fun dm() = context.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager

    @PluginMethod fun status(call: PluginCall) {
        try {
            val t0 = android.os.SystemClock.elapsedRealtime()
            val name = safeName(call.getString("name", "")!!)
            val isShared = Modele.ok(name)
            val file = fileFor(name)
            val out = JSObject()
            out.put("supported", Build.VERSION.SDK_INT >= 31)
            out.put("access", Modele.access())
            out.put("shared", isShared)
            out.put("ready", file.exists() && file.length() > 0 && (isShared || prefs().getLong("dl:$name", -1L) == -1L))
            out.put("bytes", if (file.exists()) file.length() else 0L)
            out.put("loaded", engine != null && engineFile == file.path)
            val id = prefs().getLong("dl:$name", -1L)
            if (id >= 0) {
                dm().query(DownloadManager.Query().setFilterById(id)).use { c ->
                    if (c.moveToFirst()) {
                        val st = c.getInt(c.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS))
                        val got = c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR))
                        val total = c.getLong(c.getColumnIndexOrThrow(DownloadManager.COLUMN_TOTAL_SIZE_BYTES))
                        when (st) {
                            DownloadManager.STATUS_SUCCESSFUL -> { prefs().edit().remove("dl:$name").apply(); out.put("ready", file.exists() && file.length() > 0) }
                            DownloadManager.STATUS_FAILED -> { prefs().edit().remove("dl:$name").apply(); file.delete(); out.put("error", "DOWNLOAD_FAILED_" + c.getInt(c.getColumnIndexOrThrow(DownloadManager.COLUMN_REASON))) }
                            else -> {
                                out.put("downloading", true)
                                out.put("paused", st == DownloadManager.STATUS_PAUSED || st == DownloadManager.STATUS_PENDING)
                                // zlecenie jest tylko po Wi-Fi (download()), więc pobór, który jeszcze nie ruszył, czeka na Wi-Fi – użytkownik dostaje powód
                                if (st == DownloadManager.STATUS_PENDING) out.put("pausedReason", "WAITING_FOR_WIFI")
                                out.put("got", got); out.put("total", total)
                            }
                        }
                    } else prefs().edit().remove("dl:$name").apply()
                }
            }
            val ms = android.os.SystemClock.elapsedRealtime() - t0
            android.util.Log.i("OEST-czas", "model status ms=$ms") // pomiar czasu dyktowania, brakujące kroki (Grzegorz 28/12/2026)
            call.resolve(out)
        } catch (e: Throwable) { call.reject("MODEL_STATUS: " + e.message) }
    }

    @PluginMethod fun download(call: PluginCall) {
        if (Build.VERSION.SDK_INT < 31) { call.reject("MODEL_ANDROID_TOO_OLD"); return }
        try {
            val name = safeName(call.getString("name", "")!!)
            val url = call.getString("url", "")!!
            require(url.startsWith("https://huggingface.co/litert-community/")) { "MODEL_URL" }
            if (prefs().getLong("dl:$name", -1L) >= 0) { call.resolve(); return }
            if (Modele.ok(name)) { call.resolve(); return } // jest już w folderze Modele – druga kopia niepotrzebna
            val file = File(dir(), name); file.delete()
            val req = DownloadManager.Request(Uri.parse(url))
                .setTitle("OEST: model tekstowy")
                .setDescription(name)
                .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE)
                .setAllowedNetworkTypes(DownloadManager.Request.NETWORK_WIFI)
                .setAllowedOverMetered(false)
                .setDestinationUri(Uri.fromFile(file))
            prefs().edit().putLong("dl:$name", dm().enqueue(req)).apply()
            call.resolve()
        } catch (e: Throwable) { call.reject("MODEL_DOWNLOAD: " + e.message) }
    }

    @PluginMethod fun remove(call: PluginCall) {
        try {
            val name = safeName(call.getString("name", "")!!)
            val id = prefs().getLong("dl:$name", -1L)
            if (id >= 0) { dm().remove(id); prefs().edit().remove("dl:$name").apply() }
            worker.execute {
                val file = File(dir(), name) // usuwa tylko kopię apki; pliku z folderu Modele apka nie kasuje
                if (engineFile == file.path) closeEngine()
                file.delete(); call.resolve()
            }
        } catch (e: Throwable) { call.reject("MODEL_REMOVE: " + e.message) }
    }

    /** Otwiera ustawienia Androida „Dostęp do wszystkich plików” dla OEST (odczyt folderu Modele). */
    @PluginMethod fun allowFiles(call: PluginCall) {
        if (Build.VERSION.SDK_INT < 30 || Modele.access()) { call.resolve(); return }
        try {
            val i = Intent(Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION, Uri.parse("package:" + context.packageName))
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            try { context.startActivity(i) } catch (_: Throwable) {
                context.startActivity(Intent(Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            }
            call.resolve()
        } catch (e: Throwable) { call.reject("MODEL_ACCESS: " + e.message) }
    }

    /** {name, system, prompt, image?, temperature?, powiadomienie?} → {text}; image = zdjęcie JPEG/PNG w base64 (opis zdjęcia, Grzegorz 28/11/2026);
     *  powiadomienie = tekst powiadomienia w trakcie odczytu zdjęcia (ModelService) */
    @PluginMethod fun generate(call: PluginCall) {
        val name: String; val system = call.getString("system", "")!!; val prompt = call.getString("prompt", "")!!
        try { name = safeName(call.getString("name", "")!!) } catch (e: Throwable) { call.reject("MODEL_NAME"); return }
        if (Build.VERSION.SDK_INT < 31) { call.reject("MODEL_ANDROID_TOO_OLD"); return }
        if (prompt.isBlank() || prompt.length > 20000 || system.length > 8000) { call.reject("MODEL_INPUT"); return }
        val image64 = call.getString("image")
        if (image64 != null && (image64.isBlank() || image64.length > 40_000_000)) { call.reject("MODEL_INPUT"); return }
        val temperature = call.getDouble("temperature") ?: 0.2
        // ze zdjęciem (odczyt trwa minutę i dłużej): usługa na pierwszym planie, żeby wyjście z apki nie przerwało odczytu (ModelService)
        val fgs = image64 != null
        if (fgs) ModelService.start(context, call.getString("powiadomienie", "Gemma")!!)
        worker.execute {
            try {
                val file = fileFor(name)
                if (!file.exists() || (file.parentFile == dir() && stillDownloading(name))) throw IllegalStateException("MODEL_NOT_DOWNLOADED")
                val eng = load(file)
                closeChat() // silnik trzyma jedną rozmowę naraz; czat wróci z historii przy następnej wiadomości
                val cfg = ConversationConfig(
                    systemInstruction = Contents.of(system),
                    samplerConfig = SamplerConfig(topK = 20, topP = 0.9, temperature = temperature),
                )
                val image = image64?.let { jpeg(Base64.decode(it, Base64.DEFAULT)) }
                // pomiar czasu dyktowania Gemma: samo sendMessage (Grzegorz 17/12/2026)
                var ms = 0L
                var convMs = 0L
                val convStart = android.os.SystemClock.elapsedRealtime()
                val text = eng.createConversation(cfg).use { conv ->
                    val start = android.os.SystemClock.elapsedRealtime()
                    convMs = start - convStart
                    val t = withDeadline { if (image != null) conv.sendMessage(Contents.of(Content.ImageBytes(image), Content.Text(prompt))) else conv.sendMessage(prompt) }.toString()
                    ms = android.os.SystemClock.elapsedRealtime() - start
                    t
                }
                android.util.Log.i("OEST-czas", "gemma generate ms=$ms znaki=${text.trim().length}")
                android.util.Log.i("OEST-czas", "gemma conversation ms=$convMs") // pomiar czasu dyktowania, brakujące kroki (Grzegorz 28/12/2026)
                val out = JSObject(); out.put("text", text.trim()); out.put("ms", ms); call.resolve(out)
            } catch (e: Throwable) {
                call.reject("MODEL_FAILED: " + (e.message ?: e.javaClass.simpleName))
            } finally { if (fgs) ModelService.stop() }
        }
    }

    /** {name, system, message, history:[{role:'user'|'model', text}]} → {text}. history wczytywana tylko przy zakładaniu rozmowy (start apki, po pracy agenta, po zwolnieniu silnika). */
    @PluginMethod fun chat(call: PluginCall) {
        val name: String; val system = call.getString("system", "")!!; val message = call.getString("message", "")!!
        try { name = safeName(call.getString("name", "")!!) } catch (e: Throwable) { call.reject("MODEL_NAME"); return }
        if (Build.VERSION.SDK_INT < 31) { call.reject("MODEL_ANDROID_TOO_OLD"); return }
        if (message.isBlank() || message.length > 20000 || system.length > 8000) { call.reject("MODEL_INPUT"); return }
        val history = mutableListOf<Message>()
        try {
            val arr = call.getArray("history")
            if (arr != null) for (i in 0 until arr.length()) {
                val o = arr.getJSONObject(i); val t = o.optString("text", "")
                if (t.isNotBlank()) history.add(if (o.optString("role") == "model") Message.model(t) else Message.user(t))
            }
        } catch (e: Throwable) { call.reject("MODEL_INPUT"); return }
        val temperature = call.getDouble("temperature") ?: 0.2
        worker.execute {
            try {
                val file = fileFor(name)
                if (!file.exists() || (file.parentFile == dir() && stillDownloading(name))) throw IllegalStateException("MODEL_NOT_DOWNLOADED")
                val eng = load(file)
                val key = file.path + "\n" + system
                val conv = chat?.takeIf { chatKey == key } ?: run {
                    closeChat()
                    eng.createConversation(ConversationConfig(
                        systemInstruction = Contents.of(system),
                        initialMessages = history,
                        samplerConfig = SamplerConfig(topK = 20, topP = 0.9, temperature = temperature),
                    )).also { chat = it; chatKey = key }
                }
                // pomiar czasu dyktowania Gemma: samo sendMessage (Grzegorz 17/12/2026)
                val start = android.os.SystemClock.elapsedRealtime()
                val text = withDeadline { conv.sendMessage(message) }.toString()
                val ms = android.os.SystemClock.elapsedRealtime() - start
                android.util.Log.i("OEST-czas", "gemma chat ms=$ms znaki=${text.trim().length}")
                val out = JSObject(); out.put("text", text.trim()); out.put("ms", ms); call.resolve(out)
            } catch (e: Throwable) {
                closeChat()
                call.reject("MODEL_FAILED: " + (e.message ?: e.javaClass.simpleName))
            }
        }
    }

    /** „Nowa rozmowa”: zamyka rozmowę czatu w bibliotece. */
    @PluginMethod fun chatReset(call: PluginCall) { worker.execute { closeChat(); call.resolve() } }

    @PluginMethod fun unload(call: PluginCall) { worker.execute { closeEngine(); call.resolve() } }

    /** {name}: ładuje silnik od razu przy otwarciu OEST, żeby pierwsza notatka nie czekała; brak pliku = nic nie robi. */
    @PluginMethod fun preload(call: PluginCall) {
        val name: String
        try { name = safeName(call.getString("name", "")!!) } catch (e: Throwable) { call.reject("MODEL_NAME"); return }
        if (Build.VERSION.SDK_INT < 31) { call.resolve(); return }
        worker.execute {
            try {
                val file = fileFor(name)
                if (file.exists() && !(file.parentFile == dir() && stillDownloading(name))) load(file)
                call.resolve()
            } catch (e: Throwable) { call.reject("MODEL_FAILED: " + (e.message ?: e.javaClass.simpleName)) }
        }
    }

    private fun load(file: File): Engine {
        engine?.let { if (engineFile == file.path) return it }
        closeEngine()
        // Gemma na GPU, przy błędzie CPU jak dotąd (Grzegorz 28/12/2026)
        val g = Engine(EngineConfig(modelPath = file.path, backend = Backend.GPU(), visionBackend = Backend.GPU(), cacheDir = context.cacheDir.path))
        try {
            withDeadline { g.initialize() }
            engine = g; engineFile = file.path
            android.util.Log.i("OEST-czas", "gemma backend=GPU")
            return g
        } catch (t: Throwable) {
            try { g.close() } catch (_: Throwable) {}
            android.util.Log.w("OEST-czas", "GPU off: ${t.message}")
        }
        // visionBackend: Gemma 4 E2B/E4B widzi zdjęcia (opis zdjęcia, Grzegorz 28/11/2026)
        // MTP: speculativeDecodingConfig ON; telefon/model bez MTP – silnik zamykamy i ładujemy jak dotąd (Grzegorz 17/12/2026)
        val e = Engine(EngineConfig(modelPath = file.path, backend = Backend.CPU(), visionBackend = Backend.CPU(), cacheDir = context.cacheDir.path, speculativeDecodingConfig = SpeculativeDecodingConfig(SpeculativeDecodingMode.ON)))
        try {
            withDeadline { e.initialize() }
        } catch (t: Throwable) {
            try { e.close() } catch (_: Throwable) {}
            android.util.Log.w("OEST-czas", "MTP off: ${t.message}")
            val fallback = Engine(EngineConfig(modelPath = file.path, backend = Backend.CPU(), visionBackend = Backend.CPU(), cacheDir = context.cacheDir.path))
            withDeadline { fallback.initialize() }
            engine = fallback; engineFile = file.path
            android.util.Log.i("OEST-czas", "gemma backend=CPU") // CPU jak dotąd (Grzegorz 28/12/2026)
            return fallback
        }
        engine = e; engineFile = file.path
        android.util.Log.i("OEST-czas", "gemma backend=CPU") // CPU jak dotąd (Grzegorz 28/12/2026)
        return e
    }

    /** Zdjęcie dla modelu: dłuższy bok najwyżej 1024 px, JPEG – mniej pamięci niż oryginał z aparatu. */
    private fun jpeg(bytes: ByteArray): ByteArray {
        val o = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeByteArray(bytes, 0, bytes.size, o)
        if (o.outWidth <= 0 || o.outHeight <= 0) throw IllegalArgumentException("MODEL_IMAGE")
        var sample = 1
        while (maxOf(o.outWidth, o.outHeight) / (sample * 2) >= MAX_IMAGE) sample *= 2
        val raw = BitmapFactory.decodeByteArray(bytes, 0, bytes.size, BitmapFactory.Options().apply { inSampleSize = sample })
            ?: throw IllegalArgumentException("MODEL_IMAGE")
        // obrót z EXIF (zdjęcie z galerii bywa zapisane bokiem) i skala do MAX_IMAGE w jednym kroku
        val deg = try {
            when (ExifInterface(bytes.inputStream()).getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL)) {
                ExifInterface.ORIENTATION_ROTATE_90 -> 90f; ExifInterface.ORIENTATION_ROTATE_180 -> 180f; ExifInterface.ORIENTATION_ROTATE_270 -> 270f; else -> 0f
            }
        } catch (_: Throwable) { 0f }
        val k = minOf(1f, MAX_IMAGE.toFloat() / maxOf(raw.width, raw.height))
        val m = Matrix().apply { postScale(k, k); postRotate(deg) }
        val bmp = if (k < 1f || deg != 0f) Bitmap.createBitmap(raw, 0, 0, raw.width, raw.height, m, true) else raw
        return ByteArrayOutputStream().use { out -> bmp.compress(Bitmap.CompressFormat.JPEG, 90, out); out.toByteArray() }
    }

    /** Pobieranie w toku? Zakończone pobieranie czyści znacznik. */
    private fun stillDownloading(name: String): Boolean {
        val id = prefs().getLong("dl:$name", -1L); if (id < 0) return false
        dm().query(DownloadManager.Query().setFilterById(id)).use { c ->
            if (c.moveToFirst() && c.getInt(c.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS)) != DownloadManager.STATUS_SUCCESSFUL) return true
        }
        prefs().edit().remove("dl:$name").apply(); return false
    }

    /** Wywołanie modelu pod limitem czasu: zawieszone wywołanie kończy się błędem, worker wraca do pracy, a `finally` zamyka usługę. */
    private fun <T> withDeadline(block: suspend CoroutineScope.() -> T): T = runBlocking {
        withTimeoutOrNull(MODEL_TIMEOUT, block) ?: throw IllegalStateException("MODEL_TIMEOUT")
    }

    private fun closeChat() { try { chat?.close() } catch (_: Throwable) {} ; chat = null; chatKey = "" }
    private fun closeEngine() { closeChat(); try { engine?.close() } catch (_: Throwable) {} ; engine = null; engineFile = "" }

    private companion object { const val MAX_IMAGE = 1024; const val MODEL_TIMEOUT = 600_000L } // 10 minut: odczyt zdjęcia i wczytanie modelu są długie, dalej to zawieszone wywołanie

    override fun handleOnDestroy() { worker.execute { closeEngine() }; worker.shutdown(); super.handleOnDestroy() }
}
