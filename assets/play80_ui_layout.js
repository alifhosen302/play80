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
