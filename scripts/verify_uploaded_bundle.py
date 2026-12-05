"""Read-only verification of a version-specific owner-uploaded PLAY80 bundle."""
import hashlib, io, json, re, struct, urllib.request, urllib.error, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
src = (ROOT / "android/RemoteModuleLoader.java").read_text()
url = re.search(r'ENDPOINT="([^"]+)' , src).group(1)
key = re.search(r'PUBLIC_KEY="([^"]+)' , src).group(1)
cfg = json.loads((ROOT / "android/remote_release_baseline.json").read_text())
shell = str(cfg["shell_version"])
assert url == "https://suhpmjqrcqkzaslptpca.supabase.co/functions/v1/play80-game-bundle"
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs): return None
opener = urllib.request.build_opener(NoRedirect)
def request(headers=None, method="GET"):
    try:
        with opener.open(urllib.request.Request(url, headers=headers or {}, method=method), timeout=20) as r:
            return r.status, r.headers, r.read(4*1024*1024+1)
    except urllib.error.HTTPError as e: return e.code, e.headers, b""

status, _, _ = request()
assert status == 401, f"Missing key status: {status}"
status, _, _ = request({"apikey": key}, "POST")
assert status == 405, f"POST status: {status}"
status, _, _ = request({"apikey": key})
assert status == 400, f"Missing shell header status: {status}"
status, _, _ = request({"apikey": key, "X-PLAY80-Shell-Version": "not-a-version"})
assert status == 400, f"Malformed shell header status: {status}"
status, _, _ = request({"apikey": key, "X-PLAY80-Shell-Version": "1237"})
assert status == 404, f"Unpublished shell version unexpectedly resolved: {status}"
status, headers, body = request({"apikey": key, "X-PLAY80-Shell-Version": shell, "Accept": "application/octet-stream"})
assert status == 200, f"Build {shell} bundle GET status: {status}"
assert headers.get("X-PLAY80-Shell-Version") == shell, "Server echoed a different shell version"
bundle_hash = hashlib.sha256(body).hexdigest()
magic, siglen = struct.unpack(">II", body[:8])
assert magic == 0x50384231 and 32 <= siglen <= 8192
with zipfile.ZipFile(io.BytesIO(body[8+siglen:])) as z:
    names = z.namelist()
    allow = (ROOT / "android/remote_modules.txt").read_text().splitlines()
    assert len(names) == len(set(names)) and set(names) == set(allow) | {"metadata.txt"}
    meta = z.read("metadata.txt").decode("ascii").splitlines()
    assert meta[0] == "PLAY80-REMOTE-1" and meta[2:] == [shell, shell], "Unexpected shell compatibility"
    sequence = int(meta[1])
    minimum_sequence = int(cfg["verified_build_run"]) * 10
    assert sequence >= minimum_sequence, "Release sequence is older than the installed-shell baseline"
    if sequence == minimum_sequence:
        assert bundle_hash == cfg["remote_bundle_sha256"], "Initial versioned bundle differs from approved baseline"
    assert z.testzip() is None
print(f"Build {shell}: HTTP 200; sequence={sequence}; SHA-256={bundle_hash}; resources={len(allow)}; envelope structure, module allowlist and exact shell compatibility verified.")
tag = headers.get("ETag")
assert tag, "Missing ETag"
status, cached_headers, body = request({"apikey": key, "X-PLAY80-Shell-Version": shell, "If-None-Match": tag})
assert status == 304 and not body, f"Conditional GET status: {status}"
assert cached_headers.get("X-PLAY80-Shell-Version") == shell
print("Missing-key rejection, method rejection, missing/malformed version rejection and ETag 304 passed. APK cryptographic signature/device cache still require Android verification.")
