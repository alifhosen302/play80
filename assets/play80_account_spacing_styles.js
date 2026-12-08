/* Signed presentation styles; original cascade slot retained. */
(function(){'use strict';const anchor=document.currentScript;const style=document.createElement('style');style.textContent="\n.p8-compact-turnover h2{margin:8px 0 12px!important;font-size:1.3rem}\n.p8-compact-turnover .cloudList{gap:6px!important;margin:6px 0!important}\n.p8-compact-turnover .cloudRequestItem{padding:8px 10px!important;gap:4px!important;margin:3px 0!important}\n.p8-compact-turnover p{margin:5px 0!important;font-size:.9rem}\n.p8-compact-turnover progress{height:8px}\n.p8-compact-turnover button{min-height:36px;padding:6px 10px}\n.p8-referral-list .smallAction{min-height:32px}\n";anchor.parentNode.insertBefore(style,anchor);})();


/* Build 1346 presentation compatibility. Preserve the bundled account controls and all
 * existing event handlers, hidden/disabled state, authentication and wallet APIs.
 * No new RPC, session access, balance changes, or transfer actions. */
(function(){
'use strict';
if(typeof document==='undefined'||!document.head||typeof document.head.append!=='function'||typeof MutationObserver!=='function')return;
const style=document.createElement('style');
style.textContent="#p8PlayerTransfer [hidden]{display:none!important}\n#p8PlayerTransfer{border:1px solid #7357a2!important;border-radius:22px!important;background:linear-gradient(155deg,#201836,#14172d)!important;padding:14px!important;gap:12px!important}\n#p8PlayerTransfer h2{font-size:1.25rem!important;color:#ffe3a0!important;margin:0 0 6px!important}\n#p8PlayerTransfer #p8TransferDirectory:not([hidden]),#p8PlayerTransfer #p8TransferDetail:not([hidden]){display:grid;gap:10px;min-width:0}\n#p8PlayerTransfer .p8-transfer-search{display:flex;align-items:center;gap:9px;padding:0 13px;border:1px solid #8865ba;border-radius:14px;background:#17162c;min-height:48px}\n#p8PlayerTransfer .p8-transfer-search:focus-within{border-color:#e8c477;box-shadow:0 0 0 2px #d8b45b25}\n#p8PlayerTransfer .p8-transfer-search-icon{color:#e6c780;font-size:26px;line-height:1}\n#p8PlayerTransfer input{box-sizing:border-box;width:100%;min-width:0;background:#17162c!important;color:#f5edff!important;border:1px solid #67518c!important;border-radius:12px!important;padding:11px 12px!important;min-height:46px;font:inherit;outline:none}\n#p8PlayerTransfer #p8TransferSearch{border:0!important;background:transparent!important;padding:11px 0!important}\n#p8PlayerTransfer input::placeholder{color:#b5a7cb!important;opacity:1}\n#p8PlayerTransfer input:focus-visible{outline:2px solid #dbb965;outline-offset:2px}\n#p8PlayerTransfer .p8-transfer-search-button,#p8PlayerTransfer #p8TransferSubmit{min-height:46px;border:1px solid #b899e1!important;border-radius:13px!important;background:linear-gradient(120deg,#7742bb,#4c2b87)!important;color:#fff1cc!important;font-weight:700}\n#p8PlayerTransfer #p8TransferPlayers{display:grid;gap:8px;margin:3px 0}\n#p8PlayerTransfer .p8-transfer-player{display:grid!important;grid-template-columns:38px minmax(0,1fr) 18px;align-items:center;gap:11px;width:100%;min-height:60px;padding:9px 13px!important;border:1px solid #554579!important;border-radius:15px!important;background:linear-gradient(115deg,#302344,#1c223b)!important;color:#f5edff!important;text-align:left;box-shadow:inset 0 1px 0 #ffffff0b}\n#p8PlayerTransfer .p8-transfer-avatar{display:grid;place-items:center;width:38px;height:38px;background:linear-gradient(145deg,#7043ae,#3e2b6d);border:1px solid #a386d5;border-radius:50%;font-weight:800;color:#ffe1a0}\n#p8PlayerTransfer .p8-transfer-username{min-width:0;overflow-wrap:anywhere;font-size:1rem;font-weight:650}\n#p8PlayerTransfer .p8-transfer-chevron{font-size:26px;color:#e7c276;text-align:right}\n#p8PlayerTransfer .p8-transfer-player:active{border-color:#d9b76e!important;transform:scale(.99)}\n#p8PlayerTransfer #p8TransferDetail label{color:#e4d5f6;font-weight:600}\n#p8PlayerTransfer #p8TransferDetail p{font-size:.86rem;margin:2px 0;color:#cec3e0}\n#p8PlayerTransfer #p8TransferDetail #p8TransferTerms{padding:9px 11px;border-left:2px solid #b59b64;background:#211b32;border-radius:6px}\n#p8PlayerTransfer[data-p8-legacy-transfer] label[for=\"p8TransferSearch\"]{display:none!important}\n#p8PlayerTransfer[data-p8-legacy-transfer]:has(#p8TransferDirectory:not([hidden])):has(#p8TransferDirectory:not([hidden]):not([hidden]) [data-player]) > p.p8-legacy-transfer-available{display:none!important}\n#p8PlayerTransfer[data-p8-legacy-transfer]:has(#p8TransferDetail:not([hidden])) .p8-transfer-history-fold{display:none!important}\n#p8PlayerTransfer .p8-transfer-history-fold{font-size:.85rem;color:#bba7d9;padding:6px 0}\n#p8PlayerTransfer .p8-transfer-history-fold summary{cursor:pointer;color:#dac5f5}\n#p8PlayerTransfer .p8-transfer-history-fold h3{display:none!important}\n";
document.head.append(style);
function install(){
 const page=document.getElementById('p8PlayerTransfer');
 const directory=document.getElementById('p8TransferDirectory');
 const detail=document.getElementById('p8TransferDetail');
 const search=document.getElementById('p8TransferSearch');
 const players=document.getElementById('p8TransferPlayers');
 if(!page||!directory||!detail||!search||!players||page.dataset.p8LegacyTransfer||document.getElementById('p8TransferSearchButton'))return;
 const oldSearch=Array.from(directory.children).find(el=>el.tagName==='BUTTON'&&!el.hidden&&el.textContent.trim()==='খুঁজুন');
 if(!oldSearch)return;
 const oldTerms=Array.from(page.children).find(el=>el.tagName==='P'&&el.textContent.includes('নগদে রূপান্তরযোগ্য নয়'));
 const oldAvailable=oldTerms?.nextElementSibling;
 const history=document.getElementById('p8TransferHistory');
 const heading=history?.previousElementSibling;
 const submit=document.getElementById('p8TransferSubmit');
 if(!oldTerms||!oldAvailable||!history||!heading||!submit)return;
 page.dataset.p8LegacyTransfer='1';
 const box=document.createElement('div');box.className='p8-transfer-search';
 const icon=document.createElement('span');icon.className='p8-transfer-search-icon';icon.textContent='⌕';icon.setAttribute('aria-hidden','true');
 search.before(box);box.append(icon,search);
 oldSearch.id='p8TransferSearchButton';oldSearch.classList.add('p8-transfer-search-button');oldSearch.textContent='সার্চ করুন';
 oldTerms.id='p8TransferTerms';detail.insertBefore(oldTerms,submit);
 oldAvailable.classList.add('p8-legacy-transfer-available');
 // Keep existing history data and handlers available in a collapsed section on legacy clients.
 const fold=document.createElement('details');fold.className='p8-transfer-history-fold';
 const summary=document.createElement('summary');summary.textContent='ট্রান্সফার হিস্ট্রি';heading.before(fold);fold.append(summary,heading,history);
 const decorate=()=>{
  for(const b of players.querySelectorAll('button[data-player]')){
   if(b.classList.contains('p8-transfer-player'))continue;
   const name=b.dataset.player;if(!name)continue;
   b.classList.add('p8-transfer-player');b.setAttribute('aria-label',name);
   const avatar=document.createElement('span');avatar.className='p8-transfer-avatar';avatar.textContent=name[0].toUpperCase();avatar.setAttribute('aria-hidden','true');
   const label=document.createElement('span');label.className='p8-transfer-username';label.textContent=name;
   const chevron=document.createElement('span');chevron.className='p8-transfer-chevron';chevron.textContent='›';chevron.setAttribute('aria-hidden','true');
   b.replaceChildren(avatar,label,chevron);
  }
 };
 new MutationObserver(decorate).observe(players,{childList:true});decorate();
 let timer=0;
 const active=()=>!document.body.classList.contains('p8-auth-locked')&&!page.hidden&&document.body.dataset.play80Screen==='account'&&document.getElementById('cloudSignedIn')?.dataset.section==='transfer'&&!directory.hidden&&!search.closest('[hidden]');
 search.addEventListener('input',()=>{clearTimeout(timer);const value=search.value;timer=setTimeout(()=>{if(active()&&search.value===value&&!oldSearch.disabled)oldSearch.click();},250);});
 oldSearch.addEventListener('click',()=>clearTimeout(timer),true);
 search.addEventListener('keydown',e=>{if(e.key==='Enter')clearTimeout(timer);});
 new MutationObserver(()=>{if(!active()){clearTimeout(timer);fold.open=false;}}).observe(directory,{attributes:true,attributeFilter:['hidden']});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
new MutationObserver(install).observe(document.body||document.documentElement,{childList:true,subtree:true});
})();


/* Deposit attachment presentation, owner-approved 8 Dec 2026.
 * Retain the original file input, upload validation, request handlers and wallet API. */
(function(){
'use strict';
if(typeof document==='undefined'||!document.head||typeof document.head.append!=='function'||typeof MutationObserver!=='function')return;
const caption='ডেমো স্ক্রিনশট যুক্ত করুন (ঐচ্ছিক)';
const style=document.createElement('style');
style.textContent='#p8DepositScreenshotRow{position:relative;min-width:0}#p8DepositScreenshotRow:not([hidden]){display:block}#p8DepositScreenshotRow .p8-deposit-attachment-label{display:flex;box-sizing:border-box;width:100%;min-height:48px;align-items:center;justify-content:center;gap:10px;padding:10px 12px;border:1px solid #8865ba;border-radius:12px;background:linear-gradient(135deg,#38234e,#241a36);color:#f2ddff;font-weight:700;font-size:.88rem;line-height:1.4;cursor:pointer;margin:0}#p8DepositScreenshotRow .p8-deposit-attachment-label svg{width:21px;height:21px;flex:none;color:#e0c3ff}#p8DepositScreenshotRow:focus-within .p8-deposit-attachment-label{outline:2px solid #dfbc76;outline-offset:2px}#p8DepositScreenshotRow input[type=file],#p8DepositScreenshotRow .p8-deposit-attachment-hint{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;clip-path:inset(50%)!important;white-space:nowrap!important;border:0!important}';
document.head.append(style);
function enhance(){
 const input=document.getElementById('p8DepositScreenshot');
 const wallet=input?.closest('.p8-wallet-form');
 if(!input||!wallet||input.type!=='file')return;
 const row=input.parentElement;
 const label=row.querySelector('label[for="p8DepositScreenshot"]');
 if(label&&row.id!=='p8DepositScreenshotRow'){
  row.id='p8DepositScreenshotRow';
  label.classList.add('p8-deposit-attachment-label');
  label.title='শুধু অ্যাপের ডেমো স্ক্রিনশট; PIN, OTP, আসল পেমেন্ট বা ব্যক্তিগত তথ্য নয়।';
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.8');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');
  for(const d of ['M14 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-9','M8 11l3 3 3-3 7 7','M19 2v6M16 5h6','M8 7h.01']){const p=document.createElementNS(ns,'path');p.setAttribute('d',d);svg.append(p);}
  const text=document.createElement('span');text.textContent=caption;label.replaceChildren(svg,text);
  const hint=row.querySelector('small');
  if(hint){hint.id='p8DepositScreenshotHint';hint.classList.add('p8-deposit-attachment-hint');input.setAttribute('aria-describedby',hint.id);}
  input.setAttribute('aria-label',caption);
 }
 // The original submit validation remains authoritative. Only translate its exact visible error.
 for(const status of wallet.querySelectorAll('[role="status"]')){
  if(status.textContent.trim()==='রিকোয়েস্ট রেফারেন্স লিখুন।')status.textContent='ট্রানজেকশন নাম্বার লিখুন।';
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enhance,{once:true});else enhance();
new MutationObserver(enhance).observe(document.body||document.documentElement,{childList:true,subtree:true,characterData:true});
})();
