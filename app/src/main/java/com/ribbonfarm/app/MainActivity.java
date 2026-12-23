package com.ribbonfarm.app;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Insets;
import android.os.Bundle;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

/** Shows the game (app/src/main/assets) full screen, keeps its save file and copies letter codes. The app has no internet access. */
public class MainActivity extends Activity {
    private WebView web;
    private int top, bottom;
    private boolean loaded;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(255, 249, 242));
        web.setVerticalScrollBarEnabled(false);
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.addJavascriptInterface(new Save(getSharedPreferences("farm", MODE_PRIVATE), (ClipboardManager) getSystemService(CLIPBOARD_SERVICE)), "Android");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView v, String url) {
                loaded = true;
                sendInsets();
            }
        });

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(255, 249, 242));
        root.addView(web);
        setContentView(root);

        // Draw behind the status and navigation bars, and tell the game how much room they take
        getWindow().setDecorFitsSystemWindows(false);
        WindowInsetsController c = getWindow().getInsetsController();
        int dark = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
        if (c != null) c.setSystemBarsAppearance(dark, dark);
        root.setOnApplyWindowInsetsListener((v, in) -> {
            Insets bars = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            Insets keys = in.getInsets(WindowInsets.Type.ime());
            v.setPadding(bars.left, 0, bars.right, keys.bottom);
            float d = getResources().getDisplayMetrics().density;
            top = Math.round(bars.top / d);
            bottom = keys.bottom > 0 ? 0 : Math.round(bars.bottom / d);
            sendInsets();
            return WindowInsets.CONSUMED;
        });
        web.loadUrl("file:///android_asset/index.html");
    }

    private void sendInsets() {
        if (loaded) web.evaluateJavascript("setInsets(" + top + "," + bottom + ")", null);
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("goBack()", used -> { if (!"true".equals(used)) moveTaskToBack(true); });
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    static class Save {
        private final SharedPreferences prefs;
        private final ClipboardManager clipboard;

        Save(SharedPreferences prefs, ClipboardManager clipboard) {
            this.prefs = prefs;
            this.clipboard = clipboard;
        }

        @JavascriptInterface
        public String load() { return prefs.getString("save", ""); }

        @JavascriptInterface
        public void save(String json) { prefs.edit().putString("save", json).apply(); }

        /** Copies a letter code, so it can be pasted into a message. */
        @JavascriptInterface
        public boolean copy(String text) {
            try {
                clipboard.setPrimaryClip(ClipData.newPlainText("Letter code", text));
                return true;
            } catch (RuntimeException e) {
                return false;
            }
        }
    }
}
