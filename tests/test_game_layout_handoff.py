"""Mock-auth UI regression only. No live wallet or account writes.
Run: python tests/test_game_layout_handoff.py
"""
import json
import http.server
import socketserver
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1] / 'assets'
UID = '00000000-0000-4000-8000-000000000001'
USER = dict(id=UID, email='mock@example.test', email_confirmed_at='2026-11-25T00:00:00Z', app_metadata={'role':'player'})

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kw):
        super().__init__(*args, directory=str(ROOT), **kw)
    def log_message(self, *args):
        pass

class Server(socketserver.TCPServer):
    allow_reuse_address = True

def run():
    with Server(('127.0.0.1', 0), Handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{server.server_address[1]}/index.html'
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, args=['--no-sandbox'])
            for width, height in [(360, 640), (390, 844), (412, 915)]:
                page = browser.new_page(viewport={'width':width, 'height':height}, is_mobile=True, has_touch=True)
                errors = []
                page.on('pageerror', lambda e: errors.append(str(e)))
                def mock_rest(route):
                    path = route.request.url
                    payload = [{'balance': 1000, 'held_balance': 0}] if '/demo_wallets?' in path else []
                    route.fulfill(status=200, content_type='application/json', body=json.dumps(payload))
                page.route('**/rest/v1/**', mock_rest)
                page.route('**/auth/v1/user', lambda route: route.fulfill(status=200, content_type='application/json', body=json.dumps(USER)))
                page.route('**/functions/v1/**', lambda route: route.fulfill(status=200, content_type='application/json', body='{}'))
                page.goto(url, wait_until='load')
                assert page.locator('.play80TopTabs').is_hidden()
                page.evaluate("""user => localStorage.setItem('play80.secure_account.v1', JSON.stringify({
                  access_token:'mock-test',refresh_token:'mock-refresh',
                  expires_at:Math.floor(Date.now()/1000)+999999,user
                }))""", USER)
                page.reload(wait_until='load')
                tabs = page.locator('.play80TopTabs')
                tabs.wait_for(state='visible', timeout=8000)
                game_cards = page.locator('#screen-home .gameTile .gameCard')
                games = game_cards.evaluate_all("""els => els.filter(e => e.getClientRects().length).map(e => ({screen:e.dataset.open,arcade:e.dataset.arcade}))""")
                assert len(games) >= 10, games
                for game in games:
                    attr = 'data-arcade' if game.get('arcade') else 'data-open'
                    value = game.get('arcade') or game.get('screen')
                    if not value:
                        continue
                    page.locator(f'#screen-home .gameCard[{attr}="{value}"]').click()
                    assert tabs.is_hidden(), f'{value}: category tabs visible inside game'
                    page.evaluate('window.scrollTo(0, document.documentElement.scrollHeight)')
                    page.wait_for_timeout(150)
                    header = page.locator('.app > .top')
                    assert header.is_visible(), f'{value}: header hidden'
                    box = header.bounding_box()
                    assert box and abs(box['y']) < 3, f'{value}: header not pinned {box}'
                    assert page.locator('#headerCoins').is_visible()
                    page.locator('#globalBack').click()
                    page.locator('#screen-home').wait_for(state='visible')
                    assert tabs.is_visible(), f'{value}: catalog tabs did not return'
                assert not errors, errors
                page.close()
            browser.close()
        server.shutdown()

if __name__ == '__main__':
    run()
    print('Mock-auth game layout regression passed.')
