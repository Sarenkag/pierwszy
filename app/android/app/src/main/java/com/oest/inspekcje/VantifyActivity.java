package com.oest.inspekcje;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.MimeTypeMap;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import org.json.JSONArray;
import org.json.JSONObject;

// Vantify w apce (Grzegorz 10/11/2026, PROD-035): strona Vantify w osobnym oknie apki.
// Logujesz się sam na stronie Vantify; apka NIE zapisuje loginu ani hasła (może je podpowiedzieć menedżer haseł Google
// przez autouzupełnianie Androida). Zalogowanie (ciasteczka) zostaje w WebView, więc logowanie bywa rzadkie.
// Gdy w Vantify pobierzesz eksport Job (Download), apka bierze plik i oddaje go do wczytania (podgląd + zapis po OK).
// Zapis „Zbadaj” (vantify-rejestr.js): adresy wywołań i kształt odpowiedzi, bez haseł, tokenów i danych osób.
public class VantifyActivity extends Activity {
    static final String START = "https://savillsuk.cafm.vantify.com/";
    static final int MAX_FILE = 5 * 1024 * 1024, MAX_LOG = 600;
    private WebView web;
    private TextView info;
    private final JSONArray log = new JSONArray();
    private volatile String host = "";
    private String rejestr = "", csv = null, csvName = null;
    private boolean pl = true;
    // wybór pliku na stronie Vantify (np. Job Sheet przy Complete, Grzegorz 18/11/2026): bez WebChromeClient pole „Upload” nic nie otwierało
    static final int PICK = 4711;
    private ValueCallback<Uri[]> pick;

    static File dir(Activity a) { return dirOf(a); }
    static File dirOf(android.content.Context c) { File d = new File(c.getCacheDir(), "vantify"); d.mkdirs(); return d; }
    // przyciski Vantify (PROD-038): wzór z działań Grzegorza (vantify-akcje.js) i zdarzenia dla karty Reactive
    private String akcje = "";
    private final JSONArray events = new JSONArray();
    private File sheet; // gotowy Job Sheet do pola Upload (pierwsze zamknięcie w oknie)
    static boolean vantify(String h) { return h != null && (h.equals("vantify.com") || h.endsWith(".vantify.com")); }
    static boolean jobExport(String text) { if (text == null) return false; int nl = text.indexOf('\n'); String head = nl > 0 ? text.substring(0, nl) : text; return head.contains("jobType") && head.contains("completeBy"); }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        pl = !"en".equals(getIntent().getStringExtra("lang"));
        // Stary eksport kasujemy; log.json zostaje, gdy poprzednia wizyta została przerwana (np. Android zamknął apkę w tle):
        // wpisy wracają do bieżącego zapisu. Zapis odbiera i usuwa VantifyPlugin po zakończeniu.
        new File(dir(this), "export.csv").delete(); new File(dir(this), "name.txt").delete();
        try { JSONArray prev = new JSONArray(read(new File(dir(this), "log.json"))); for (int i = 0; i < prev.length() && log.length() < MAX_LOG; i++) log.put(prev.get(i)); } catch (Exception e) {}
        try { JSONArray prev = new JSONArray(read(new File(dir(this), "events.json"))); for (int i = 0; i < prev.length() && i < 50; i++) events.put(prev.get(i)); } catch (Exception e) {}
        LinearLayout root = new LinearLayout(this); root.setOrientation(LinearLayout.VERTICAL); root.setBackgroundColor(Color.rgb(11, 22, 32));
        LinearLayout bar = new LinearLayout(this); bar.setGravity(Gravity.CENTER_VERTICAL); bar.setPadding(32, 24, 24, 24);
        info = new TextView(this); info.setTextColor(Color.WHITE); info.setTextSize(15);
        info.setText(pl ? "Vantify · zaloguj się, potem Jobs → Export → Download" : "Vantify · sign in, then Jobs → Export → Download");
        bar.addView(info, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f));
        Button done = new Button(this); done.setText(pl ? "Zakończ" : "Done"); done.setOnClickListener(v -> finishWithResult());
        bar.addView(done);
        web = new WebView(this);
        root.addView(bar, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        root.addView(web, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f));
        setContentView(root);
        // Android 15+ rysuje okno pod paskami (edge-to-edge, targetSdk 36): odsuń treść od pasków, wycięcia i klawiatury
        root.setOnApplyWindowInsetsListener((v, in) -> {
            int l, t, r, btm;
            if (android.os.Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets i = in.getInsets(android.view.WindowInsets.Type.systemBars() | android.view.WindowInsets.Type.displayCutout() | android.view.WindowInsets.Type.ime());
                l = i.left; t = i.top; r = i.right; btm = i.bottom;
            } else { l = in.getSystemWindowInsetLeft(); t = in.getSystemWindowInsetTop(); r = in.getSystemWindowInsetRight(); btm = in.getSystemWindowInsetBottom(); }
            v.setPadding(l, t, r, btm);
            return in;
        });
        // Android 13+: systemowy Wstecz (przy targetSdk 36 onBackPressed nie jest wołane)
        if (android.os.Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setSupportMultipleWindows(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        if (android.os.Build.VERSION.SDK_INT >= 26) web.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_YES); // menedżer haseł Google może podpowiedzieć login
        String fp = getIntent().getStringExtra("file");
        if (fp != null && !fp.isEmpty() && new File(fp).isFile()) sheet = new File(fp);
        String sum = getIntent().getStringExtra("summary"), desc = getIntent().getStringExtra("description");
        if (sum != null && !sum.isEmpty()) { bar.addView(copy(pl ? "Kopiuj Summary" : "Copy Summary", "Summary", sum), 0); info.setText(pl ? "Wklej Summary i Description po angielsku" : "Paste the English Summary and Description"); }
        if (desc != null && !desc.isEmpty()) bar.addView(copy(pl ? "Kopiuj Description" : "Copy Description", "Description", desc), sum != null && !sum.isEmpty() ? 1 : 0);
        String txt = getIntent().getStringExtra("text");
        if (txt != null && !txt.isEmpty()) { bar.addView(copy(pl ? "Kopiuj tekst" : "Copy text", "Update", txt), 0); info.setText(pl ? "Dodaj wiadomość do zlecenia i wklej tekst" : "Add a message to the job and paste the text"); }
        if (sheet != null) info.setText(pl ? "Przy Upload apka poda plik: " + sheet.getName() : "At Upload the app offers the file: " + sheet.getName());
        // wczytanie skryptów po tekstach z intencji: brak skryptu ma zostać ostatnim, widocznym komunikatem
        boolean brakSkryptow = false;
        try { rejestr = asset("public/vantify-rejestr.js"); } catch (Exception e) { rejestr = ""; brakSkryptow = true; }
        try { akcje = asset("public/vantify-akcje.js"); } catch (Exception e) { akcje = ""; brakSkryptow = true; }
        if (brakSkryptow) info.setText(pl ? "Nie wczytano skryptów Vantify – zapis „Zbadaj” może być niepełny." : "The Vantify scripts did not load – the „Zbadaj” log may be incomplete.");
        web.addJavascriptInterface(new Bridge(), "OESTVantifyBridge");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !"https".equals(r.getUrl().getScheme()); // tylko https w tym oknie (bez mailto:, intent: itp.)
            }
            @Override public void onPageStarted(WebView v, String url, android.graphics.Bitmap icon) { host = Uri.parse(url).getHost(); inject(); }
            @Override public void onPageFinished(WebView v, String url) { host = Uri.parse(url).getHost(); inject(); }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (pick != null) pick.onReceiveValue(null); // poprzedni wybór niezakończony: strona musi dostać odpowiedź
                pick = cb;
                if (sheet != null && sheet.isFile()) { offerSheet(p); return true; }
                boolean many = p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE;
                String[] types = mimes(p.getAcceptTypes());
                add("upload", String.join(",", types), many ? "multiple" : "single"); // do „Zbadaj”: tylko rodzaje plików, bez nazw
                try { startActivityForResult(pickIntent(types, many, pl ? "Wybierz plik" : "Choose a file"), PICK); }
                catch (Exception e) { pick = null; cb.onReceiveValue(null); info.setText(pl ? "Nie można otworzyć wyboru pliku." : "Cannot open the file picker."); }
                return true;
            }
        });
        web.setDownloadListener((url, ua, cd, mime, len) -> {
            String name = URLUtil.guessFileName(url, cd, mime);
            // do zapisu „Zbadaj” tylko bezpieczne metadane: host i rozszerzenie pliku (nazwa i ścieżka mogą zawierać dane osób)
            add("download", url.startsWith("blob:") ? "blob" : Uri.parse(url).getHost(), ext(name));
            info.setText(pl ? "Pobieranie " + name + "…" : "Downloading " + name + "…");
            if (url.startsWith("blob:")) {
                web.evaluateJavascript("fetch(" + JSONObject.quote(url) + ").then(function(r){return r.text()}).then(function(t){OESTVantifyBridge.file(t," + JSONObject.quote(name) + ")})", null);
                return;
            }
            if (!url.startsWith("https://")) return;
            new Thread(() -> {
                try {
                    HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
                    String cookie = CookieManager.getInstance().getCookie(url);
                    if (cookie != null) c.setRequestProperty("Cookie", cookie);
                    c.setRequestProperty("User-Agent", ua);
                    c.setConnectTimeout(20000); c.setReadTimeout(60000);
                    try (InputStream in = c.getInputStream()) {
                        ByteArrayOutputStream out = new ByteArrayOutputStream(); byte[] buf = new byte[16384]; int n;
                        while ((n = in.read(buf)) > 0) { out.write(buf, 0, n); if (out.size() > MAX_FILE) throw new IllegalStateException("VANTIFY_FILE_SIZE"); }
                        String text = new String(out.toByteArray(), StandardCharsets.UTF_8);
                        runOnUiThread(() -> onFile(text, name));
                    }
                } catch (Exception e) { runOnUiThread(() -> info.setText(pl ? "Nie udało się pobrać pliku. Spróbuj jeszcze raz." : "Could not download the file. Try again.")); }
            }).start();
        });
        String hash = getIntent().getStringExtra("hash");
        web.loadUrl(START + (hash != null && hash.matches("#/user/jobs(/add//site)?|#/user/sites/list/details/[A-Za-z0-9%]+/jobs/[A-Za-z0-9%]+/(status|files/add)") ? hash : ""));
    }

    private Button copy(String label, String what, String text) {
        Button b = new Button(this); b.setText(label); b.setAllCaps(false);
        b.setOnClickListener(v -> {
            android.content.ClipboardManager cm = (android.content.ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
            if (cm != null) cm.setPrimaryClip(android.content.ClipData.newPlainText(what, text));
            info.setText(pl ? what + " skopiowane – wklej w Vantify" : what + " copied – paste it in Vantify");
        });
        return b;
    }

    // pole Upload przy zamykaniu: najpierw Job Sheet przygotowany w apce, „Inny plik” = zwykły wybór pliku
    private void offerSheet(WebChromeClient.FileChooserParams p) {
        boolean many = p.getMode() == WebChromeClient.FileChooserParams.MODE_OPEN_MULTIPLE;
        String[] types = mimes(p.getAcceptTypes());
        android.app.AlertDialog d = new android.app.AlertDialog.Builder(this)
            .setTitle(sheet.getName().toLowerCase().endsWith(".pdf") ? (pl ? "Job Sheet z apki" : "Job Sheet from the app") : (pl ? "Zdjęcie z apki" : "Photo from the app")).setMessage(sheet.getName())
            .setPositiveButton(pl ? "Dołącz" : "Attach", (x, w) -> {
                Uri u = androidx.core.content.FileProvider.getUriForFile(this, getPackageName() + ".fileprovider", sheet);
                add("upload-picked", "sheet", ""); if (pick != null) { pick.onReceiveValue(new Uri[] { u }); pick = null; }
            })
            .setNegativeButton(pl ? "Inny plik" : "Other file", (x, w) -> {
                try { startActivityForResult(pickIntent(types, many, pl ? "Wybierz plik" : "Choose a file"), PICK); }
                catch (Exception e) { if (pick != null) { pick.onReceiveValue(null); pick = null; } }
            })
            .setOnCancelListener(x -> { if (pick != null) { pick.onReceiveValue(null); pick = null; } })
            .create();
        d.show();
    }

    // rodzaje z pola <input accept> (".pdf", "image/*", "application/pdf") → typy MIME dla wyboru pliku Androida; puste = wszystkie
    static String[] mimes(String[] accept) {
        java.util.LinkedHashSet<String> out = new java.util.LinkedHashSet<>();
        if (accept != null) for (String a : accept) for (String t : (a == null ? "" : a).split(",")) {
            t = t.trim().toLowerCase(); if (t.isEmpty()) continue;
            if (t.startsWith(".")) { String m = MimeTypeMap.getSingleton().getMimeTypeFromExtension(t.substring(1)); if (m != null) out.add(m); }
            else if (t.contains("/")) out.add(t);
        }
        return out.toArray(new String[0]);
    }
    static Intent pickIntent(String[] types, boolean many, String title) {
        Intent i = new Intent(Intent.ACTION_GET_CONTENT); i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType(types.length == 1 ? types[0] : "*/*");
        if (types.length > 1) i.putExtra(Intent.EXTRA_MIME_TYPES, types);
        if (many) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        return Intent.createChooser(i, title);
    }
    @Override protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != PICK || pick == null) return;
        Uri[] got = null;
        if (res == RESULT_OK && data != null) {
            if (data.getClipData() != null) { int n = data.getClipData().getItemCount(); got = new Uri[n]; for (int k = 0; k < n; k++) got[k] = data.getClipData().getItemAt(k).getUri(); }
            else if (data.getData() != null) got = new Uri[] { data.getData() };
        }
        add("upload-picked", got == null ? "cancel" : String.valueOf(got.length), ""); // liczba plików, bez nazw
        pick.onReceiveValue(got); pick = null; // zawsze odpowiedź (także Anuluj) – inaczej pole przestaje reagować
    }

    private void inject() { if (!rejestr.isEmpty()) VantifyWeb.inject(web, host, rejestr + "\n" + akcje); }

    private void onFile(String text, String name) {
        if (!jobExport(text)) { info.setText(pl ? "Pobrany plik to nie eksport Job: " + name : "The downloaded file is not a Job export: " + name); return; }
        csv = text; csvName = name;
        info.setText(pl ? "Mam eksport " + name : "Got export " + name);
        finishWithResult(); // od razu do podglądu w apce
    }

    static String ext(String name) { int i = name == null ? -1 : name.lastIndexOf('.'); String e = i >= 0 ? name.substring(i).toLowerCase() : ""; return e.matches("\\.[a-z0-9]{1,5}") ? e : ""; }

    private synchronized void add(String k, String u, String name) {
        try { if (log.length() < MAX_LOG) log.put(new JSONObject().put("t", System.currentTimeMillis()).put("k", k).put("u", u).put("name", name)); } catch (Exception e) {}
    }

    private class Bridge {
        // Strony spoza vantify.com (np. logowanie firmowe) nic tu nie zapisują.
        @JavascriptInterface public void log(String json) {
            if (!vantify(host) || json == null || json.length() > 20000) return;
            synchronized (VantifyActivity.this) { try { if (log.length() < MAX_LOG) log.put(new JSONObject(json)); } catch (Exception e) {} }
        }
        // udane założenie / Commence / Complete w tym oknie: wzór zapytania (bez tekstów) do telefonu, numer zlecenia do karty
        @JavascriptInterface public void wzor(String kind, String tpl, String id) {
            if (!vantify(host) || kind == null || !kind.matches("create|commence|complete|attach|update") || tpl == null || tpl.length() > 200000) return;
            if (!tpl.isEmpty()) VantifyPlugin.Wzory.save(VantifyActivity.this, kind, tpl);
            synchronized (VantifyActivity.this) { try { events.put(new JSONObject().put("op", kind).put("id", id == null ? "" : id).put("t", System.currentTimeMillis())); } catch (Exception e) {} }
            runOnUiThread(() -> info.setText(pl ? "Zapisane w apce: " + kind + (id == null || id.isEmpty() ? "" : " #" + id) : "Saved in the app: " + kind + (id == null || id.isEmpty() ? "" : " #" + id)));
        }
        @JavascriptInterface public void file(String text, String name) {
            if (!vantify(host) || text == null || text.length() > MAX_FILE) return;
            runOnUiThread(() -> onFile(text, name));
        }
    }

    private String asset(String path) throws Exception {
        try (InputStream in = getAssets().open(path)) { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[8192]; int n; while ((n = in.read(b)) > 0) o.write(b, 0, n); return new String(o.toByteArray(), StandardCharsets.UTF_8); }
    }

    private static String read(File f) throws Exception {
        try (InputStream in = new java.io.FileInputStream(f)) { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[8192]; int n; while ((n = in.read(b)) > 0) o.write(b, 0, n); return new String(o.toByteArray(), StandardCharsets.UTF_8); }
    }

    // przejście w tło: zapis „Zbadaj” trafia do pliku, żeby nie zginął, gdy Android zamknie apkę
    @Override protected void onPause() { super.onPause(); try { synchronized (this) { write("log.json", log.toString()); write("events.json", events.toString()); } } catch (Exception e) {} }

    // zapis atomowy: najpierw plik tymczasowy, potem zmiana nazwy – urwany zapis (brak miejsca) nigdy nie zostaje pod właściwą nazwą
    private void write(String name, String text) throws Exception {
        File tmp = new File(dir(this), name + ".tmp"), dst = new File(dir(this), name);
        try (FileOutputStream o = new FileOutputStream(tmp)) { o.write(text.getBytes(StandardCharsets.UTF_8)); o.getFD().sync(); }
        catch (Exception e) { tmp.delete(); throw e; }
        if (!tmp.renameTo(dst)) { tmp.delete(); throw new java.io.IOException("rename " + name); }
    }

    private void finishWithResult() {
        try { synchronized (this) { write("log.json", log.toString()); write("events.json", events.toString()); } } catch (Exception e) {}
        if (csv != null) {
            // eksport przekazujemy tylko w całości: name.txt, potem export.csv (jego obecność = kompletny plik)
            try { write("name.txt", csvName == null ? "export.csv" : csvName); write("export.csv", csv); }
            catch (Exception e) {
                new File(dir(this), "export.csv").delete(); new File(dir(this), "name.txt").delete();
                if (info != null) info.setText(pl ? "Telefon nie zapisał eksportu (brak miejsca?). Zwolnij miejsce i dotknij Zakończ jeszcze raz." : "The phone could not save the export (out of space?). Free some space and tap Done again.");
                return; // zostajemy w Vantify, eksport w pamięci – można ponowić
            }
        }
        setResult(RESULT_OK, new Intent());
        finish();
    }

    // Wstecz: poprzednia strona Vantify, a na pierwszej stronie wyjście z zapisem wyniku (eksport, zapis „Zbadaj”)
    private void back() { if (web != null && web.canGoBack()) web.goBack(); else finishWithResult(); }
    @Override public void onBackPressed() { back(); }

    @Override protected void onDestroy() { CookieManager.getInstance().flush(); if (web != null) web.destroy(); super.onDestroy(); }
}
