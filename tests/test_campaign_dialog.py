from pathlib import Path
from playwright.sync_api import sync_playwright

ASSETS = Path(__file__).resolve().parents[1] / 'assets'
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 390, 'height': 844})
    page.set_content('<main></main>')
    for script in ('play80_campaign_selection.js', 'play80_campaigns.js'):
        page.add_script_tag(path=str(ASSETS / script))
    page.evaluate("""() => {
        const account = {id: 'fixture', app_metadata: {role: 'player'}};
        const poster = 'data:image/webp;base64,UklGRhIAAABXRUJQVlA4TAUAAAAvAAAAAA==';
        const settings = {enabled: true, max_count: 1};
        const row = {id: 'fixture', name: 'Scarlett Rose', image_key: 'poster',
                     active: true, priority: 0, starts_at: null, ends_at: null};
        window.fixture = {
          account, settings, requests: [],
          screen(name) {
            document.body.dataset.play80Screen = name;
            document.dispatchEvent(new Event('play80:screen-changed'));
          }
        };
        fixture.editor = installPlay80Campaigns(async (path, method, payload) => {
            fixture.requests.push({path, method, payload});
            if (path.startsWith('play80_popup_settings')) return [settings];
            if (path.includes('select=artwork')) return [{artwork: poster}];
            return [row];
        }, () => account);
        fixture.screen('home');
    }""")
    dialog = page.locator('#p8CampaignDialog')
    dialog.wait_for()
    assert dialog.get_by_alt_text('Scarlett Rose').count() == 1
    assert page.evaluate("!document.dispatchEvent(new Event('play80:before-back',{cancelable:true}))")
    assert dialog.is_hidden()
    page.evaluate("fixture.screen('wheel'); fixture.screen('home')")
    assert dialog.is_hidden()
    page.evaluate("fixture.account.app_metadata.role = 'owner'; fixture.editor.manage()")
    dialog.get_by_role('heading', name='প্রচার পরিচালনা').wait_for()
    dialog.get_by_label('ক্যাম্পেইন', exact=True).select_option('fixture')
    assert dialog.get_by_label('নাম', exact=True).input_value() == 'Scarlett Rose'
    dialog.get_by_role('button', name='পপআপ সেটিংস সেভ').click()
    page.wait_for_function("fixture.requests.some(request => request.method === 'PATCH')")
    dialog.get_by_role('button', name='বন্ধ করুন').click()
    assert dialog.is_hidden()
    browser.close()
