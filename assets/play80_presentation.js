/* Signed presentation-only module. No authentication, wallet or game-result logic. */
(function(){
'use strict';
const presentation=Object.freeze({
  menuUpdateLabel:'গেম আপডেট',
  updateReadyLabel:'নতুন আপডেট প্রস্তুত',
  accent:'#e5c57b'
});
window.Play80Presentation=presentation;
document.documentElement.style.setProperty('--p8-remote-accent',presentation.accent);
// Task 02: bounded, signed visual tokens only. Defaults preserve bundled appearance.
// No arbitrary CSS, selectors, URLs, HTML, account controls or game-result changes.
const visualTokens=Object.freeze({});
const allowedTokens=new Set(['--royal-black','--royal-purple','--royal-gold','--royal-magenta','--royal-white','--royal-muted','--royal-border']);
for(const [name,value] of Object.entries(visualTokens)){
  if(allowedTokens.has(name)&&typeof value==='string'&&/^#[0-9a-fA-F]{6}$/.test(value)){
    document.documentElement.style.setProperty(name,value);
  }
}

})();

/* Dynamic free-game upload registry, delivered ONLY as part of the signed module.
 * Add reviewed, self-contained entries here through GitHub; never accept player-supplied code.
 * No game is published by this initial change. No wallet, rewards, or tournament entry API.
 */
(function(){
'use strict';
// Preserved Task 01 QA fixture; deliberately not included in the live registry.
const task01TestFixture = [{
  id: 'tap_three_test',
  title: 'Tap Three Test',
  description: 'Free test game. No coins, wallet or rewards.',
  html: `
    <style>
      body {
        background:#17122a;
        color:white;
        text-align:center;
        font-family:Arial;
        padding:25px;
      }
      button {
        padding:16px 28px;
        margin:8px;
        border:0;
        border-radius:12px;
        font-size:20px;
      }
    </style>
    <h2>Tap Three</h2>
    <p id="p8msg">Tap the button three times.</p>
    <button id="p8tap">TAP</button>
    <button id="p8reset">RESET</button>
    <script>
      (function(){
        var count=0;
        var tap=document.getElementById('p8tap');
        var msg=document.getElementById('p8msg');
        tap.onclick=function(){
          count++;
          msg.textContent='Taps: '+count+'/3';
          if(count>=3){
            msg.textContent='Test complete!';
            tap.disabled=true;
          }
        };
        document.getElementById('p8reset').onclick=function(){
          count=0;
          tap.disabled=false;
          msg.textContent='Tap the button three times.';
        };
      })();
    </script>
  `
}];
const gameUploads = [];
const validId=/^[a-z][a-z0-9_]{2,39}$/;
const allowedKeys=new Set(['id','title','description','html']);
function mount(){
  const catalog=document.getElementById('p8TournamentCatalog');
  if(!catalog)return;
  const games=[];
  const ids=new Set(['bubble','block','memory','2048','temple','candy','subway','coinrun','chess','ludo']);
  for(const entry of gameUploads.slice(0,80)){
    if(!entry||typeof entry!=='object'||Object.keys(entry).some(k=>!allowedKeys.has(k))||
      typeof entry.id!=='string'||!validId.test(entry.id)||ids.has(entry.id)||
      typeof entry.title!=='string'||!entry.title.trim()||entry.title.length>80||
      typeof entry.description!=='string'||entry.description.length>240||
      typeof entry.html!=='string'||!entry.html.trim()||entry.html.length>100000)continue;
    ids.add(entry.id);games.push(Object.freeze({...entry}));
  }
  if(!games.length)return;
  const section=document.createElement('section');section.id='p8DynamicFreeGames';
  section.className='play80Surface';
  section.style.cssText='display:flex;flex-wrap:wrap;gap:8px;justify-content:center';
  const disclosure=document.createElement('p');disclosure.textContent='Free play only. No coins, wallet or rewards.';
  const dialog=document.createElement('dialog');dialog.id='p8DynamicGameDialog';
  dialog.style.cssText='width:min(96vw,540px);max-width:96vw;max-height:90vh;padding:10px;background:#261b3d;color:white;border:1px solid #e5c57b;border-radius:12px';
  const bar=document.createElement('div');bar.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px';
  const name=document.createElement('strong');name.id='p8DynamicGameTitle';
  const close=document.createElement('button');close.type='button';close.textContent='বন্ধ করুন';close.className='play80SecondaryBtn';
  const frameHost=document.createElement('div');
  dialog.setAttribute('aria-labelledby',name.id);bar.append(name,close);dialog.append(bar,disclosure,frameHost);
  document.body.append(dialog);
  function cleanup(){frameHost.replaceChildren();}
  function stop(){if(dialog.open)dialog.close();cleanup();}
  close.addEventListener('click',stop);dialog.addEventListener('close',cleanup);
  document.addEventListener('play80:screen-changed',e=>{if(e.detail!=='tournament')stop();});
  document.addEventListener('play80:before-back',e=>{if(dialog.open){e.preventDefault();stop();}});
  for(const game of games){
    const button=document.createElement('button');button.type='button';button.className='play80SecondaryBtn';
    button.dataset.dynamicGame=game.id;button.setAttribute('aria-label',game.title);button.title=game.title;
    button.style.cssText='width:64px;height:64px;display:grid;place-items:center;min-height:44px';
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 32 32');svg.setAttribute('width','40');svg.setAttribute('height','40');svg.setAttribute('aria-hidden','true');
    const icon=document.createElementNS('http://www.w3.org/2000/svg','path');icon.setAttribute('d','M11 5L27 16 11 27Z');icon.setAttribute('fill','#ffe0a0');svg.append(icon);button.append(svg);section.append(button);
    button.addEventListener('click',()=>{
      if(catalog.closest('.screen')?.classList.contains('hidden')||catalog.classList.contains('hidden'))return;
      if(dialog.open)return;
      name.textContent=game.title;disclosure.textContent=game.description+' Free play only. No coins, wallet or rewards.';
      const frame=document.createElement('iframe');frame.title=game.title;
      frame.setAttribute('sandbox','allow-scripts');frame.setAttribute('referrerpolicy','no-referrer');
      frame.setAttribute('allow',"camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'; clipboard-read 'none'; clipboard-write 'none'");
      frame.style.cssText='display:block;width:100%;height:65vh;border:0;background:white;margin-top:8px';
      // A separate opaque origin, no same-origin/storage bridge, no forms, no popups.
      // CSP blocks resource network requests. Only reviewed signed code is admitted.
      frame.srcdoc="<!doctype html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><meta http-equiv='Content-Security-Policy' content=\"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; media-src data:; connect-src 'none'; object-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'\"></head><body>"+game.html+"</body></html>";
      frameHost.replaceChildren(frame);dialog.showModal();
    });
  }
  catalog.append(section);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
