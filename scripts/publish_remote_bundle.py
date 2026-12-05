#!/usr/bin/env python3
"""Verify and publish one CI-signed PLAY80 remote bundle to its exact shell path."""
import argparse
import hashlib
import io
import json
import os
from pathlib import Path
import re
import struct
import subprocess
import tempfile
import urllib.error
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parents[1]
REPO = "alifhosen302/play80"
OWNER_BACKUP_ARTIFACT = "15052399710"
OWNER_BACKUP_SHA256 = "239e24f73d777b851d2a8c1891a91c5576afad7163bb85c6bcf02121de0174cc"
SIGNER_CERT_SHA256 = "f12ff7399065778b45539ac30d319a85c413472e992b9157414b84e71ea57dd2"
MAX_ENVELOPE = 4 * 1024 * 1024
MAX_EXPANDED = 4 * 1024 * 1024


def run(args, **kwargs):
    return subprocess.run(args, check=True, text=True, **kwargs)


def signing_public_key(temp: Path) -> Path:
    password = os.environ.get("PLAY80_SIGNING_PASSWORD", "")
    if not password:
        raise SystemExit("Missing PLAY80_SIGNING_PASSWORD repository secret.")
    keystore = temp / "play80-signing.p12"
    encoded = os.environ.get("KEYSTORE_B64", "")
    if encoded:
        import base64
        keystore.write_bytes(base64.b64decode(encoded, validate=True))
    else:
        token = os.environ.get("GH_TOKEN", "")
        if not token:
            raise SystemExit("Missing GitHub Actions token for the encrypted signing backup.")
        archive = temp / "owner-signing-backup.zip"
        with archive.open("wb") as out:
            run(["gh", "api", f"repos/{REPO}/actions/artifacts/{OWNER_BACKUP_ARTIFACT}/zip"], stdout=out)
        if hashlib.sha256(archive.read_bytes()).hexdigest() != OWNER_BACKUP_SHA256:
            raise SystemExit("Permanent signing backup SHA-256 mismatch.")
        with zipfile.ZipFile(archive) as z:
            matches = [n for n in z.namelist() if n == "PLAY80-permanent.p12"]
            if len(matches) != 1:
                raise SystemExit("Permanent signing keystore is missing or duplicated.")
            keystore.write_bytes(z.read(matches[0]))

    cert = temp / "play80-signing-cert.der"
    env = os.environ.copy()
    env["PLAY80_SIGNING_PASSWORD"] = password
    run([
        "keytool", "-exportcert", "-alias", "play80", "-storetype", "PKCS12",
        "-keystore", str(keystore), "-storepass:env", "PLAY80_SIGNING_PASSWORD",
        "-file", str(cert),
    ], env=env)
    if hashlib.sha256(cert.read_bytes()).hexdigest() != SIGNER_CERT_SHA256:
        raise SystemExit("Permanent PLAY80 signing certificate fingerprint mismatch.")
    public_key = temp / "play80-signing-public.pem"
    with public_key.open("wb") as out:
        run(["openssl", "x509", "-inform", "DER", "-in", str(cert), "-pubkey", "-noout"], stdout=out)
    return public_key


def inspect_bundle(data: bytes, shell: int, expected_sequence: int, public_key: Path, temp: Path):
    if not 0 < len(data) <= MAX_ENVELOPE or len(data) < 40:
        raise SystemExit("Signed bundle size is outside the allowed range.")
    magic, sig_len = struct.unpack(">II", data[:8])
    if magic != 0x50384231 or not 32 <= sig_len <= 8192 or 8 + sig_len >= len(data):
        raise SystemExit("Invalid P8B1 signed-envelope header.")
    signature = temp / "bundle.sig"
    payload = temp / "bundle-payload.zip"
    signature.write_bytes(data[8:8 + sig_len])
    payload.write_bytes(data[8 + sig_len:])
    run(["openssl", "dgst", "-sha256", "-verify", str(public_key), "-signature", str(signature), str(payload)])

    allowlist = (ROOT / "android/remote_modules.txt").read_text(encoding="ascii").splitlines()
    if not allowlist or len(allowlist) > 64 or len(set(allowlist)) != len(allowlist):
        raise SystemExit("Invalid trusted Android resource allowlist.")
    with zipfile.ZipFile(io.BytesIO(payload.read_bytes())) as z:
        names = z.namelist()
        if len(names) != len(set(names)) or set(names) != set(allowlist) | {"metadata.txt"}:
            raise SystemExit("Bundle resource list does not exactly match android/remote_modules.txt.")
        if z.testzip() is not None:
            raise SystemExit("Bundle ZIP integrity check failed.")
        metadata = z.read("metadata.txt").decode("ascii")
        lines = metadata.split("\n")
        if len(lines) != 5 or lines[0] != "PLAY80-REMOTE-1" or lines[4] != "":
            raise SystemExit("Invalid signed bundle metadata.")
        sequence, minimum, maximum = map(int, lines[1:4])
        if (expected_sequence is not None and sequence != expected_sequence) or minimum != shell or maximum != shell:
            raise SystemExit("Artifact run sequence or exact shell compatibility mismatch.")
        expanded = len(z.read("metadata.txt"))
        for name in allowlist:
            info = z.getinfo(name)
            limit = 1024 * 1024 if name.endswith(".wav") else 512 * 1024
            if info.file_size <= 0 or info.file_size > limit:
                raise SystemExit(f"Resource size invalid: {name}")
            expanded += info.file_size
        if expanded > MAX_EXPANDED:
            raise SystemExit("Expanded bundle exceeds the Android size limit.")
    return sequence, hashlib.sha256(data).hexdigest(), len(allowlist)


def http_get(url: str, headers: dict[str, str]):
    request = urllib.request.Request(url, headers=headers, method="GET")
    try:
        with urllib.request.urlopen(request, timeout=25) as response:
            return response.status, response.headers, response.read(MAX_ENVELOPE + 1)
    except urllib.error.HTTPError as error:
        return error.code, error.headers, error.read(4096)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bundle-dir", type=Path, required=True)
    parser.add_argument("--source-run-id", type=int, required=True)
    args = parser.parse_args()

    cfg = json.loads((ROOT / "android/remote_release_baseline.json").read_text(encoding="utf-8"))
    shell = int(cfg["shell_version"])
    expected_sequence = args.source_run_id * 10
    minimum_sequence = int(cfg["verified_build_run"]) * 10
    if expected_sequence < minimum_sequence:
        raise SystemExit("Source run predates the installed-shell release baseline.")
    candidates = list(args.bundle_dir.rglob("*.p8b"))
    expected_name = f"production-{shell}.p8b"
    if len(candidates) != 1 or candidates[0].name != expected_name:
        raise SystemExit(f"Expected exactly one {expected_name} in the downloaded artifact.")
    bundle = candidates[0].read_bytes()

    supabase_url = os.environ.get("SUPABASE_URL", "").rstrip("/")
    storage_admin_key = os.environ.get("PLAY80_SUPABASE_STORAGE_ADMIN_KEY", "")
    legacy_jwt = bool(re.fullmatch(r"[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+", storage_admin_key))
    opaque_secret = storage_admin_key.startswith("sb_secret_")
    if not re.fullmatch(r"https://[a-z0-9-]+\.supabase\.co", supabase_url) or not (legacy_jwt or opaque_secret):
        raise SystemExit("Missing SUPABASE_URL or valid PLAY80_SUPABASE_STORAGE_ADMIN_KEY GitHub repository secret.")

    loader = (ROOT / "android/RemoteModuleLoader.java").read_text(encoding="utf-8")
    endpoint_match = re.search(r'ENDPOINT="(https://[^"]+)"', loader)
    key_match = re.search(r'PUBLIC_KEY="([^"]+)"', loader)
    if not endpoint_match or not key_match or endpoint_match.group(1).split("/")[2] != supabase_url.split("/")[2]:
        raise SystemExit("Trusted production endpoint/key does not match the configured Supabase project.")
    endpoint, publishable_key = endpoint_match.group(1), key_match.group(1)
    request_headers = {"apikey": publishable_key, "X-PLAY80-Shell-Version": str(shell)}

    with tempfile.TemporaryDirectory(prefix="play80-publish-") as temp_name:
        temp = Path(temp_name)
        public_key = signing_public_key(temp)
        sequence, digest, count = inspect_bundle(bundle, shell, expected_sequence, public_key, temp)

        # Refuse a lower/equal sequence so an older artifact can never roll back production.
        status, _, current = http_get(endpoint, request_headers)
        if status == 200:
            current_seq, current_digest, _ = inspect_bundle(current, shell, None, public_key, temp)
            if sequence < current_seq or (sequence == current_seq and digest != current_digest):
                raise SystemExit(f"Refusing rollback: candidate {sequence}, production {current_seq}.")
        elif status != 404:
            raise SystemExit(f"Production endpoint preflight failed with HTTP {status}.")

        if status == 404 or sequence > current_seq:
            object_url = f"{supabase_url}/storage/v1/object/play80-game-bundles/releases/{expected_name}"
            upload_headers = {
                "apikey": storage_admin_key,
                "Content-Type": "application/octet-stream",
                "Cache-Control": "no-store",
                "x-upsert": "true",
            }
            # Legacy service_role is a JWT and uses Authorization; new sb_secret keys must be apikey-only.
            if legacy_jwt:
                upload_headers["Authorization"] = "Bearer " + storage_admin_key
            upload = urllib.request.Request(object_url, data=bundle, method="POST", headers=upload_headers)
            try:
                with urllib.request.urlopen(upload, timeout=60) as response:
                    if response.status not in (200, 201):
                        raise SystemExit(f"Supabase Storage upload returned HTTP {response.status}.")
            except urllib.error.HTTPError as error:
                detail = error.read(4096).decode("utf-8", "replace")
                raise SystemExit(f"Supabase Storage upload failed: HTTP {error.code}: {detail}") from error

        # Verify through the exact production endpoint the installed APK calls.
        status, headers, served = http_get(endpoint, request_headers)
        if status != 200 or headers.get("X-PLAY80-Shell-Version") != str(shell):
            raise SystemExit(f"Production endpoint verification failed: HTTP {status}.")
        served_sequence, served_hash, served_count = inspect_bundle(served, shell, expected_sequence, public_key, temp)
        if served_hash != digest or served_sequence != sequence or served_count != count:
            raise SystemExit("Uploaded object does not match the staged signed artifact.")

    print(f"Published and verified shell {shell}; resources={count}; sequence={sequence}; SHA-256={digest}.")
    print(f"Supabase object: play80-game-bundles/releases/{expected_name}")
    print(f"Production endpoint: HTTP 200; exact bytes, signature, resource allowlist and shell compatibility verified.")


if __name__ == "__main__":
    main()
