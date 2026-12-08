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
    private android.widget.LinearLayout rootLayout;
    private android.widget.LinearLayout apkUpdateBanner;
    private android.widget.TextView apkUpdateLabel;
    private long availableApkVersion=0, dismissedApkVersion=0, lastApkCheck=-300000L;
    private boolean apkCheckRunning=false;
    private static final String APK_MANIFEST="https://alifhosen302.github.io/play80/play80-apk.json";
    private volatile RemoteModuleLoader remoteModules;
    private final android.os.Handler updateHandler=new android.os.Handler(android.os.Looper.getMainLooper());
    private final Runnable updateTick=new Runnable(){
        @Override public void run(){
            if(isFinishing()||isDestroyed()||remoteModules==null)return;
            remoteModules.refreshForNextLaunch();
            checkApkUpdate();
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
        rootLayout=new android.widget.LinearLayout(this);
        rootLayout.setOrientation(android.widget.LinearLayout.VERTICAL);
        apkUpdateBanner=new android.widget.LinearLayout(this);
        apkUpdateBanner.setOrientation(android.widget.LinearLayout.HORIZONTAL);
        apkUpdateBanner.setGravity(android.view.Gravity.CENTER_VERTICAL);
        apkUpdateBanner.setPadding(dp(12),dp(4),dp(6),dp(4));
        apkUpdateBanner.setBackgroundColor(0xff28163f);
        apkUpdateLabel=new android.widget.TextView(this);
        apkUpdateLabel.setTextColor(0xffffe0a0);
        apkUpdateLabel.setTextSize(14);
        apkUpdateBanner.addView(apkUpdateLabel,new android.widget.LinearLayout.LayoutParams(0,-2,1f));
        android.widget.Button download=new android.widget.Button(this);
        download.setText("UPDATE");download.setAllCaps(true);
        download.setTextColor(0xff28163f);download.setBackgroundTintList(android.content.res.ColorStateList.valueOf(0xffffdf86));
        download.setOnClickListener(v->{
            if(availableApkVersion<=installedApkVersion())return;
            try {startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(ApkUpdatePolicy.APK_URL)));}
            catch(ActivityNotFoundException e){android.widget.Toast.makeText(this,"ডাউনলোডের জন্য ব্রাউজার প্রয়োজন।",android.widget.Toast.LENGTH_LONG).show();}
        });
        apkUpdateBanner.addView(download);
        android.widget.Button close=new android.widget.Button(this);
        close.setText("×");close.setContentDescription("Dismiss update notice");
        close.setTextColor(0xffffe0a0);close.setBackgroundTintList(android.content.res.ColorStateList.valueOf(0xff28163f));
        close.setOnClickListener(v->{dismissedApkVersion=availableApkVersion;apkUpdateBanner.setVisibility(android.view.View.GONE);});
        apkUpdateBanner.addView(close,new android.widget.LinearLayout.LayoutParams(dp(48),-2));
        apkUpdateBanner.setVisibility(android.view.View.GONE);
        rootLayout.addView(apkUpdateBanner,new android.widget.LinearLayout.LayoutParams(-1,-2));
        rootLayout.addView(webView,new android.widget.LinearLayout.LayoutParams(-1,0,1f));
        setContentView(rootLayout);
        remoteModules.refreshForNextLaunch();
    }

    private int dp(int n){return Math.round(n*getResources().getDisplayMetrics().density);}
    private long installedApkVersion(){
        try{
            android.content.pm.PackageInfo p=getPackageManager().getPackageInfo(getPackageName(),0);
            return android.os.Build.VERSION.SDK_INT>=28?p.getLongVersionCode():p.versionCode;
        }catch(android.content.pm.PackageManager.NameNotFoundException e){return Long.MAX_VALUE;}
    }

    // Independent of signed game modules. No JavaScript bridge, installer permission,
    // arbitrary remote URL, automatic install, or access to account/session information.
    private void checkApkUpdate(){
        long now=android.os.SystemClock.elapsedRealtime();
        if(apkCheckRunning||now-lastApkCheck<300000L)return;
        lastApkCheck=now;apkCheckRunning=true;
        final long installed=installedApkVersion();
        new Thread(()->{
            long newer=0;
            javax.net.ssl.HttpsURLConnection connection=null;
            try{
                connection=(javax.net.ssl.HttpsURLConnection)new java.net.URL(APK_MANIFEST).openConnection();
                connection.setInstanceFollowRedirects(false);connection.setUseCaches(false);
                connection.setConnectTimeout(7000);connection.setReadTimeout(7000);
                connection.setRequestProperty("Cache-Control","no-cache");
                if(connection.getResponseCode()==200){
                    try(java.io.InputStream input=connection.getInputStream();java.io.ByteArrayOutputStream data=new java.io.ByteArrayOutputStream()){
                        byte[] buf=new byte[1024];int n;
                        while((n=input.read(buf))!=-1){if(data.size()+n>8192)throw new java.io.IOException("Manifest too large");data.write(buf,0,n);}
                        org.json.JSONObject json=new org.json.JSONObject(data.toString("UTF-8"));
                        Object raw=json.opt("version_code");
                        long version=(raw instanceof Integer||raw instanceof Long)?((Number)raw).longValue():0;
                        if(ApkUpdatePolicy.isNewer(installed,version,json.optString("url",""),json.optString("sha256","")))newer=version;
                    }
                }
            }catch(Exception ignored){/* Fail closed: no unverified update button. */}
            finally{if(connection!=null)connection.disconnect();}
            final long version=newer;
            runOnUiThread(()->{
                apkCheckRunning=false;
                if(isFinishing()||isDestroyed()||apkUpdateBanner==null)return;
                availableApkVersion=version;
                apkUpdateLabel.setText("PLAY80 · New version available");
                apkUpdateBanner.setVisibility(version>0&&version!=dismissedApkVersion?android.view.View.VISIBLE:android.view.View.GONE);
            });
        },"PLAY80-apk-check").start();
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
