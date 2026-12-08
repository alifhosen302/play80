"""Exercise the packaged website in Android-sized and desktop Chromium."""
import functools
import http.server
import json
import hashlib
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
    address = f"http://localhost:{server.server_port}/"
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
                assert "__PLAY80_BUILD_CODE__" not in page.locator("#p8BuildLabel").text_content()
                script = page.locator('script[src*="play80_account_summary_styles.js"]')
                expected = hashlib.sha256((output / "play80_account_summary_styles.js").read_bytes()).hexdigest()[:16]
                assert script.get_attribute("src").endswith("?v=" + expected)
                assert page.locator("#p8OwnerReferralReport").count() == 1
                assert page.locator('link[rel="manifest"]').count()==1
                assert page.locator('meta[name="description"]').count() == 1
                assert page.locator('link[rel="icon"][sizes="192x192"]').count() == 1
                canonical = page.locator('link[rel="canonical"]')
                if canonical.count():
                    public_url = canonical.get_attribute("href")
                    metadata = json.loads(page.locator('script[type="application/ld+json"]').text_content())
                    site = next(item for item in metadata["@graph"] if item["@type"] == "WebSite")
                    assert (site["name"], site["alternateName"], site["url"]) == ("PLAY80", "Play 80", public_url)
                    assert page.locator('meta[property="og:url"]').get_attribute("content") == public_url
                    assert "<loc>" + public_url + "</loc>" in (output / "sitemap.xml").read_text()
                else:
                    assert page.locator('meta[name="robots"]').get_attribute("content") == "noindex"
                page.wait_for_function("navigator.serviceWorker.controller !== null")
                assert page.locator("#cloudLoginEmail").count()==1
                # Reload under the active worker so versioned scripts are cached for offline shell fallback.
                page.reload(wait_until="load")
                page.wait_for_function("""async () => {
                    const url=document.querySelector('script[src*="play80_account_summary_styles.js"]').src;
                    return !!(await caches.match(url));
                }""")
                assert page.locator("#p8OwnerReferralReport").count()==1
                banner=page.get_by_label("PLAY80 Android app")
                banner.wait_for(state="visible")
                assert banner.get_by_role("link",name="Install").get_attribute("href")=="https://github.com/alifhosen302/play80/releases/download/qa-v5.2-unified-login-20261125/PLAY80.apk"
                banner.get_by_role("button",name="Close install banner").click()
                assert banner.count()==0
                page.reload(wait_until="load")
                banner.wait_for()
                assert banner.get_by_role("link",name="Install").is_visible()
                banner.get_by_role("button",name="Close install banner").click()
                if mobile:
                    page.locator('#p8GuestLogin').click()
                assert not errors,errors
                context.close()
            browser.close()
    finally:
        server.shutdown()
print("PASS same Android wallet code, service worker, desktop and mobile, direct APK banner")
