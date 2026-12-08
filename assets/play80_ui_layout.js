/* Signed layout and exact-source translations. Defaults preserve current appearance.
 * Change presentation only. Existing handlers, disabled/hidden states, role checks,
 * transaction semantics, game rules and server outcomes remain in the bundled application.
 * Rule translations must be reviewed against the exact original rule and server contract.
 */
(function(root){
'use strict';
const config=Object.freeze({
 language:'en',
 translations:Object.freeze({
"Place stakes on the three available options during the six-second countdown. DOWN covers totals 2–6, SEVEN covers 7, and UP covers 8–12. A winning DOWN or UP stake returns 1.80× with only one side bet, or 1.70× when both sides are bet. Seven returns 5× on its own stake. Only the positive net result across all stakes advances turnover. Each player's block of 100 completed rounds contains exactly fifteen results of 7 in randomized order. This applies from the first round.":"SCRIPTED RISK DEMONSTRATION — the first 50 staked rounds per account under these rules are not fair random dice when one or two options are selected. DOWN alone forces UP; UP alone forces DOWN; SEVEN alone forces a non-seven total. Two selected options force the unselected option. All three selected options use independent random dice. After 50 staked rounds, both dice are independently random. Empty rounds do not count, and leaving does not reset the count. Previously opened legacy rounds finish under their original rules. All stakes and returns use the existing nonredeemable virtual-coin wallet. No actual money or cash redemption.",
"Predict the total of the two dice.":"Observe how predetermined losing outcomes differ from independent random dice. This is a disclosed educational risk demonstration, not a fair game during the scripted phase.",
"Fifteen of each 100 rounds total seven. Remaining rounds use non-seven combinations. Winning UP and DOWN returns include the stake; fractional coins round down.":"Six seconds to select DOWN (2–6), SEVEN (7), or UP (8–12). Winning DOWN or UP returns 1.80× when only one side is selected, or 1.70× when both sides are selected. SEVEN returns 5×. Returns include the stake; fractional coins round down.",
"Predicting both sides costs both stakes. Only positive net winnings advance turnover.":"Every selected stake is deducted. Only positive net winnings advance the existing turnover. Selecting all three does not guarantee profit. You may decline to play. Virtual coins have no monetary value.",

"Choose a virtual coin stake and drop the ball. The server chooses one of fifteen landing slots. The displayed multiplier determines the total coin return. A 1× outcome returns the original stake and 0× loses it.":"Each round opens a six-second virtual-coin betting window. Place one stake before it closes. The ball drops automatically; no stake may be added during the drop or result. The server chooses one of fifteen landing slots and settles the accepted stake. A 1× outcome returns the stake and 0× loses it. A round without a bet costs nothing. A new window opens after the result.",
  "Reveal all 25 cells. The first three tickets contain bombs and lose. Subsequent shuffled blocks have 20 winning tickets out of 100. One row of five matching fruits wins the displayed 1.30×, 1.70×, 2.30×, 3.20× or 5.00× total return. All other tickets return zero.": "Choose one of five cells in the active row, starting at the bottom. A star unlocks the next row or lets you collect the displayed virtual-coin return. A bomb ends the round and returns zero. Only one cell per row may be opened.",
  "Reveal the entire ticket to find a matching row.": "This demonstration illustrates the risk of losing virtual coins. Do not use it as training for real-money gambling.",
  "After the first three losing tickets, each shuffled block of 100 contains 20 winning tickets. A winning ticket pays one row multiplier, at most 5×.": "IMPORTANT: The first three new staked rounds on every visit are scripted losses. Every cell is a bomb; no choice can win. After that, each row independently has one randomly placed star and four bombs (20% chance of a star per choice). Total returns by row are 1.30×, 1.70×, 2.30×, 3.20× and 5.00×, rounded down to whole virtual coins. These rates do not offset the probability of loss.",
  "Reveal all 25 cells to settle. Each row pays only if all five symbols match.": "A bomb loses the full stake and any uncollected return. You may collect after a star or continue; row five settles automatically. Leaving and re-entering resets the three scripted loss rounds. An unfinished old round must first be completed under its original rules. Coins have no cash value. You may choose not to play."
}),
 gameOrder:Object.freeze([]),
 tabOrder:Object.freeze([]),
 menuOrder:Object.freeze([]),
 quickOrder:Object.freeze([]),
 gameLabels:Object.freeze({}),
 menuLabels:Object.freeze({}),
 footerOrder:Object.freeze([]),
 footerLabels:Object.freeze({}),
 staticLabels:Object.freeze({})
});
const safeText=(value,limit=120)=>typeof value==='string'&&value.trim()&&value.length<=limit&&!/[\u0000-\u001f\u007f]/.test(value);
function translated(value,table=config.translations){
 return typeof value==='string'&&Object.prototype.hasOwnProperty.call(table,value)&&safeText(table[value],1800)?table[value]:value;
}
function rankChildren(parent,order,keyOf){
 if(!parent||!Array.isArray(order)||!order.length)return;
 const nodes=Array.from(parent.children),rank=new Map();
 for(const key of order.slice(0,80))if(typeof key==='string'&&!rank.has(key))rank.set(key,rank.size);
 const sorted=nodes.map((node,index)=>({node,index,rank:rank.get(keyOf(node))??Number.MAX_SAFE_INTEGER})).sort((a,b)=>a.rank-b.rank||a.index-b.index).map(x=>x.node);
 if(sorted.some((node,i)=>node!==nodes[i]))parent.append(...sorted);
}
function applyMenu(root,quick){
 const labelOf=node=>node.querySelector('.p8-menu-label')?.textContent||'';
 for(const [parent,order] of [[root,config.menuOrder],[quick,config.quickOrder]]){
  rankChildren(parent,order,labelOf);
  for(const node of Array.from(parent?.children||[])){
   const label=node.querySelector('.p8-menu-label');if(!label)continue;
   const key=label.textContent;
   // Older installed shells still create this manual action on every menu render.
   if(key==='গেম আপডেট'){node.remove();continue;}
   if(Object.prototype.hasOwnProperty.call(config.menuLabels,key)&&safeText(config.menuLabels[key]))label.textContent=config.menuLabels[key];
  }
 }
}
// Only named, static chrome is editable; never translate user messages, balances, errors or legal disclosures.
const STATIC_CHROME=Object.freeze([
 ['gameSearch','placeholder'],['gameSearch','aria-label'],
 ['#p8SupportSessions h3','textContent'],['#p8SupportThread .p8-support-thread-head strong','textContent'],
 ['p8SupportListRefresh','textContent'],['p8MyMessagesRefresh','textContent'],
 ['p8SupportText','placeholder'],['p8SupportText','aria-label'],
 ['p8SendMessage','textContent'],['p8SupportBack','aria-label']
]);
function supportPreview(hasMessage){return {title:translated(hasMessage?'সাপোর্ট কথোপকথন':'নতুন কথোপকথন'),empty:translated('সাপোর্টে মেসেজ লিখুন')};}
function applyChrome(doc,labels=config.staticLabels){
 for(const [selector,attr] of STATIC_CHROME){
  const node=selector.startsWith('#')?doc.querySelector(selector):doc.getElementById(selector);
  const key=selector+':'+attr;
  if(!node||!Object.prototype.hasOwnProperty.call(labels,key)||!safeText(labels[key]))continue;
  if(attr==='textContent')node.textContent=labels[key];else node.setAttribute(attr,labels[key]);
 }
}
function footerKey(node){return node.dataset.p8Footer||node.dataset.open||'';}
function applyFooter(doc,order=config.footerOrder,labels=config.footerLabels){
 const nav=doc.querySelector('.footerNav');if(!nav)return;
 rankChildren(nav,order,footerKey);
 for(const node of Array.from(nav.children)){
  const key=footerKey(node);
  if(!Object.prototype.hasOwnProperty.call(labels,key)||!safeText(labels[key]))continue;
  const textNodes=Array.from(node.childNodes).filter(n=>n.nodeType===3&&n.textContent.trim());
  if(textNodes.length===1)textNodes[0].textContent=labels[key];
 }
}
function applyStatic(doc){
 const grid=doc.querySelector('#screen-home .homeGameGrid');
 rankChildren(grid,config.gameOrder,node=>node.dataset.gameId);
 for(const tile of Array.from(grid?.children||[])){
  const key=tile.dataset.gameId,label=tile.querySelector('.gameCard .cardtxt strong');
  if(label&&Object.prototype.hasOwnProperty.call(config.gameLabels,key)&&safeText(config.gameLabels[key]))label.textContent=config.gameLabels[key];
 }
 const tabs=doc.querySelector('.play80TopTabs');rankChildren(tabs,config.tabOrder,node=>node.dataset.mainTab);
 applyFooter(doc);applyChrome(doc);
}
const api=Object.freeze({language:config.language==='bn'?'bn':'en',translate:translated,rankChildren,applyMenu,applyStatic,applyChrome,applyFooter,supportPreview});
if(typeof module==='object'&&module.exports)module.exports=api;
else{root.Play80UILayout=api;applyStatic(document);}
})(globalThis);

/* Shell 1285: casino hardware Back returns to the Games list.
 * The bundled handler still owns overlays, cancellation and game cleanup.
 */
(function(){
'use strict';
if(typeof window==='undefined'||typeof document==='undefined'||typeof window.play80NativeBack!=='function'||typeof play80NavStack==='undefined')return;
const original=window.play80NativeBack;
const casinoScreens=new Set(['arcade','crazyshow','wheel','dice','flight']);
window.play80NativeBack=function(){
 const before=document.body.dataset.play80Screen;
 if(!casinoScreens.has(before))return original.apply(this,arguments);
 const saved=play80NavStack.slice();
 // The shell pops this stack only after its overlay and before-back checks.
 play80NavStack.splice(0,play80NavStack.length,'home');
 try{return original.apply(this,arguments);}
 finally{
  if(document.body.dataset.play80Screen===before)play80NavStack.splice(0,play80NavStack.length,...saved);
 }
};
})();

/* The signed disclosure must be accepted before the versioned Avatar Dice RPC is used.
 * Keep the bundled wallet reconciliation, authentication and transport intact. */
(function(){
'use strict';
if(typeof window==='undefined'||typeof document==='undefined')return;
function install(){
 const original=window.play80DiceWallet;if(typeof original!=='function')return;
 let acknowledged=false,wasDice=false;
 document.addEventListener('click',e=>{
  if(e.target?.closest?.('#p8RulesAccept')&&document.getElementById('p8RulesOverlay')?.classList.contains('open')&&document.getElementById('p8RulesTitle')?.textContent==='Avatar Dice'&&document.getElementById('p8RulesBody')?.textContent.includes('SCRIPTED RISK DEMONSTRATION'))acknowledged=true;
 },true);
 document.addEventListener('play80:screen-changed',()=>{
  const nowDice=document.body.dataset.play80Screen==='dice';
  if(wasDice&&!nowDice)acknowledged=false;
  wasDice=nowDice;
 });
 window.play80DiceWallet=async function(payload){
  return original.call(this,acknowledged?{...payload,p_ack:true}:payload);
 };
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();


/* Signed public guest catalogue. Keep p8-auth-locked and every existing auth check.
 * Cards are newly created artwork/text only: no game buttons or route attributes. */
(function(){
'use strict';
if(typeof window==='undefined'||typeof document==='undefined')return;
function installGuestPreview(){
 const body=document.body,app=document.querySelector('body > .app'),catalog=document.querySelector('#screen-home .homeGameGrid');
 const account=document.getElementById('screen-account'),login=document.getElementById('p8ModeLogin'),signup=document.getElementById('p8ModeSignup');
 if(!app||!catalog||!account||!login||!signup||document.getElementById('p8GuestLobby'))return;
 const locked=()=>body.classList.contains('p8-auth-locked'),preview=()=>locked()&&body.classList.contains('p8-guest-preview');
 const style=document.createElement('style');
 style.textContent=`
 #p8GuestLobby[hidden],#p8GuestBack[hidden]{display:none!important}
 body.p8-auth-locked.p8-guest-preview > :not(#p8GuestLobby){display:none!important}
 body.p8-auth-locked.p8-guest-preview{overflow-y:auto!important;min-height:100dvh}
 #p8GuestLobby{max-width:580px;margin:auto;padding:0 12px 30px;color:#f5ecff;box-sizing:border-box}
 #p8GuestLobby *{box-sizing:border-box}
 .p8GuestHeader{position:sticky;top:0;z-index:10;display:flex;align-items:center;gap:7px;padding:10px 0;background:#190e29;border-bottom:1px solid #94724f}
 .p8GuestBrand{display:flex;align-items:center;gap:5px;margin-right:auto;font-size:20px;font-weight:900;color:#e4caff;white-space:nowrap}
 .p8GuestBrand img{width:38px;height:38px;object-fit:contain}
 #p8GuestLobby button,#p8GuestBack{font:inherit;font-size:12px;font-weight:800;border-radius:10px;padding:10px 9px;min-height:40px;border:1px solid #a681dd;color:#f6e9ff;background:#39245d;cursor:pointer;white-space:nowrap}
 #p8GuestRegister{background:linear-gradient(145deg,#bd9147,#f3d38a)!important;border-color:#f3d38a!important;color:#2b173d!important}
 #p8GuestLobby h1{font-size:20px;margin:17px 0 4px;color:#eee4ff}
 #p8GuestLobby p{margin:0 0 14px;font-size:12px;color:#c5b5de;line-height:1.5}
 #p8GuestGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
 .p8GuestCard{min-width:0;overflow:hidden;border-radius:13px;border:1px solid #70568f;background:#241936;box-shadow:0 4px 12px #08051966;pointer-events:none;user-select:none}
 .p8GuestArt{width:100%;aspect-ratio:1;display:grid;place-items:center;overflow:hidden;background:radial-gradient(circle,#6243a1,#16132c 80%);font-size:35px;padding:4px}
 .p8GuestArt img,.p8GuestArt .p8PremiumIcon{width:100%;height:100%;object-fit:contain;border-radius:9px;box-shadow:none}
 .p8GuestName{min-height:37px;display:grid;place-items:center;padding:6px 3px;color:#efe4ff;font-size:clamp(10px,3vw,14px);font-weight:800;text-align:center;overflow-wrap:anywhere}
 #p8GuestBack{position:absolute;top:8px;left:9px;z-index:1;padding:6px 8px;min-height:32px}
 @media(max-width:310px){#p8GuestGrid{grid-template-columns:repeat(2,minmax(0,1fr))}.p8GuestBrand{font-size:16px}.p8GuestBrand img{width:28px;height:28px}}
 `;
 document.head.append(style);
 const make=(tag,id,cls,text)=>{const e=document.createElement(tag);if(id)e.id=id;if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 const lobby=make('section','p8GuestLobby');lobby.hidden=true;lobby.setAttribute('aria-labelledby','p8GuestTitle');
 const header=make('header',null,'p8GuestHeader'),brand=make('div',null,'p8GuestBrand');
 const logo=make('img');logo.src='play80_brand_premium.webp';logo.alt='';brand.append(logo,make('span',null,null,'PLAY80'));
 const loginButton=make('button','p8GuestLogin',null,'Login'),registerButton=make('button','p8GuestRegister',null,'Register');
 loginButton.type=registerButton.type='button';header.append(brand,loginButton,registerButton);
 const title=make('h1','p8GuestTitle',null,'গেমস'),note=make('p',null,null,'শুধু গেমের তালিকা। ভার্চুয়াল কয়েনের কোনো নগদ মূল্য নেই।');
 const grid=make('div','p8GuestGrid');grid.setAttribute('role','list');grid.setAttribute('aria-label','গেমের তালিকা');
 lobby.append(header,title,note,grid);body.append(lobby);
 const back=make('button','p8GuestBack',null,'‹ Games');back.type='button';back.hidden=true;back.setAttribute('aria-label','গেমের তালিকায় ফিরে যান');account.prepend(back);
 function refreshCards(){
  const cards=[];
  for(const tile of catalog.children){
   if(tile.hidden||getComputedStyle(tile).display==='none')continue;
   const source=tile.querySelector('.gameCard'),name=source?.querySelector('.cardtxt strong')?.textContent?.trim(),art=source?.querySelector('.art');
   if(!name||!art)continue;
   const card=make('article',null,'p8GuestCard');card.setAttribute('role','listitem');
   const picture=make('div',null,'p8GuestArt');picture.setAttribute('aria-hidden','true');
   const premium=art.querySelector('.p8PremiumIcon'),image=art.querySelector('img');
   if(premium){
    const icon=make('span',null,'p8PremiumIcon');
    for(const prop of ['backgroundImage','backgroundSize','backgroundPosition'])if(premium.style[prop])icon.style[prop]=premium.style[prop];
    picture.append(icon);
   }else if(image){
    const icon=make('img');icon.src=image.getAttribute('src');icon.alt='';picture.append(icon);
   }else picture.textContent=art.textContent.trim();
   card.append(picture,make('div',null,'p8GuestName',name));cards.push(card);
  }
  grid.replaceChildren(...cards);
 }
 function showGuest(on){
  const visible=!!on&&locked();
  if(visible)refreshCards();
  body.classList.toggle('p8-guest-preview',visible);lobby.hidden=!visible;app.inert=visible;
  back.hidden=!locked()||visible;
  if(visible)window.scrollTo(0,0);
 }
 function openAuth(mode){
  if(!locked())return;
  showGuest(false);mode.click();window.scrollTo(0,0);
 }
 loginButton.addEventListener('click',()=>openAuth(login));
 registerButton.addEventListener('click',()=>openAuth(signup));
 back.addEventListener('click',()=>showGuest(true));
 let wasLocked=locked();
 const authObserver=new MutationObserver(()=>{
  const now=locked();if(now===wasLocked)return;wasLocked=now;
  // Verified sessions keep the existing destination; explicit logout keeps its form.
  showGuest(false);
 });
 authObserver.observe(body,{attributes:true,attributeFilter:['class']});
 const catalogObserver=new MutationObserver(()=>{if(preview())refreshCards();});
 catalogObserver.observe(catalog,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class','style']});
 const originalBack=window.play80NativeBack;
 if(typeof originalBack==='function')window.play80NativeBack=function(){
  if(locked()&&!preview()){showGuest(true);return;}
  if(preview())return;
  return originalBack.apply(this,arguments);
 };
 showGuest(wasLocked);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installGuestPreview,{once:true});else installGuestPreview();
})();


/* Show owner-authorized QA simulation separately from actual request records. */
(function(){
'use strict';
if(typeof window==='undefined'||typeof document==='undefined')return;
function installQaHistory(){
 const signed=document.getElementById('cloudSignedIn'),list=document.getElementById('cloudRequests');
 if(!signed||!list||document.getElementById('p8QaHistory'))return;
 const panel=document.createElement('section');panel.id='p8QaHistory';panel.hidden=true;panel.style.cssText='margin:12px 0;padding:12px;border:1px solid #b6985a;border-radius:12px;background:#29203c;color:#f4e9ff';
 list.before(panel);
 let generation=0;
 const active=()=>!document.body.classList.contains('p8-auth-locked')&&document.body.dataset.play80Screen==='account'&&signed.dataset.section==='history'&&window.Play80Cloud?.user()?.id;
 function clear(){generation++;panel.replaceChildren();panel.hidden=true;}
 function append(tag,value,parent=panel){const el=document.createElement(tag);el.textContent=value;parent.append(el);return el;}
 async function refresh(){
  clear();const id=active();if(!id)return;
  const seq=generation;
  try{
   const data=await window.Play80Cloud.rpc('play80_my_qa_history');
   if(seq!==generation||active()!==id||data?.scenario!=='qa-scenario-001')return;
   const fields=['deposit','withdrawal','turnover_required','turnover_completed','simulated_return','before_withdrawal','closing'];
   if(fields.some(k=>!Number.isSafeInteger(data[k])||data[k]<0))return;
   append('h3','QA TEST · পরীক্ষামূলক লেনদেন');
   append('p','শুধু ভার্চুয়াল কয়েনের পরীক্ষা। বাস্তব পেমেন্ট বা নগদ উত্তোলন নয়।');
   const date=new Date(data.created_at),stamp=Number.isNaN(date.valueOf())?'':date.toLocaleString();
   for(const [name,amount] of [['QA ডিপোজিট',data.deposit],['QA উইথড্র',data.withdrawal]]){
    const row=document.createElement('div');row.className='cloudRequestItem';
    append('strong',name+' • '+amount.toLocaleString()+' Coins',row);
    append('small','সফল (QA simulation)'+(stamp?' • '+stamp:''),row);panel.append(row);
   }
   append('p','QA টার্নওভার: '+data.turnover_completed+' / '+data.turnover_required+' · সম্পন্ন');
   append('p','QA গেম রিটার্ন: '+data.simulated_return+' · উইথড্রের আগে: '+data.before_withdrawal+' · QA সমাপনী: '+data.closing+' Coins');
   panel.hidden=false;
  }catch(_){/* Older servers or transient errors must not block real history. */}
 }
 new MutationObserver(refresh).observe(signed,{attributes:true,attributeFilter:['data-section','class']});
 new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['data-play80-screen','class']});
 document.getElementById('cloudRefresh')?.addEventListener('click',refresh);
 refresh();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installQaHistory,{once:true});else installQaHistory();
})();
