import base64
from pathlib import Path
from playwright.sync_api import sync_playwright

ASSETS = Path(__file__).resolve().parents[1] / 'assets'
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 390, 'height': 844})
    page.route('http://localhost/play80-campaign-fixture', lambda route: route.fulfill(body='<main></main>', content_type='text/html'))
    page.goto('http://localhost/play80-campaign-fixture')
    for script in ('play80_campaign_selection.js', 'play80_campaigns.js'):
        page.add_script_tag(path=str(ASSETS / script))
    page.evaluate("""() => {
        const account = {id: 'fixture', app_metadata: {role: 'player'}};
        const poster = 'data:image/webp;base64,UklGRhIAAABXRUJQVlA4TAUAAAAvAAAAAA==';
        const settings = {enabled: true, max_count: 1};
        const row = {id: 'fixture', name: 'Scarlett Rose', image_key: 'poster',
                     active: true, priority: 0, starts_at: null, ends_at: null};
        const other = {...row,id:'second',name:'PLAY80 Rewards',image_key:'second'};
        const rows = [row,other];
        Math.random = () => 0;
        window.fixture = {
          account, settings, requests: [],
          screen(name) {
            document.body.dataset.play80Screen = name;
            document.dispatchEvent(new Event('play80:screen-changed'));
          }
        };
        fixture.editor = installPlay80Campaigns(async (path, method, payload) => {
            fixture.requests.push({path, method, payload});
            if (method === 'POST' && path === 'play80_campaigns') {
              rows.push({id:'upload-' + rows.length, ...payload});
              return null;
            }
            if (method === 'DELETE') {
              const id = path.split('id=eq.')[1];
              const index = rows.findIndex(item => item.id === id);
              if (index >= 0) rows.splice(index, 1);
              return null;
            }
            if (path.includes('id=eq.') && path.endsWith('select=id')) {
              return rows.filter(r => path.includes('id=eq.' + r.id + '&'));
            }
            if (path.startsWith('play80_popup_settings')) {
              if (method === 'PATCH') Object.assign(settings,payload);
              return [settings];
            }
            if (path.includes('select=artwork')) return [{artwork: poster}];
            return rows;
        }, () => account);
        fixture.screen('home');
    }""")
    dialog = page.locator('#p8CampaignDialog')
    dialog.wait_for()
    assert dialog.get_by_alt_text('Scarlett Rose').count() == 1
    assert page.evaluate("!document.dispatchEvent(new Event('play80:before-back',{cancelable:true}))")
    assert dialog.is_hidden()
    page.evaluate("fixture.screen('home')")
    assert dialog.is_hidden()
    page.evaluate("fixture.screen('wheel'); fixture.screen('home')")
    dialog.get_by_alt_text('PLAY80 Rewards').wait_for()
    dialog.get_by_role('button', name='বন্ধ করুন').click()
    page.evaluate("""() => {
        Object.defineProperty(document, 'hidden', {configurable:true,value:true});
        document.dispatchEvent(new Event('visibilitychange'));
        Object.defineProperty(document, 'hidden', {configurable:true,value:false});
        document.dispatchEvent(new Event('visibilitychange'));
        delete document.hidden;
    }""")
    dialog.get_by_alt_text('Scarlett Rose').wait_for()
    dialog.get_by_role('button', name='বন্ধ করুন').click()
    page.evaluate("fixture.account.app_metadata.role = 'owner'; fixture.editor.manage()")
    dialog.get_by_role('heading', name='ক্যাম্পেইন সেটিংস').wait_for()
    dialog.locator('select[name=campaign]').select_option('fixture')
    assert dialog.get_by_label('নাম', exact=True).input_value() == 'Scarlett Rose'
    dialog.get_by_role('button', name='পপআপ সেটিংস সেভ').click()
    page.wait_for_function("fixture.requests.some(request => request.method === 'PATCH')")
    dialog.get_by_role('button', name='বন্ধ করুন').click()
    assert dialog.is_hidden()
    page.evaluate("fixture.editor.gallery()")
    dialog.get_by_role('heading', name='পপআপ ছবি').wait_for()
    dialog.get_by_role('button', name='Scarlett Rose · সক্রিয়').click()
    dialog.get_by_alt_text('Scarlett Rose').wait_for()
    dialog.get_by_role('button', name='ছবি মুছুন').click()
    dialog.get_by_role('button', name='বাতিল').click()
    assert not page.evaluate("fixture.requests.some(r => r.method === 'DELETE')")
    dialog.get_by_role('button', name='ছবি মুছুন').click()
    dialog.get_by_role('button', name='হ্যাঁ, মুছুন').click()
    dialog.get_by_role('button', name='Scarlett Rose · সক্রিয়').wait_for(state='detached')
    assert dialog.locator('input[name=title]').count() == 0
    def photo(color):
        data = page.evaluate("""color => {
            const canvas = document.createElement('canvas');
            const cx = canvas.getContext('2d');
            cx.fillStyle=color;cx.fillRect(0,0,canvas.width,canvas.height);
            return canvas.toDataURL().split(',')[1];
        }""", color)
        return base64.b64decode(data)
    # Android's external document picker hides and resumes the WebView.
    page.evaluate("""() => {
        Object.defineProperty(document, 'hidden', {configurable:true,value:true});
        document.dispatchEvent(new Event('visibilitychange'));
        Object.defineProperty(document, 'hidden', {configurable:true,value:false});
        document.dispatchEvent(new Event('visibilitychange'));
        delete document.hidden;
    }""")
    extra = [
        {'name': f'Poster {i}.png', 'mimeType': 'image/png', 'buffer': photo(color)}
        for i, color in enumerate(['blue','orange','purple','black','white','cyan','yellow','magenta'], 1)
    ]
    dialog.locator('input[type=file]').set_input_files([
        {'name': 'Royal Welcome.png', 'mimeType': 'image/png', 'buffer': photo('red')},
        {'name': 'Coin Rewards.png', 'mimeType': 'image/png', 'buffer': photo('green')},
        *extra,
    ])
    dialog.get_by_alt_text('Royal Welcome').wait_for()
    dialog.get_by_alt_text('Coin Rewards').wait_for()
    dialog.get_by_role('button', name='ছবি আপলোড করুন').click()
    dialog.get_by_role('button', name='Royal Welcome · সক্রিয়').wait_for()
    dialog.get_by_role('button', name='Coin Rewards · সক্রিয়').wait_for()
    assert page.evaluate("fixture.requests.filter(r=>r.method==='POST'&&r.payload.active).length") == 10
    assert dialog.get_by_role('button', name='Poster 8 · সক্রিয়').is_visible()
    assert page.evaluate("fixture.requests.some(r=>r.method==='PATCH'&&r.payload?.enabled===true)")
    dialog.get_by_role('button', name='বন্ধ করুন').click()
    page.evaluate("fixture.screen('wheel'); fixture.screen('home')")
    dialog.wait_for()
    assert dialog.get_by_role('img').count() == 1, 'Owner sees the promotion when returning to Games'
    browser.close()
