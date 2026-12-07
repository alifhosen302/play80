from pathlib import Path
import os, subprocess, time
from playwright.sync_api import sync_playwright

assets=Path(__file__).resolve().parent.parent/'assets'
server=subprocess.Popen(['python','-m','http.server','8766','--bind','127.0.0.1'],cwd=assets,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(0.7)
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto('http://127.0.0.1:8766/index.html',wait_until='load')
        page.locator('#screen-home').wait_for(state='visible')
        page.locator('[data-arcade="plinko"]').first.click()
        page.locator('#p8RulesOverlay.open').wait_for(state='visible')
        page.wait_for_function("document.querySelector('#p8RulesBody')?.textContent.includes('FIXED 100-ROUND DISTRIBUTION')")
        body=page.locator('#p8RulesBody').inner_text()
        for item in ['HOW TO PLAY','MULTIPLIERS AND RETURNS','FIXED 100-ROUND DISTRIBUTION','1–60','61–80','81–100','43','12','5','13','4','10','66','20','the result is not fully random','Leaving Plinko and entering it again starts a new 100-round visit cycle at round 1','MAIN WALLET AND VIRTUAL COINS']:
            assert item in body,item
        assert body.index('HOW TO PLAY')<body.index('MULTIPLIERS AND RETURNS')<body.index('FIXED 100-ROUND DISTRIBUTION')
        assert page.locator('#p8RulesBody table tbody tr').count()==4
        assert page.locator('#p8RulesBody').evaluate("(e)=>getComputedStyle(e).overflowY")=='auto'
        assert '55 losses' not in body
        assert not errors,errors
        print('PASS Plinko Rules Panel: how-to-play first, exact staged 100-bet counts, disclosure, reset, main wallet, scrollable layout, zero page errors')
        browser.close()
finally:
    server.terminate()
