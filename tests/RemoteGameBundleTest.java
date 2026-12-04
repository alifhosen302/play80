package com.play80.arcade.master.tournamentv41qa;
import java.io.*;
import java.security.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.zip.*;

public class RemoteGameBundleTest {
    static int checks=0;
    static void ok(boolean b){if(!b)throw new AssertionError();checks++;}
    interface Attempt {void run() throws Exception;}
    static void rejected(Attempt a) throws Exception {
        try {a.run();} catch(IOException|GeneralSecurityException expected){checks++;return;}
        throw new AssertionError("Expected rejection");
    }
    static byte[] zip(String metadata,String... names) throws Exception {
        ByteArrayOutputStream bytes=new ByteArrayOutputStream();
        try(ZipOutputStream out=new ZipOutputStream(bytes)){
            out.putNextEntry(new ZipEntry("metadata.txt"));out.write(metadata.getBytes(StandardCharsets.US_ASCII));out.closeEntry();
            for(String name:names){out.putNextEntry(new ZipEntry(name));out.write("console.log('safe fixture');".getBytes(StandardCharsets.UTF_8));out.closeEntry();}
        }return bytes.toByteArray();
    }
    static byte[] envelope(byte[] zip,KeyPair pair) throws Exception {
        Signature s=Signature.getInstance(RemoteGameBundle.signatureAlgorithm(pair.getPrivate()));
        s.initSign(pair.getPrivate());s.update(zip);byte[] sig=s.sign();
        ByteArrayOutputStream bytes=new ByteArrayOutputStream();
        try(DataOutputStream out=new DataOutputStream(bytes)){out.writeInt(RemoteGameBundle.MAGIC);out.writeInt(sig.length);out.write(sig);out.write(zip);}
        return bytes.toByteArray();
    }
    public static void main(String[] args) throws Exception {
        KeyPairGenerator k=KeyPairGenerator.getInstance("RSA");k.initialize(2048);
        KeyPair signer=k.generateKeyPair(),other=k.generateKeyPair();
        String meta="PLAY80-REMOTE-1\n10\n100\n200\n";
        Set<String> allowed=RemoteGameBundle.allowlist(new ByteArrayInputStream("play80_test.js\nplay80_second.js\n".getBytes(StandardCharsets.US_ASCII)));
        byte[] valid=envelope(zip(meta,"play80_test.js","play80_second.js"),signer);
        RemoteGameBundle loaded=RemoteGameBundle.verify(valid,signer.getPublic(),150,allowed);
        ok(loaded.sequence==10&&loaded.files.size()==2);
        ok(RemoteGameBundle.digest(valid).length()==64);
        byte[] bad=valid.clone();bad[bad.length-1]^=1;
        rejected(()->RemoteGameBundle.verify(bad,signer.getPublic(),150,allowed));
        rejected(()->RemoteGameBundle.verify(valid,other.getPublic(),150,allowed));
        rejected(()->RemoteGameBundle.verify(valid,signer.getPublic(),99,allowed));
        rejected(()->RemoteGameBundle.verify(valid,signer.getPublic(),201,allowed));
        rejected(()->RemoteGameBundle.verify(envelope(zip(meta,"play80_test.js"),signer),signer.getPublic(),150,allowed));
        rejected(()->RemoteGameBundle.verify(envelope(zip(meta,"play80_test.js","../index.html"),signer),signer.getPublic(),150,allowed));
        rejected(()->RemoteGameBundle.verify(envelope(zip(meta,"play80_test.js","play80_second.js","play80_online.js"),signer),signer.getPublic(),150,allowed));
        rejected(()->RemoteGameBundle.verify(envelope(zip("PLAY80-REMOTE-1\n0\n100\n200\n","play80_test.js","play80_second.js"),signer),signer.getPublic(),150,allowed));
        rejected(()->RemoteGameBundle.readLimited(new ByteArrayInputStream(new byte[10]),9));
        rejected(()->RemoteGameBundle.allowlist(new ByteArrayInputStream("play80_test.js\nplay80_test.js\n".getBytes(StandardCharsets.US_ASCII))));
        ok(RemoteGameBundle.canAccept(11,"b",10,"a"));
        ok(RemoteGameBundle.canAccept(10,"a",10,"a"));
        ok(!RemoteGameBundle.canAccept(10,"b",10,"a"));
        ok(!RemoteGameBundle.canAccept(9,"a",10,"a"));
        ok(RemoteGameBundle.shouldCheck(1000,999,900,1195,1194));
        ok(!RemoteGameBundle.shouldCheck(1000,999,900,1195,1195));
        ok(RemoteGameBundle.shouldCheck(1900,1000,900,1195,1195));
        ok(RemoteGameBundle.shouldCheck(999,1000,900,1195,1195));
        ok(RemoteGameBundle.shouldCheck(1000,0,900,1195,1195));
        Set<String> visual=RemoteGameBundle.allowlist(new ByteArrayInputStream("play80_royal.css\nludo-reference.webp\nplay80_logo_mark.png\n".getBytes(StandardCharsets.US_ASCII)));
        ok(visual.size()==3);
        ok(RemoteGameBundle.mimeType("play80_royal.css").equals("text/css"));
        ok(RemoteGameBundle.mimeType("ludo-reference.webp").equals("image/webp"));
        ok(RemoteGameBundle.mimeType("play80_logo_mark.png").equals("image/png"));
        ok(RemoteGameBundle.verify(envelope(zip(meta,"play80_royal.css","ludo-reference.webp","play80_logo_mark.png"),signer),signer.getPublic(),150,visual).files.size()==3);
        rejected(()->RemoteGameBundle.allowlist(new ByteArrayInputStream("index.html\n".getBytes(StandardCharsets.US_ASCII))));
        ok(RemoteGameBundle.mimeType("tournament_block_premium.svg").equals("image/svg+xml"));
        rejected(()->RemoteGameBundle.allowlist(new ByteArrayInputStream("icon.html\n".getBytes(StandardCharsets.US_ASCII))));
        rejected(()->RemoteGameBundle.allowlist(new ByteArrayInputStream("../icon.png\n".getBytes(StandardCharsets.US_ASCII))));
        ok(RemoteGameBundle.mimeType("dice_roll.wav").equals("audio/wav"));
        ok(Arrays.equals(RemoteGameBundle.byteRange("bytes=0-9",100),new int[]{0,9}));
        ok(Arrays.equals(RemoteGameBundle.byteRange("bytes=20-",100),new int[]{20,99}));
        ok(Arrays.equals(RemoteGameBundle.byteRange("bytes=-15",100),new int[]{85,99}));
        ok(Arrays.equals(RemoteGameBundle.byteRange("bytes=90-120",100),new int[]{90,99}));
        ok(RemoteGameBundle.byteRange("bytes=100-",100)==null);
        ok(RemoteGameBundle.byteRange("bytes=0-1,4-5",100)==null);
        ok(RemoteGameBundle.byteRange("bytes=-0",100)==null);
        KeyPairGenerator ec=KeyPairGenerator.getInstance("EC");ec.initialize(256);
        KeyPair eck=ec.generateKeyPair();ok(RemoteGameBundle.verify(envelope(zip(meta,"play80_test.js","play80_second.js"),eck),eck.getPublic(),150,allowed).sequence==10);
        System.out.println(checks+" signed remote module verifier checks passed");
    }
}
