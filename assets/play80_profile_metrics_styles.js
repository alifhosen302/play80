/* Signed presentation styles; original cascade slot retained. */
(function(){'use strict';const anchor=document.currentScript;const style=document.createElement('style');style.textContent=".p8-identity-details{margin:0;padding:4px 12px;border:1px solid #403754;border-radius:15px;background:#191d34}\n.p8-identity-details div{display:grid;grid-template-columns:minmax(75px,1fr) minmax(0,2fr);gap:8px;padding:10px 0;border-bottom:1px solid #403754}\n.p8-identity-details div:last-child{border-bottom:0}\n.p8-identity-details dt,.p8-identity-details dd{margin:0;overflow-wrap:anywhere}\n.p8-metrics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n.p8-metric{display:grid;gap:6px;padding:10px;background:#22243d;border:1px solid #403754;border-radius:12px}\n.p8-metric strong{font-size:19px}\n.p8-staff-heading{margin:8px 0 14px;font-size:25px}\n";anchor.parentNode.insertBefore(style,anchor);})();


/* Shareable public demo welcome text. Presentation-only, no account or wallet APIs,
 * no automatic sending, no personal data or referral identifiers in the message. */
(function(){
'use strict';
if(typeof document==='undefined'||!document.head||typeof MutationObserver!=='function')return;
const welcome="PLAY80-এ স্বাগতম!\nভার্চুয়াল কয়েন দিয়ে বিভিন্ন গেম খেলে দেখতে পারেন।\n\nপ্রথম অনুমোদিত ডেমো ডিপোজিটের বোনাস:\n• ১,০০০ কয়েনে ৫,০০০ বোনাস — মোট ৬,০০০ কয়েন; টার্নওভার ১৮,০০০।\n• ৫,০০০ কয়েনে ২৫,০০০ বোনাস — মোট ৩০,০০০ কয়েন; টার্নওভার ১,৫০,০০০।\nযোগ্য প্রথম ডেমো ডিপোজিটে একবারই এই সুবিধা প্রযোজ্য। কয়েনের কোনো আর্থিক মূল্য নেই, নগদে রূপান্তর করা যায় না। কোনো বাস্তব টাকা পাঠাবেন না।\n\nhttps://play80.pages.dev/";
function install(){
 const root=document.getElementById('cloudSignedIn');
 const ref=root?.querySelector('.p8-referral-code-card');
 if(!ref||root.querySelector('#p8WelcomeShare'))return;
 const style=document.createElement('style');style.textContent="#p8WelcomeShare{display:grid;gap:10px;margin:12px 0;padding:14px;border:1px solid #b49a63;border-radius:16px;background:linear-gradient(145deg,#34234c,#171b31);color:#f6e9ff}#p8WelcomeShare h3{margin:0;font-size:1.05rem;color:#ffe0a0}#p8WelcomeShareText{box-sizing:border-box;width:100%;min-height:250px;resize:vertical;padding:12px;border:1px solid #685382;border-radius:12px;background:#17162b;color:#eee5ff;font:inherit;font-size:.85rem;line-height:1.55}#p8WelcomeShare .p8-share-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#p8WelcomeShare button{min-height:44px;padding:8px;border:1px solid #b79bdf;border-radius:11px;background:linear-gradient(135deg,#7045a7,#44306d);color:#fff2cf;font:inherit;font-weight:700;cursor:pointer}#p8WelcomeShare button:focus-visible{outline:2px solid #f1d085;outline-offset:2px}#p8WelcomeShareStatus{margin:0;font-size:.8rem;color:#d9c5ec}#p8WelcomeShareStatus:empty{display:none}@media(max-width:320px){#p8WelcomeShare .p8-share-actions{grid-template-columns:1fr}}";document.head.append(style);
 const el=(tag,text,id,cls)=>{const node=document.createElement(tag);if(text)node.textContent=text;if(id)node.id=id;if(cls)node.className=cls;return node;};
 const card=el('section','','p8WelcomeShare');card.setAttribute('aria-labelledby','p8WelcomeShareTitle');
 const title=el('h3','বন্ধুদের সঙ্গে শেয়ার করুন','p8WelcomeShareTitle');
 const field=el('textarea','','p8WelcomeShareText');field.readOnly=true;field.value=welcome;field.setAttribute('aria-label','PLAY80 স্বাগতম বার্তা');
 const actions=el('div','','','p8-share-actions');
 const copy=el('button','মেসেজ কপি করুন','p8WelcomeCopy');copy.type='button';
 const share=el('button','মেসেজ শেয়ার করুন','p8WelcomeShareButton');share.type='button';
 const status=el('p','','p8WelcomeShareStatus');status.setAttribute('role','status');
 async function copyText(){
   try{
     if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(welcome);status.textContent='মেসেজ কপি হয়েছে।';return true;}
   }catch(_){}
   field.focus();field.select();field.setSelectionRange(0,field.value.length);
   try{if(document.execCommand?.('copy')){status.textContent='মেসেজ কপি হয়েছে।';return true;}}catch(_){}
   status.textContent='মেসেজ নির্বাচন করা হয়েছে। ধরে কপি করে শেয়ার করুন।';return false;
 }
 copy.addEventListener('click',()=>void copyText());
 share.addEventListener('click',async()=>{
   if(typeof navigator.share==='function'){
     try{await navigator.share({text:welcome});status.textContent='শেয়ার অপশন ব্যবহার করা হয়েছে।';return;}
     catch(error){if(error?.name==='AbortError')return;}
   }
   const copied=await copyText();if(copied)status.textContent='মেসেজ কপি হয়েছে। মেসেঞ্জার বা অন্য অ্যাপে পেস্ট করে শেয়ার করুন।';
 });
 actions.append(copy,share);card.append(title,field,actions,status);ref.after(card);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
new MutationObserver(install).observe(document.body||document.documentElement,{childList:true,subtree:true});
})();
