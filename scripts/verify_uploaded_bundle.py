"""Read-only verification of the owner-uploaded pilot bundle. No deployment or user records."""
import hashlib, io, re, struct, urllib.request, urllib.error, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
src = (ROOT / "android/RemoteModuleLoader.java").read_text()
url = re.search(r'ENDPOINT="([^"]+)"', src).group(1)
key = re.search(r'PUBLIC_KEY="([^"]+)"', src).group(1)
expected = "32e90cda1de73975261574a15528f06c8f356936b46035a34899462ad1da0c16"
assert url == "https://suhpmjqrcqkzaslptpca.supabase.co/functions/v1/play80-game-bundle"
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None
opener = urllib.request.build_opener(NoRedirect)
def request(headers=None, method="GET"):
    try:
        with opener.open(urllib.request.Request(url, headers=headers or {}, method=method), timeout=20) as r:
            body = r.read(4*1024*1024+1)
            return r.status, r.headers, body
    except urllib.error.HTTPError as e:
        return e.code, e.headers, b""

status, _, _ = request()
assert status == 401, f"Missing key status: {status}"
status, _, _ = request({"apikey": key}, "POST")
assert status == 405, f"POST status: {status}"
status, headers, body = request({"apikey":key, "Accept":"application/octet-stream"})
assert status == 200, f"Bundle GET status: {status}"
assert len(body) == 29286 and hashlib.sha256(body).hexdigest() == expected, "Uploaded bundle differs from approved pilot"
magic, siglen = struct.unpack(">II",body[:8])
assert magic == 0x50384231 and 32 <= siglen <= 8192
with zipfile.ZipFile(io.BytesIO(body[8+siglen:])) as z:
    names = z.namelist()
    allow = (ROOT/"android/remote_modules.txt").read_text().splitlines()
    assert len(names) == len(set(names)) and set(names) == set(allow)|{"metadata.txt"}
    meta = z.read("metadata.txt").decode("ascii").splitlines()
    assert meta[0] == "PLAY80-REMOTE-1" and meta[2:] == ["1194","1194"], "Unexpected shell compatibility"
    assert z.testzip() is None
print("HTTP 200; exact SHA-256 and size verified; nine module names and shell compatibility verified.")
tag = headers.get("ETag")
assert tag, "Missing ETag"
status, _, body = request({"apikey":key,"If-None-Match":tag})
assert status == 304 and not body, f"Conditional GET status: {status}"
print("Missing-key rejection, method rejection and ETag 304 passed. Cryptographic signature/device cache still require Android verification.")
