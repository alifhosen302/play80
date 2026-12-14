from pathlib import Path
import os, subprocess, time
from playwright.sync_api import sync_playwright

assets=Path(__file__).resolve().parent.parent/'assets'
server=subprocess.Popen(['python','-m','http.server','8766','--bind','127.0.0.1'],cwd=assets,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(0.7)
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        # Use isolated mocked authentication, as in the existing mobile-browser suite.
        # Never create a real account or send a real wallet request.
        user={'id':'00000000-0000-4000-8000-000000000001','email':'plinko-fixture@example.invalid','email_confirmed_at':'2026-11-25T00:00:00Z','app_metadata':{'role':'player'}}
        page.route('**/auth/v1/token?*',lambda route:route.fulfill(json={'access_token':'mock-plinko-token','refresh_token':'mock-plinko-refresh','expires_in':3600,'user':user}))
        page.route('**/auth/v1/user',lambda route:route.fulfill(json=user))
        page.route('**/rest/v1/**',lambda route:route.fulfill(json=[]))
        page.route('**/rest/v1/rpc/play80_presence',lambda route:route.fulfill(json=route.request.post_data_json['p_cmd']!='quit'))
        page.route('**/rest/v1/demo_wallets?*',lambda route:route.fulfill(json=[{'balance':1000,'held_balance':0}]))
        page.goto('http://127.0.0.1:8766/index.html',wait_until='load')
        page.locator('#p8GuestLogin').click()
        page.locator('#screen-account').wait_for(state='visible')
        assert page.locator('#screen-home').is_hidden(), 'Login gate must remain enforced'
        page.locator('#cloudLoginEmail').fill(user['email'])
        page.locator('#cloudLoginPassword').fill('123456')
        page.locator('#cloudLogin').click()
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
        # Opening the game must really use the same API version that the entry panel describes.
        # This is a no-stake browser check; all requests remain mocked.
        calls=[]
        def begin_visit(route):
            calls.append(('begin',route.request.post_data_json))
            route.fulfill(json={'ok':True,'reset':True,'cycle_round':1})
        def window_state(route):
            args=route.request.post_data_json or {}
            calls.append(('window',args))
            assert args.get('p_stake') is None, 'No stake is authorized by this test'
            route.fulfill(json={'round':'00000000-0000-4000-8000-000000000002','phase':'bet','ms':6000,'stake':None,'slot':None,'reward':None,'paid':False,'balance':1000,'cycle_round':1,'cycle_progress':0,'distribution_version':'plinko-disclosed-cycle-v2'})
        page.route('**/rest/v1/rpc/play80_plinko_begin_visit',begin_visit)
        page.route('**/rest/v1/rpc/play80_plinko_window_v2',window_state)
        page.locator('#p8RulesAccept').click()
        page.locator('#screen-arcade').wait_for(state='visible')
        deadline=time.monotonic()+8
        while time.monotonic()<deadline and not any(kind=='window' for kind,_ in calls):
            page.wait_for_timeout(100)
        assert any(kind=='begin' for kind,_ in calls), 'New Rules Panel is not connected to the visit initialization API'
        assert any(kind=='window' for kind,_ in calls), 'New Rules Panel is not connected to the timed v2 API'
        assert not errors,errors
        print('PASS Plinko Rules Panel: how-to-play first, exact staged 100-bet counts, disclosure, reset, main wallet, scrollable layout, zero page errors')
        browser.close()
finally:
    server.terminate()
