/* Signed visual stylesheet; original cascade slot preserved. */
(function(){'use strict';const anchor=document.currentScript;const style=document.createElement('style');style.textContent="\n.p8-account-summary{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:10px;margin:10px 0 12px;padding:13px 11px;border:1px solid #514265;border-radius:17px;background:linear-gradient(125deg,#312445,#202440 63%,#193641)}\n.p8-avatar{display:grid;place-items:center;background:#5a4193;color:#fff;border-radius:50%;width:46px;height:46px;font-weight:800;border:2px solid #bd9ffc}\n.p8-avatar:empty::before{content:'👤';font-size:21px}\n.p8-account-id,.p8-account-balance{display:grid;gap:4px;min-width:0}\n.p8-account-id strong,.p8-account-id small{overflow-wrap:anywhere}\n.p8-account-summary small,.p8-identity-details dt,.p8-metric small{color:#c8c1df;font-size:12px}\n.p8-account-balance{text-align:right;padding:6px 8px;border-radius:10px;background:#141b32bd}\n.p8-account-balance strong,.p8-metric strong{color:#f5d68f;overflow-wrap:anywhere}\n";anchor.parentNode.insertBefore(style,anchor);})();

/* Account offer catalogue: presentation only; no wallet, eligibility or network changes. */
(function(){
'use strict';
if(typeof window==='undefined'||typeof document.addEventListener!=='function')return;
const tiers=Object.freeze([
 Object.freeze({deposit:'১,০০০',bonus:'৫,০০০',total:'৬,০০০',turnover:'১৮,০০০',referral:'৫০০',refTurnover:'১,৫০০'}),
 Object.freeze({deposit:'৫,০০০',bonus:'২৫,০০০',total:'৩০,০০০',turnover:'১,৫০,০০০',referral:'৩,০০০',refTurnover:'৯,০০০'})
]);
const disclaimer='শুধু আর্থিক মূল্যহীন ভার্চুয়াল কয়েন। বাস্তব টাকা পাঠাবেন না; নগদে রূপান্তর করা যায় না।';
const firstTerms='শুধু প্রথম অনুমোদিত ডেমো ডিপোজিট ঠিক ১,০০০ অথবা ৫,০০০ কয়েন হলে সংশ্লিষ্ট একটি বোনাস স্বয়ংক্রিয়ভাবে যোগ হয়। পরবর্তী ডিপোজিটে এই বোনাস নেই।';
const referralTerms='রেফার কোড দিয়ে নিবন্ধিত পৃথক অ্যাকাউন্টের প্রথম অনুমোদিত যোগ্য ডেমো ডিপোজিটে রেফারকারী একবার বোনাস পান। একই মোবাইল নম্বর গ্রহণযোগ্য; ইউজারনেম ও ইমেইল ইউনিক হতে হবে।';
function node(tag,value,cls){const el=document.createElement(tag);if(value)el.textContent=value;if(cls)el.className=cls;return el;}
function section(title,kind){
 const wrap=node('section','','p8-offer-catalog');wrap.append(node('h3',title));
 for(const t of tiers){
  const card=node('div','','p8-offer-tier');card.append(node('h4','প্রথম ডেমো ডিপোজিট: '+t.deposit+' কয়েন'));
  const dl=node('dl');
  const rows=kind==='referrer'?[['রেফারকারীর বোনাস',t.referral],['প্রয়োজনীয় টার্নওভার',t.refTurnover]]:[['ডিপোজিট বোনাস',t.bonus],['মোট ডেমো কয়েন',t.total],['প্রয়োজনীয় টার্নওভার',t.turnover]];
  for(const [label,value] of rows){const line=node('div');line.append(node('dt',label),node('dd',value+' কয়েন'));dl.append(line);}
  card.append(dl);wrap.append(card);
 }
 wrap.append(node('p',kind==='referrer'?referralTerms:firstTerms,'p8-offer-terms'));return wrap;
}
function setText(el,value){if(el&&el.textContent!==value)el.textContent=value;}
function install(){
 const account=document.getElementById('cloudSignedIn');if(!account)return;
 if(account.dataset.p8OfferCatalogBound)return;account.dataset.p8OfferCatalogBound='1';
 const style=node('style');style.textContent='.p8-offer-catalog{display:grid;gap:8px;margin:10px 0;min-width:0}.p8-offer-catalog h3,.p8-offer-catalog h4{margin:0;color:#ffe4a7;font-size:1rem}.p8-offer-tier{padding:10px;border:1px solid #8b7045;border-radius:12px;background:linear-gradient(145deg,#352449,#211a36);min-width:0}.p8-offer-tier dl{display:grid;gap:6px;margin:8px 0 0}.p8-offer-tier dl div{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.p8-offer-tier dt{color:#d8cde9;font-size:.85rem}.p8-offer-tier dd{margin:0;text-align:right;font-weight:700;color:#ffe4a7;font-size:.9rem}.p8-offer-terms{margin:0;line-height:1.5;font-size:.8rem;color:#d8cde9}';
 document.head.append(style);
 function enhance(){
  const row=document.getElementById('p8FirstCreditBonusRow');
  if(row&&!document.getElementById('p8BonusTierCatalog')){
   const catalog=section('প্রথম ডেমো ডিপোজিটের বোনাস','depositor');catalog.id='p8BonusTierCatalog';
   catalog.append(node('p',disclaimer,'p8-offer-terms'));row.before(catalog);
   setText(row.querySelector('strong'),'FIRST DEPOSIT BONUS');
   setText(row.querySelector('small'),'প্রথম ১,০০০ অথবা ৫,০০০ ডেমো কয়েন');
  }
  const dialog=document.getElementById('p8BonusOfferDialog');
  if(dialog&&!document.getElementById('p8BonusDialogCatalog')){
   setText(document.getElementById('p8BonusOfferTitle'),'প্রথম ডিপোজিটের বিস্তারিত');
   for(const el of Array.from(dialog.children)){if(el.tagName==='STRONG'||el.tagName==='P')el.hidden=true;}
   const catalog=section('বোনাস ও টার্নওভার','depositor');catalog.id='p8BonusDialogCatalog';
   catalog.append(node('p',disclaimer,'p8-offer-terms'));dialog.append(catalog);
  }
  const ref=account.querySelector('.p8-referral-code-card');
  if(ref&&!document.getElementById('p8ReferralTierCatalog')){
   setText(ref.querySelector('p'),'নতুন নিবন্ধনে ৫৮ ডেমো কয়েন। নিচে রেফারকারী ও ডিপোজিটকারীর পৃথক হিসাব।');
   const wrap=node('div');wrap.id='p8ReferralTierCatalog';
   wrap.append(section('রেফারকারীর সুবিধা','referrer'),section('ডিপোজিটকারীর সুবিধা','depositor'),node('p',disclaimer,'p8-offer-terms'));ref.after(wrap);
  }
  setText(document.getElementById('p8FirstCreditOffer'),firstTerms);
 }
 enhance();
 if(typeof MutationObserver!=='undefined')new MutationObserver(enhance).observe(account,{childList:true,subtree:true});
 document.addEventListener('play80:screen-changed',enhance);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();
