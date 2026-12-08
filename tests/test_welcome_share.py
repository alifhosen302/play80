"""Verify share card in existing referral presentation without a real account or external share."""
from pathlib import Path
from playwright.sync_api import sync_playwright
module=Path('assets/play80_profile_metrics_styles.js').read_text()
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844})
    page.set_content('<html><head></head><body><div id="cloudSignedIn" data-section="referral"><section><div class="p8-referral-code-card"><input value="private_code"></div></section></div></body></html>')
    page.evaluate("""()=>{window.copied=[];window.shared=[];Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>copied.push(t)}});Object.defineProperty(navigator,'share',{configurable:true,value:async d=>shared.push(d.text)});}""")
    page.add_script_tag(content=module)
    field=page.locator('#p8WelcomeShareText')
    field.wait_for()
    msg=field.input_value()
    assert '৫,০০০ বোনাস' in msg and '২৫,০০০ বোনাস' in msg and 'কোনো বাস্তব টাকা পাঠাবেন না' in msg
    assert msg.endswith('https://play80.pages.dev/') and 'private_code' not in msg
    assert page.evaluate('copied.length+shared.length')==0
    page.locator('#p8WelcomeCopy').click()
    page.wait_for_function('copied.length===1')
    assert page.evaluate('copied[0]')==msg
    page.locator('#p8WelcomeShareButton').click()
    page.wait_for_function('shared.length===1')
    assert page.evaluate('shared[0]')==msg
    page.evaluate("()=>Object.defineProperty(navigator,'share',{configurable:true,value:undefined})")
    page.locator('#p8WelcomeShareButton').click()
    page.wait_for_function('copied.length===2')
    page.evaluate("()=>document.querySelector('.p8-referral-code-card').append(document.createElement('span'))")
    assert page.locator('#p8WelcomeShare').count()==1
    browser.close()
print('PASS public welcome share card, copy, native share and clipboard fallback; no automatic sending')
