from pathlib import Path
from playwright.sync_api import sync_playwright
import http.server,socketserver,threading,time

ROOT=Path(__file__).resolve().parent.parent/'assets'
class Handler(http.server.SimpleHTTPRequestHandler):
 def __init__(self,*args,**kw):super().__init__(*args,directory=str(ROOT),**kw)
 def log_message(self,*args):pass
class Server(socketserver.TCPServer):allow_reuse_address=True
server=Server(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/index.html'%server.server_address[1]
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,args=['--no-sandbox'])
  page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
  errors=[]
  page.on('pageerror',lambda error:errors.append(str(error)))
  page.on('dialog',lambda d:d.accept())
  page.goto(url,wait_until='load')
  page.wait_for_timeout(350)
  assert page.locator('#p8GuestLobby').is_visible(),'Signed-out guest catalogue should be first page'
  assert page.locator('#p8GuestGrid .p8GuestCard').count()>=10
  assert page.locator('#p8GuestGrid :is(button,a,input,[data-open],[data-arcade],[tabindex])').count()==0
  assert page.locator('body').evaluate("el=>el.classList.contains('p8-auth-locked') && el.querySelector('.app').inert")
  assert page.locator('.footerNav').is_hidden()
  page.locator('#p8GuestGrid .p8GuestCard').first.evaluate('e=>e.click()')
  assert page.locator('#p8GuestLobby').is_visible()
  page.locator('#p8GuestRegister').click()
  assert page.locator('#p8RegistrationFields').is_visible()
  page.evaluate('window.play80NativeBack()')
  assert page.locator('#p8GuestLobby').is_visible()
  page.locator('#p8GuestLogin').click()
  assert page.locator('#screen-account').is_visible(),'Login opens its existing form'
  assert page.locator('#screen-home').is_hidden(),'No game before login'
  assert page.locator('body').evaluate("el => getComputedStyle(el).backgroundColor") == 'rgb(16, 5, 24)'
  assert page.locator('.play80TopTabs').is_hidden(),'Game tabs hidden before login'
  assert page.locator('#screen-account').bounding_box()['y'] < 60,'Account was pushed below the app; blank page bug'
  page.locator('#p8ModeSignup').click()
  for item in ['cloudRegistrationUsername','p8SignupPhone','p8SignupFullName','p8SignupAddress','p8SignupConfirmPIN']:
   assert page.locator('#'+item).is_visible(),item+' signup field'
  order=page.evaluate('''() => ['cloudLoginEmail','cloudRegistrationUsername','p8SignupPhone','p8SignupFullName','p8SignupAddress','cloudLoginPassword','p8SignupConfirmPIN'].map(id=>document.getElementById(id).getBoundingClientRect().top)''')
  assert order==sorted(order),'Signup fields should follow Email, User ID, Phone, Name, Address, PIN, Confirm'
  assert page.locator('#cloudLoginPassword').get_attribute('maxlength')=='6'
  assert 'PIN' in page.locator('label[for="cloudLoginPassword"]').inner_text()
  page.locator('#p8ModeLogin').click()
  assert page.locator('#p8RegistrationFields').is_hidden()
  # AUTH MOCK ONLY for UI testing. No actual Supabase account is created or authenticated here.
  page.route('**/rest/v1/**',lambda route:route.fulfill(status=200,content_type='application/json',body='[]'))
  visits=[]
  def visit_rpc(route):
   data=route.request.post_data_json
   assert data['p_cmd'] in ('enter','beat','quit') and len(data['p_ticket'])==36
   visits.append(data)
   route.fulfill(json=data['p_cmd']!='quit')
  page.route('**/rest/v1/rpc/play80_presence',visit_rpc)
  page.route('**/auth/v1/user',lambda route:route.fulfill(status=200,content_type='application/json',body='{"id":"00000000-0000-4000-8000-000000000001","email":"mock@example.test","email_confirmed_at":"2026-11-25T00:00:00Z","app_metadata":{"role":"player"}}'))
  page.evaluate('''() => localStorage.setItem('play80.secure_account.v1',JSON.stringify({
   access_token:'mock-ui-test-jwt',refresh_token:'mock-ui-test-refresh',
   expires_at:Math.floor(Date.now()/1000)+999999,
   user:{id:'00000000-0000-4000-8000-000000000001',email:'mock@example.test',app_metadata:{role:'player'}}
  }))''')
  startup_errors=[]
  page.on('pageerror',lambda error:startup_errors.append(str(error)))
  page.reload(wait_until='load')
  try:
   page.locator('.play80TopTabs').wait_for(state='visible',timeout=5000)
  except Exception as error:
   raise AssertionError('Game tabs unavailable after session restore: '+str(startup_errors)) from error
  page.locator('[data-main-tab="tournament"]').click()
  assert page.locator('#p8TournamentCatalog').is_hidden()
  assert 'Coming Soon' in page.locator('#screen-tournament').evaluate("e=>getComputedStyle(e,'::before').content")
  page.evaluate("() => {window.Play80Cloud.user().app_metadata.role='owner'}")
  page.locator('[data-main-tab="bet"]').click()
  page.locator('[data-main-tab="tournament"]').click()
  assert page.locator('#p8TournamentCatalog').is_visible(),'Tournament selector visible'
  assert page.locator('#p8TournamentCatalog .p8TourCard').count()==8
  assert not page.locator('#p8TournamentCatalog').inner_text().strip(), 'Catalog shows game icons only'
  assert page.locator('#p8TournamentCatalog button[aria-label] img').count()==8
  page.wait_for_function("""() => {
   const logos=[...document.querySelectorAll('#p8TournamentCatalog button[aria-label] img')];
   return logos.length===8&&logos.every(i=>i.src.startsWith('data:image/webp;base64,')&&i.complete&&i.naturalWidth===420);
  }""")
  assert page.evaluate("Object.keys(window.Play80TournamentArt).length")==47

  for game in ['temple','candy','subway','coinrun']:
   page.locator('[data-tour-choice="'+game+'"]').click()
   assert page.locator('#p8TourDetail' if False else '#p8TournamentDetail').is_visible()
   assert page.locator('#tourJoin').is_hidden()
   page.locator('#p8TourPractice').click()
   assert page.get_by_role('heading',name='Game Objective',exact=True).is_visible()
   page.locator('#p8RulesAccept').click()
   page.locator('#screen-skill-preview').wait_for(state='visible')
   assert page.locator('.play80TopTabs').is_hidden(),'Catalog tabs must stay outside gameplay'
   assert page.locator('#headerCoins').is_visible(),'Coin balance remains visible in the game'
   assert page.locator('.app > .top').evaluate("el => getComputedStyle(el).position") == 'sticky'
   page.locator('#p8SkillStart').click()
   if game=='candy':
    tiles=page.locator('#p8SkillCandy button')
    assert tiles.count()==64
    assert tiles.first.evaluate("e=>getComputedStyle(e).backgroundImage.startsWith('url(\\\"data:image/webp')")
    assert page.locator('#p8CandyGoal').is_visible()
    pair=page.evaluate("""() => {
      const shapes=Array.from(document.querySelectorAll('#p8SkillCandy button'),b=>b.textContent);
      const palette=['●','◆','★','♥','✿','⬟'];
      return window.PLAY80Candy.findLegalSwap(shapes.map(shape=>({color:palette.indexOf(shape),special:null})));
    }""")
    assert pair and len(pair)==2
    tiles.nth(pair[0]).click()
    tiles.nth(pair[1]).click()
    page.wait_for_function("document.getElementById('p8SkillStatus').textContent.includes('বাকি চাল: 23')")
    assert page.locator('#p8SkillScore').inner_text()!='Score: 0'
    page.locator('#p8SkillStart').click()
    assert page.locator('#p8SkillScore').inner_text()=='Score: 0'
    assert 'বাকি চাল: 24' in page.locator('#p8SkillStatus').inner_text()
    scored=[]
    def skill_api(route):
     command=route.request.post_data_json
     scored.append(command)
     if command['action']=='start':
      route.fulfill(json={'id':'skill-round-qa','game':'candy','level':0,'seed':661,'score':None})
     else:
      route.fulfill(json={'id':'skill-round-qa','score':1234,'best':1234})
    page.route('**/functions/v1/play80-skill-score',skill_api)
    # Tournament navigation above exercises Owner; scored free play is player-only.
    assert page.locator('#p8SkillOnline').is_hidden()
    page.evaluate("() => {window.Play80Cloud.user().app_metadata.role='player';window.Play80SkillPreview.open('candy')}")
    page.emulate_media(reduced_motion='reduce')
    page.locator('#p8SkillOnline').click()
    page.locator('#p8SkillMode').get_by_text('সার্ভার স্কোর',exact=True).wait_for()
    moves=page.evaluate('''() => {
     const engine=window.PLAY80Candy,moves=[];let state=engine.start(0,661);
     while(state.status==='playing'){
      const pair=engine.findLegalSwap(state.board);
      moves.push(pair);state=engine.swap(state,...pair).state;
     }
     return moves;
    }''')
    for first,second in moves:
     tiles.nth(first).click()
     tiles.nth(second).click()
    page.locator('#p8SkillSaved').get_by_text('সার্ভারে সেভ: 1234 · সেরা: 1234').wait_for()
    assert scored[1]['moves']==moves and 'score' not in scored[1]
    page.evaluate("() => {window.Play80Cloud.user().app_metadata.role='owner'}")
    page.emulate_media(reduced_motion='no-preference')
   else:
    assert page.locator('#p8SkillCanvas').is_visible()
    page.wait_for_function("game=>document.getElementById('p8SkillCanvas').dataset.royalSprite===game",arg=game)
    page.wait_for_function("document.getElementById('p8SkillScore').textContent !== 'Score: 0'")
    page.locator('#p8RunnerPause').click()
    assert page.locator('#p8RunnerPause').inner_text()=='আবার চালু'
    previous=page.locator('#p8SkillScore').inner_text()
    page.locator('[data-skill="slide"]').click()
    assert page.locator('#p8SkillScore').inner_text()==previous
    page.locator('#p8RunnerPause').click()
    page.wait_for_function("(score) => document.getElementById('p8SkillScore').textContent !== score",arg=previous)
   page.locator('#p8SkillBack').click()
   page.locator('#p8TournamentDetail').wait_for(state='visible')
   page.locator('#p8TourBack').click()
  event={'id':'mock-event','game':'memory','status':'registration_open','server_time':'2026-11-27T12:00:00Z','registration_ends_at':'2026-11-27T15:00:00Z','human_count':1,'bot_count':0,'funded_pool':0,'my_score':0,'fee_mode':'per_round','joined':False,'rules':{'late_registration':True},'ends_at':'2026-11-30T15:00:00Z'}
  page.route('**/rest/v1/rpc/play80_tournament_public',lambda route:route.fulfill(json=event))
  page.route('**/rest/v1/rpc/play80_tournament_leaderboard',lambda route:route.fulfill(json=[{'rank':1,'username':'mock_registered','type':'human','total_score':0,'games_played':0}]))
  page.locator('[data-tour-choice="memory"]').click()
  preview_calls=[]
  page.on('request',lambda req:preview_calls.append(req.url) if any(x in req.url for x in ['/rpc/play80_memory_start','/rpc/play80_tournament_join','/rpc/play80_memory_flip']) else None)
  page.locator('#p8TourPractice').click()
  page.locator('#p8RulesAccept').click()
  assert page.locator('#p8LocalMemoryGrid button').count()==16
  page.locator('#p8LocalMemoryGrid button').first.click()
  assert page.locator('#p8LocalMemoryGrid .show').count()==1
  page.locator('#p8LocalMemoryGrid .show[data-royal-symbol]').wait_for(state='visible')
  page.locator('#p8PracticeBack').click()
  assert page.locator('#p8TournamentDetail').is_visible()
  assert preview_calls==[],'Preview must not join or debit a tournament'
  # The public catalog is gated; exercise the existing live controller with a local player fixture only.
  page.evaluate("() => {window.Play80Cloud.user().app_metadata.role='player'}")
  page.locator('#tourRefresh').click()
  page.locator('#tourLeaderboard').get_by_text('mock_registered',exact=True).wait_for()
  assert page.locator('#tourCountdown').inner_text()!='--:--:--'
  assert page.locator('#p8TourPrizeBreakdown').is_hidden()
  page.locator('#p8TourPrizeButton').click()
  assert page.locator('#p8TourPrizeBreakdown .p8PrizeRow').count()==8
  assert page.locator('#p8TourPrizeBreakdown').is_visible()
  page.locator('#p8TourPrizeButton').click()
  assert page.locator('#p8TourPrizeBreakdown').is_hidden()
  event['status']='running'
  page.locator('#tourRefresh').click()
  page.wait_for_function("document.getElementById('tourState').textContent==='খেলা চলছে'")
  assert page.locator('#tourJoin').is_enabled()
  assert page.locator('#tourPlay').is_hidden()
  assert page.locator('#tourLeaderboard').get_by_text('mock_registered',exact=True).is_visible()
  assert page.locator('#p8TourPractice').is_visible()
  event['joined']=True
  page.route('**/rest/v1/rpc/play80_memory_resume',lambda route:route.fulfill(json='mock-run'))
  page.route('**/rest/v1/rpc/play80_memory_state',lambda route:route.fulfill(json={'matched_cards':[{'index':0,'value':2},{'index':1,'value':2}],'first_index':4,'first_value':3,'done':False}))
  page.locator('#tourRefresh').click()
  page.locator('#tourPlay').click()
  page.locator('#p8RulesAccept').click()
  page.locator('#screen-memory').wait_for(state='visible')
  assert page.locator('#memGrid .done').count()==2
  assert page.locator('#memGrid button[data-index="4"].show').is_visible()
  assert preview_calls==[],'Resuming a round must avoid the fee-taking start endpoint'
  page.evaluate("() => {window.Play80Cloud.user().app_metadata.role='owner'}")
  page.locator('#screen-memory .back').click()
  if page.locator('#p8TournamentDetail').is_visible():
   page.locator('#p8TourBack').click()
  page.locator('[data-tour-choice="bubble"]').click()
  assert page.locator('#p8TourUpcoming').is_visible()
  assert page.locator('.p8TourOverview').is_visible()
  assert page.locator('#tourState').inner_text()=='এখনো চালু হয়নি'
  assert page.locator('#tourCountdown').inner_text()=='—'
  assert page.locator('#tourJoin').is_hidden()
  page.locator('#p8TourPrizeButton').click()
  assert page.locator('#p8TourPrizeBreakdown .p8PrizeRow').count()==8
  assert 'এখনো' in page.locator('#p8PrizeInfo').inner_text()
  page.locator('#p8TourPrizeButton').click()
  page.locator('#p8TourPractice').click()
  assert page.locator('#p8RulesOverlay').is_visible(),'Rules are before game'
  page.locator('#p8RulesAccept').click()
  assert page.locator('#p8BubbleCanvas').is_visible(),'Real aimable bubble cannon canvas'
  page.wait_for_function("document.getElementById('p8BubbleCanvas').dataset.royalCannon==='ready'")
  assert page.locator('#p8BubbleSwap').count()==0,'No separate swap button'
  assert page.locator('#p8BubbleBomb').is_visible()
  canvas=page.locator('#p8BubbleCanvas')
  def tap_canvas(x,y):
   canvas.evaluate("(el)=>el.scrollIntoView({block:'center',inline:'center'})")
   page.wait_for_timeout(100)
   point=canvas.evaluate("(el,p)=>{const r=el.getBoundingClientRect();return {x:r.left+r.width*p[0]/400,y:r.top+r.height*p[1]/590}}",[x,y])
   page.evaluate("(p)=>{if(p.y>innerHeight-90)window.scrollBy(0,p.y-innerHeight+100)}",point)
   point=canvas.evaluate("(el,p)=>{const r=el.getBoundingClientRect();return {x:r.left+r.width*p[0]/400,y:r.top+r.height*p[1]/590}}",[x,y])
   assert canvas.evaluate("(el,p)=>document.elementFromPoint(p.x,p.y)===el",point),'Canvas target covered or outside viewport'
   if y<480:
    page.mouse.move(point['x'],point['y'])
    page.mouse.down()
    page.mouse.move(point['x']+12,point['y']+7)
    page.wait_for_timeout(200)
    assert canvas.get_attribute('data-shots')=='0'
    page.mouse.up()
    assert canvas.get_attribute('data-shots')=='1'
   else:page.mouse.click(point['x'],point['y'])
  tap_canvas(341,545)
  assert canvas.get_attribute('data-shots')=='0'
  tap_canvas(200,548)
  assert 'Score: 0' in page.locator('#p8BubbleScore').inner_text(),'Cannon tap must not fire'
  page.locator('#p8BubbleBomb').click()
  assert 'CANCEL' in page.locator('#p8BubbleBomb').inner_text()
  # Pointer aim and fire into upper field
  tap_canvas(200,147)
  page.wait_for_timeout(1250)
  assert 'Score:' in page.locator('#p8BubbleScore').inner_text()
  page.locator('#p8PracticeBack').click()
  page.locator('#p8TourBack').click()
  page.locator('[data-tour-choice="block"]').click()
  page.locator('#p8TourPractice').click()
  page.locator('#p8RulesAccept').click()
  assert page.locator('#p8PracticeShapes .p8-block-mini').count()==3
  assert page.locator('#p8PracticeShapes .p8-block-mini i').count()>=3
  assert page.locator('#p8PracticeShapes button').evaluate_all('(buttons)=>buttons.every(b=>Math.abs(b.getBoundingClientRect().height-buttons[0].getBoundingClientRect().height)<1)')
  assert page.locator('#p8PracticeShapes .p8-block-mini i').evaluate_all('(tiles)=>tiles.every(t=>{const r=t.getBoundingClientRect();return Math.abs(r.width-r.height)<1&&r.width<=18})'),'Mini tiles are square and fixed-size'
  assert page.locator('#p8PracticeShapes .p8-block-mini').evaluate_all('(items)=>items.every(el=>{const a=[...el.children],n=Number(el.style.getPropertyValue("--cols")),w=a[0].getBoundingClientRect().width;return a.every((t,i)=>{const r=t.getBoundingClientRect(),o=a[0].getBoundingClientRect();return Math.abs(r.left-o.left-(i%n)*(w+2))<1&&Math.abs(r.top-o.top-Math.floor(i/n)*(w+2))<1})})'),'Shape geometry must match the fixed grid'
  piece=page.locator('#p8PracticeShapes button').first
  piece.evaluate("(el)=>el.scrollIntoView({block:'center',inline:'center'})")
  page.wait_for_timeout(150)
  pbox=piece.bounding_box()
  target=page.locator('#p8PracticeGrid button[data-cell="36"]').bounding_box()
  start={'x':pbox['x']+pbox['width']/2,'y':pbox['y']+pbox['height']/2}
  end={'x':target['x']+target['width']/2,'y':target['y']+target['height']/2}
  assert piece.evaluate("(el,p)=>el.contains(document.elementFromPoint(p.x,p.y))",start),'Piece must be visible above footer'
  assert page.locator('#p8PracticeGrid').evaluate("(el,p)=>el.contains(document.elementFromPoint(p.x,p.y))",end),'Board must be visible'
  page.mouse.move(start['x'],start['y'])
  page.mouse.down()
  page.mouse.move(end['x'],end['y'],steps=12)
  assert page.locator('#p8PracticeGrid .blockPreview').count()>0,'Valid drag preview'
  page.mouse.up()
  assert page.locator('#p8PracticeGrid .blockFilled').count()>0,'Dragging a shaped piece fills cells'
  assert page.locator('#p8PracticeGrid .blockFilled[data-royal-block]').count()>0
  assert page.locator('#p8PracticeScore').inner_text()!='Score: 0'
  page.locator('#p8PracticeBack').click()
  page.locator('#p8TourBack').click()
  page.locator('[data-main-tab="bet"]').click()
  assert page.locator('#p8OpenChess').is_disabled()
  free_calls=[]
  page.on('request',lambda request:free_calls.append(request.url) if '/functions/v1/bot-arena' in request.url else None)
  balance=page.locator('#headerCoins').inner_text()
  page.evaluate("document.getElementById('p8OpenFreeChess').click()")
  page.locator('#p8RulesAccept').click()
  try:
   page.locator('#p8ChessMode').wait_for(timeout=4000)
  except Exception as error:
   observed=page.evaluate("""() => {
     const s=document.querySelector('#screen-chess'), p=document.querySelector('#p8ChessMode');
     return {screen:document.body.dataset.play80Screen,bodyClass:document.body.className,
       chessClass:s.className, parent:s.parentElement.id, display:getComputedStyle(s).display,
       mode:getComputedStyle(p).display, boxes:p.getClientRects().length};
   }""")
   raise AssertionError(f'{observed} page errors={errors}') from error
  page.get_by_role('button',name='e2 P',exact=True).click()
  page.get_by_role('button',name='e4 empty',exact=True).click()
  page.get_by_role('button',name='e4 P',exact=True).wait_for()
  page.wait_for_function("document.querySelector('#p8WhiteRow').classList.contains('active')")
  assert page.locator('#headerCoins').inner_text()==balance and not free_calls
  page.locator('#p8ChessRestart').click()
  page.get_by_role('button',name='e2 P',exact=True).wait_for()
  page.locator('#p8ChessLeave').click()
  page.locator('[data-arena-info=chess]').wait_for()

  page.locator('[data-arena-info=chess]').click()
  page.locator('#p8RulesAccept').click()
  page.locator('dialog[open] select').select_option('500')
  state=page.evaluate('()=>PLAY80Chess.start()')
  calls=[]
  def bot_api(route):
   body=route.request.post_data_json
   calls.append(body['action'])
   if body['action']=='terms':
    route.fulfill(json={'win_percent':180,'draw_fee':10})
   else:
    route.fulfill(json={'id':body['id'],'game':'chess','revision':0,'stake':500,'win_amount':900,'draw_amount':490,'state':state,'status':'forfeit' if body['action']=='forfeit' else 'active'})
  page.route('**/functions/v1/bot-arena',bot_api)
  page.locator('dialog[open] button[value=ok]').click()
  page.locator('#screen-chess').wait_for(state='visible')
  assert page.locator('#p8ChessBoard button').count()==64
  page.locator('#p8ChessLeave').click()
  page.wait_for_function("document.getElementById('arenaNotice').textContent.includes('বেট ফেরত নেই।')")
  assert calls==['terms','start','forfeit'],calls
  page.locator('[data-main-tab="home"]').click()
  arcade_calls=[]
  def orchard_api(route):
   p=route.request.post_data_json
   action=p['p_action']
   arcade_calls.append(action)
   route.fulfill(json={'id':None if action=='read' else 'server-round','stake':100,
    'picks':[0] if action in ('pick','cash') else [],'moves':[],'paid':130 if action=='cash' else None,
    'balance':130 if action=='cash' else 0,'held_balance':0})
  page.route('**/rest/v1/rpc/play80_orchard',orchard_api)
  page.locator('[data-arcade="apples"]').click()
  page.locator('#p8RulesAccept').click()
  assert page.locator('.orchardGrid button').count()==18
  assert page.locator('.orchardGrid button:enabled').count()==0
  page.locator('#arcadeActions input').fill('100')
  page.locator('[data-orchard="start"]').click()
  page.locator('[data-orchard-cell="0"]').click()
  page.locator('[data-orchard="cash"]').click()
  page.locator('#arcadeStatus').get_by_text('ওয়ালেটে যোগ হয়েছে 130 কয়েন',exact=True).wait_for()
  assert arcade_calls==['read','start','pick','cash'],arcade_calls
  # Exercise the real round sync and its periodic renders while the wheel is moving.
  page.evaluate("""() => {
    let calls=0;
    window.play80ShowWallet=async()=>window.testNextWheelRound ? {id:'00000002-test',ms:6000,settled:false,balance:150,held_balance:0,bets:{},boost:'5',factor:2} : ({
      id:'00000001-test',ms:calls?0:180,settled:!!calls++,outcome:'2',multiplier:6,
      balance:calls===1?90:150,held_balance:0,bets:{'2':10},boost:'2',factor:3,spot_rates:{'2':6}
    });
    document.body.dataset.play80Screen='crazyshow';
    document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('hidden',s.id!=='screen-crazyshow'));
    document.dispatchEvent(new CustomEvent('play80:screen-changed',{detail:'crazyshow'}));
  }""")
  page.wait_for_selector('.cwWheelCenter[data-spinning="বোনাস ড্র"]')
  assert page.locator('#cwRoundClock').is_hidden()
  assert page.locator('.cwReel').count()==2
  page.wait_for_selector('.cwFlyingFactor')
  page.wait_for_selector('.cwWheelCenter[data-spinning="ঘুরছে…"]')
  assert page.locator('[data-spot="2"]').get_attribute('data-quote')=='জিতলে ৬০ কয়েন'
  badge=page.locator('[data-spot="2"] .cwLandedFactor')
  assert badge.is_visible() and badge.inner_text()=='3×'
  assert page.locator('.cwLandedFactor').count()==1
  assert page.locator('.cwReel b').all_inner_texts()==['2','3×']
  assert page.evaluate("cwWheelCanvas.getAnimations()[0].effect.getTiming().duration")==4500
  page.evaluate("""() => {
    window.testSpin=cwWheelCanvas.getAnimations()[0];
    testSpin.pause();
  }""")
  angles=[]
  for fraction in (.1,.2,.8,.9,.99):
   angles.append(page.evaluate("""fraction => {
     testSpin.currentTime=fraction*testSpin.effect.getTiming().duration;
     const m=new DOMMatrix(getComputedStyle(cwWheelCanvas).transform);
     return Math.atan2(m.b,m.a)*180/Math.PI;
   }""",fraction))
   assert not page.locator('#cwRoundClock').is_visible()
   assert not page.locator('#cwPhase').is_visible()
   assert page.locator('#cwAvailable').get_attribute('data-wheel-pending')=='90'
  assert (angles[1]-angles[0])%360 > (angles[3]-angles[2])%360 > (angles[4]-angles[3])%360
  page.evaluate('testSpin.finish()')
  page.locator('#cwRoundClock').get_by_text('6×',exact=True).wait_for()
  assert page.locator('#cwAvailable').inner_text()=='150'
  assert page.locator('#cwLast').inner_text()=='2 ×6'
  assert badge.is_visible()
  page.evaluate('window.testNextWheelRound=true')
  page.wait_for_selector('#cwBetChoices [data-spot="2"]:enabled')
  assert page.locator('.cwLandedFactor').count()==0
  assert page.locator('[data-boosted]').count()==0
  # Exercise the installed navigation and stake controls. No spin click.
  page.evaluate("""() => {
    let close=performance.now()+6000,stake=0;
    window.spinCalls=[];
    window.Play80Cloud={user:()=>({id:'timed-qa'}),rpc:async(name,p)=>{
       if(name==='play80_presence')return true;
      if(name!=='play80_timed_spin')throw Error(name);
      spinCalls.push(p.p_action);
      if(p.p_action==='bet')stake=p.p_stake;
      if(p.p_action==='next'){stake=0;close=performance.now()+6000;}
      const now=performance.now(),phase=now<close?'bet':now<close+4500?'spin':'result';
      return {id:'timed-qa',phase,stake,ms:Math.max(0,(phase==='spin'?close+4500:close)-now),
        balance:phase==='result'?10000:10000-stake,sector:phase==='bet'?null:2,reward:phase==='result'?stake:null};
    },reloadAccount:async()=>{}};
    document.body.dataset.play80Screen='wheel';
    document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('hidden',s.id!=='screen-wheel'));
    document.dispatchEvent(new CustomEvent('play80:screen-changed',{detail:'wheel'}));
  }""")
  assert page.locator('#spinBtn').is_hidden()
  assert page.locator('.footerNav').is_hidden(), 'Spin Time must not show the bottom navigation'
  page.locator('#p8SpinConfirm').scroll_into_view_if_needed()
  assert page.locator('#p8SpinConfirm').is_visible()
  page.locator('#screen-wheel [data-spin-amount="1000"]').click()
  assert page.evaluate("spinCalls.filter(a=>a==='bet').length")==0
  page.locator('#p8SpinConfirm').click()
  page.wait_for_function("spinTimeBalance.textContent==='৯,০০০'")
  assert page.locator('#screen-wheel [data-spin-amount="1000"]').is_disabled()
  page.wait_for_function("wheelRot.getAnimations().length>0")
  assert page.locator('#spinTimeBalance').inner_text()=='৯,০০০'
  page.wait_for_function("wheelResult.textContent.includes('জমা') && spinTimeBalance.textContent==='১০,০০০'")
  page.wait_for_selector('#screen-wheel [data-spin-amount="1000"]:enabled')
  assert page.evaluate("spinCalls.filter(a=>a==='bet').length")==1
  page.evaluate("""() => {
    let stake=null,close=0,visit=null;
    window.plinkoStarts=0;window.plinkoVisits=[];window.plinkoLegacyCalls=0;
    window.Play80Cloud={user:()=>({id:'plinko-qa'}),reloadAccount:async()=>{},
     rpc:async(name,args)=>{
       if(name==='play80_presence')return true;
       if(name==='play80_plinko_play'){plinkoLegacyCalls++;throw Error('Legacy API must not run');}
       if(name==='play80_plinko_begin_visit'){visit=args.p_visit;plinkoVisits.push(visit);stake=null;close=performance.now()+6000;return {ok:true,cycle_round:1};}
       if(name!=='play80_plinko_window_v2'||args.p_visit!==visit)throw Error(name);
       if(args.p_stake!=null){plinkoStarts++;stake=args.p_stake;close=performance.now()+250;}
       const now=performance.now(),phase=now<close?'bet':now<close+300?'drop':'result';
       return {round:'mock-plinko-round',phase,ms:Math.max(0,phase==='bet'?close-now:phase==='drop'?close+300-now:1500),stake,slot:phase==='bet'?null:1,paid:phase==='result',reward:phase==='result'?stake*2:null,balance:1000,cycle_round:1,distribution_version:'plinko-disclosed-cycle-v2'};
     }};
  }""")
  page.locator('[data-main-tab="home"]').dispatch_event('click')
  page.locator('[data-arcade="plinko"]').click()
  page.locator('#p8RulesBody [data-plinko-v2-marker]').wait_for(state='attached')
  page.locator('#p8RulesAccept').click()
  page.wait_for_selector('#p8PlinkoConfirm:enabled')
  assert page.locator('#plinkoBins .arcadePrize').count()==15
  page.locator('#p8PlinkoConfirm').click()
  page.wait_for_selector('#plinkoBins .arcadePrize.landed')
  assert page.locator('#plinkoBins .landed').inner_text()=='2×'
  assert page.evaluate('plinkoStarts')==1
  assert page.evaluate('plinkoLegacyCalls')==0
  page.locator('[data-main-tab="home"]').dispatch_event('click')
  page.locator('[data-arcade="plinko"]').click()
  page.locator('#p8RulesBody [data-plinko-v2-marker]').wait_for(state='attached')
  page.locator('#p8RulesAccept').click()
  page.wait_for_selector('#p8PlinkoConfirm:enabled')
  assert page.evaluate('plinkoVisits.length===2 && plinkoVisits[0]!==plinkoVisits[1]')
  # The new boards use separate RPC game IDs. A pending pre-update card
  # still opens in its original layout until that ticket is played out.
  pending_scratch=[True]
  def grid_wallet(route):
   req=route.request.post_data_json or {}
   legacy=req.get('p_game')=='scratch' and pending_scratch[0]
   route.fulfill(json={'id':'saved-scratch' if legacy else None,'stake':10 if legacy else None,
                       'picks':[],'symbols':None,'moves':[],'paid':None,'balance':50,'held_balance':0})
  page.unroute('**/rest/v1/rpc/play80_orchard')
  page.route('**/rest/v1/rpc/play80_orchard',grid_wallet)
  # Exercise the actual bundled closure and its signed remote Scratch bridge.
  page.evaluate("""() => {
    let legacy=true,picks=[],paid=null,id=null,stake=0;
    window.scratchCalls=[];window.Play80Cloud={user:()=>({id:'scratch-fixture'}),reloadAccount:async()=>{},
      rpc:async(name,p)=>{
       if(name==='play80_presence')return true;
        if(name!=='play80_scratch_path')throw Error(name);
        scratchCalls.push(p.p_action);
        if(legacy)return {legacy_game:'scratch',balance:50,held_balance:0};
        if(p.p_action==='start'){id=p.p_id;stake=p.p_stake;picks=[];paid=null;}
        if(p.p_action==='pick'){picks.push(p.p_cell);if(picks.length===2)paid=0;}
        return {id,stake,picks,paid,intro_remaining:0,symbols:Object.fromEntries(picks.map((c,i)=>[i*5+c,i===0?'star':'bomb'])),balance:50,held_balance:0};
      }};
    window.endLegacyScratch=()=>{legacy=false;};
  }""")
  page.locator('[data-main-tab="home"]').dispatch_event('click')
  page.locator('[data-arcade="scratch"]').click()
  page.locator('#p8RulesAccept').click()
  page.wait_for_function("document.querySelectorAll('.ticketCells button').length===15")
  pending_scratch[0]=False
  page.evaluate("endLegacyScratch()")
  page.locator('[data-main-tab="home"]').dispatch_event('click')
  page.locator('[data-arcade="scratch"]').click()
  page.locator('#p8RulesAccept').click()
  page.wait_for_selector('.p8ScratchPath')
  assert page.locator('.p8ScratchRow button').count()==25
  assert page.locator('.p8ScratchRow button:enabled').count()==0
  page.locator('[data-scratch="start"]').click()
  page.wait_for_selector('.p8ScratchRow[data-scratch-row="0"].is-active')
  assert page.locator('.p8ScratchRow button:enabled').count()==5
  assert page.locator('.p8ScratchRow[data-scratch-row="1"] button').first.is_disabled()
  page.locator('.p8ScratchRow[data-scratch-row="0"] button').first.click()
  page.wait_for_selector('.p8ScratchRow[data-scratch-row="1"].is-active')
  assert page.locator('.p8ScratchRow[data-scratch-row="0"] button:enabled').count()==0
  assert page.locator('[data-scratch="cash"]').is_visible()
  page.locator('.p8ScratchRow[data-scratch-row="1"] button').first.click()
  page.wait_for_selector('[data-scratch="start"]:visible')
  assert page.locator('.p8ScratchRow button:enabled').count()==0
  assert page.evaluate("scratchCalls.filter(x=>x==='pick').length")==2
  page.locator('[data-main-tab="home"]').dispatch_event('click')
  page.locator('[data-arcade="mines"]').click()
  page.locator('#p8RulesAccept').click()
  page.wait_for_function("document.querySelectorAll('.orchardGrid button').length===25")
  assert not errors,'Uncaught JS errors: '+str(errors)
  print('PASS: account-first PIN registration, no blank gap, authenticated-game gate, Bubble cannon/swap/bomb, 4 tournaments, computer bet entry and forfeit')
  browser.close()
finally:
 server.shutdown();server.server_close()

