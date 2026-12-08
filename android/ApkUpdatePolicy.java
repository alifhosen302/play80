package com.play80.arcade.master.tournamentv41qa;

// Only a greater version from the verified-release manifest at the fixed official origin.
final class ApkUpdatePolicy {
    static final String APK_URL="https://github.com/alifhosen302/play80/releases/download/qa-v5.2-unified-login-20261125/PLAY80.apk";
    private ApkUpdatePolicy(){}
    static boolean isNewer(long installed,long candidate,String url,String sha256){
        return installed>0&&candidate>installed&&candidate<=2100000000L
            &&APK_URL.equals(url)&&sha256!=null&&sha256.matches("[a-f0-9]{64}");
    }
}
