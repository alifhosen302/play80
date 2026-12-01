package com.play80.arcade.master.tournamentv41qa;

import android.app.Activity;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.net.Uri;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public final class MainActivity extends Activity {
    private static final String APP_PAGE = "file:///android_asset/index.html";
    private static final int PICK_POSTER = 410;
    private WebView webView;
    private ValueCallback<Uri[]> posterSelection;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        webView = new WebView(this);
        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        webView.getSettings().setAllowContentAccess(false);
        webView.getSettings().setAllowFileAccess(false);
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (!request.isForMainFrame()) return true;
                android.net.Uri uri = request.getUrl();
                if (APP_PAGE.equals(view.getUrl()) && "play80-share".equals(uri.getScheme())
                        && "invite".equals(uri.getHost())) {
                    String text = uri.getQueryParameter("text");
                    if (text != null && text.length() <= 512) {
                        Intent send = new Intent(Intent.ACTION_SEND);
                        send.setType("text/plain");
                        send.putExtra(Intent.EXTRA_TEXT, text);
                        startActivity(Intent.createChooser(send, "PLAY80"));
                    }
                }
                return !APP_PAGE.equals(uri.toString());
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> selection,
                    FileChooserParams params) {
                if (!APP_PAGE.equals(view.getUrl())) return false;
                if (posterSelection != null) posterSelection.onReceiveValue(null);
                posterSelection = selection;
                Intent choose = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType("image/*");
                try {
                    startActivityForResult(choose, PICK_POSTER);
                } catch (ActivityNotFoundException error) {
                    posterSelection = null;
                    selection.onReceiveValue(null);
                }
                return true;
            }
        });
        webView.loadUrl(APP_PAGE);
        setContentView(webView);
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request != PICK_POSTER || posterSelection == null) return;
        ValueCallback<Uri[]> selection = posterSelection;
        posterSelection = null;
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        selection.onReceiveValue(uri != null && "content".equals(uri.getScheme())
                ? new Uri[]{uri} : null);
    }

    @Override
    public void onBackPressed() {
        webView.evaluateJavascript("window.play80NativeBack()", null);
    }
}
