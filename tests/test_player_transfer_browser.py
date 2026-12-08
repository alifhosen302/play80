from pathlib import Path
from playwright.sync_api import sync_playwright
import http.server, socketserver, threading

ROOT=Path(__file__).resolve().parent.parent/'assets'
class Handler(http.server.SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw): super().__init__(*a,directory=str(ROOT),**kw)
 def log_message(self,*a): pass
class Server(socketserver.TCPServer): allow_reuse_address=True
srv=Server(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/index.html'%srv.server_address[1]
user={'id':'00000000-0000-4000-8000-000000000001','email':'qa@example.invalid','email_confirmed_at':'2026-11-25T00:00:00Z','app_metadata':{'role':'player'}}
calls=[]
def send(route):
 body=route.request.post_data_json
 assert body['p_pin']=='123456' and body['p_recipient']=='other_player' and body['p_amount']==100
 assert len(body['p_operation'])==36
 calls.append(body)
 route.fulfill(json={'ok':True,'amount':100,'turnover':300})
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('**/rest/v1/**',lambda r:r.fulfill(json=[]))
  page.route('**/auth/v1/user',lambda r:r.fulfill(json=user))
  page.route('**/auth/v1/token?*',lambda r:r.fulfill(json={'access_token':'mock-test-token','refresh_token':'mock-refresh','expires_in':3600,'user':user}))
  page.route('**/rest/v1/rpc/play80_player_transfer_directory',lambda r:r.fulfill(json={'enabled':True,'players':['other_player'],'available':500 if not calls else 400,'next_after':None}))
  page.route('**/rest/v1/rpc/play80_player_transfer_history',lambda r:r.fulfill(json=[{'direction':'sent','username':'other_player','amount':100,'created_at':'2026-12-08T00:00:00Z'}] if calls else []))
  page.route('**/rest/v1/rpc/play80_transfer_player_coins',send)
  page.goto(url,wait_until='load')
  page.locator('#p8GuestLogin').click()
  page.locator('#cloudLoginEmail').fill(user['email'])
  page.locator('#cloudLoginPassword').fill('123456')
  page.locator('#cloudLogin').click()
  page.locator('#screen-home').wait_for(state='visible')
  page.locator('#p8MenuButton').click()
  page.get_by_role('button',name='Coin Transfer',exact=True).click()
  page.locator('#p8TransferPlayers [data-player="other_player"]').click()
  page.locator('#p8TransferAmount').fill('100')
  page.locator('#p8TransferSubmit').click()
  page.locator('#play80ActionPinValue').fill('123456')
  page.locator('#play80ActionPin button[value="confirm"]').click()
  page.locator('#p8TransferHistory').get_by_text('other_player',exact=False).wait_for()
  assert len(calls)==1 and '100' in page.locator('#p8TransferHistory').inner_text()
  assert not errors,errors
  browser.close()
finally:
 srv.shutdown();srv.server_close()
print('PASS player menu, recipient, PIN and transfer history with mocked server only')
