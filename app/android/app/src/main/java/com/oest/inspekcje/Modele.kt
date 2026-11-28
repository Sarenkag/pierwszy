package com.oest.inspekcje

import android.os.Build
import android.os.Environment
import java.io.File

/** Wspólny folder modeli /sdcard/Modele (Grzegorz 25/11/2026): jeden plik na telefonie, czytany na miejscu, bez kopii. Gemma (ModelPlugin) i Parakeet (MowaPlugin). */
object Modele {
    fun file(name: String): File = File(Environment.getExternalStorageDirectory(), "Modele/$name")
    /** Zgoda Androida „Dostęp do wszystkich plików” – bez niej apka nie widzi folderu Modele. */
    fun access(): Boolean = Build.VERSION.SDK_INT < 30 || Environment.isExternalStorageManager()
    fun ok(name: String): Boolean = access() && file(name).let { it.isFile && it.canRead() && it.length() > 0 }
}
