from pathlib import Path
from playwright.sync_api import sync_playwright
src=Path("docs/drafts/PLAY80_HARD_MODE_CLIENT.js").read_text()
# Use exact final Arcade Five module, with synthetic accounts and no network.
pos=src.index("const grid=document.querySelector('#screen-home .homeGameGrid')")
start=src.rfind("(function",0,pos)
assert start>=0
src=src[start:]
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=["--no-sandbox"])
    page=browser.new_page(viewport={"width":390,"height":844},has_touch=True,is_mobile=True)
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    fixture_url="https://fixture.play80.invalid/"
    html="<main><section id='screen-home'><div class='homeGameGrid'></div></section><section id='screen-skill-preview'><div class='p8SkillSurface'></div></section></main>"
    page.route("**/*",lambda route: route.fulfill(status=200,content_type="text/html",body=html) if route.request.url==fixture_url else route.abort())
    page.goto(fixture_url)
    page.evaluate("""() => { window.calls=[]; window.mockVersion=3; window.Play80Cloud={user:()=>({id:'11111111-1111-4111-8111-111111111111'}),reloadAccount:async()=>{},rpc:async(name,args)=>{calls.push({name,args});if(name==='play80_presence')return true;if(name==='play80_wave3')return {status:args.p_kind==='start'?'live':'idle',id:args.p_id,seed:90,stake:10,balance:1000,rules_version:mockVersion};throw Error(name);}}; }""")
    page.add_script_tag(content=src)
    assert page.locator(".gameTile").count()==5
    for game,title in enumerate(["Ocean Hunter","Neon Clash","Shark Survival","Robot Battle","Fishing Master"]):
        page.get_by_role("button",name=title,exact=True).click()
        page.locator("#afStatus").filter(has_text="হার্ড").wait_for()
        assert page.locator("#afTitle").inner_text()==title
        assert page.locator("#afStart").is_visible()
    assert page.evaluate("calls.filter(c=>c.name==='play80_wave3'&&c.args.p_kind==='read').length")>=5
    page.locator("#afStart").click()
    page.locator("#p8Wave2").wait_for(state="visible")
    assert page.locator("#w2game").is_visible()
    page.wait_for_timeout(2600)
    assert page.locator("[data-ctrl='reel']").is_visible()
    assert not errors, errors
    browser.close()
print("PASS: five hard-mode lobbies and portrait gameplay launch, mock RPC only")
