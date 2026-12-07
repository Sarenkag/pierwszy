package com.oest.inspekcje;

import android.content.Context;
import android.util.Base64;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Iterator;
import org.json.JSONObject;

// Przyciski Vantify bez strony w tle (Grzegorz 29/11/2026 „Tak”): telefon łączy się wprost z serwerem Vantify, tak jak bot
// (tools/bot-vantify) i apka Vantify: POST /auth z zapisanym loginem i hasłem → klucz (token) → zapytania z „Authorization: Bearer”.
// Hasło czyta tylko ta klasa (VantifyLogin) i nie wraca do ekranu apki; klucz żyje tylko w pamięci, do zamknięcia apki.
// Vantify odrzucił hasło (400/401/403/422 na /auth) → VantifyLogin.markBad: bez drugiej próby, dopóki nie zapiszesz nowego (blokada konta).
// Klucz wygasł (401 na zapytaniu) → jedno ponowne logowanie i jedno powtórzenie zapytania.
final class VantifyApi {
    static final String API = "https://savillsuk-api.cafm.vantify.com"; // serwer firmy z VantifyActivity.START (savillsuk.cafm… → savillsuk-api.cafm…)
    static final int TIMEOUT = 60000; // jedno zapytanie: połączenie i odpowiedź, jak dawniej w oknie (x.timeout = 60000)
    private static String token; private static long tokenVer = -1;

    private VantifyApi() {}

    static boolean api(String url) { return url != null && url.startsWith(API + "/"); }

    // Wynik dla ekranu: {code, text} albo {code:0, error:"login"|"bad"|"net"|"url"}. Bez tokenu i hasła.
    // form: pola formularza wysyłki pliku (polityka z odpowiedzi POST /files) + file {b64, name, type} – adres spoza API, bez klucza.
    static synchronized JSONObject request(Context c, String method, String url, String body, JSONObject form) {
        String u = url != null && url.startsWith("/") ? API + url : url;
        if (u == null || !u.startsWith("https://")) return err("url");
        if (!api(u)) return form == null ? err("url") : upload(method, u, form);
        if (token == null || tokenVer != VantifyLogin.ver(c)) { JSONObject l = login(c); if (l != null) return l; }
        JSONObject r = send(method, u, token, body, null);
        if (r.optInt("code") != 401) return r;
        token = null;
        JSONObject l = login(c); if (l != null) return l;
        r = send(method, u, token, body, null);
        if (r.optInt("code") == 401) { token = null; return err("login"); }
        return r;
    }

    // wysyłka pliku do magazynu: magazyn odpowiada przekierowaniem (303) na adres z polityki Vantify. Przeglądarka i bot (UrlFetchApp)
    // idą tam same (GET, bez klucza); bez tego kroku plik jest tylko w Audit Trail, a w Files zlecenia go nie ma (Grzegorz 05/12/2026, #3092862).
    // Wynik dla ekranu = odpowiedź z ostatniego adresu (2xx = plik przyjęty); najwyżej 5 przekierowań.
    private static JSONObject upload(String method, String url, JSONObject form) {
        JSONObject r = send(method, url, null, null, form);
        String at = url;
        for (int i = 0; ; i++) {
            int code = r.optInt("code");
            String loc = r.optString("location", "");
            if (code < 300 || code > 399 || loc.isEmpty()) return r;
            if (i == 5) return err("net");
            try { at = new URL(new URL(at), loc).toString(); } catch (Exception e) { return err("url"); }
            if (!at.startsWith("https://")) return err("url");
            r = send("GET", at, null, null, null);
        }
    }

    // null = zalogowano (token w pamięci), inaczej wynik błędu dla ekranu
    private static JSONObject login(Context c) {
        token = null;
        if (VantifyLogin.bad(c)) return err("bad");
        String[] l = VantifyLogin.load(c);
        if (l == null) return err("login");
        long ver = VantifyLogin.ver(c);
        try {
            JSONObject b = new JSONObject(); b.put("username", l[0]); b.put("password", l[1]); b.put("source", "web");
            JSONObject r = send("POST", API + "/auth", null, b.toString(), null);
            int code = r.optInt("code");
            String blad = bladAuth(code);
            if ("bad".equals(blad)) { VantifyLogin.markBad(c, ver); return err("bad"); }
            if ("brak".equals(blad)) return r;
            if (blad != null) return err(blad);
            String t = new JSONObject(r.optString("text", "{}")).optString("token", "");
            if (t.isEmpty()) return err("login");
            token = t; tokenVer = ver; return null;
        } catch (Exception e) { return err("login"); }
    }

    private static JSONObject send(String method, String url, String auth, String body, JSONObject form) {
        HttpURLConnection h = null;
        try {
            h = (HttpURLConnection) new URL(url).openConnection();
            h.setConnectTimeout(TIMEOUT); h.setReadTimeout(TIMEOUT); h.setInstanceFollowRedirects(false);
            h.setRequestMethod(method.toUpperCase());
            if (form != null) {
                String bound = "----oest" + System.nanoTime();
                h.setRequestProperty("Content-Type", "multipart/form-data; boundary=" + bound); h.setDoOutput(true);
                try (OutputStream o = h.getOutputStream()) { o.write(multipart(form, bound)); }
            } else {
                h.setRequestProperty("Accept", "application/json");
                if (auth != null) h.setRequestProperty("Authorization", "Bearer " + auth);
                if (body != null) { h.setRequestProperty("Content-Type", "application/json"); h.setDoOutput(true); try (OutputStream o = h.getOutputStream()) { o.write(body.getBytes(StandardCharsets.UTF_8)); } }
            }
            int code = h.getResponseCode();
            InputStream in = code >= 400 ? h.getErrorStream() : h.getInputStream();
            JSONObject r = new JSONObject(); r.put("code", code); r.put("text", in == null ? "" : read(in));
            if (code >= 300 && code <= 399) { String loc = h.getHeaderField("Location"); if (loc != null) r.put("location", loc); }
            return r;
        } catch (Exception e) { return err("net"); }
        finally { if (h != null) h.disconnect(); }
    }

    // formularz jak strona Vantify (FormData): najpierw pola polityki, na końcu plik
    private static byte[] multipart(JSONObject form, String bound) throws Exception {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        JSONObject f = form.optJSONObject("file"), fields = form.optJSONObject("fields");
        if (fields != null) for (Iterator<String> it = fields.keys(); it.hasNext();) {
            String k = it.next();
            o.write(("--" + bound + "\r\nContent-Disposition: form-data; name=\"" + k + "\"\r\n\r\n" + fields.optString(k) + "\r\n").getBytes(StandardCharsets.UTF_8));
        }
        if (f != null) {
            o.write(("--" + bound + "\r\nContent-Disposition: form-data; name=\"file\"; filename=\"" + f.optString("name").replace("\"", "") + "\"\r\nContent-Type: " + f.optString("type", "application/octet-stream") + "\r\n\r\n").getBytes(StandardCharsets.UTF_8));
            o.write(Base64.decode(f.optString("b64"), Base64.DEFAULT)); o.write("\r\n".getBytes(StandardCharsets.UTF_8));
        }
        o.write(("--" + bound + "--\r\n").getBytes(StandardCharsets.UTF_8));
        return o.toByteArray();
    }

    private static String read(InputStream in) throws Exception {
        try (InputStream i = in) { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; int n; while ((n = i.read(b)) > 0) o.write(b, 0, n); return new String(o.toByteArray(), StandardCharsets.UTF_8); }
    }
    // kod odpowiedzi POST /auth → null (zalogowano) | "bad" (hasło odrzucone: bez drugiej próby – ochrona przed blokadą konta) |
    // "net" (awaria Vantify 5xx / 429: błąd chwilowy, następna próba później – jak bot; przegląd 07/12/2026, pkt 9) |
    // "brak" (brak odpowiedzi, kod 0: wynik send bez zmian) | "login" (inna odpowiedź). Test: app/tests/vantify-api-auth.test.cjs
    static String bladAuth(int code) {
        if (code == 400 || code == 401 || code == 403 || code == 422) return "bad";
        if (code >= 500 || code == 429) return "net";
        if (code == 0) return "brak";
        if (code < 200 || code > 299) return "login";
        return null;
    }

    private static JSONObject err(String e) { JSONObject o = new JSONObject(); try { o.put("code", 0); o.put("error", e); } catch (Exception x) {} return o; }
}
