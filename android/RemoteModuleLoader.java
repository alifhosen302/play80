package com.play80.arcade.master.tournamentv41qa;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.util.AtomicFile;
import android.util.Log;
import android.webkit.WebResourceResponse;
import java.io.*;
import java.net.*;
import java.security.PublicKey;
import java.security.cert.CertificateFactory;
import java.util.*;

/** Loads only verified game modules. Authentication, wallet and shell stay bundled. */
final class RemoteModuleLoader {
    private static final String HOST="appassets.androidplatform.net";
    private static final String PREFIX="/play80-modules/";
    private static final String ENDPOINT="https://suhpmjqrcqkzaslptpca.supabase.co/functions/v1/play80-game-bundle";
    private static final String PUBLIC_KEY="sb_publishable_8VvDZLfwAeztWeDS2EqNBQ_nlYFwFyK";
    private static final String TAG="Play80Remote";
    private static final Object CACHE_LOCK=new Object();
    private static final Object DOWNLOAD_LOCK=new Object();
    private static final long CHECK_INTERVAL=15L*60*1000;
    private final Context app;
    private final SharedPreferences state;
    private final AtomicFile cache;
    private final Set<String> allowed;
    private final PublicKey signer;
    private final long shellVersion;
    private final RemoteGameBundle active;
    private final String activeDigest;
    private volatile boolean checking;

    boolean hasStagedUpdate() {
        return !activeDigest.equals(state.getString("digest", "")) && state.getLong("cached_shell",0)==shellVersion;
    }

    RemoteModuleLoader(Context context) {
        app=context.getApplicationContext();
        state=app.getSharedPreferences("play80_remote_modules_v1",Context.MODE_PRIVATE);
        cache=new AtomicFile(new File(app.getFilesDir(),"play80-verified-modules.p8b"));
        Set<String> list=Collections.emptySet();
        PublicKey key=null; long version=0; RemoteGameBundle found=null; String digest="";
        try (InputStream in=app.getAssets().open("play80_remote_modules.txt")) {
            list=RemoteGameBundle.allowlist(in);
        } catch (Exception e) { Log.w(TAG,"Bundled allowlist unavailable"); }
        try {
            PackageInfo info=app.getPackageManager().getPackageInfo(app.getPackageName(),PackageManager.GET_SIGNING_CERTIFICATES);
            android.content.pm.Signature[] signatures=info.signingInfo.getApkContentsSigners();
            if (signatures.length!=1) throw new SecurityException("Ambiguous APK signer");
            key=CertificateFactory.getInstance("X.509").generateCertificate(
                new ByteArrayInputStream(signatures[0].toByteArray())).getPublicKey();
            version=info.getLongVersionCode();
            synchronized(CACHE_LOCK) {
                try (InputStream in=cache.openRead()) {
                    byte[] bytes=RemoteGameBundle.readLimited(in,RemoteGameBundle.MAX_ENVELOPE);
                    RemoteGameBundle candidate=RemoteGameBundle.verify(bytes,key,version,list);
                    String hash=RemoteGameBundle.digest(bytes);
                    if (RemoteGameBundle.canAccept(candidate.sequence,hash,state.getLong("sequence",0),state.getString("digest",""))) {
                        found=candidate; digest=hash;
                        state.edit().putLong("sequence",candidate.sequence).putString("digest",hash).apply();
                    }
                } catch (FileNotFoundException ignored) {
                    // First launch: use the packaged modules.
                } catch (Exception ignored) { Log.w(TAG,"Cached remote bundle rejected; packaged modules remain available"); }
            }
        } catch (Exception ignored) { Log.w(TAG,"Remote verifier unavailable; using packaged modules"); }
        allowed=list; signer=key; shellVersion=version; active=found; activeDigest=digest;
    }

    WebResourceResponse intercept(Uri uri,String method,Map<String,String> requestHeaders) {
        if (!HOST.equals(uri.getHost())) return null;
        String path=uri.getPath();
        if (!"GET".equals(method) || !"https".equals(uri.getScheme()) || uri.getPort()!=-1 || path==null ||
            !path.startsWith(PREFIX) || uri.getQuery()!=null || uri.getFragment()!=null ||
            uri.getEncodedPath()==null || !uri.getEncodedPath().equals(path))
            return missing();
        String name=path.substring(PREFIX.length());
        if (!allowed.contains(name)) return missing();
        try {
            byte[] remote=active==null?null:active.files.get(name);
            InputStream content=remote==null?app.getAssets().open(name):new ByteArrayInputStream(remote);
            Map<String,String> headers=new HashMap<>();
            headers.put("Cache-Control","no-store");
            headers.put("X-Content-Type-Options","nosniff");
            headers.put("Access-Control-Allow-Origin","*");
            Log.i(TAG,(remote==null?"bundled ":"verified ")+name);
            String mime=RemoteGameBundle.mimeType(name);
            if("image/svg+xml".equals(mime))headers.put("Content-Security-Policy","sandbox; default-src 'none'; script-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'");
            if(mime.startsWith("audio/")) {
                byte[] data;
                try(InputStream audio=content){data=RemoteGameBundle.readLimited(audio,RemoteGameBundle.MAX_AUDIO);}
                headers.put("Accept-Ranges","bytes");
                String range=null;
                if(requestHeaders!=null)for(Map.Entry<String,String> header:requestHeaders.entrySet())
                    if("Range".equalsIgnoreCase(header.getKey()))range=header.getValue();
                if(range!=null) {
                    int[] bounds=RemoteGameBundle.byteRange(range,data.length);
                    if(bounds==null){
                        headers.put("Content-Range","bytes */"+data.length);
                        headers.put("Content-Length","0");
                        return new WebResourceResponse(mime,null,416,"Range Not Satisfiable",headers,new ByteArrayInputStream(new byte[0]));
                    }
                    int count=bounds[1]-bounds[0]+1;
                    headers.put("Content-Range","bytes "+bounds[0]+"-"+bounds[1]+"/"+data.length);
                    headers.put("Content-Length",Integer.toString(count));
                    return new WebResourceResponse(mime,null,206,"Partial Content",headers,new ByteArrayInputStream(data,bounds[0],count));
                }
                headers.put("Content-Length",Integer.toString(data.length));
                return new WebResourceResponse(mime,null,200,"OK",headers,new ByteArrayInputStream(data));
            }
            return new WebResourceResponse(mime,mime.startsWith("image/")?null:"UTF-8",200,"OK",headers,content);
        } catch (IOException ignored) { return missing(); }
    }

    private WebResourceResponse missing() {
        return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",
            Collections.singletonMap("Cache-Control","no-store"),new ByteArrayInputStream(new byte[0]));
    }

    void refreshForNextLaunch() {
        if (signer==null || allowed.isEmpty() || checking) return;
        synchronized(CACHE_LOCK) {
            long now=System.currentTimeMillis(),last=state.getLong("last_check",0);
            if (!RemoteGameBundle.shouldCheck(now,last,CHECK_INTERVAL,shellVersion,state.getLong("last_check_shell",0))) return;
            checking=true;
            state.edit().putLong("last_check",now).putLong("last_check_shell",shellVersion).apply();
        }
        new Thread(()->{try{synchronized(DOWNLOAD_LOCK){download();}}finally{checking=false;}},"play80-module-update").start();
    }

    // Explicit refresh is serialized with the background check. The current page keeps its
    // immutable module snapshot until the activity reloads after verification.
    void refreshExplicitly(Runnable finished) {
        new Thread(()->{
            try {
                synchronized(DOWNLOAD_LOCK) {
                    if(signer!=null&&!allowed.isEmpty()) {
                        state.edit().putLong("last_check",System.currentTimeMillis()).putLong("last_check_shell",shellVersion).apply();
                        download();
                    }
                }
            } finally { finished.run(); }
        },"play80-explicit-refresh").start();
    }

    private void download() {
        HttpURLConnection connection=null;
        try {
            connection=(HttpURLConnection)new URL(ENDPOINT).openConnection();
            connection.setInstanceFollowRedirects(false);
            connection.setConnectTimeout(5000); connection.setReadTimeout(10000);
            connection.setRequestProperty("apikey",PUBLIC_KEY);
            connection.setRequestProperty("X-PLAY80-Shell-Version",Long.toString(shellVersion));
            connection.setRequestProperty("Accept","application/octet-stream");
            connection.setUseCaches(false);
            String etag=state.getString("etag","");
            if (!activeDigest.isEmpty() && activeDigest.equals(state.getString("etag_digest","")) && !etag.isEmpty())
                connection.setRequestProperty("If-None-Match",etag);
            int status=connection.getResponseCode();
            if (status==304 || status==404) return;
            if (status!=200 || connection.getContentLengthLong()>RemoteGameBundle.MAX_ENVELOPE) return;
            String responseShell=connection.getHeaderField("X-PLAY80-Shell-Version");
            if (!Long.toString(shellVersion).equals(responseShell)) {
                Log.w(TAG,"Server release version mismatch; packaged modules retained");
                return;
            }
            byte[] bytes;
            try (InputStream in=connection.getInputStream()) {
                bytes=RemoteGameBundle.readLimited(in,RemoteGameBundle.MAX_ENVELOPE);
            }
            RemoteGameBundle candidate=RemoteGameBundle.verify(bytes,signer,shellVersion,allowed);
            String hash=RemoteGameBundle.digest(bytes);
            synchronized(CACHE_LOCK) {
                long previous=state.getLong("sequence",0);
                if (!RemoteGameBundle.canAccept(candidate.sequence,hash,previous,state.getString("digest",""))) return;
                FileOutputStream out=null;
                try {
                    out=cache.startWrite(); out.write(bytes); cache.finishWrite(out); out=null;
                } catch (IOException e) {
                    if (out!=null) cache.failWrite(out);
                    throw e;
                }
                String nextTag=connection.getHeaderField("ETag");
                state.edit().putLong("sequence",candidate.sequence).putString("digest",hash).putLong("cached_shell",shellVersion)
                    .putString("etag",nextTag!=null&&nextTag.length()<200?nextTag:"")
                    .putString("etag_digest",hash).apply();
            }
            Log.i(TAG,"Verified module update staged for next launch");
        } catch (Exception ignored) { Log.w(TAG,"Remote update unavailable or rejected; current modules retained"); }
        finally { if (connection!=null) connection.disconnect(); }
    }
}
