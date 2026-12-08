"""Read-only presentation fixture for the installed Build 1346 transfer controls."""
from pathlib import Path
from playwright.sync_api import sync_playwright

module=Path('assets/play80_account_spacing_styles.js').read_text()
html="""<html><head></head><body data-play80-screen="account"><div id="cloudSignedIn" data-section="transfer"><section id="p8PlayerTransfer"><h2>Coin Transfer</h2><p>শুধু নগদে রূপান্তরযোগ্য নয় এমন ভার্চুয়াল কয়েন।</p><p id="available">পাঠানোর জন্য উপলব্ধ: 500 কয়েন</p><div id="fields"><section id="p8TransferDirectory"><label for="p8TransferSearch">প্লেয়ার User ID খুঁজুন</label><input id="p8TransferSearch"><button>খুঁজুন</button><div id="p8TransferPlayers"><button data-player="other_player">other_player</button></div></section><section id="p8TransferDetail" hidden><input id="p8TransferRecipient" readonly><button id="p8TransferSubmit">কয়েন পাঠান</button></section></div><p role="status"></p><h3>ট্রান্সফার হিস্ট্রি</h3><div id="p8TransferHistory">Original history</div></section></div>
<script>window.searches=[];window.selected=0;window.submitted=0;document.querySelector('#p8TransferDirectory > button').onclick=()=>searches.push(document.querySelector('#p8TransferSearch').value);document.querySelector('[data-player]').onclick=()=>{selected++;document.querySelector('#p8TransferDirectory').hidden=true;document.querySelector('#p8TransferDetail').hidden=false;};document.querySelector('#p8TransferSubmit').onclick=()=>submitted++;</script></body></html>"""
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844})
    page.set_content(html)
    page.add_script_tag(content=module)
    page.locator('#p8TransferSearchButton').wait_for()
    assert page.locator('#p8TransferSearch').evaluate("(e)=>getComputedStyle(e.parentElement).backgroundColor")=='rgb(23, 22, 44)'
    assert page.locator('#p8TransferTerms').is_hidden()
    assert page.locator('#p8TransferHistory').is_hidden()
    page.locator('#p8TransferSearch').fill('other')
    page.wait_for_function("searches.length===1 && searches[0]==='other'")
    page.locator('#p8TransferSearchButton').click()
    assert page.evaluate('searches.length')==2
    page.locator('[data-player="other_player"]').click()
    assert page.evaluate('selected')==1
    assert page.locator('#p8TransferTerms').is_visible()
    assert page.locator('#p8TransferDirectory').is_hidden()
    assert page.evaluate('submitted')==0
    page.locator('#p8TransferSubmit').click()
    assert page.evaluate('submitted')==1
    browser.close()
print('PASS legacy transfer presentation, existing search/selection handlers and no automatic submission')
