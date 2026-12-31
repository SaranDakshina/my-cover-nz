package nz.mycover.app;
import android.app.Activity;
import android.content.*;
import android.graphics.Insets;
import android.net.Uri;
import android.os.*;
import android.provider.CalendarContract;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.util.*;

public class MainActivity extends Activity {
  // The site's files ship inside the app. This made-up address is answered from them, never from the internet.
  private static final String HOST = "appassets.androidplatform.net", HOME = "https://" + HOST + "/index.html";
  private static final String SITE = "https://sarandakshina.github.io/my-cover-nz/";
  private static long lastCrash = -999999;
  private WebView web;
  private View cover;
  private FrameLayout page, root;
  private View help;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    web.addJavascriptInterface(new Bridge(), "App");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        return HOST.equals(r.getUrl().getHost()) ? file(r.getUrl().getPath()) : null;
      }
      // Websites open in the phone's browser, never inside the app.
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (HOST.equals(u.getHost())) return false;
        if ("https".equals(u.getScheme())) open(new Intent(Intent.ACTION_VIEW, u), "No browser found");
        return true;
      }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
        boolean again = SystemClock.elapsedRealtime() - lastCrash < 120000;
        lastCrash = SystemClock.elapsedRealtime();
        page.removeView(web);
        web.destroy();
        web = null;
        if (again) trouble(); else recreate(); // try once more, then explain
        return true;
      }
    });
    page = new FrameLayout(this);
    page.addView(web);
    page.setBackgroundColor(getColor(R.color.sky));
    cover = new View(this);
    cover.setBackground(getDrawable(R.drawable.launch));
    root = new FrameLayout(this);
    root.addView(page);
    root.addView(cover);
    if (Build.VERSION.SDK_INT >= 35) // Android 15 and up draw behind the system bars
      page.setOnApplyWindowInsetsListener((v, in) -> {
        Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
        v.setPadding(i.left, i.top, i.right, i.bottom);
        return WindowInsets.CONSUMED;
      });
    setContentView(root);
    web.loadUrl(HOME);
    root.postDelayed(() -> { if (cover != null) trouble(); }, 15000); // never leave someone stuck on the launch screen
  }

  /** Shown when the phone can't display the app, usually because its Android System WebView is too old. */
  private void trouble() {
    if (help != null || isFinishing() || isDestroyed()) return;
    int pad = (int) (28 * getResources().getDisplayMetrics().density);
    LinearLayout box = new LinearLayout(this);
    box.setOrientation(LinearLayout.VERTICAL);
    box.setGravity(Gravity.CENTER);
    box.setPadding(pad, pad, pad, pad);
    box.setBackgroundColor(getColor(R.color.sky));
    box.setClickable(true);
    ImageView bird = new ImageView(this);
    bird.setImageResource(R.drawable.splash_icon);
    box.addView(bird, new LinearLayout.LayoutParams(pad * 6, pad * 6));
    TextView t = new TextView(this);
    t.setText("Sorry, the app couldn\u2019t open.\n\nUpdate \u201cAndroid System WebView\u201d in the Play Store, then try again. Or use our website.");
    t.setTextSize(18);
    t.setTextColor(0xFF0B2A4A);
    t.setGravity(Gravity.CENTER);
    t.setPadding(0, 0, 0, pad);
    box.addView(t);
    Button a = new Button(this), w = new Button(this);
    a.setText("Try again");
    w.setText("Open the website");
    a.setAllCaps(false);
    w.setAllCaps(false);
    a.setOnClickListener(v -> recreate());
    w.setOnClickListener(v -> open(new Intent(Intent.ACTION_VIEW, Uri.parse(SITE)), "No browser found"));
    box.addView(a, new LinearLayout.LayoutParams(-1, -2));
    box.addView(w, new LinearLayout.LayoutParams(-1, -2));
    help = box;
    root.addView(box);
  }

  /** Fades the launch screen once the app's first picture is drawn. */
  private void lift() {
    if (help != null) { root.removeView(help); help = null; } // it was only slow
    if (cover == null) return;
    final View c = cover;
    cover = null;
    c.animate().alpha(0).setDuration(220).withEndAction(() -> ((ViewGroup) c.getParent()).removeView(c));
    c.postDelayed(() -> { page.setBackgroundColor(getColor(R.color.page)); getWindow().setStatusBarColor(getColor(R.color.page)); }, 1500);
  }

  private WebResourceResponse file(String path) {
    String p = path == null || path.equals("/") ? "index.html" : path.substring(1);
    try { return new WebResourceResponse(type(p), "UTF-8", getAssets().open(p)); }
    catch (IOException e) { return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", new HashMap<>(), new ByteArrayInputStream(new byte[0])); }
  }
  private static String type(String p) {
    String e = p.substring(p.lastIndexOf('.') + 1);
    switch (e) {
      case "html": return "text/html";
      case "js": return "text/javascript";
      case "css": return "text/css";
      case "svg": return "image/svg+xml";
      case "png": return "image/png";
      case "woff2": return "font/woff2";
      case "json": case "webmanifest": return "application/json";
      default: return "application/octet-stream";
    }
  }
  private void open(Intent i, String fail) {
    try { startActivity(i); } catch (ActivityNotFoundException e) { Toast.makeText(this, fail, Toast.LENGTH_LONG).show(); }
  }
  @Override public void onBackPressed() {
    if (web == null || help != null) { finish(); return; }
    web.evaluateJavascript("window.appBack?appBack():false", r -> { if (!"true".equals(r)) finish(); });
  }
  @Override protected void onDestroy() { if (web != null) web.destroy(); super.onDestroy(); }

  class Bridge {
    @JavascriptInterface public void ready() { runOnUiThread(MainActivity.this::lift); }
    @JavascriptInterface public void copy(String t) {
      runOnUiThread(() -> ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("My Cover NZ", t)));
    }
    @JavascriptInterface public void share(String t) {
      Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t);
      runOnUiThread(() -> open(Intent.createChooser(i, "Share your plan"), "Nothing to share with"));
    }
    @JavascriptInterface public void remind(String title, String note, String at) {
      long t = Long.parseLong(at);
      Intent i = new Intent(Intent.ACTION_INSERT, CalendarContract.Events.CONTENT_URI)
        .putExtra(CalendarContract.Events.TITLE, title).putExtra(CalendarContract.Events.DESCRIPTION, note)
        .putExtra(CalendarContract.EXTRA_EVENT_BEGIN_TIME, t).putExtra(CalendarContract.EXTRA_EVENT_END_TIME, t + 1800000L);
      runOnUiThread(() -> open(i, "No calendar app found"));
    }
  }
}
