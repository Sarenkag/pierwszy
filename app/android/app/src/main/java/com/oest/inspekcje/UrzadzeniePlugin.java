package com.oest.inspekcje;

import android.content.Context;
import android.net.ConnectivityManager;
import android.os.StatFs;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// Zwraca wolne i całkowite bajty danych apki oraz informację, czy sieć jest taryfowa:
// synchronizacja wstrzymuje się przy 5% wolnego miejsca, a limit 50 MB liczy tylko na sieci taryfowej (Grzegorz 18/12/2026).
@CapacitorPlugin(name = "OESTUrzadzenie")
public class UrzadzeniePlugin extends Plugin {

    @PluginMethod
    public void stan(PluginCall call) {
        try {
            StatFs statFs = new StatFs(getContext().getFilesDir().getAbsolutePath());
            ConnectivityManager cm = (ConnectivityManager) getContext().getSystemService(Context.CONNECTIVITY_SERVICE);
            JSObject out = new JSObject();
            out.put("wolne", statFs.getAvailableBytes());
            out.put("calkowite", statFs.getTotalBytes());
            out.put("taryfowa", cm != null && cm.isActiveNetworkMetered());
            call.resolve(out);
        } catch (Exception e) {
            call.reject("DEVICE_STATE", e);
        }
    }
}