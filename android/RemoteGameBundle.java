package com.play80.arcade.master.tournamentv41qa;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
import java.util.zip.*;

/** The APK trusts only its installed signing certificate and bundled module allowlist. */
final class RemoteGameBundle {
    static final int MAX_MODULE = 512 * 1024;
    static final int MAX_AUDIO = 1024 * 1024;
    static final int MAX_ENVELOPE = 4 * 1024 * 1024;
    static final int MAX_EXPANDED = 4 * 1024 * 1024;
    static final int MAGIC = 0x50384231; // P8B1
    final long sequence;
    final Map<String,byte[]> files;

    private RemoteGameBundle(long sequence, Map<String,byte[]> files) {
        this.sequence = sequence;
        this.files = Collections.unmodifiableMap(files);
    }

    static byte[] readLimited(InputStream in, int limit) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] b = new byte[8192];
        for (int n; (n = in.read(b)) != -1;) {
            if (n > limit - out.size()) throw new IOException("Bundle size limit");
            out.write(b, 0, n);
        }
        return out.toByteArray();
    }

    static Set<String> allowlist(InputStream input) throws IOException {
        String text = new String(readLimited(input, 4096), StandardCharsets.US_ASCII);
        Set<String> names = new LinkedHashSet<>();
        for (String line : text.split("\\r?\\n")) {
            if (!line.matches("(?:play80_[a-z0-9_]+\\.js|(?:play80_royal|ludo-reference)\\.css|[a-z0-9_-]+\\.(?:png|webp|wav|svg))") || !names.add(line))
                throw new IOException("Invalid trusted module name");
        }
        if (names.isEmpty() || names.size() > 64) throw new IOException("Invalid module count");
        return Collections.unmodifiableSet(names);
    }

    static String mimeType(String name) {
        if(name.endsWith(".js")) return "application/javascript";
        if(name.endsWith(".css")) return "text/css";
        if(name.endsWith(".png")) return "image/png";
        if(name.endsWith(".webp")) return "image/webp";
        if(name.endsWith(".wav")) return "audio/wav";
        if(name.endsWith(".svg")) return "image/svg+xml";
        throw new IllegalArgumentException("Unsupported presentation resource");
    }

    // Return an inclusive, single HTTP byte range, or null for malformed/unsatisfiable ranges.
    static int[] byteRange(String header,int length) {
        if(header==null||length<=0||!header.matches("bytes=[0-9]{0,18}-[0-9]{0,18}")) return null;
        String[] parts=header.substring(6).split("-", -1);
        if(parts[0].isEmpty()&&parts[1].isEmpty())return null;
        try {
            long start,end;
            if(parts[0].isEmpty()) {
                long count=Long.parseLong(parts[1]);if(count<=0)return null;
                start=Math.max(0,length-count);end=length-1;
            } else {
                start=Long.parseLong(parts[0]);end=parts[1].isEmpty()?length-1:Math.min(length-1,Long.parseLong(parts[1]));
            }
            if(start>=length||end<start)return null;
            return new int[]{(int)start,(int)end};
        } catch(NumberFormatException ignored){return null;}
    }

    static String signatureAlgorithm(Key key) throws GeneralSecurityException {
        if ("RSA".equals(key.getAlgorithm())) return "SHA256withRSA";
        if ("EC".equals(key.getAlgorithm())) return "SHA256withECDSA";
        throw new GeneralSecurityException("Unsupported signing key");
    }

    static RemoteGameBundle verify(byte[] envelope, PublicKey key, long shellVersion,
                                   Set<String> allowed) throws IOException, GeneralSecurityException {
        if (envelope.length > MAX_ENVELOPE || envelope.length < 32 || key == null)
            throw new IOException("Invalid envelope size or signer");
        DataInputStream in = new DataInputStream(new ByteArrayInputStream(envelope));
        if (in.readInt() != MAGIC) throw new IOException("Invalid envelope format");
        int sigLen = in.readInt();
        if (sigLen < 32 || sigLen > 8192 || sigLen >= in.available())
            throw new IOException("Invalid signature length");
        byte[] sig = new byte[sigLen]; in.readFully(sig);
        byte[] payload = readLimited(in, MAX_ENVELOPE);
        Signature verifier = Signature.getInstance(signatureAlgorithm(key));
        verifier.initVerify(key); verifier.update(payload);
        if (!verifier.verify(sig)) throw new GeneralSecurityException("Bundle signature rejected");
        Map<String,byte[]> modules = new LinkedHashMap<>();
        byte[] metadata = null;
        int total = 0, entries = 0;
        try (ZipInputStream zip = new ZipInputStream(new ByteArrayInputStream(payload))) {
            for (ZipEntry entry; (entry = zip.getNextEntry()) != null;) {
                if (++entries > allowed.size()+1 || entry.isDirectory())
                    throw new IOException("Unexpected archive entry");
                String name = entry.getName();
                if ("metadata.txt".equals(name)) {
                    if (metadata != null) throw new IOException("Duplicate metadata");
                    metadata = readLimited(zip, 256); total += metadata.length;
                } else {
                    if (!allowed.contains(name) || modules.containsKey(name))
                        throw new IOException("Unknown or duplicate module");
                    byte[] data = readLimited(zip, name.endsWith(".wav")?MAX_AUDIO:MAX_MODULE);
                    if (data.length == 0) throw new IOException("Empty module");
                    total += data.length; modules.put(name, data);
                }
                if (total > MAX_EXPANDED) throw new IOException("Expanded bundle limit");
                zip.closeEntry();
            }
        }
        if (metadata == null || !modules.keySet().equals(allowed))
            throw new IOException("Incomplete module bundle");
        String[] lines = new String(metadata, StandardCharsets.US_ASCII).split("\\n", -1);
        if (lines.length != 5 || !"PLAY80-REMOTE-1".equals(lines[0]) || !lines[4].isEmpty())
            throw new IOException("Invalid release metadata");
        long seq, min, max;
        try {
            for (int i=1;i<=3;i++) if (!lines[i].matches("[1-9][0-9]{0,17}")) throw new NumberFormatException();
            seq=Long.parseLong(lines[1]); min=Long.parseLong(lines[2]); max=Long.parseLong(lines[3]);
        } catch (NumberFormatException e) { throw new IOException("Invalid release version", e); }
        if (min > max || shellVersion < min || shellVersion > max)
            throw new IOException("Incompatible Android shell");
        return new RemoteGameBundle(seq, modules);
    }

    static String digest(byte[] bytes) throws GeneralSecurityException {
        byte[] hash = MessageDigest.getInstance("SHA-256").digest(bytes);
        StringBuilder out = new StringBuilder(64);
        for (byte b : hash) out.append(String.format(Locale.ROOT,"%02x",b & 255));
        return out.toString();
    }

    // A newly installed shell must not inherit an older shell's retry delay.
    static boolean shouldCheck(long now,long last,long interval,long shell,long lastShell) {
        return shell!=lastShell || last<=0 || now<last || now-last>=interval;
    }

    static boolean canAccept(long sequence, String digest, long previous, String previousDigest) {
        return sequence > previous || (sequence == previous && digest.equals(previousDigest));
    }
}
