package com.play80.arcade.master.tournamentv41qa;

import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.net.Uri;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.util.LinkedHashSet;
import java.util.Set;

public final class MainActivity extends Activity {
    private static final String APP_PAGE = "file:///android_asset/index.html";
    private static final int PICK_POSTER = 410;
    private WebView webView;
    private volatile RemoteModuleLoader remoteModules;
    private boolean refreshingModules;
    private final android.os.Handler updateHandler=new android.os.Handler(android.os.Looper.getMainLooper());
    private final Runnable updateTick=new Runnable(){
        @Override public void run(){
            if(isFinishing()||isDestroyed()||remoteModules==null)return;
            remoteModules.refreshForNextLaunch();
            if(remoteModules.hasStagedUpdate()&&APP_PAGE.equals(webView.getUrl()))
                webView.evaluateJavascript("document.body.dataset.play80UpdateReady='true'",null);
            updateHandler.postDelayed(this,30000L);
        }
    };
    private ValueCallback<Uri[]> posterSelection;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestWindowFeature(android.view.Window.FEATURE_NO_TITLE);
        setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
        remoteModules = new RemoteModuleLoader(this);
        webView = new WebView(this);
        webView.getSettings().setMediaPlaybackRequiresUserGesture(false);
        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        // The document picker returns temporary read grants for content URIs.
        webView.getSettings().setAllowContentAccess(true);
        webView.getSettings().setAllowFileAccess(false);
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public android.webkit.WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return remoteModules.intercept(request.getUrl(),request.getMethod(),request.getRequestHeaders());
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (!request.isForMainFrame()) return true;
                android.net.Uri uri = request.getUrl();
                if ("play80-refresh://modules".equals(uri.toString()) && APP_PAGE.equals(view.getUrl())) {
                    refreshModules();
                    return true;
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
                        .addCategory(Intent.CATEGORY_OPENABLE).setType("image/*")
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                        .putExtra(Intent.EXTRA_ALLOW_MULTIPLE,
                                params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE)
                        .putExtra(Intent.EXTRA_MIME_TYPES,
                                new String[]{"image/png", "image/jpeg", "image/webp"});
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
        remoteModules.refreshForNextLaunch();
    }

    @Override protected void onResume(){
        super.onResume();updateHandler.removeCallbacks(updateTick);updateHandler.post(updateTick);
    }
    @Override protected void onPause(){
        updateHandler.removeCallbacks(updateTick);super.onPause();
    }
    @Override protected void onDestroy(){
        updateHandler.removeCallbacks(updateTick);super.onDestroy();
    }

    private void refreshModules() {
        if(refreshingModules || isFinishing() || isDestroyed())return;
        refreshingModules=true;
        android.app.AlertDialog progress=new android.app.AlertDialog.Builder(this)
            .setMessage("গেম আপডেট যাচাই করা হচ্ছে।").setCancelable(false).create();
        progress.show();
        remoteModules.refreshExplicitly(()->runOnUiThread(()->{
            if(isFinishing()||isDestroyed())return;
            refreshingModules=false;
            progress.dismiss();
            if(remoteModules.hasStagedUpdate()) {
                remoteModules=new RemoteModuleLoader(this);
                webView.stopLoading();
                webView.loadUrl(APP_PAGE);
            } else {
                android.widget.Toast.makeText(this,"নতুন যাচাইকৃত আপডেট পাওয়া যায়নি।",android.widget.Toast.LENGTH_SHORT).show();
            }
        }));
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request != PICK_POSTER || posterSelection == null) return;
        ValueCallback<Uri[]> selection = posterSelection;
        posterSelection = null;
        if (result != RESULT_OK || data == null) {
            selection.onReceiveValue(null);
            return;
        }
        Set<Uri> images = new LinkedHashSet<>();
        ClipData clip = data.getClipData();
        if (clip != null) {
            for (int i = 0; i < clip.getItemCount(); i++) {
                Uri uri = clip.getItemAt(i).getUri();
                if (uri != null && "content".equals(uri.getScheme())) images.add(uri);
            }
        }
        Uri single = data.getData();
        if (single != null && "content".equals(single.getScheme())) images.add(single);
        selection.onReceiveValue(images.isEmpty() ? null : images.toArray(new Uri[0]));
    }

    @Override
    public void onBackPressed() {
        webView.evaluateJavascript("window.play80NativeBack()", null);
    }
}
