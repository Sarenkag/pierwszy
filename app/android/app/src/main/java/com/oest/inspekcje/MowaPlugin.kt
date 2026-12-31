package com.oest.inspekcje

import android.util.Base64
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.google.mediapipe.tasks.audio.audiotranscriber.AudioTranscriber
import com.google.mediapipe.tasks.audio.audiotranscriber.AudioTranscriber.AudioTranscriberOptions
import com.google.mediapipe.tasks.core.BaseOptions
import com.google.mediapipe.tasks.core.Delegate
import java.util.concurrent.Executors

/**
 * Mowa → tekst na telefonie (Grzegorz 28/11/2026): model Parakeet TDT 0.6B PL – shefowl/parakeet-tdt-0.6b-pl (MediaPipe AudioTranscriber, CPU),
 * jeden plik w folderze Modele, czytany bez kopii. Ładowany przy otwarciu OEST, zwalniany przy wyjściu z apki.
 * Wejście: nagranie WAV z HandoverTools (PCM 16 bit, mono, 16 kHz). Język, interpunkcję i wielkie litery dobiera model.
 */
@CapacitorPlugin(name = "OESTMowa")
class MowaPlugin : Plugin() {
    private val worker = Executors.newSingleThreadExecutor()
    private var transcriber: AudioTranscriber? = null

    override fun load() { worker.execute { try { open() } catch (_: Throwable) {} } }

    /** {data: WAV base64} → {text} */
    @PluginMethod fun transcribe(call: PluginCall) {
        val encoded = call.getString("data", "")!!
        if (encoded.length > MAX_PCM * 2) { call.reject("AUDIO_SIZE"); return }
        val wav: ByteArray
        try { wav = Base64.decode(encoded, Base64.DEFAULT); require(wav.size >= 44 && wav.copyOfRange(0, 4).contentEquals(RIFF) && wav.copyOfRange(8, 12).contentEquals(WAVE)) } catch (e: Throwable) { call.reject("AUDIO_FORMAT"); return }
        val samples = FloatArray((wav.size - 44) / 2)
        var peak = 0
        for (i in samples.indices) {
            val v = ((wav[44 + i * 2].toInt() and 0xff) or (wav[45 + i * 2].toInt() shl 8)).toShort().toInt()
            if (Math.abs(v) > peak) peak = Math.abs(v)
            samples[i] = v / 32768f
        }
        if (peak < 300) { call.reject("AUDIO_SILENT"); return } // prawie zero = mikrofon nic nie złapał
        worker.execute {
            try {
                // pomiar czasu dyktowania (Grzegorz 17/12/2026)
                val start = android.os.SystemClock.elapsedRealtime()
                val t = open()
                val openMs = android.os.SystemClock.elapsedRealtime() - start
                val text = t.transcribe(samples, true).text.trim()
                if (text.isEmpty()) { call.reject("SPEECH_EMPTY"); return@execute }
                val ms = android.os.SystemClock.elapsedRealtime() - start
                android.util.Log.i("OEST-czas", "mowa ms=$ms znaki=${text.length}")
                android.util.Log.i("OEST-czas", "mowa open ms=$openMs") // pomiar czasu dyktowania, brakujące kroki (Grzegorz 28/12/2026)
                val out = JSObject(); out.put("text", text); out.put("ms", ms); call.resolve(out)
            } catch (e: IllegalStateException) {
                call.reject(e.message ?: "SPEECH_FAILED")
            } catch (e: Throwable) {
                call.reject("SPEECH_FAILED: " + (e.message ?: e.javaClass.simpleName))
            }
        }
    }

    /** Silnik raz na cały czas działania apki; brak pliku albo zgody = czytelny kod błędu. */
    private fun open(): AudioTranscriber {
        transcriber?.let { return it }
        if (!Modele.access()) throw IllegalStateException("SPEECH_FILES_ACCESS")
        if (!Modele.ok(NAME)) throw IllegalStateException("SPEECH_MODEL_MISSING")
        val options = AudioTranscriberOptions.builder()
            .setBaseOptions(BaseOptions.builder().setModelAssetPath(Modele.file(NAME).path).setDelegate(Delegate.CPU).build())
            .setSampleRateHz(RATE)
            .setCacheDir(context.cacheDir.absolutePath)
            .build()
        val t = AudioTranscriber.createFromOptions(context, options)
        t.prewarm()
        transcriber = t
        return t
    }

    override fun handleOnDestroy() { worker.execute { try { transcriber?.close() } catch (_: Throwable) {}; transcriber = null }; worker.shutdown(); super.handleOnDestroy() }

    companion object {
        const val NAME = "parakeet_tdt_0.6b_pl_5s_i8_stateful.litertlm"
        private const val RATE = 16000
        private const val MAX_PCM = RATE * 2 * 120 // 2 min nagrania (limit OESTVoice)
        private val RIFF = "RIFF".toByteArray()
        private val WAVE = "WAVE".toByteArray()
    }
}
