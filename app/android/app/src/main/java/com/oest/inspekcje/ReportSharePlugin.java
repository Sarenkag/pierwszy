package com.oest.inspekcje;

import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.util.ArrayList;

// Wysyłka raportu bez serwera: zapisuje pliki (DOCX/PDF) w cache i otwiera wybór apki (Gmail itp.) z załącznikami.
@CapacitorPlugin(name = "ReportShare")
public class ReportSharePlugin extends Plugin {
    private static final long PRZECHOWANIE_PLIKU_MS = 86400000L; // 24 h

    @PluginMethod public void share(PluginCall call) {
        String subject = call.getString("subject", "Report"), body = call.getString("body", "");
        JSArray to = call.getArray("to", new JSArray()), files = call.getArray("files", new JSArray());
        if (files.length() == 0 || files.length() > 40) { call.reject("SHARE_INPUT"); return; }
        try {
            ArrayList<String> addr = new ArrayList<>();
            for (int i = 0; i < to.length(); i++) { String a = to.getString(i); if (a == null || !a.matches("[^\\s@,;<>]+@[^\\s@,;<>]+\\.[^\\s@,;<>]+")) { call.reject("SHARE_INPUT"); return; } addr.add(a); }
            File dir = new File(getContext().getCacheDir(), "report-share");
            if (!dir.exists() && !dir.mkdirs()) throw new IllegalStateException();
            File[] old = dir.listFiles();
            if (old != null) for (File f : old) if (f.lastModified() < System.currentTimeMillis() - PRZECHOWANIE_PLIKU_MS) f.delete();
            File sub = new File(dir, java.util.UUID.randomUUID().toString());
            if (!sub.mkdirs()) throw new IllegalStateException();
            ArrayList<Uri> uris = new ArrayList<>();
            for (int i = 0; i < files.length(); i++) {
                JSObject f = JSObject.fromJSONObject(files.getJSONObject(i));
                uris.add(uri(write(sub, f)));
            }
            Intent send = new Intent(uris.size() > 1 ? Intent.ACTION_SEND_MULTIPLE : Intent.ACTION_SEND);
            send.setType("*/*");
            if (!addr.isEmpty()) send.putExtra(Intent.EXTRA_EMAIL, addr.toArray(new String[0]));
            send.putExtra(Intent.EXTRA_SUBJECT, subject);
            send.putExtra(Intent.EXTRA_TEXT, body);
            if (uris.size() > 1) send.putParcelableArrayListExtra(Intent.EXTRA_STREAM, uris); else send.putExtra(Intent.EXTRA_STREAM, uris.get(0));
            ClipData clips = ClipData.newUri(getContext().getContentResolver(), "Report", uris.get(0));
            for (int i = 1; i < uris.size(); i++) clips.addItem(new ClipData.Item(uris.get(i)));
            send.setClipData(clips);
            send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().runOnUiThread(() -> {
                try { getActivity().startActivity(Intent.createChooser(send, subject)); call.resolve(new JSObject().put("status", "shared")); }
                catch (Exception e) { call.reject("SHARE_UNAVAILABLE"); }
            });
        } catch (Exception e) { call.reject("SHARE_FAILED"); }
    }

    // Sam tekst do dowolnej aplikacji (Grzegorz 27/11/2026: odpowiedź z czatu Gemmy, np. handover) – bez plików i bez adresów
    @PluginMethod public void text(PluginCall call) {
        String body = call.getString("body", ""), subject = call.getString("subject", "OEST");
        if (body.isEmpty() || body.length() > 100000) { call.reject("SHARE_INPUT"); return; }
        Intent send = new Intent(Intent.ACTION_SEND);
        send.setType("text/plain");
        send.putExtra(Intent.EXTRA_SUBJECT, subject);
        send.putExtra(Intent.EXTRA_TEXT, body);
        getActivity().runOnUiThread(() -> {
            try { getActivity().startActivity(Intent.createChooser(send, subject)); call.resolve(new JSObject().put("status", "shared")); }
            catch (Exception e) { call.reject("SHARE_UNAVAILABLE"); }
        });
    }

    // Podgląd raportu (Grzegorz 26/11/2026): ten sam PDF co do wysyłki, otwarty w przeglądarce PDF telefonu.
    // Jeden plik podglądu: każde otwarcie nadpisuje poprzedni (składany od nowa z poprawionych pól).
    @PluginMethod public void open(PluginCall call) {
        JSObject f = call.getObject("file");
        if (f == null || f.getString("data", "").isEmpty()) { call.reject("OPEN_INPUT"); return; }
        try {
            File dir = new File(new File(getContext().getCacheDir(), "report-share"), "podglad");
            File[] old = dir.listFiles();
            if (old != null) for (File x : old) if (x.lastModified() < System.currentTimeMillis() - PRZECHOWANIE_PLIKU_MS) x.delete();
            if (!dir.exists() && !dir.mkdirs()) throw new IllegalStateException();
            // podgląd w apce (PdfPodgladActivity), bez wyboru zewnętrznej aplikacji (Grzegorz 27/11/2026)
            Intent view = new Intent(getContext(), PdfPodgladActivity.class);
            view.putExtra(PdfPodgladActivity.PLIK, write(dir, f).getAbsolutePath());
            getActivity().runOnUiThread(() -> {
                try { getActivity().startActivity(view); call.resolve(new JSObject().put("status", "opened")); }
                catch (Exception e) { call.reject("OPEN_FAILED"); }
            });
        } catch (Exception e) { call.reject("OPEN_FAILED"); }
    }

    // Zapis pliku na telefon (Grzegorz 15/12/2026: Backup, odtworzone raporty "Ściągnij na telefon"): Pobrane/OEST/<name>.
    // Android 10+ przez MediaStore (bez uprawnień), starsze wprost do folderu Pobrane.
    @PluginMethod public void save(PluginCall call) {
        String name = call.getString("name", ""), data = call.getString("data", "");
        if (name.isEmpty() || data.isEmpty()) { call.reject("SAVE_INPUT"); return; }
        try {
            name = name.replaceAll("[\\\\/:*?\"<>|]", "_");
            byte[] bytes = Base64.decode(data, Base64.DEFAULT);
            String gdzie;
            if (android.os.Build.VERSION.SDK_INT >= 29) {
                android.content.ContentValues v = new android.content.ContentValues();
                v.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, name);
                v.put(android.provider.MediaStore.MediaColumns.MIME_TYPE, name.toLowerCase().endsWith(".zip") ? "application/zip" : "application/octet-stream");
                v.put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, android.os.Environment.DIRECTORY_DOWNLOADS + "/OEST");
                android.content.ContentResolver cr = getContext().getContentResolver();
                Uri u = cr.insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                if (u == null) throw new IllegalStateException();
                try (java.io.OutputStream o = cr.openOutputStream(u)) { if (o == null) throw new IllegalStateException(); o.write(bytes); }
                gdzie = android.os.Environment.DIRECTORY_DOWNLOADS + "/OEST/" + name;
            } else {
                File dir = new File(android.os.Environment.getExternalStoragePublicDirectory(android.os.Environment.DIRECTORY_DOWNLOADS), "OEST");
                if (!dir.exists() && !dir.mkdirs()) throw new IllegalStateException();
                File out = new File(dir, name);
                try (FileOutputStream o = new FileOutputStream(out)) { o.write(bytes); }
                gdzie = out.getAbsolutePath();
            }
            call.resolve(new JSObject().put("status", "saved").put("path", gdzie));
        } catch (Exception e) { call.reject("SAVE_FAILED"); }
    }

    // plik {name, data (base64)} zapisany w katalogu dir
    private static File write(File dir, JSObject f) throws Exception {
        String name = f.getString("name", "file").replaceAll("[\\\\/:*?\"<>|]", "_");
        byte[] bytes = Base64.decode(f.getString("data", ""), Base64.DEFAULT);
        File out = new File(dir, name);
        try (FileOutputStream o = new FileOutputStream(out)) { o.write(bytes); }
        return out;
    }
    private Uri uri(File f) { return FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f); }
}
