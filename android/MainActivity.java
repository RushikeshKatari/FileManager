package in.katari.filemanager;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteStatement;
import android.os.Bundle;
import android.webkit.*;
import android.view.*;
import java.io.*;
import java.util.Arrays;

// Only packaged, trusted assets run on this origin. No network permission.
public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net";
    private WebView web;
    private SQLiteDatabase db;
    private PermissionRequest pending;
    private final String[] camera = { PermissionRequest.RESOURCE_VIDEO_CAPTURE };

    public final class Records {
        @JavascriptInterface public synchronized String read() {
            try (Cursor row = db.rawQuery("SELECT data FROM state WHERE id=1", null)) {
                return row.moveToFirst() ? row.getString(0) : "";
            }
        }

        @JavascriptInterface public synchronized boolean save(String data, int revision) {
            try (SQLiteStatement stmt = db.compileStatement(revision == -1
                    ? "INSERT OR IGNORE INTO state VALUES(1,0,?)"
                    : "UPDATE state SET data=?, version=version+1 WHERE id=1 AND version=?")) {
                stmt.bindString(1, data);
                if (revision != -1) stmt.bindLong(2, revision);
                return stmt.executeUpdateDelete() == 1;
            }
        }
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        db = openOrCreateDatabase("office.sqlite", MODE_PRIVATE, null);
        db.execSQL("CREATE TABLE IF NOT EXISTS state(id INTEGER PRIMARY KEY,version INTEGER,data TEXT)");
        web = new WebView(this);
        web.setOnApplyWindowInsetsListener((v, w) -> {
            v.setPadding(w.getSystemWindowInsetLeft(), w.getSystemWindowInsetTop(),
                    w.getSystemWindowInsetRight(), w.getSystemWindowInsetBottom());
            return w;
        });
        setContentView(web);
        WebSettings settings = web.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        web.addJavascriptInterface(new Records(), "OfficeDB");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                return !req.getUrl().toString().equals(ORIGIN + "/index.html");
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                String url = req.getUrl().toString();
                if (url.startsWith(ORIGIN + "/")) {
                    String name = url.substring(ORIGIN.length()+1);
                    if (name.matches("index[.]html|assets/[A-Za-z0-9_-]+[.](js|css)")) {
                        String mime = name.endsWith(".js") ? "text/javascript" :
                                name.endsWith(".css") ? "text/css" : "text/html";
                        try {
                            WebResourceResponse res = new WebResourceResponse(mime, "UTF-8", getAssets().open(name));
                            res.setResponseHeaders(java.util.Collections.singletonMap("Content-Security-Policy",
                                    "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src data: blob:; media-src blob:; frame-src 'none'; base-uri 'none'; form-action 'none'"));
                            return res;
                        } catch (IOException ignored) {}
                    }
                }
                return new WebResourceResponse("text/plain", "UTF-8", null);
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(PermissionRequest req) {
                if (!req.getOrigin().toString().replaceFirst("/$", "").equals(ORIGIN)
                        || !Arrays.equals(req.getResources(), camera) || pending != null) {
                    req.deny();
                } else if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                    req.grant(camera);
                } else {
                    pending = req;
                    requestPermissions(new String[]{ Manifest.permission.CAMERA }, 1);
                }
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest req) {
                if (pending == req) pending = null;
            }
        });
        web.loadUrl(ORIGIN + "/index.html");
    }

    @Override public void onRequestPermissionsResult(int code, String[] names, int[] grants) {
        super.onRequestPermissionsResult(code,names,grants);
        if (code == 1 && pending != null) {
            if (grants.length == 1 && grants[0] == PackageManager.PERMISSION_GRANTED) pending.grant(camera);
            else pending.deny();
            pending = null;
        }
    }
    @Override protected void onDestroy() {
        web.destroy();
        db.close();
        super.onDestroy();
    }
}
