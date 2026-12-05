"""Exercise the packaged website in Android-sized and desktop Chromium."""
import functools
import http.server
import json
import sys
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

output = Path(sys.argv[1]).resolve()
root = Path(__file__).resolve().parents[1]
assert (output / "play80_online.js").read_bytes() == (root / "assets/play80_online.js").read_bytes()
manifest = json.loads((output / "manifest.webmanifest").read_text())
assert manifest["scope"] == manifest["start_url"] == "./"

handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=output)
with http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    address = f"http://127.0.0.1:{server.server_port}/"
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
            for width,height,mobile in [(390,844,True),(1440,900,False)]:
                context = browser.new_context(viewport={"width":width,"height":height}, is_mobile=mobile,
                   user_agent="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/134.0 Mobile Safari/537.36" if mobile else None)
                page = context.new_page()
                errors=[]
                page.on("pageerror",lambda error:errors.append(str(error)))
                page.route("**/play80-apk.json",lambda route:route.fulfill(json={"url":"https://github.com/alifhosen302/play80/releases/download/test/PLAY80.apk","sha256":"a"*64}))
                page.goto(address,wait_until="load")
                assert page.title().startswith("PLAY80")
                assert page.locator('link[rel="manifest"]').count()==1
                page.wait_for_function("navigator.serviceWorker.controller !== null")
                assert page.locator("#cloudLoginEmail").count()==1
                if mobile:
                    banner=page.get_by_label("PLAY80 Android app")
                    banner.wait_for()
                    assert banner.get_by_role("link",name="Install").get_attribute("href").endswith("/PLAY80.apk")
                    banner.get_by_role("button",name="Close install banner").click()
                    assert banner.count()==0
                assert not errors,errors
                context.close()
            browser.close()
    finally:
        server.shutdown()
print("PASS same Android wallet code, service worker, desktop and mobile, direct APK banner")
