from pathlib import Path
import base64
from playwright.sync_api import sync_playwright

module = Path('assets/play80_support_bubbles_styles.js').read_text(encoding='utf-8')
png = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+Xn1sAAAAASUVORK5CYII=')
html = """<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body>
<div id="supportRoot">
  <div id="cloudRequests"></div>
  <div id="p8SupportSessions">
    <h3>সাপোর্ট</h3>
    <div id="p8SupportSessionList" class="cloudList">
      <button class="p8-thread-preview" type="button"><strong>Support conversation</strong><span>আগের মেসেজ</span><small>2026-12-06 10:00</small></button>
    </div>
    <button id="p8SupportListRefresh" type="button">রিফ্রেশ</button>
  </div>
  <div id="p8SupportThread">
    <div class="p8-support-thread-head"><button id="p8SupportBack" type="button">‹</button><strong>সাপোর্ট</strong></div>
    <div id="p8MyMessages" class="p8-chat-log">
      <div class="p8-chat-bubble"><small>সাপোর্ট</small><p>PLAY80 সাপোর্টে স্বাগতম। কী নিয়ে সাহায্য চান? নিচের অপশন থেকে বেছে নিন।</p>
        <div class="p8-chat-options"><button type="button">ডিপোজিট সমস্যা</button><button type="button">উইথড্র সমস্যা</button></div>
      </div>
      <div class="p8-chat-bubble"><small>সাপোর্ট</small><p>ধন্যবাদ। আপনার মেসেজটি সাপোর্টে পৌঁছেছে। উত্তর এই চ্যাটেই দেখতে পাবেন।</p></div>
    </div>
    <div id="oldScreenshotBox"><label for="p8SupportScreenshot">স্ক্রিনশট সংযুক্ত করুন</label><input id="p8SupportScreenshot" type="file" accept="image/png,image/jpeg,image/webp"><small>Old generic warning</small></div>
    <form id="p8ChatForm"><textarea id="p8SupportText"></textarea><button id="p8SendMessage" type="submit">পাঠান</button></form>
    <p id="p8SupportReceipt" role="status" hidden></p>
    <button id="p8MyMessagesRefresh" type="button">রিফ্রেশ</button>
    <button id="p8RequestDeletion" type="button">অ্যাকাউন্ট মুছতে অনুরোধ</button>
  </div>
<div id="p8OwnerInboxList"><div class="p8-chat-composer p8-owner-composer"><textarea aria-label="Owner reply"></textarea><div><label for="p8OwnerReplyScreenshot">ছবি সংযুক্ত করুন (ঐচ্ছিক)</label><input id="p8OwnerReplyScreenshot" type="file"><small>PIN, OTP বা ব্যক্তিগত তথ্য নয়।</small></div><button type="button">উত্তর পাঠান</button></div></div>
</div>
<style>body.p8-support-view .p8-chat-composer{grid-template-columns:minmax(0,1fr) auto;display:grid}body.p8-support-view .p8-chat-composer .action{width:auto}</style>
<script>
document.body.classList.add("p8-support-view");
window.listRefreshCount=0;window.chatRefreshCount=0;window.lastSubmitted='';window.mockFail=false;
document.getElementById('p8SupportListRefresh').addEventListener('click',()=>window.listRefreshCount++);
document.getElementById('p8MyMessagesRefresh').addEventListener('click',()=>window.chatRefreshCount++);
document.getElementById('p8ChatForm').addEventListener('submit',event=>{
 event.preventDefault();
 const send=document.getElementById('p8SendMessage');
 const text=document.getElementById('p8SupportText');
 const file=document.getElementById('p8SupportScreenshot');
 const receipt=document.getElementById('p8SupportReceipt');
 window.lastSubmitted=text.value;
 const fail=window.mockFail;
 send.disabled=true;receipt.hidden=true;
 setTimeout(()=>{
  if(fail){receipt.textContent='Network error';receipt.hidden=false;}
  else{text.value='';file.value='';receipt.hidden=true;}
  send.disabled=false;
 },30);
});
</script>
</body></html>"""

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.set_content(html, wait_until='load')
    page.add_script_tag(content=module)
    page.wait_for_selector('.p8-support-image-button')
    page.wait_for_selector('#p8SupportImagePreview', state='attached')
    assert page.locator('#p8SupportSessions h3').inner_text() == 'সাপোর্ট কথোপকথন'
    assert page.locator('#p8SupportListRefresh').evaluate("b=>b.parentElement.classList.contains('p8-support-list-head')")
    assert page.locator('#p8MyMessagesRefresh').evaluate("b=>b.parentElement.classList.contains('p8-support-thread-head')")
    assert page.locator('#p8SupportScreenshot').evaluate("e=>e.parentElement.id==='p8ChatForm'")
    assert page.locator('.p8-support-warning').inner_text() == 'PIN, OTP বা পাসওয়ার্ড দেখা যায় এমন স্ক্রিনশট পাঠাবেন না।'
    assert page.locator('#p8SupportSessionList .p8-thread-preview .p8-thread-card-meta span').inner_text() == 'চ্যাট খুলুন ›'
    assert page.locator('#p8MyMessages .p8-chat-options button').all_text_contents() == ['ডিপোজিট','উইথড্রয়াল','অন্যান্য']
    assert page.locator('#p8MyMessages .p8-chat-bubble').last.get_by_role('button', name='অপশন বদলান').is_visible()


    for width in [320, 360, 390, 768]:
        page.set_viewport_size({'width': width, 'height': 844})
        for form, icon, field, send in [
            ('#p8ChatForm', '.p8-support-image-button', '#p8SupportText', '#p8SendMessage'),
            ('.p8-owner-composer', 'label[for="p8OwnerReplyScreenshot"]', 'textarea', 'button')
        ]:
            root = page.locator(form)
            a, b, c, d = [x.bounding_box() for x in [root, root.locator(icon), root.locator(field), root.locator(send)]]
            assert abs(b['x']-a['x']) < 2
            assert c['x'] >= b['x']+b['width']-1
            assert abs(c['x']+c['width']-a['x']-a['width']) < 2
            assert abs(d['x']-a['x']) < 2 and abs(d['width']-a['width']) < 2
            assert d['y'] >= max(b['y']+b['height'],c['y']+c['height'])-1
    page.set_viewport_size({'width':390,'height':844})
    page.locator('#p8OwnerReplyScreenshot').set_input_files({'name':'owner-demo.png','mimeType':'image/png','buffer':png})
    assert 'owner-demo.png' in page.locator('.p8-owner-composer small').inner_text()

    page.locator('#p8SupportListRefresh').click()
    page.locator('#p8MyMessagesRefresh').click()
    assert page.evaluate('window.listRefreshCount') == 1
    assert page.evaluate('window.chatRefreshCount') == 1

    page.locator('#p8SupportScreenshot').set_input_files({'name':'demo.png','mimeType':'image/png','buffer':png})
    page.locator('#p8SupportImagePreview').wait_for(state='visible')
    page.get_by_role('button', name='ছবি সরান').click()
    assert page.locator('#p8SupportImagePreview').is_hidden()

    page.locator('#p8SupportScreenshot').set_input_files({'name':'demo.png','mimeType':'image/png','buffer':png})
    page.locator('#p8SendMessage').click()
    page.get_by_text('ছবি সফলভাবে পাঠানো হয়েছে।', exact=True).wait_for()
    assert page.locator('#p8SupportImagePreview').is_hidden()

    page.evaluate("window.mockFail=true")
    page.locator('#p8SupportText').fill('test failure')
    page.locator('#p8SendMessage').click()
    page.get_by_text('Network error', exact=True).wait_for()
    assert page.locator('#p8SupportReceipt').get_attribute('data-state') == 'error'

    page.evaluate("window.mockFail=false")
    page.locator('#p8SupportText').fill('')
    page.get_by_role('button', name='অন্যান্য').click()
    page.wait_for_function("window.lastSubmitted === 'অন্যান্য'")
    page.get_by_role('button', name='অপশন বদলান').click()
    page.wait_for_function("window.lastSubmitted === 'অপশন বদলান'")
    page.wait_for_timeout(100)
    assert page.locator('#p8MyMessages .p8-chat-options button').all_text_contents() == ['ডিপোজিট','উইথড্রয়াল','অন্যান্য']
    browser.close()

print('PLAY80 legacy Android support remote enhancement checks passed')
