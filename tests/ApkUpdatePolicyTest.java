package com.play80.arcade.master.tournamentv41qa;

public final class ApkUpdatePolicyTest {
    private static void expect(boolean actual,boolean expected){if(actual!=expected)throw new AssertionError("APK update policy");}
    public static void main(String[] args){
        String sha="aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", url=ApkUpdatePolicy.APK_URL;
        expect(ApkUpdatePolicy.isNewer(1285,1300,url,sha),true);
        expect(ApkUpdatePolicy.isNewer(1300,1300,url,sha),false);
        expect(ApkUpdatePolicy.isNewer(1300,1285,url,sha),false);
        expect(ApkUpdatePolicy.isNewer(1285,1300,"https://example.invalid/PLAY80.apk",sha),false);
        expect(ApkUpdatePolicy.isNewer(1285,1300,url,"invalid"),false);
        expect(ApkUpdatePolicy.isNewer(1285,Long.MAX_VALUE,url,sha),false);
        expect(ApkUpdatePolicy.isNewer(0,1300,url,sha),false);
        System.out.println("PASS APK update version, official origin and metadata checks");
    }
}
