from pathlib import Path
from playwright.sync_api import sync_playwright
import json

source=(Path(__file__).resolve().parent.parent/'assets/play80_presentation.js').read_text()
# Keep fixture testing independent of the reviewed registry's current entries.
start_marker='const gameUploads = '
end_marker=';\nconst validId='
assert source.count(start_marker)==1
start=source.index(start_marker)+len(start_marker)
end=source.index(end_marker,start)
registry=source[start:end]
def with_entries(entries):
    return source[:start]+json.dumps(entries)+source[end:]
fixture={"id":"fixture_game","title":"Dynamic fixture","description":"Free test only","html":"<button id='tap'>Tap</button><output id='result'>0</output><script>let n=0;document.getElementById('tap').onclick=()=>{document.getElementById('result').textContent=++n};try{parent.document.body.dataset.escaped='yes';}catch(e){document.body.dataset.isolated='yes';}fetch('https://example.invalid/blocked').catch(()=>document.body.dataset.network='blocked');</script>"}
entries=[fixture,dict(fixture,title='Duplicate'),dict(fixture,id='memory'),dict(fixture,id='../bad'),dict(fixture,id='wallet_test',wallet=True)]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':390,'height':844})
 page.set_content("<main><section class='screen' id='screen-tournament'><div id='p8TournamentCatalog'></div></section></main>")
 page.add_script_tag(content=source)
 if registry.strip()=='[]':
  assert page.locator('#p8DynamicFreeGames').count()==0
 else:
  # Only this explicitly reviewed, non-redeemable test game is admitted for Task 01.
  assert page.locator('[data-dynamic-game]').count()==1
  page.get_by_role('button',name='Tap Three Test',exact=True).click()
  assert page.locator('iframe').get_attribute('sandbox')=='allow-scripts'
  actual=page.frame_locator('iframe')
  for _ in range(3): actual.locator('#p8tap').click()
  assert actual.locator('#p8msg').inner_text()=='Test complete!'
  assert actual.locator('#p8tap').is_disabled()
  actual.locator('#p8reset').click()
  assert actual.locator('#p8tap').is_enabled()
  page.get_by_role('button',name='বন্ধ করুন').click()
  assert page.locator('iframe').count()==0
 page.set_content("<main><section class='screen' id='screen-tournament'><div id='p8TournamentCatalog'></div></section></main>")
 page.add_script_tag(content=with_entries([]))
 assert page.locator('#p8DynamicFreeGames').count()==0
 page.set_content("<main><section class='screen' id='screen-tournament'><div id='p8TournamentCatalog'></div></section></main>")
 page.add_script_tag(content=with_entries(entries))
 assert page.locator('[data-dynamic-game]').count()==1
 page.get_by_role('button',name='Dynamic fixture').click()
 assert page.locator('#p8DynamicGameDialog').is_visible()
 assert page.locator('iframe').get_attribute('sandbox')=='allow-scripts'
 frame=page.frame_locator('iframe')
 frame.locator('#tap').click()
 assert frame.locator('#result').inner_text()=='1'
 assert frame.locator('body').get_attribute('data-isolated')=='yes'
 frame.locator('body[data-network="blocked"]').wait_for()
 assert page.locator('body').get_attribute('data-escaped') is None
 page.get_by_role('button',name='বন্ধ করুন').click()
 assert page.locator('iframe').count()==0
 page.get_by_role('button',name='Dynamic fixture').click()
 page.evaluate("document.dispatchEvent(new CustomEvent('play80:screen-changed',{detail:'home'}))")
 assert page.locator('iframe').count()==0
 browser.close()
print('PASS: signed dynamic registry fixture, validation, sandbox and cleanup')
