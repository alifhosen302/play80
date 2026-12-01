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
              rows.push({id:'third', ...payload});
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
            if (path.startsWith('play80_popup_settings')) return [settings];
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
    page.once('dialog', lambda prompt: prompt.dismiss())
    dialog.get_by_role('button', name='ছবি মুছুন').click()
    assert not page.evaluate("fixture.requests.some(r => r.method === 'DELETE')")
    page.once('dialog', lambda prompt: prompt.accept())
    dialog.get_by_role('button', name='ছবি মুছুন').click()
    dialog.get_by_role('button', name='Scarlett Rose · সক্রিয়').wait_for(state='detached')
    dialog.get_by_label('ছবির নাম').fill('New Gallery Poster')
    dialog.locator('input[type=file]').set_input_files({
        'name': 'poster.png',
        'mimeType': 'image/png',
        'buffer': base64.b64decode(page.evaluate("document.createElement('canvas').toDataURL('image/png').split(',')[1]")),
    })
    try:
        dialog.get_by_alt_text('নতুন ছবির প্রিভিউ').wait_for(timeout=5000)
    except Exception as error:
        raise AssertionError(dialog.get_by_role('status').inner_text()) from error
    dialog.get_by_role('button', name='ছবি যোগ করুন').click()
    dialog.get_by_role('button', name='New Gallery Poster').wait_for()
    assert page.evaluate("fixture.requests.some(r => r.method === 'POST' && r.payload.active === false)")
    browser.close()
