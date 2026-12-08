from pathlib import Path
from playwright.sync_api import sync_playwright
module=Path('assets/play80_account_spacing_styles.js').read_text()
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':360,'height':720})
    page.set_content('<section class="p8-wallet-form"><div id="attachment"><label for="p8DepositScreenshot">ডেমো স্ক্রিনশট সংযুক্ত করুন (ঐচ্ছিক)</label><input type="file" id="p8DepositScreenshot" accept="image/png,image/jpeg,image/webp"><small>শুধু অ্যাপের ডেমো স্ক্রিনশট; PIN, OTP, আসল পেমেন্ট বা ব্যক্তিগত তথ্য নয়।</small></div><p role="status"></p></section><p role="status" id="outside">রিকোয়েস্ট রেফারেন্স লিখুন।</p>')
    page.evaluate("()=>{window.original=document.getElementById('p8DepositScreenshot');window.changes=0;original.addEventListener('change',()=>changes++);}")
    page.add_script_tag(content=module)
    label=page.locator('label[for=p8DepositScreenshot]')
    label.wait_for()
    assert label.inner_text()=='ডেমো স্ক্রিনশট যুক্ত করুন (ঐচ্ছিক)'
    assert label.locator('svg').count()==1
    assert label.bounding_box()['height']>=48
    assert page.evaluate("original===document.getElementById('p8DepositScreenshot')")
    assert page.locator('#p8DepositScreenshot').get_attribute('aria-describedby')=='p8DepositScreenshotHint'
    with page.expect_file_chooser() as chooser: label.click()
    chooser.value.set_files({'name':'demo.png','mimeType':'image/png','buffer':b'demo fixture'})
    assert page.evaluate('original.files.length===1 && changes===1')
    page.locator('.p8-wallet-form [role=status]').evaluate("(e)=>e.textContent='রিকোয়েস্ট রেফারেন্স লিখুন।'")
    page.wait_for_function("document.querySelector('.p8-wallet-form [role=status]').textContent==='ট্রানজেকশন নাম্বার লিখুন।'")
    assert page.locator('#outside').inner_text()=='রিকোয়েস্ট রেফারেন্স লিখুন।'
    page.locator('#p8DepositScreenshotRow').evaluate('(e)=>e.hidden=true')
    assert label.is_hidden()
    browser.close()
print('PASS deposit screenshot presentation, original input/chooser, and scoped validation wording')
