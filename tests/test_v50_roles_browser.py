from pathlib import Path
from playwright.sync_api import sync_playwright
import http.server,socketserver,threading,json

ROOT=Path(__file__).resolve().parent.parent/'assets'
class Handler(http.server.SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs): super().__init__(*args,directory=str(ROOT),**kwargs)
 def log_message(self,*args): pass
class Server(socketserver.TCPServer): allow_reuse_address=True
srv=Server(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/index.html'%srv.server_address[1]
uid='00000000-0000-4000-8000-000000000001'
def user(role,email):
 return {'id':uid,'email':email,'email_confirmed_at':'2026-11-25T00:00:00Z','app_metadata':{'role':role}}
def mocked_signin(route):
 body=route.request.post_data_json
 if body.get('password')!='123456':return route.fulfill(status=400,content_type='application/json',body='{"msg":"Invalid login credentials"}')
 email=body.get('email','')
 role='owner' if email=='play80.management@gmail.com' else 'player'
 response={'access_token':'mock-server-token','refresh_token':'mock-refresh-token','expires_in':3600,'user':user(role,email)}
 route.fulfill(status=200,content_type='application/json',body=json.dumps(response))
def mocked_user(route):
 auth=route.request.headers.get('authorization','')
 email='play80.management@gmail.com' if 'mock-server-token' in auth and current_role[0]=='owner' else 'testplayer@example.com'
 route.fulfill(status=200,content_type='application/json',body=json.dumps(user(current_role[0],email)))
current_role=['player']
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('**/auth/v1/token?*',mocked_signin)
  page.route('**/auth/v1/user',mocked_user)
  page.route('**/auth/v1/logout',lambda route:route.fulfill(status=204,body=''))
  page.route('**/rest/v1/**',lambda route:route.fulfill(status=200,content_type='application/json',body='[]'))
  page.goto(url,wait_until='load')
  page.locator('#p8GuestLogin').click()
  assert page.locator('#screen-account').is_visible()
  assert page.locator('.play80TopTabs').is_hidden()
  assert page.locator('#p8ModeLogin').is_visible()
  assert page.locator('#p8ModeSignup').is_visible()
  assert page.locator('#p8ModeOwner').count()==0,'Separate Owner Login tab must be removed'
  assert page.locator('#p8FirstOwnerSignup').is_visible(),'Small Create Owner Account link'
  assert 'SIGN IN' in page.locator('#p8ModeLogin').inner_text()
  assert 'SIGN UP' in page.locator('#p8ModeSignup').inner_text()
  page.locator('#p8ModeSignup').click()
  assert page.locator('#p8RegistrationFields').is_visible()
  order=page.evaluate("""()=>['cloudLoginEmail','cloudRegistrationUsername','p8SignupPhone','p8SignupFullName','p8SignupAddress','cloudLoginPassword','p8SignupConfirmPIN'].map(id=>document.getElementById(id).getBoundingClientRect().top)""")
  assert order==sorted(order),'Registration field order is incorrect'
  page.locator('#p8ModeLogin').click()
  assert page.locator('#p8RegistrationFields').is_hidden()
  assert page.locator('#p8FirstOwnerSignup').is_visible()
  page.locator('#p8FirstOwnerSignup').click()
  assert page.locator('#p8RegistrationFields').is_visible()
  assert 'Owner' in page.locator('#p8ModeHelp').inner_text()
  page.locator('#p8ModeLogin').click()
  # Owner opens Games first; the Dashboard is available from the menu.
  current_role[0]='owner'
  presence_calls=[]
  def presence_mock(route):
   body=route.request.post_data_json
   presence_calls.append(body)
   route.fulfill(json=body['p_cmd']!='quit')
  page.route('**/rest/v1/rpc/play80_presence',presence_mock)
  page.route('**/rest/v1/rpc/play80_staff_overview',lambda route:route.fulfill(json={
    'users':2,'today_deposit':100,'today_withdraw':20,'total_deposit':160,'total_withdraw':50,
    'deposit_users':1,'withdraw_users':1,'player_coins':110,'games':[{'username':'example_player','title':'Ludo'}]
  }))
  page.route('**/rest/v1/rpc/play80_staff_user_page',lambda route:route.fulfill(json=[{
    'id':'mock-player-uuid','username':'example_player','email':'player@example.invalid',
    'full_name':'Example Player','balance':200,'held_balance':0,'role':'player','email_verified':True
  }]))
  page.route('**/rest/v1/demo_wallets?*',lambda route:route.fulfill(json=[{'balance':50000,'held_balance':0}]))
  page.route('**/rest/v1/profiles?*',lambda route:route.fulfill(json=[{'username':'play80','display_name':'Owner','address_text':'Owner QA address'}]))
  startup_art='data:image/webp;base64,UklGRhIAAABXRUJQVlA4TAUAAAAvAAAAAA=='
  page.route('**/rest/v1/play80_popup_settings?*',lambda route:route.fulfill(json=[{'enabled':True,'max_count':1}]))
  page.route('**/rest/v1/play80_campaigns?*',lambda route:route.fulfill(json=[{'artwork':startup_art}] if 'select=artwork' in route.request.url else [
   {'id':'startup','name':'PLAY80 Welcome','image_key':'welcome','active':True,'priority':0}
  ]))
  page.locator('#cloudLoginEmail').fill('play80.management@gmail.com')
  page.locator('#cloudLoginPassword').fill('123456')
  page.locator('#cloudLogin').click()
  for visit in ('sign-in','restored session'):
   if visit=='restored session': page.reload(wait_until='load')
   page.locator('#screen-home').wait_for(state='visible')
   assert page.locator('#screen-remote-owner').is_hidden(), visit
   promotion=page.locator('#p8CampaignDialog')
   promotion.get_by_alt_text('PLAY80 Welcome').wait_for()
   promotion.get_by_role('button',name='বন্ধ করুন').click()
   assert page.locator('#screen-home').is_visible(), visit
  page.unroute('**/rest/v1/play80_popup_settings?*')
  page.unroute('**/rest/v1/play80_campaigns?*')
  # Owner-only transfer setting: mocked server, PIN confirmation and both directions.
  switches=[]
  page.route('**/rest/v1/rpc/play80_owner_transfer_settings',lambda route:route.fulfill(json={'enabled':False}))
  def set_transfer(route):
   body=route.request.post_data_json
   assert body['p_pin']=='123456'
   switches.append(body['p_enabled'])
   route.fulfill(json={'ok':True,'enabled':body['p_enabled']})
  page.route('**/rest/v1/rpc/play80_owner_set_transfer_enabled',set_transfer)
  page.locator('#p8MenuButton').click()
  assert page.get_by_role('button',name='Coin Transfer',exact=True).count()==0
  page.get_by_role('button',name='Coin Transfer Settings',exact=True).click()
  settings=page.locator('#p8OwnerTransferSettings')
  settings.get_by_text('Coin Transfer: OFF · বন্ধ',exact=True).wait_for()
  for label,expected in [('চালু করুন','Coin Transfer: ON · চালু'),('বন্ধ করুন','Coin Transfer: OFF · বন্ধ')]:
   settings.get_by_role('button',name=label,exact=True).click()
   page.locator('#play80ActionPinValue').fill('123456')
   page.locator('#play80ActionPin button[value="confirm"]').click()
   settings.get_by_text(expected,exact=True).wait_for()
  assert switches==[True,False]
  settings.get_by_role('button',name='ফিরে যান',exact=True).click()
  # Broadcast: preview only on open; explicit PIN confirmation; same operation on ambiguous retry.
  broadcast_calls=[]
  page.route('**/rest/v1/rpc/play80_owner_broadcast_preview',lambda route:route.fulfill(json={'count':8,'audience_key':'a'*32}))
  def broadcast_send(route):
   body=route.request.post_data_json
   assert body['p_body']=='QA feature notice' and body['p_pin']=='123456' and body['p_audience_key']=='a'*32
   broadcast_calls.append(body)
   if len(broadcast_calls)==1: route.abort('failed')
   else: route.fulfill(json={'ok':True,'count':8,'duplicate':True})
  page.route('**/rest/v1/rpc/play80_owner_send_broadcast',broadcast_send)
  page.get_by_role('button',name='Send to All Players',exact=True).click()
  broadcast=page.locator('#p8OwnerBroadcast')
  broadcast.get_by_text('প্রাপক: ৮ জন প্লেয়ার',exact=True).wait_for()
  assert len(broadcast_calls)==0 and broadcast.locator('#p8BroadcastSend').is_disabled()
  assert broadcast.locator('#p8BroadcastBody').evaluate('(e)=>getComputedStyle(e).backgroundColor')=='rgb(22, 20, 41)'
  assert broadcast.locator('#p8BroadcastSend').bounding_box()['width'] >= broadcast.locator('#p8BroadcastBody').bounding_box()['width']-2
  broadcast.locator('#p8BroadcastBody').fill('QA feature notice')
  broadcast.locator('#p8BroadcastSend').click()
  page.locator('#play80ActionPin button[value="cancel"]').click()
  assert len(broadcast_calls)==0
  for expected in ['ফল নিশ্চিত নয়','সফল:']:
   broadcast.locator('#p8BroadcastSend').click()
   page.locator('#play80ActionPinValue').fill('123456')
   page.locator('#play80ActionPin button[value="confirm"]').click()
   broadcast.locator('#p8BroadcastStatus').filter(has_text=expected).wait_for()
  assert len(broadcast_calls)==2 and broadcast_calls[0]['p_operation']==broadcast_calls[1]['p_operation']
  broadcast.get_by_role('button',name='ফিরে যান',exact=True).click()
  page.locator('#globalBack').click()
  # Mock Owner referral report, including unverified registration and server totals.
  ref_calls=[]
  def referral_report(route):
   request=route.request.post_data_json
   ref_calls.append(request)
   report={'all_accounts':9,'today_accounts':4,'total':5,'today':4,'confirmed':3,'unverified':2,'attributed':3,'rewarded':1,'pending':2,'bonus_coins':500,'local_date':'2026-12-07'}
   rows=[{'player':'qa-pending','player_name':'Pending QA','sponsor':'qa-sponsor','registered_at':'2026-12-07T09:07:00Z','verified':False,'attributed':False,'bonus':None,'awarded_at':None,'qualifying_credit':None},
         {'player':'qa-confirmed','sponsor':'qa-sponsor','registered_at':'2026-12-06T13:51:00Z','verified':True,'attributed':True,'bonus':500,'awarded_at':'2026-12-07T03:00:00Z','qualifying_credit':1000}]
   if request['p_today']: rows=rows[:1]
   route.fulfill(json={'summary':report,'rows':rows,'matching':4 if request['p_today'] else 5,'offset':0,'page_size':50})
  page.route('**/rest/v1/rpc/play80_owner_referral_report',referral_report)
  page.locator('#p8MenuButton').click()
  page.locator('#p8MenuItems').get_by_role('button',name='রেফারেল ইতিহাস').click()
  page.locator('#p8ReferralReportRows').get_by_text('qa-pending',exact=True).wait_for()
  assert page.locator('#p8ReferralReportRows').get_by_text('কোড জমা · যাচাই বাকি').is_visible()
  assert '৫' in page.locator('#p8ReferralReportSummary').inner_text()
  page.locator('#p8RefToday').click()
  page.wait_for_function("document.querySelector('#p8ReferralReportStatus').textContent.includes('৪টি ফলাফল')")
  assert ref_calls[-1]=={'p_offset':0,'p_today':True}
  assert page.locator('#p8ReferralReportRows').get_by_text('qa-confirmed',exact=True).count()==0
  page.locator('#p8RefClose').click()
  # The report leaves the existing menu open.
  page.locator('#p8MenuQuick').get_by_role('button',name='ড্যাশবোর্ড',exact=True).click()
  page.locator('#p8MenuButton').click()
  page.locator('#p8MenuQuick').get_by_role('button',name='ড্যাশবোর্ড',exact=True).click()
  assert page.locator('.play80TopTabs').is_hidden(),'Game tabs must stay off the Owner page'
  assert page.locator('#screen-remote-owner').is_visible(),'Owner dashboard not opened'
  assert page.locator('#cloudStaffPinGate').is_hidden(),'Owner dashboard should open directly'
  page.get_by_text('এখন কে কী খেলছেন').wait_for()
  page.route('**/rest/v1/rpc/play80_menu_counts',lambda route:route.fulfill(json={'requests':1,'support':1}))
  page.locator('#p8MenuButton').click()
  page.locator('#p8MenuButton[data-alert]').wait_for(state='visible')
  assert page.locator('#p8MenuQuick [data-panel="wallet"][data-alert]').is_visible()
  assert page.locator('#p8MenuItems [data-panel="inbox"][data-alert]').is_visible()
  assert page.locator('.footerNav [data-p8-footer="support"][data-alert]').is_visible()
  assert page.locator('.footerNav [data-p8-footer="bonus"]').is_hidden()
  page.locator('.footerNav [data-p8-footer="support"]').click()
  page.get_by_text('কোনো কথোপকথন নেই।',exact=True).wait_for()
  thread={'user_id':'mock-player-uuid','username':'example_player','preview':'Hello','message_count':1}
  page.route('**/rest/v1/rpc/play80_owner_threads',lambda route:route.fulfill(json=[thread]))
  page.route('**/rest/v1/rpc/play80_owner_open_thread',lambda route:route.fulfill(json=[]))
  replies=[]
  def send_reply(route):
   replies.append(route.request.post_data_json)
   route.fulfill(json={'ok':True})
  page.route('**/rest/v1/rpc/play80_owner_reply_support',send_reply)
  page.locator('#p8InboxSearch').fill('mock-player')
  page.get_by_role('button',name='@example_player',exact=True).click()
  # Opening a thread performs two asynchronous RPC calls before mounting its UI.
  page.locator('#p8OwnerChatLog').wait_for(state='visible')
  page.locator('#p8InboxSearch').wait_for(state='hidden')
  assert page.locator('#p8InboxRefresh').count()==0
  assert page.get_by_text('← সব কথোপকথন',exact=True).count()==0
  assert page.locator('#p8InboxSearch').is_hidden()
  assert 'mock-player-uuid' in page.locator('#p8OwnerInboxList').inner_text()
  for w,h in [(360,640),(390,740)]:
   page.set_viewport_size({'width':w,'height':h})
   field=page.get_by_label('প্লেয়ারকে উত্তর লিখুন').bounding_box()
   footer=page.locator('.footerNav').bounding_box()
   assert field and footer and field['y']+field['height']<=footer['y']+1,'Reply field behind footer'
  page.set_viewport_size({'width':390,'height':844})
  page.get_by_label('প্লেয়ারকে উত্তর লিখুন').fill('সাপোর্ট পরীক্ষা')
  page.get_by_role('button',name='উত্তর পাঠান',exact=True).click()
  page.wait_for_function("() => document.querySelector('#p8OwnerInboxList textarea')?.value === ''")
  assert replies==[{'p_user':'mock-player-uuid','p_note':'সাপোর্ট পরীক্ষা'}]
  assert not page.locator('#play80ActionPin').is_visible()
  assert page.locator('.footerNav [aria-current="page"]').get_attribute('data-p8-footer')=='support'
  assert page.locator('.footerNav .active').count()==1
  page.locator('#globalBack').click()
  page.locator('#p8InboxSearch').wait_for(state='visible')
  page.locator('#p8OwnerChatLog').wait_for(state='detached')
  assert page.locator('#p8OwnerChatLog').count()==0
  page.locator('#globalBack').click()
  assert page.locator('#screen-menu').is_visible()
  assert page.locator('#p8MenuItems .p8-menu-icon').count()>=5
  page.route('**/rest/v1/play80_deposit_numbers?*',lambda route:route.fulfill(json=[{'method':m,'provider':n,'number':None} for m in ['send','cashout'] for n in ['bkash','nagad']]))
  page.get_by_role('button',name='ডিপোজিটের নম্বর চেঞ্জ করুন').click()
  page.locator('.p8-number-editor .p8-number-row').last.wait_for(state='visible')
  assert page.locator('.p8-number-editor .p8-number-row').count()==4
  assert page.locator('.p8-number-editor .p8-payment-icon').count()==4
  assert page.locator('#screen-account .p8AuthHero').is_hidden()
  assert page.locator('#screen-account .p8CoinDisclaimer').is_hidden()
  assert page.locator('#cloudEmail').is_hidden()
  assert page.locator('#cloudOwnerEntry').is_hidden()
  assert page.locator('.p8-number-status').is_hidden()
  page.locator('#globalBack').click()
  assert page.locator('#screen-menu').is_visible()
  assert page.locator('#p8MenuItems').evaluate("(grid) => getComputedStyle(grid).gridTemplateColumns.split(' ').length")==4
  assert page.locator('#p8MenuAvatar').is_visible()
  assert page.locator('#p8MenuUserId').inner_text()=='@play80'
  assert page.locator('#headerPoints').count()==0
  assert page.locator('#p8MenuBalance').inner_text()==page.locator('#headerCoins').inner_text()=='৫০,০০০'
  tournament_test_calls=[]
  page.on('request',lambda request:tournament_test_calls.append(request.url) if '/rpc/play80_memory_start' in request.url or '/rpc/play80_tournament_join' in request.url else None)
  page.get_by_role('button',name='গেম পরীক্ষা',exact=True).click()
  assert page.locator('#p8TournamentCatalog').is_visible()
  for key in ['memory','block','bubble','2048']:
   page.locator('[data-tour-choice="'+key+'"]').click()
   assert page.locator('#p8TournamentDetail').is_visible()
   page.locator('#p8TourPractice').click()
   page.locator('#p8RulesAccept').click()
   if key=='2048':
    assert page.locator('#practice2048Grid').is_visible()
    page.locator('#screen-2048 [data-open="tournament"]').first.click()
   else:
    assert page.locator('#screen-p8-practice').is_visible()
    if key=='memory':
     assert page.locator('#p8LocalMemoryGrid button').count()==16
     page.locator('#p8LocalMemoryGrid button').first.click()
     assert page.locator('#p8LocalMemoryGrid .show').count()==1
    elif key=='block':assert page.locator('#p8PracticeGrid button').count()==64
    else:assert page.locator('#p8BubbleCanvas').is_visible()
    page.locator('#p8PracticeBack').click()
   if page.locator('#p8TournamentDetail').is_visible():
    page.locator('#p8TourBack').click()
   assert page.locator('#p8TournamentCatalog').is_visible()
  assert tournament_test_calls==[],'Owner testing must never join or debit a tournament'
  page.locator('#p8MenuButton').click()
  page.get_by_role('button',name='প্রোফাইল',exact=True).click()
  page.get_by_text('Owner QA address',exact=True).wait_for()
  assert page.locator('#cloudStaffPinGate').is_hidden()
  page.locator('#p8MenuButton').click()
  page.get_by_role('button',name='ইউজার দেখুন').click()
  assert page.locator('#cloudStaffPinGate').is_hidden()
  page.get_by_role('button',name='প্রোফাইল দেখুন').click()
  page.get_by_text('player@example.invalid',exact=True).wait_for()
  assert page.get_by_role('button',name='কয়েন পাঠান').is_visible()
  page.locator('#cloudStaffUsers').get_by_label('কয়েনের পরিমাণ',exact=True).fill('25')
  page.get_by_role('button',name='কয়েন নিন').click()
  assert page.locator('#play80ActionPin').is_visible()
  page.locator('#play80ActionPin button[value="cancel"]').click()
  # All requests in this fixture are mocked. Never send a real notice or suspend an account.
  notice_calls=[];account_calls=[]
  def profile_notice(route):
   notice_calls.append(route.request.post_data_json);route.fulfill(json={'ok':True})
  def profile_action(route):
   account_calls.append(route.request.post_data_json);route.fulfill(json={'ok':True,'result':{'ok':True}})
  page.route('**/rest/v1/rpc/play80_owner_reply_support',profile_notice)
  page.route('**/rest/v1/rpc/play80_confirm_staff_action',profile_action)
  note=page.locator('#cloudStaffUsers').get_by_label('লেনদেনের নোট',exact=True)
  note.fill('Coin transfer note')
  page.get_by_role('button',name='SEND USER NOTICE').click()
  page.locator('#p8OwnerActionComposer').wait_for(state='visible')
  assert notice_calls==[]
  page.locator('#p8OwnerActionText').fill('Test support notice')
  page.locator('#p8OwnerActionSubmit').click()
  page.wait_for_function("document.getElementById('cloudOwnerNotice').textContent.includes('Message delivered')")
  assert notice_calls==[{'p_user':'mock-player-uuid','p_note':'Test support notice'}]
  assert note.input_value()=='Coin transfer note'
  for label,action in [('SUSPEND PLAYER','suspend'),('RESTORE PLAYER','restore')]:
   page.get_by_role('button',name=label).click()
   page.locator('#p8OwnerActionText').fill('x')
   page.locator('#p8OwnerActionSubmit').click()
   assert page.locator('#p8OwnerActionError').inner_text()
   assert page.locator('#p8OwnerActionComposer').is_visible()
   page.locator('#p8OwnerActionText').fill('QA reason only')
   page.locator('#p8OwnerActionSubmit').click()
   page.locator('#play80ActionPin').wait_for(state='visible')
   before=len(account_calls)
   page.locator('#play80ActionPinValue').fill('123456')
   page.locator('#play80ActionPin button[value="confirm"]').click()
   page.wait_for_function("!document.getElementById('play80ActionPin').open")
   for _ in range(30):
    if len(account_calls)>before: break
    page.wait_for_timeout(100)
   assert len(account_calls)==before+1
   assert account_calls[-1]['p_action']=='play80_owner_account_control'
   assert account_calls[-1]['p_payload']=={'p_target_user':'mock-player-uuid','p_action':action,'p_note':'QA reason only'}
   page.get_by_role('button',name=label).wait_for()
   assert note.input_value()=='Coin transfer note'
  page.get_by_role('button',name='MAKE ADMIN').click()
  page.locator('#play80ActionPin').wait_for(state='visible')
  page.locator('#play80ActionPin button[value="cancel"]').click()
  assert len(account_calls)==2

  page.route('**/rest/v1/rpc/play80_open_owner_panel',lambda route:route.fulfill(json={
   'ok':True,'token':'mock-staff-session','expires_in':180
  }))
  wallet_calls=[]
  def wallet_page(route):
   request=route.request.post_data_json
   wallet_calls.append(request)
   done=request['p_view']=='history'
   route.fulfill(json={
    'rows':[{'id':'mock-wallet-request','request_kind':'demo_credit','status':'approved' if done else 'pending',
             'amount':100,'username':'example_player','created_at':'2026-11-26T00:00:00Z'}],
    'summary':{'deposit_amount':100,'deposit_count':1,'withdraw_amount':0,'withdraw_count':0},
    'owner_available':50000,
   })
  page.route('**/rest/v1/rpc/play80_owner_wallet_page',wallet_page)
  page.route('**/rest/v1/rpc/play80_demo_request_details',lambda route:route.fulfill(json=[{'id':'mock-wallet-request','provider':'nagad','method':'cashout','has_image':True}]))
  page.route('**/rest/v1/rpc/play80_read_private_screenshot',lambda route:route.fulfill(json='/9j/'))
  staff_calls=[]
  def mock_review(route):
   staff_calls.append(route.request.post_data_json)
   route.fulfill(json={'ok':True})
  page.route('**/rest/v1/rpc/play80_confirm_staff_action',mock_review)
  page.locator('#p8MenuButton').click()
  page.locator('.footerNav [data-p8-footer="wallet"]').click()
  assert page.locator('#screen-owner-wallet').is_visible()
  assert page.locator('.cloudStaffTabs').is_hidden()
  assert page.locator('.play80TopTabs').is_hidden()
  page.get_by_role('button',name='✓ অনুমোদন').wait_for()
  page.get_by_text('ডেমো মাধ্যম: নগদ · ক্যাশ আউট',exact=True).wait_for()
  assert page.get_by_role('button',name='সংযুক্ত ছবি দেখুন',exact=True).is_visible()
  assert wallet_calls[0]['p_pin_token'] is None
  assert not page.locator('#play80ActionPin').is_visible()
  page.locator('.footerNav [data-p8-footer="wallet"]').click()
  assert page.locator('#cloudStaffPinGate').is_hidden()
  page.get_by_role('button',name='✓ অনুমোদন').click()
  assert staff_calls==[]
  page.locator('#play80ActionPinValue').fill('123456')
  page.locator('#play80ActionPin button[value="confirm"]').click()
  page.wait_for_function("() => !document.querySelector('#play80ActionPin').open")
  page.get_by_text('রিকোয়েস্ট অনুমোদিত হয়েছে।').wait_for()
  assert staff_calls[0]['p_panel_token'] is None
  assert staff_calls[0]['p_action']=='staff_review_demo_request'
  assert staff_calls[0]['p_payload']['p_decision']=='approved'
  assert page.locator('#play80OwnerAvailable').inner_text()=='৫০,০০০'
  page.locator('#play80WalletView').select_option('history')
  page.locator('.wallet-state[data-status="approved"]').wait_for()
  assert page.get_by_role('button',name='✓ অনুমোদন').count()==0
  page.locator('#p8MenuButton').click()
  page.get_by_role('button',name='ড্যাশবোর্ড',exact=True).click()
  assert page.locator('#cloudStaffPinGate').is_hidden()
  page.locator('#p8MenuButton').click()
  page.get_by_role('button',name='স্টাফ অ্যাকাউন্ট',exact=True).click()
  page.get_by_role('button',name='Admin অ্যাকাউন্ট তৈরি').wait_for()
  assert page.get_by_role('button',name='DSR অ্যাকাউন্ট তৈরি').is_visible()
  page.get_by_role('button',name='Admin অ্যাকাউন্ট তৈরি').click()
  assert page.get_by_role('heading',name='Admin অ্যাকাউন্টের তথ্য').is_visible()
  created=[]
  def create_staff(route):
   created.append(route.request.post_data_json)
   route.fulfill(json={'message':'Admin তৈরি হয়েছে।'})
  page.route('**/functions/v1/play80-create-dsr',create_staff)
  form=page.locator('#p8StaffCreate form')
  for field,value in {'email':'new-admin@example.invalid','username':'new_admin','phone_number':'01700000001',
                      'full_name':'Test Admin','address':'Test address','pin':'654321'}.items():
   form.locator(f'input[name="{field}"]').fill(value)
  form.get_by_role('button',name='অ্যাকাউন্ট তৈরি ও যাচাই ইমেইল পাঠান').click()
  page.locator('#play80ActionPinValue').fill('123456')
  page.locator('#play80ActionPin button[value="confirm"]').click()
  page.get_by_text('Admin তৈরি হয়েছে।',exact=True).wait_for()
  assert created[0]['account_role']=='admin' and created[0]['pin_token']=='mock-staff-session'
  page.get_by_role('button',name='DSR অ্যাকাউন্ট তৈরি').click()
  assert page.get_by_role('heading',name='DSR অ্যাকাউন্টের তথ্য').is_visible()
  page.locator('#p8MenuButton').click()
  page.get_by_role('button',name='লগআউট',exact=True).click()
  assert page.locator('#screen-account').is_visible(),'Owner logout not returned to Sign In'
  assert page.locator('.play80TopTabs').is_hidden(),'Logout should lock gameplay'
  assert page.evaluate("()=>!localStorage.getItem('play80.secure_account.v1')"),'Logout must clear session'
  page.reload()
  assert page.locator('.play80TopTabs').is_hidden(),'Logout lock must persist after reload'
  page.locator('#p8GuestLogin').click()
  current_role[0]='player'
  turnover={'withdrawal_guard_enabled':True,'items':[],'withdrawable_coins':0}
  player_wallet={'balance':0,'held_balance':0}
  page.route('**/rest/v1/rpc/play80_my_turnover',lambda route:route.fulfill(json=turnover))
  approved_credits=[]
  page.route('**/rest/v1/demo_wallet_requests?*status=eq.approved*',
             lambda route:route.fulfill(json=approved_credits))
  page.route('**/rest/v1/demo_wallets?*',lambda route:route.fulfill(json=[player_wallet]))
  page.route('**/rest/v1/profiles?*',lambda route:route.fulfill(json=[{'username':'example_player','display_name':'Player'}]))
  page.locator('#cloudLoginEmail').fill('testplayer@example.com')
  page.locator('#cloudLoginPassword').fill('123456')
  page.locator('#cloudLogin').click()
  page.locator('.play80TopTabs').wait_for(state='visible',timeout=15000)
  assert page.locator('.play80TopTabs').is_visible(),'Player login failed'
  assert page.locator('#screen-home').is_visible(),'Player should enter Games, not Owner'
  home=page.locator('#screen-home')
  catalog=home.locator('.homeGameGrid')
  games=catalog.locator('.gameTile')
  assert games.count()==21
  assert games.locator('[data-open="ludo"]').is_hidden()
  assert page.locator('#screen-bet [data-arena-info="ludo"]').count()==1
  assert page.locator('#screen-bet #p8OpenBotLudo').count()==1
  assert home.locator('.hero, #p8RealAccountCTA').count()==0
  for width,height in [(360,720),(390,844)]:
   page.set_viewport_size({'width':width,'height':height})
   visible_games=games.filter(visible=True)
   first_three=[visible_games.nth(index).bounding_box() for index in range(3)]
   assert len({box['y'] for box in first_three})==1,'Mobile catalog should have three columns'
   assert visible_games.nth(5).bounding_box()['y']+games.nth(5).bounding_box()['height'] < page.locator('.footerNav').bounding_box()['y']
   assert home.locator('.homeTournament').bounding_box()['height']<=48
  home.get_by_role('button',name='PLAY80 টুর্নামেন্ট').click()
  page.locator('#screen-tournament').wait_for(state='visible')
  page.locator('[data-main-tab="home"]').click()
  home.locator('#gameSearch').fill('dice')
  assert games.filter(visible=True).count()==1
  home.locator('#gameSearch').fill('')
  catalog.locator('[data-favorite="dice"]').click()
  home.locator('#favoritesOnly').click()
  assert games.filter(visible=True).count()==1
  catalog.locator('[data-favorite="dice"]').click()
  home.locator('#favoritesOnly').click()
  assert games.filter(visible=True).count()==20
  wave_calls=[]
  def arcade_wave(route):
   data=route.request.post_data_json
   wave_calls.append(data['p_kind'])
   result={'status':'idle','balance':500}
   if data['p_kind']=='start':
    result.update(status='live',id=data['p_id'],balance=490,seed=391,stake=10,rules_version=3)
   route.fulfill(json=result)
  page.route('**/rest/v1/rpc/play80_wave3',arcade_wave)
  for code in ['reef','clash','shoal','forge','reel']:
   catalog.locator('[data-game-id="'+code+'"] .gameCard').click()
   page.locator('#afStart').wait_for()
   assert wave_calls[-1]=='read'
   assert 'হার্ড' in page.locator('#afStatus').inner_text()
   page.locator('#afStart').click()
   page.locator('#w2keys [data-ctrl=pause]').wait_for()
   assert page.locator('#w2stage').inner_text().strip()==''
   assert wave_calls[-2:]==['read','start']
   page.locator('#w2keys [data-ctrl=pause]').click()
   current_visit=next(x for x in reversed(presence_calls) if x['p_cmd']=='enter' and x['p_screen']=='skill-preview')
   with page.expect_request(lambda req:req.url.endswith('/rpc/play80_presence') and req.post_data_json.get('p_cmd')=='quit') as leaving:
    page.locator('#w2options [data-ctrl=back]').click()
   assert leaving.value.post_data_json['p_ticket']==current_visit['p_ticket']
   page.locator('#afBack').click()
   home.wait_for()
  # Jilli must work in the existing shell without access to private inline globals.
  home.locator('#gameSearch').fill('jilli')
  jilli=catalog.locator('[data-game-id="cardmatch"]')
  assert jilli.is_visible()
  assert games.filter(visible=True).count()==1
  jilli.locator('.favoriteToggle').click()
  assert jilli.locator('.favoriteToggle').get_attribute('aria-pressed')=='true'
  home.locator('#gameSearch').fill('')
  home.locator('#favoritesOnly').click()
  assert jilli.is_visible()
  assert games.filter(visible=True).count()==1
  jilli.locator('.favoriteToggle').click()
  home.locator('#favoritesOnly').click()
  jilli.locator('.gameCard').click()
  page.locator('#p8CardMatchPanel').wait_for(state='visible')
  assert page.locator('#p8CardMatchPanel h2').inner_text()=='Jilli'
  assert page.locator('#p8CMBoard .cmCard').count()==20
  page.locator('#p8CMSize').click()
  assert page.locator('#p8CMSizes button').all_text_contents()==['1','5','10','20','50','100','1000']
  page.locator('#p8CMSizes button[data-size="100"]').click()
  assert page.locator('#p8CMSize b').inner_text()=='100'
  outcomes=iter([-1,3,7])
  def jilli_result(route):
   data=route.request.post_data_json
   assert data['p_stake']==100 and not data['p_check']
   symbol=next(outcomes)
   route.fulfill(json={'status':'ok','stake':100,'id':data['p_round_id'],'symbol':symbol,
                       'reward':{-1:0,3:200,7:500}[symbol],'balance':{-1:900,3:1000,7:1400}[symbol]})
  page.route('**/rest/v1/rpc/play80_jilli_v1',jilli_result)
  page.locator('#p8CMPlay').click()
  page.locator('#p8CMStatus').filter(has_text='ক্ষতি 100').wait_for()
  assert page.locator('#p8CMBoard .hit').count()==0
  page.locator('#p8CMPlay').click()
  page.locator('#p8CMStatus').filter(has_text='লাভ 100').wait_for()
  assert page.locator('#p8CMBoard .hit').count()==3
  page.locator('#p8CMAuto').click()
  page.locator('#p8CMStatus').filter(has_text='লাভ 400').wait_for()
  assert page.locator('#p8CMBoard .hit[aria-label="Card A"]').count()==3
  page.locator('#p8CMAuto').click()
  assert page.locator('#p8CMAuto').get_attribute('aria-pressed')=='false'
  page.locator('#p8CMBack').click()
  page.locator('#screen-home').wait_for(state='visible')
  assert jilli.is_visible()
  # Distinct premium game art and the free dice-sum practice flow.
  crazy_icon=catalog.locator('[data-game-id="crazyshow"] .p8PremiumIcon')
  carnival_icon=catalog.locator('[data-game-id="carnival"] .p8PremiumIcon')
  assert 'play80_crazyshow_premium.svg' in crazy_icon.evaluate('(el)=>getComputedStyle(el).backgroundImage')
  assert crazy_icon.evaluate('(el)=>getComputedStyle(el).backgroundImage')!=carnival_icon.evaluate('(el)=>getComputedStyle(el).backgroundImage')
  flight_bets=[]
  def flight_wallet(route):
   args=route.request.post_data_json or {}
   if args.get('p_action')=='bet':
    flight_bets.append(args)
   route.fulfill(json={'id':'11111111-aaaa-4111-8111-111111111111','phase':'betting',
    'elapsed_ms':-5900,'stake':10 if flight_bets else 0,'paid':None,'best':100,'last':None,
    'cents':100,'balance':90 if flight_bets else 100,'held_balance':0})
  page.route('**/rest/v1/rpc/play80_flight_wallet',flight_wallet)
  page.route('**/rest/v1/rpc/play80_flight_tap',flight_wallet)
  for visit in range(2):
   catalog.locator('[data-open="flight"]').click()
   page.locator('#p8RulesAccept').click()
   page.wait_for_function("document.getElementById('flightStage').classList.contains('flightPreparing')")
   assert not page.locator('#flightAutoPlace').is_checked()
   assert not page.locator('#flightAutoToggle').is_checked()
   if visit==0:
    assert page.locator('#flightAuto').input_value()=='1.15'
    page.locator('#flightAuto').fill('1.10')
    page.locator('#flightAutoToggle').check()
    assert page.locator('#flightAuto').input_value()=='1.15'
    page.locator('#flightAutoPlace').check()
    page.wait_for_function("document.getElementById('flightStatus').textContent.includes('10')")
    assert len(flight_bets)==1 and flight_bets[0]['p_auto']==115
   page.locator('#globalBack').click()
  def wheel_wallet(route):
   args=route.request.post_data_json or {}
   placed=args.get('p_spot')=='mega' and args.get('p_chip')==500
   route.fulfill(json={'id':'11111111-1111-4111-8111-111111111111','ms':5900,'boost':'5','factor':2,
    'settled':False,'bets':{'mega':500} if placed else {},'accepted':placed,
    'balance':0 if placed else 500,'held_balance':0})
  page.route('**/rest/v1/rpc/play80_show_wallet',wheel_wallet)
  catalog.locator('[data-open="crazyshow"]').click()
  page.locator('#p8RulesAccept').click()
  wheel=page.locator('#screen-crazyshow')
  wheel.wait_for(state='visible')
  spots=wheel.locator('#cwBetChoices [data-spot]')
  assert wheel.locator('#cwWheelCanvas').get_attribute('data-sectors')=='50'
  assert wheel.locator('#cwBetChoices [data-group]').count()==2
  assert wheel.locator('[data-group="numbers"] b').inner_text()=='৪০'
  assert spots.count()==8
  assert spots.first.bounding_box()['height']>=80
  assert wheel.locator('#cwRoundClock').evaluate('(e)=>parseFloat(getComputedStyle(e).fontSize)')>=32
  wheel.locator('#cwCurrentChip').click()
  assert wheel.locator('#cwChipChoices button').count()==7
  wheel.locator('[data-chip="500"]').click()
  assert wheel.locator('#cwChipChoices').is_hidden()
  spots.last.click()
  page.wait_for_function("document.getElementById('cwBetTotal').textContent==='500'")
  assert wheel.locator('#cwAvailable').inner_text()=='0'
  page.locator('#globalBack').click()
  dice_calls=[]
  def avatar_round(route):
   p=route.request.post_data_json or {}
   assert p.get('p_ack') is True, 'Disclosed risk rules must be acknowledged'
   if p.get('p_spot'):dice_calls.append((p['p_spot'],p['p_chip']))
   route.fulfill(json={'id':'11111111-aaaa-4111-8111-111111111112','ms':5800,'bets':dict(dice_calls),'accepted':True,
    'balance':300-sum(n for _,n in dice_calls),'held_balance':0,'previous':{'id':'older','a':2,'b':5,'won':0}})
  page.route('**/rest/v1/rpc/play80_avatar_dice',avatar_round)
  catalog.locator('[data-open="dice"]').click()
  assert 'SCRIPTED RISK DEMONSTRATION' in page.locator('#p8RulesBody').inner_text()
  assert 'first 50 staked rounds' in page.locator('#p8RulesBody').inner_text()
  page.locator('#p8RulesAccept').click()
  assert page.locator('#diceAmount').is_visible()
  page.locator('#diceAmount').fill('100')
  page.locator('#diceApply').click()
  for key in ['1','2','3']:
   page.locator('#choices [data-choice="'+key+'"]').click()
  page.wait_for_function("document.querySelector('.p8DiceHigh .diceBet').textContent.includes('১০০')")
  assert dice_calls==[('low',100),('seven',100),('high',100)]
  assert page.locator('#dieTwo').get_attribute('data-face')=='5'
  page.locator('#globalBack').click()
  assert page.locator('#screen-home').is_visible()
  assert page.locator('#cloudOwnerEntry').is_hidden(),'Player must not access Owner panel'
  page.locator('#p8MenuButton').click()
  assert page.locator('#p8MenuQuick [data-panel="wallet"]').count()==0
  assert page.locator('#p8MenuBalance').inner_text()==page.locator('#headerCoins').inner_text()=='০'
  assert page.locator('#p8MenuName').inner_text()=='Player'
  assert page.locator('#p8MenuQuick .p8-menu-label').all_text_contents()==['ডিপোজিট','উইথড্র']
  assert page.locator('#p8MenuItems .p8-menu-label').all_text_contents()[:3]==['বোনাস','রেফার বোনাস','সাপোর্ট']
  tiles=page.locator('#p8MenuItems button')
  assert tiles.nth(0).bounding_box()['y']==tiles.nth(1).bounding_box()['y']
  assert tiles.nth(3).bounding_box()['y']==tiles.nth(0).bounding_box()['y']
  assert tiles.nth(4).bounding_box()['y']>tiles.nth(0).bounding_box()['y']
  assert page.get_by_role('button',name='রেফার বোনাস').is_visible()
  pending_periods=['2026-11-24T12:00:00Z','2026-11-25T12:00:00Z','2026-11-26T11:59:59Z']
  daily_claims=[]
  pending_referrals=['referral-fixture-1','referral-fixture-2']
  referral_claims=[]
  first_claimed=[False]
  def reward_response():
   return {'server_at':'2026-11-26T12:00:00Z','next_at':'2026-11-27T11:59:59Z',
           'referral_code':'AABBCCDDEEFF00112233445566778899','referral_count':2,'first_claimed':first_claimed[0],
           'pending_periods':pending_periods[:],'pending_referrals':pending_referrals[:]}
  def capture_daily_claim(route):
   due=route.request.post_data_json['p_due_at']
   daily_claims.append(due)
   claimed=50 if due in pending_periods else 0
   if claimed: pending_periods.remove(due)
   route.fulfill(json={'claimed':claimed,'rewards':reward_response()})
  page.route('**/rest/v1/rpc/play80_my_rewards',lambda route:route.fulfill(json=reward_response()))
  page.route('**/rest/v1/rpc/play80_claim_daily_bonus',capture_daily_claim)
  def capture_referral(route):
   award=route.request.post_data_json['p_new_player']
   referral_claims.append(award)
   pending_referrals.remove(award)
   route.fulfill(json={'claimed':500,'rewards':reward_response()})
  page.route('**/rest/v1/rpc/play80_claim_referral_bonus',capture_referral)
  page.get_by_role('button',name='রেফার বোনাস',exact=True).click()
  page.get_by_text('সফল রেফার ২টি').wait_for()
  # Even a stale server response containing a code must never expose a link.
  assert page.get_by_label('রেফারেল কোড',exact=True).input_value()=='AABBCCDDEEFF00112233445566778899'
  assert page.get_by_role('button',name='কোড কপি করুন',exact=True).is_enabled()
  assert page.locator('[aria-label="PLAY80 আমন্ত্রণ লিংক"]').count()==0
  assert page.get_by_role('button',name='লিংক কপি করুন',exact=True).count()==0
  assert page.get_by_role('button',name='আমন্ত্রণ শেয়ার করুন',exact=True).count()==0
  assert page.locator('#p8ReferralTierCatalog').get_by_role('heading',name='রেফারকারীর সুবিধা',exact=True).is_visible()
  assert page.locator('#p8ReferralTierCatalog').get_by_role('heading',name='ডিপোজিটকারীর সুবিধা',exact=True).is_visible()
  assert page.locator('#p8ReferralTierCatalog').get_by_text('৩,০০০ কয়েন',exact=True).is_visible()
  assert page.locator('#p8ReferralTierCatalog').get_by_text('১,৫০,০০০ কয়েন',exact=True).is_visible()
  assert page.locator('.p8-referral-row').count()==2
  page.locator('.p8-referral-row').first.get_by_role('button',name='ক্লেইম',exact=True).click()
  page.wait_for_function("document.querySelectorAll('.p8-referral-row').length === 1")
  assert referral_claims==['referral-fixture-1']
  page.locator('#p8MenuButton').click()
  page.locator('.footerNav [data-p8-footer="bonus"]').click()
  page.locator('#p8FirstCreditBonusRow').get_by_role('button',name='অফারের বিস্তারিত').click()
  offer=page.locator('#p8BonusOfferDialog')
  assert offer.get_by_role('heading',name='প্রথম ডিপোজিটের বিস্তারিত',exact=True).is_visible()
  for value in ['৫,০০০ কয়েন','৬,০০০ কয়েন','১৮,০০০ কয়েন','২৫,০০০ কয়েন','৩০,০০০ কয়েন','১,৫০,০০০ কয়েন']:
   assert offer.locator('#p8BonusDialogCatalog').get_by_text(value,exact=True).is_visible()
  page.evaluate('window.play80NativeBack()')
  assert offer.is_hidden()
  first_claimed[0]=True
  page.locator('#p8MenuButton').click()
  page.locator('.footerNav [data-p8-footer="bonus"]').click()
  page.get_by_text('৫,০০০ কয়েন · ক্লেম ✓ পাওয়া হয়েছে').wait_for()
  assert page.locator('#p8FirstCreditBonusRow').is_hidden(),'Claimed bonus must not be offered again'
  assert page.locator('.p8-countdown').inner_text().startswith('23:59:')
  assert page.locator('#cloudSignOut').is_hidden()
  rows=page.locator('.p8-daily-row')
  assert rows.count()==3
  assert rows.locator('strong').all_text_contents()==['৫০ কয়েন']*3
  rows.nth(1).get_by_role('button',name='ক্লেইম',exact=True).click()
  page.wait_for_function("document.querySelectorAll('.p8-daily-row').length === 2")
  assert daily_claims==['2026-11-25T12:00:00Z']
  assert rows.locator('button').evaluate_all("(buttons)=>buttons.map(b=>b.dataset.dueAt)")==pending_periods
  assert page.locator('.p8-countdown').inner_text().startswith('23:59:')
  sent=[]
  conversation=[]
  def capture_support(route):
   message=route.request.post_data_json
   sent.append(message)
   conversation.insert(0,{'id':str(len(conversation)+1),'sender':'player','body':message['p_body'],'at':'2026-11-27T12:00:00Z'})
   steps={'হ্যালো':('choose','PLAY80 সাপোর্টে স্বাগতম। কী নিয়ে সাহায্য চান? নিচের অপশন থেকে বেছে নিন।'),'ডিপোজিট':('deposit','ডিপোজিটের পর কয়েন যোগ হয়নি, ভুল পরিমাণ দেখাচ্ছে, নাকি অন্য কোনো সমস্যা? কত কয়েনের জন্য অনুরোধ করেছেন ও কখন করেছেন, তা লিখুন। অ্যাপে অনুরোধ নম্বর দেখা গেলে সেটিও দিন।'),'Demo reference 101':('received','ধন্যবাদ। আপনার মেসেজটি সাপোর্টে পৌঁছেছে। উত্তর এই চ্যাটেই দেখতে পাবেন。')}
   step,body=steps[message['p_body']]
   conversation.insert(0,{'id':str(len(conversation)+1),'sender':'owner','body':body,'at':'2026-11-27T12:00:01Z','automatic_step':step})
   route.fulfill(json={'ok':True})
  page.route('**/rest/v1/rpc/play80_my_support_messages',lambda route:route.fulfill(json=conversation))
  page.route('**/rest/v1/rpc/play80_send_support_message',capture_support)
  page.locator('#p8MenuButton').click()
  page.locator('.footerNav [data-p8-footer="support"]').click()
  assert page.get_by_role('button',name='ডিপোজিট',exact=True).count()==0
  assert page.locator('#p8SupportThread').is_hidden()
  assert page.locator('#p8SupportListRefresh').is_visible()
  assert page.locator('#p8SupportListRefresh').evaluate("b=>b.parentElement.classList.contains('p8-support-list-head')")
  page.locator('#p8SupportSessionList button').click()
  assert page.locator('#p8MyMessagesRefresh').is_visible()
  assert page.locator('#p8MyMessagesRefresh').evaluate("b=>b.parentElement.classList.contains('p8-support-thread-head')")
  assert page.locator('#p8SupportThread #p8RequestDeletion').is_visible()
  ticket_calls=[]
  def guided_ticket(route):
   data=route.request.post_data_json;ticket_calls.append(data)
   route.fulfill(json={'ok':True,'id':data['p_id'],'status':'new'})
  page.route('**/rest/v1/rpc/play80_support_ticket_submit',guided_ticket)
  page.locator('#p8GuideChatLaunch').click()
  guide=page.locator('#p8GuidedSupport')
  guide.get_by_role('button',name='গেমস',exact=True).click()
  guide.get_by_role('button',name='সমস্যা হয়েছে / অভিযোগ করুন').click()
  guide.get_by_role('button',name='Plinko',exact=True).click()
  guide.get_by_role('button',name='ফলাফলে সমস্যা',exact=True).click()
  for _ in range(2): guide.get_by_role('button',name='জানা নেই',exact=True).click()
  guide.get_by_label('সমস্যার বিস্তারিত').fill('QA only')
  guide.get_by_role('button',name='অভিযোগ পর্যালোচনা করুন').click()
  assert not ticket_calls
  guide.get_by_role('button',name='Owner-এর কাছে অভিযোগ জমা দিন').click()
  guide.get_by_text('অভিযোগ গ্রহণ করা হয়েছে',exact=True).wait_for()
  assert len(ticket_calls)==1 and ticket_calls[0]['p_topic']=='গেমস' and 'Plinko' in ticket_calls[0]['p_details']
  guide.get_by_role('button',name='বন্ধ করুন',exact=True).click()
  assert page.locator('label[for="cloudNote"]').text_content()=='ডেমো ট্রানজেকশন নম্বর'

  page.locator('#p8SupportText').fill('হ্যালো')
  page.locator('#p8SendMessage').click()
  page.locator('#p8MyMessages .p8-chat-options').get_by_role('button',name='ডিপোজিট',exact=True).click()
  guide.get_by_role('button',name='বন্ধ করুন',exact=True).click()
  page.locator('#p8SupportText').fill('ডিপোজিট')
  page.locator('#p8SendMessage').click()
  page.locator('#p8MyMessages').get_by_text('ডিপোজিটের পর কয়েন যোগ হয়নি, ভুল পরিমাণ দেখাচ্ছে, নাকি অন্য কোনো সমস্যা? কত কয়েনের জন্য অনুরোধ করেছেন ও কখন করেছেন, তা লিখুন। অ্যাপে অনুরোধ নম্বর দেখা গেলে সেটিও দিন।',exact=True).wait_for()
  assert page.get_by_role('button',name='ডিপোজিট',exact=True).count()==0
  page.locator('#p8SupportText').fill('Demo reference 101')
  page.locator('#p8SendMessage').click()
  page.locator('#p8MyMessages').get_by_text('ধন্যবাদ। আপনার মেসেজটি সাপোর্টে পৌঁছেছে। উত্তর এই চ্যাটেই দেখতে পাবেন。',exact=True).wait_for()
  assert [r['p_body'] for r in sent]==['হ্যালো','ডিপোজিট','Demo reference 101']
  assert page.locator('.p8-support-image-button').is_visible()
  assert page.locator('#p8SupportScreenshot').count()==1
  image_messages=[]
  def capture_screenshot(route):
   request=route.request.post_data_json
   image_messages.append(request)
   conversation.insert(0,{'id':'mock-image','sender':'player','body':'[স্ক্রিনশট সংযুক্ত]','at':'2026-11-27T12:01:00Z'})
   route.fulfill(json={'ok':True,'id':'mock-image'})
  page.route('**/rest/v1/rpc/play80_send_support_screenshot',capture_screenshot)
  import base64
  png=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+Xn1sAAAAASUVORK5CYII=')
  page.locator('#p8SupportScreenshot').set_input_files({'name':'demo.png','mimeType':'image/png','buffer':png})
  page.locator('#p8SupportImagePreview').wait_for(state='visible')
  page.get_by_role('button',name='ছবি সরান',exact=True).click()
  assert page.locator('#p8SupportImagePreview').is_hidden()
  page.locator('#p8SupportScreenshot').set_input_files({'name':'demo.png','mimeType':'image/png','buffer':png})
  page.locator('#p8SupportImagePreview').wait_for(state='visible')
  page.locator('#p8SendMessage').click()
  page.locator('#p8MyMessages').get_by_role('button',name='সংযুক্ত ছবি দেখুন').wait_for()
  assert image_messages[0]['p_body']=='' and image_messages[0]['p_image'].startswith('/9j/')
  page.evaluate('window.play80NativeBack()')
  assert page.locator('#p8SupportThread').is_hidden()
  assert page.locator('#p8SupportSessionList button').is_visible()
  assert not page.locator('#play80ActionPin').is_visible()
  page.locator('#p8MenuButton').click()
  page.locator('#p8MenuQuick').get_by_role('button',name='ডিপোজিট',exact=True).click()
  page.locator('#p8FirstCreditOffer').wait_for(state='visible')
  offer_text=page.locator('#p8FirstCreditOffer').inner_text()
  assert 'প্রথম অনুমোদিত ডেমো ডিপোজিট ঠিক ১,০০০ অথবা ৫,০০০ কয়েন' in offer_text
  assert 'পরবর্তী ডিপোজিটে এই বোনাস নেই' in offer_text
  assert page.locator('#cloudEmail').is_hidden()
  assert not page.locator('#p8DepositNumber').is_editable()
  for mode in ['সেন্ড মানি','ক্যাশ আউট']:
   page.get_by_role('button',name=mode,exact=True).click()
   for network in ['বিকাশ','নগদ']:
    page.get_by_role('button',name=network,exact=True).click()
    assert page.get_by_label(network+' '+mode+' নম্বর').is_visible()
    assert page.locator('#cloudRequestKind').input_value()=='demo_credit'
  page.get_by_role('button',name='রিকোয়েস্টের ইতিহাস',exact=True).click()
  assert page.locator('#cloudSignedIn').get_attribute('data-section')=='history', page.locator('#cloudSignedIn').get_attribute('data-section')
  assert page.locator('#screen-account').is_visible()
  page.locator('#cloudRequests').wait_for(state='visible')
  assert page.locator('#cloudSubmit').is_hidden()
  assert page.locator('.footerNav [aria-current="page"]').get_attribute('data-p8-footer')=='wallet'
  page.locator('#globalBack').click()
  assert page.locator('#cloudSubmit').is_visible()
  page.get_by_role('button',name='অনুরোধ পাঠাও').click()
  page.get_by_text('ট্রানজেকশন নাম্বার লিখুন।',exact=True).wait_for()
  deposit_requests=[]
  def capture_deposit(route):
   deposit_requests.append(route.request.post_data_json)
   player_wallet['balance']=100
   route.fulfill(json={'ok':True,'request_id':'mock-credit','instant_credited':True,'available_balance':100})
  page.route('**/rest/v1/rpc/play80_submit_demo_credit_details',capture_deposit)
  assert page.locator('label[for="p8DepositScreenshot"]').is_visible()
  assert page.locator('label[for="p8DepositScreenshot"]').inner_text().strip()=='ডেমো স্ক্রিনশট যুক্ত করুন (ঐচ্ছিক)'
  assert page.locator('#p8DepositScreenshot').get_attribute('type')=='file'
  assert page.locator('#p8DepositScreenshot').get_attribute('aria-label')=='ডেমো স্ক্রিনশট যুক্ত করুন (ঐচ্ছিক)'
  page.get_by_label('ডেমো ট্রানজেকশন নম্বর',exact=True).fill('DEMO-1001')
  page.get_by_role('button',name='অনুরোধ পাঠাও').click()
  page.get_by_text('কয়েন যোগ হয়েছে। যাচাইয়ে বাতিল হলে কয়েন ফেরত কাটা হবে।',exact=True).wait_for()
  assert page.locator('#headerCoins').inner_text()=='১০০'
  player_wallet['balance']=0
  assert deposit_requests==[{'p_amount':100,'p_reference':'DEMO-1001','p_provider':'nagad','p_method':'cashout','p_image':None}], deposit_requests
  assert not page.locator('#play80ActionPin').is_visible()
  approved_credits.append({'id':'already-approved'})
  page.evaluate('window.Play80Cloud.reloadAccount()')
  page.locator('#p8FirstCreditOffer').wait_for(state='hidden')
  page.locator('#p8MenuButton').click()
  page.get_by_role('button',name='টার্নওভার',exact=True).click()
  page.get_by_text('বাকি টার্নওভার নেই।',exact=True).wait_for()
  page.locator('#p8MenuButton').click()
  turnover['items']=[{'source':'deposit','required':500,'completed':250}]
  page.locator('#p8MenuQuick').get_by_role('button',name='উইথড্র',exact=True).click()
  page.locator('#p8WithdrawNumber').wait_for(state='visible')
  assert page.locator('#cloudSignedIn').get_attribute('data-section')=='wallet'
  assert page.locator('#cloudRequestKind').input_value()=='demo_debit'
  assert page.locator('#p8DepositNumber').is_hidden()
  assert page.locator('#cloudEmail').is_hidden()
  assert page.locator('#cloudRefresh').is_hidden()
  assert page.locator('#cloudBalance').is_hidden()
  assert page.get_by_text('আমার রিকোয়েস্টের ইতিহাস',exact=True).is_hidden()
  for network in ['বিকাশ','নগদ']:
   page.get_by_role('button',name=network,exact=True).click()
   assert page.get_by_role('button',name=network,exact=True).get_attribute('aria-pressed')=='true'
  page.get_by_label('উত্তোলনের নম্বর').fill('01000000000')
  page.get_by_role('button',name='অনুরোধ পাঠাও').click()
  page.get_by_text('আপনার টার্নওভার এখনো পূর্ণ হয়নি। টার্নওভারে গিয়ে চেক করুন।',exact=True).wait_for()
  assert page.locator('#cloudSignedIn').get_attribute('data-section')=='wallet'
  page.locator('#p8WithdrawalNotice').get_by_role('button',name='ঠিক আছে').click()
  assert not page.locator('#play80ActionPin').is_visible()
  page.locator('#p8MenuButton').click()
  page.get_by_role('button',name='টার্নওভার',exact=True).click()
  page.get_by_text('মোট বাকি ২৫০ কয়েন',exact=True).wait_for()
  assert page.get_by_role('button',name='উইথড্র ফর্ম খুলুন').count()==0
  turnover['items']=[]
  page.locator('#p8MenuButton').click()
  page.locator('#p8MenuQuick').get_by_role('button',name='উইথড্র',exact=True).click()
  page.locator('.p8-amount-grid [data-amount="500"]').click()
  page.get_by_role('button',name='অনুরোধ পাঠাও').click()
  page.get_by_text('পর্যাপ্ত উইথড্রযোগ্য কয়েন নেই।',exact=True).wait_for()
  page.locator('#p8WithdrawalNotice').get_by_role('button',name='ঠিক আছে').click()
  assert not page.locator('#play80ActionPin').is_visible()
  player_wallet['balance']=6500
  turnover['withdrawable_coins']=500
  page.locator('#p8MenuButton').click()
  page.locator('#p8MenuQuick').get_by_role('button',name='উইথড্র',exact=True).click()
  page.get_by_label('উত্তোলনের নম্বর').fill('01000000000')
  page.locator('.p8-amount-grid [data-amount="500"]').click()
  assert page.locator('#cloudAmount').input_value()=='500'
  page.get_by_role('button',name='অনুরোধ পাঠাও').click()
  page.locator('#play80ActionPin').wait_for(state='visible')
  page.locator('#play80ActionPin button[value="cancel"]').click()
  assert page.locator('#play80ActionPin').is_hidden()
  page.locator('.footerNav [data-p8-footer="wallet"]').first.click()
  assert page.locator('#cloudSignOut').is_hidden()
  page.locator('#p8MenuButton').click()
  page.locator('#p8MenuItems').get_by_role('button',name='লগআউট',exact=True).click()
  assert page.locator('.play80TopTabs').is_hidden(),'Player logout must lock gameplay'
  current_role[0]='dsr'
  page.locator('#cloudLoginEmail').fill('dsr@example.invalid')
  page.locator('#cloudLoginPassword').fill('123456')
  page.locator('#cloudLogin').click()
  page.locator('#screen-home').wait_for(state='visible')
  assert page.locator('#cloudOwnerEntry').is_hidden()
  page.locator('.footerNav [data-p8-footer="wallet"]').first.click()
  assert page.locator('#cloudRole').inner_text()=='DSR'
  assert page.locator('.footerNav [data-p8-footer="bonus"]').is_hidden()
  page.locator('#p8MenuButton').click()
  assert page.locator('#p8MenuItems').get_by_role('button',name='রেফার বোনাস').count()==0
  page.locator('#p8MenuItems').get_by_role('button',name='লগআউট').click()
  current_role[0]='admin'
  page.locator('#cloudLoginEmail').fill('admin@example.invalid')
  page.locator('#cloudLoginPassword').fill('123456')
  page.locator('#cloudLogin').click()
  page.locator('#screen-home').wait_for(state='visible')
  assert page.locator('#screen-remote-owner').is_hidden(), 'Admin login must open Games'
  page.reload()
  page.locator('#screen-home').wait_for(state='visible')
  assert page.locator('#screen-remote-owner').is_hidden(), 'Admin restored session must open Games'
  page.locator('#p8MenuButton').click()
  assert page.locator('.footerNav [data-p8-footer="support"]').is_visible()
  assert page.locator('#p8MenuItems').get_by_role('button',name='AI').is_visible()
  assert page.locator('#p8MenuItems').get_by_role('button',name='টুর্নামেন্ট').is_visible()
  page.get_by_role('button',name='স্টাফ অ্যাকাউন্ট',exact=True).click()
  page.get_by_role('button',name='DSR অ্যাকাউন্ট তৈরি').wait_for()
  assert page.get_by_role('button',name='Admin অ্যাকাউন্ট তৈরি').count()==0
  assert not errors,'Unexpected JavaScript exceptions: '+str(errors)
  print('PASS: unified Sign In/Sign Up, small Owner creation, server-role Owner/Player routing, wallet without entry PIN, action PIN, staff creation and logout')
  browser.close()
finally:
 srv.shutdown();srv.server_close()
