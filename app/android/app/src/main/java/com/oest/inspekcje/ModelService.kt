package com.oest.inspekcje

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper

/**
 * Usługa na pierwszym planie na czas, gdy Gemma czyta zdjęcie (Water Feature: odczyt kartki, Grzegorz 05/12/2026: „przerywa się po wyjściu z apki”).
 * Bez niej Android przy przełączeniu na inną apkę może zamknąć OEST razem z modelem w pamięci – odczyt ginie. Powiadomienie „Gemma czyta zdjęcie…”
 * jest widoczne tylko w trakcie odczytu. Wywołuje ją ModelPlugin.generate (tylko ze zdjęciem): start(...) przed odczytem, stop() po nim.
 */
class ModelService : Service() {
    companion object {
        private const val KANAL = "oest-gemma"
        @Volatile private var ten: ModelService? = null
        @Volatile private var trwa = 0
        fun start(ctx: Context, tekst: String) {
            synchronized(this) { trwa++ }
            try { ctx.startForegroundService(Intent(ctx, ModelService::class.java).putExtra("tekst", tekst)) } catch (_: Throwable) { synchronized(this) { trwa-- } }
        }
        fun stop() {
            synchronized(this) { if (trwa > 0) trwa-- }
            Handler(Looper.getMainLooper()).post { val s = ten; if (s != null && trwa == 0) s.zakoncz() }
        }
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        ten = this
        val nm = getSystemService(NotificationManager::class.java)
        nm.createNotificationChannel(NotificationChannel(KANAL, "Gemma", NotificationManager.IMPORTANCE_LOW))
        val n = Notification.Builder(this, KANAL).setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(intent?.getStringExtra("tekst") ?: "Gemma").setOngoing(true).build()
        if (Build.VERSION.SDK_INT >= 34) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE) else startForeground(1, n)
        if (trwa == 0) zakoncz() // odczyt skończył się, zanim usługa wystartowała
        return START_NOT_STICKY
    }

    private fun zakoncz() { stopForeground(STOP_FOREGROUND_REMOVE); stopSelf() }

    override fun onDestroy() { if (ten === this) ten = null; super.onDestroy() }
}
