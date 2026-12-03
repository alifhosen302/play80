import java.io.*;
import java.nio.file.*;
import java.security.*;
import java.security.cert.Certificate;
import java.util.Arrays;

/** CI-only signer. Never include this class, keystore, or password in an APK. */
class SignRemoteModules {
    public static void main(String[] args) throws Exception {
        if (args.length!=2) throw new IllegalArgumentException("Usage: payload.zip output.p8b");
        char[] password=System.getenv("PLAY80_SIGNING_PASSWORD").toCharArray();
        try {
            KeyStore ks=KeyStore.getInstance("PKCS12");
            try(InputStream in=Files.newInputStream(Path.of(System.getenv("PLAY80_SIGNING_KEYSTORE")))) {ks.load(in,password);}
            Certificate cert=ks.getCertificate("play80");
            String actual=java.util.HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(cert.getEncoded()));
            if(!actual.equals("f12ff7399065778b45539ac30d319a85c413472e992b9157414b84e71ea57dd2"))
                throw new SecurityException("Unexpected permanent signing identity");
            PrivateKey key=(PrivateKey)ks.getKey("play80",password);
            String algorithm="RSA".equals(key.getAlgorithm())?"SHA256withRSA":"EC".equals(key.getAlgorithm())?"SHA256withECDSA":null;
            if(algorithm==null)throw new SecurityException("Unsupported signing key");
            byte[] payload=Files.readAllBytes(Path.of(args[0]));
            if(payload.length>4*1024*1024-8200)throw new IOException("Payload too large");
            Signature signer=Signature.getInstance(algorithm);signer.initSign(key);signer.update(payload);
            byte[] sig=signer.sign();
            Signature check=Signature.getInstance(algorithm);check.initVerify(cert);check.update(payload);
            if(!check.verify(sig))throw new SecurityException("Signature self-check failed");
            try(DataOutputStream out=new DataOutputStream(Files.newOutputStream(Path.of(args[1]),StandardOpenOption.CREATE_NEW))) {
                out.writeInt(0x50384231);out.writeInt(sig.length);out.write(sig);out.write(payload);
            }
            System.out.println("Signed module envelope verified with permanent certificate.");
        } finally {Arrays.fill(password,(char)0);}
    }
}
