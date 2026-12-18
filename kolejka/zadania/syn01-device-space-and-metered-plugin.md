# Task syn01 (Grzegorz 18/12/2026 15:28–15:30, sync safety, part 1 of 3): Android plugin that tells free space and whether the network is metered

## Read (only these)
- `kolejka/PROJECT-RULES.md`
- `app/android/app/src/main/java/com/oest/inspekcje/MainActivity.java`
- `app/android/app/src/main/java/com/oest/inspekcje/GoogleTokenPlugin.java` (as an example of a small plugin)

## Change / create
- `app/android/app/src/main/java/com/oest/inspekcje/UrzadzeniePlugin.java`
- `app/android/app/src/main/java/com/oest/inspekcje/MainActivity.java`

## Background
Drive sync (moduly/synchronizacja) must pause when the device is almost full (5% free) and must apply the 50 MB daily limit only on mobile data or on Wi-Fi that Android marks as metered. The web code cannot read either, so the app needs a tiny native plugin. Parts 2 and 3 (sync module, status bar) come in later tasks; do not touch them here.

## What to do
- Create `app/android/app/src/main/java/com/oest/inspekcje/UrzadzeniePlugin.java`: `@CapacitorPlugin(name = "OESTUrzadzenie") public class UrzadzeniePlugin extends Plugin` with one method `@PluginMethod public void stan(PluginCall call)` that resolves a `JSObject` with:
  - `wolne`: free bytes for the app's data, `new android.os.StatFs(getContext().getFilesDir().getAbsolutePath()).getAvailableBytes()` (long);
  - `calkowite`: total bytes of the same volume, `getTotalBytes()` (long);
  - `taryfowa`: `ConnectivityManager cm = (ConnectivityManager) getContext().getSystemService(Context.CONNECTIVITY_SERVICE); cm != null && cm.isActiveNetworkMetered()` (boolean; true on mobile data and on Wi-Fi marked metered).
  - On any exception call `call.reject("DEVICE_STATE", e)`.
  - One comment line in Polish at the top of the class: what it returns and why (synchronizacja: 5% wolnego miejsca, limit 50 MB tylko na sieci taryfowej, Grzegorz 18/12/2026).
- `app/android/app/src/main/java/com/oest/inspekcje/MainActivity.java`: add `registerPlugin(UrzadzeniePlugin.class); // wolne miejsce i sieć taryfowa dla synchronizacji (18/12/2026)` next to the other `registerPlugin` lines.
- No new permission is needed (`ACCESS_NETWORK_STATE` is already granted by Capacitor; check `app/android/app/src/main/AndroidManifest.xml` only if the build says otherwise; do not change it otherwise).
- Do not change any other file.

## Done when
- Run before finishing: `npm --prefix app test && npm --prefix app run copy-web && node quality/check-architecture.cjs && node --test quality/tests/*.test.cjs` (all pass).
- `node -e "const fs=require('fs');const p=fs.readFileSync('app/android/app/src/main/java/com/oest/inspekcje/UrzadzeniePlugin.java','utf8');const m=fs.readFileSync('app/android/app/src/main/java/com/oest/inspekcje/MainActivity.java','utf8');if(!/name\s*=\s*\"OESTUrzadzenie\"/.test(p)||!/isActiveNetworkMetered/.test(p)||!/getAvailableBytes/.test(p)||!/getTotalBytes/.test(p)||!/registerPlugin\(UrzadzeniePlugin\.class\)/.test(m))process.exit(1)"` exits 0.
