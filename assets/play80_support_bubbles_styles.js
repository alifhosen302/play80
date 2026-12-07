/* PLAY80 premium support chat styles — shared by Web/PWA and signed Android remote modules. */
(function(){
'use strict';
const anchor=document.currentScript;
const style=document.createElement('style');
style.textContent="\n.p8-chat{padding:12px!important}\n.p8-chat-log{display:flex;flex-direction:column;gap:8px;height:min(48vh,420px);min-height:180px;overflow-y:auto;overscroll-behavior:contain;padding:8px 2px;margin:8px 0}\n.p8-chat-bubble{max-width:88%;align-self:flex-start;background:#242b45;border:1px solid #414b6a;border-radius:14px 14px 14px 4px;padding:8px 10px;overflow-wrap:anywhere}\n.p8-chat-bubble.p8-chat-outgoing{align-self:flex-end;background:#4b3286;border-color:#7960b4;border-radius:14px 14px 4px 14px}\n.p8-chat-bubble small{font-size:.7rem;opacity:.8}\n.p8-chat-bubble p{margin:4px 0 0;white-space:pre-wrap}\n.p8-chat-options{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:10px}\n.p8-chat-options button{font-size:.82rem;padding:8px 5px;min-height:38px;background:linear-gradient(135deg,#6742b4,#43266f)!important;border:1px solid #d6b15a!important;color:#fff!important;border-radius:10px}\n.p8-support-list-head{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:42px}\n.p8-support-list-head h3{margin:4px 0;font-size:17px;color:#ffe2a0}\n.p8-support-refresh{display:grid;place-items:center;flex:0 0 38px;width:38px!important;height:38px;min-height:38px;padding:0!important;border:1px solid #b8944e!important;border-radius:12px!important;background:linear-gradient(145deg,#56358f,#281941)!important;color:#ffe2a0!important;font-size:23px!important;line-height:1}\n#p8SupportSessionList,#p8OwnerInboxList{display:grid;gap:8px}\n.p8-support-conversation-card,.p8-thread-preview{display:grid!important;gap:7px!important;width:100%;padding:12px!important;text-align:left!important;border:1px solid #75603c!important;border-radius:14px!important;background:linear-gradient(145deg,#292046,#171b32)!important;color:#f5eaff!important;box-shadow:0 5px 16px #09051055}\n.p8-thread-card-heading{display:flex;align-items:center;justify-content:space-between;gap:8px}\n.p8-thread-card-heading strong{color:#ffe2a0;font-size:14px}\n.p8-thread-card-preview{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;color:#ddd5ed;font-size:13px;line-height:1.45;overflow-wrap:anywhere}\n.p8-thread-card-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;color:#b9adcf;font-size:11px}\n.p8-thread-card-meta span{color:#e9c978;font-weight:700;white-space:nowrap}\n.p8-support-thread-head{display:flex;align-items:center;gap:10px;flex:none;min-height:40px}\n.p8-support-thread-head>strong{flex:1;color:#ffe2a0}\n.p8-support-thread-head button{flex:0 0 40px;width:40px!important;min-height:36px;margin:0!important;padding:3px!important;font-size:22px!important}\n#p8SupportSessions[hidden],#p8SupportThread[hidden]{display:none!important}\n#p8SupportSessions:not([hidden]),#p8SupportThread:not([hidden]){display:flex;flex-direction:column;gap:8px;flex:1;min-height:0}\n#p8SupportSessionList{flex:1;min-height:0;overflow-y:auto;margin:0}\n#p8SupportThread .p8-chat-log{flex:1;min-height:0;overflow-y:auto}\n.p8-chat-composer{display:grid;grid-template-columns:42px minmax(0,1fr) auto;gap:7px;align-items:end}\n.p8-chat-composer textarea{width:100%;min-width:0;min-height:44px;max-height:120px;resize:vertical;padding:10px;border:1px solid #66547f;border-radius:12px;background:#10162b;color:#fff}\n.p8-chat-composer button{width:auto;min-height:42px;padding:9px 12px;border-radius:12px;background:linear-gradient(135deg,#8a4de5,#642bc0)!important;border:1px solid #d3a9ff!important;color:#fff!important}\n.p8-support-image-button{display:grid;place-items:center;width:42px;height:42px;border:1px solid #c8a354;border-radius:12px;background:linear-gradient(145deg,#51317f,#24183d);color:#ffe2a0;cursor:pointer}\n.p8-support-image-button:active{transform:scale(.96)}\n.p8-support-file{position:absolute!important;width:1px!important;height:1px!important;opacity:0!important;pointer-events:none!important}\n.p8-support-image-preview{display:flex;align-items:center;gap:10px;padding:8px;border:1px solid #6e5a8b;border-radius:12px;background:#211936}\n.p8-support-image-preview[hidden]{display:none!important}\n.p8-support-image-preview img{width:58px;height:58px;object-fit:cover;border-radius:8px;border:1px solid #b8944e}\n.p8-support-preview-label{flex:1;color:#f3e8ff;font-size:12px}\n.p8-support-remove-image{min-height:34px;padding:6px 9px;background:#4a285c!important;border:1px solid #bd83c8!important;color:#fff!important}\n.p8-support-warning{display:block;margin:6px 2px;color:#d5c5e6;font-size:10px;line-height:1.4}\n.p8-support-status{margin:5px 0;color:#d9c7f1;font-size:12px}\n.p8-support-status[data-state=success]{color:#a9e8c4}\n.p8-support-status[data-state=error]{color:#ffb8c0}\n.p8-support-status[data-state=loading]{color:#ffe2a0}\n#p8SupportThread>#p8RequestDeletion{flex:none;min-height:32px;margin:0;padding:5px 8px;font-size:12px}\n@media(max-width:360px){.p8-chat-options{gap:4px}.p8-chat-options button{font-size:11px;padding:7px 3px}.p8-chat-composer{grid-template-columns:38px minmax(0,1fr) auto;gap:5px}.p8-support-image-button{width:38px;height:42px}.p8-chat-composer button{padding:8px 9px;font-size:12px}}\n\n/* Approved composer layout: image icon + full remaining message field, then full-width send. */\n#p8SupportThread #p8ChatForm,#p8OwnerInboxList .p8-owner-composer{display:grid!important;grid-template-columns:44px minmax(0,1fr)!important;grid-auto-flow:row;gap:7px!important;align-items:center!important;width:100%!important;min-width:0;box-sizing:border-box;margin:0!important}\n#p8ChatForm>.p8-support-image-button,#p8OwnerInboxList .p8-owner-composer label[for=\"p8OwnerReplyScreenshot\"]{grid-column:1;grid-row:1;justify-self:start;align-self:center;box-sizing:border-box;width:44px!important;height:44px;min-height:44px;margin:0!important;padding:0!important}\n#p8ChatForm>#p8SupportText,#p8OwnerInboxList .p8-owner-composer>textarea{grid-column:2;grid-row:1;width:100%!important;max-width:none!important;min-width:0!important;box-sizing:border-box;justify-self:stretch;margin:0!important;min-height:48px;padding:10px!important}\n#p8ChatForm>#p8SendMessage,#p8OwnerInboxList .p8-owner-composer>button{grid-column:1/-1;grid-row:2;width:100%!important;max-width:none!important;min-width:0;box-sizing:border-box;justify-self:stretch;margin:0!important;min-height:44px}\n#p8OwnerInboxList .p8-owner-composer>div:has(#p8OwnerReplyScreenshot){display:contents}\n#p8OwnerInboxList .p8-owner-composer #p8OwnerReplyScreenshot{position:absolute!important;width:1px!important;height:1px!important;opacity:0!important;clip-path:inset(50%);overflow:hidden}\n#p8OwnerInboxList .p8-owner-composer label[for=\"p8OwnerReplyScreenshot\"]{display:grid;place-items:center;border:1px solid #c8a354;border-radius:12px;background:linear-gradient(145deg,#51317f,#24183d);color:#ffe2a0;font-size:0;cursor:pointer}\n#p8OwnerInboxList .p8-owner-composer label[for=\"p8OwnerReplyScreenshot\"]::before{content:\"\";width:22px;height:22px;background:center/contain no-repeat url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23ffe2a0' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='4' width='18' height='16' rx='3'/%3E%3Ccircle cx='8.5' cy='9' r='1.5'/%3E%3Cpath d='m21 15-5-5L5 20'/%3E%3C/svg%3E\")}\n#p8OwnerInboxList .p8-owner-composer>div:has(#p8OwnerReplyScreenshot)>small{grid-column:1/-1;grid-row:3;font-size:10px;color:#d5c5e6;overflow-wrap:anywhere}\n#p8OwnerInboxList .p8-owner-composer>div:focus-within>label{outline:2px solid #ffe2a0;outline-offset:2px}\n@media(max-width:360px){#p8SupportThread #p8ChatForm,#p8OwnerInboxList .p8-owner-composer{grid-template-columns:40px minmax(0,1fr)!important;gap:5px!important}#p8ChatForm>.p8-support-image-button,#p8OwnerInboxList .p8-owner-composer label[for=\"p8OwnerReplyScreenshot\"]{width:40px!important}}\n";
anchor.parentNode.insertBefore(style,anchor);
})();
(function(){
'use strict';
function button(label,handler){
 const b=document.createElement('button');b.type='button';b.className='smallAction';b.textContent=label;b.addEventListener('click',handler);return b;
}
function legacyEnhance(){
 const sessions=document.getElementById('p8SupportSessions');
 const thread=document.getElementById('p8SupportThread');
 const form=document.getElementById('p8ChatForm');
 const log=document.getElementById('p8MyMessages');
 const input=document.getElementById('p8SupportScreenshot');
 const textarea=document.getElementById('p8SupportText');
 if(!sessions||!thread||!form||!log||!input||!textarea)return;
 const legacy=!form.querySelector('.p8-support-image-button');
 if(legacy){
  const oldBox=input.parentElement;
  const oldWarning=oldBox?.querySelector('small');
  const send=document.getElementById('p8SendMessage');
  if(!document.getElementById('p8SupportImagePreview')){
   const preview=document.createElement('div');preview.id='p8SupportImagePreview';preview.className='p8-support-image-preview';preview.hidden=true;log.after(preview);
  }
  if(!input.dataset.p8PreviewBound){
   input.dataset.p8PreviewBound='1';
   let previewUrl=null;
   const preview=document.getElementById('p8SupportImagePreview');
   const receipt=document.getElementById('p8SupportReceipt');
   const clear=()=>{if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null;}preview.replaceChildren();preview.hidden=true;};
   input.addEventListener('change',()=>{
    clear();const file=input.files?.[0];if(!file)return;
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>8*1024*1024){
     input.value='';if(receipt){receipt.textContent='PNG, JPEG বা WebP ছবি (সর্বোচ্চ ৮ MB) নির্বাচন করুন।';receipt.dataset.state='error';receipt.hidden=false;}return;
    }
    previewUrl=URL.createObjectURL(file);
    const img=document.createElement('img');img.src=previewUrl;img.alt='পাঠানোর আগে নির্বাচিত স্ক্রিনশটের প্রিভিউ';
    const note=document.createElement('span');note.className='p8-support-preview-label';note.textContent='ছবি সংযুক্ত';
    const remove=button('ছবি সরান',()=>{input.value='';clear();});
    remove.classList.add('p8-support-remove-image');preview.append(img,note,remove);preview.hidden=false;
    if(receipt)receipt.hidden=true;
   });
   if(receipt&&send){
    form.addEventListener('submit',()=>{
     if(!send.disabled)return;
     const hadImage=!!input.files?.length;
     const loadingText=hadImage?'ছবি আপলোড হচ্ছে…':'মেসেজ পাঠানো হচ্ছে…';
     receipt.textContent=loadingText;receipt.dataset.state='loading';receipt.hidden=false;
     const watcher=new MutationObserver(()=>{
      if(send.disabled)return;
      watcher.disconnect();
      if(receipt.dataset.state==='loading'){
       if(receipt.textContent===loadingText&&!textarea.value.trim()&&!input.files?.length){
        clear();receipt.textContent=hadImage?'ছবি সফলভাবে পাঠানো হয়েছে।':'মেসেজ সফলভাবে পাঠানো হয়েছে।';
        receipt.dataset.state='success';receipt.hidden=false;
       }else{receipt.dataset.state='error';}
      }
     });
     watcher.observe(send,{attributes:true,attributeFilter:['disabled']});
     watcher.observe(receipt,{attributes:true,attributeFilter:['hidden'],childList:true,subtree:true});
    });
   }
   const threadObserver=new MutationObserver(()=>{if(thread.hidden){input.value='';clear();}});
   threadObserver.observe(thread,{attributes:true,attributeFilter:['hidden']});
  }
  if(oldBox){
   const icon=document.createElement('label');icon.className='p8-support-image-button';icon.htmlFor=input.id;icon.setAttribute('aria-label','ছবি যুক্ত করুন');icon.title='গ্যালারি থেকে ছবি নির্বাচন করুন';
   icon.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"></rect><circle cx="8.5" cy="9" r="1.5"></circle><path d="m21 15-5-5L5 20"></path></svg>';
   input.classList.add('p8-support-file');
   form.insertBefore(icon,textarea);form.insertBefore(input,textarea);
   if(oldWarning){oldWarning.textContent='PIN, OTP বা পাসওয়ার্ড দেখা যায় এমন স্ক্রিনশট পাঠাবেন না।';oldWarning.className='p8-support-warning';form.after(oldWarning);}
   oldBox.remove();
  }
 }
 const listRefresh=document.getElementById('p8SupportListRefresh');
 if(listRefresh&&!sessions.querySelector('.p8-support-list-head')){
  const title=sessions.querySelector('h3'),head=document.createElement('div');head.className='p8-support-list-head';
  if(title){title.textContent='সাপোর্ট কথোপকথন';head.append(title);}head.append(listRefresh);sessions.prepend(head);
 }
 if(listRefresh){if(listRefresh.textContent.trim()!=='↻')listRefresh.textContent='↻';if(!listRefresh.classList.contains('p8-support-refresh'))listRefresh.classList.add('p8-support-refresh');if(listRefresh.getAttribute('aria-label')!=='কথোপকথনের তালিকা রিফ্রেশ')listRefresh.setAttribute('aria-label','কথোপকথনের তালিকা রিফ্রেশ');}
 const chatRefresh=document.getElementById('p8MyMessagesRefresh');
 const threadHead=thread.querySelector('.p8-support-thread-head');
 if(chatRefresh&&threadHead&&!threadHead.contains(chatRefresh))threadHead.append(chatRefresh);
 if(chatRefresh){if(chatRefresh.textContent.trim()!=='↻')chatRefresh.textContent='↻';if(!chatRefresh.classList.contains('p8-support-refresh'))chatRefresh.classList.add('p8-support-refresh');if(chatRefresh.getAttribute('aria-label')!=='এই চ্যাটের মেসেজ রিফ্রেশ')chatRefresh.setAttribute('aria-label','এই চ্যাটের মেসেজ রিফ্রেশ');}
 const card=document.querySelector('#p8SupportSessionList .p8-thread-preview');
 if(card&&!card.dataset.p8CardEnhanced&&!card.querySelector('.p8-thread-card-meta')){
  card.dataset.p8CardEnhanced='1';card.classList.add('p8-support-conversation-card');
  const title=card.querySelector('strong');if(title)title.textContent='সাপোর্ট কথোপকথন';
  const date=card.querySelector('small'),meta=document.createElement('div');meta.className='p8-thread-card-meta';
  if(date)meta.append(date);const action=document.createElement('span');action.textContent='চ্যাট খুলুন ›';meta.append(action);card.append(meta);
 }
 const submitChoice=value=>{textarea.value=value;form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));};
 const enhanceOptions=options=>{
  if(!options||options.dataset.p8OptionsEnhanced)return;
  options.dataset.p8OptionsEnhanced='1';
  const choices=[...options.querySelectorAll('button')];
  if(choices.length>=2){
   choices[0].textContent='ডিপোজিট';choices[1].textContent='উইথড্রয়াল';
   if(!choices.some(x=>x.textContent.trim()==='অন্যান্য'))options.append(button('অন্যান্য',()=>submitChoice('অন্যান্য')));
  }else{
   options.replaceChildren();
   for(const topic of ['ডিপোজিট','উইথড্রয়াল','অন্যান্য'])options.append(button(topic,()=>submitChoice(topic)));
  }
 };
 for(const options of log.querySelectorAll('.p8-chat-options'))enhanceOptions(options);
 const children=[...log.querySelectorAll('.p8-chat-bubble')];
 const welcomeBubbles=children.filter(b=>b.textContent.includes('PLAY80 সাপোর্টে স্বাগতম।'));
 const welcome=welcomeBubbles[welcomeBubbles.length-1];
 if(welcome){
  const welcomeIndex=children.indexOf(welcome);
  const selectedLater=children.slice(welcomeIndex+1).some(b=>b.classList.contains('p8-chat-outgoing')&&['ডিপোজিট','ডিপোজিট সমস্যা','উইথড্রয়াল','উইথড্র সমস্যা','উইথড্রয়াল সমস্যা','অন্যান্য'].includes((b.querySelector('p')?.textContent||'').trim()));
  let options=welcome.querySelector('.p8-chat-options');
  if(selectedLater){options?.remove();}
  else{
   if(!options){options=document.createElement('div');options.className='p8-chat-options';welcome.append(options);}
   enhanceOptions(options);
  }
 }
 const bubbles=log.querySelectorAll('.p8-chat-bubble');
 const last=bubbles[bubbles.length-1];
 if(last&&last.textContent.includes('ধন্যবাদ। আপনার মেসেজটি সাপোর্টে পৌঁছেছে।')&&!last.querySelector('[data-p8-change-option]')&&![...last.querySelectorAll('button')].some(b=>b.textContent.trim()==='অপশন বদলান')){
  const change=button('অপশন বদলান',()=>{textarea.value='অপশন বদলান';form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));});
  change.dataset.p8ChangeOption='1';last.append(change);
 }
 const inbox=document.getElementById('cloudStaffTab-inbox');
 if(inbox&&!inbox.querySelector('.p8-support-list-head')){
  const search=document.getElementById('p8InboxSearch'),head=document.createElement('div');head.className='p8-support-list-head';
  const title=document.createElement('h3');title.textContent='সাপোর্ট কথোপকথন';
  const refresh=button('↻',()=>search?.dispatchEvent(new Event('search')));refresh.classList.add('p8-support-refresh');refresh.setAttribute('aria-label','কথোপকথনের তালিকা রিফ্রেশ');
  head.append(title,refresh);inbox.prepend(head);
 }
}
if(typeof document.getElementById==='function'){
 if(typeof MutationObserver!=='undefined'){
  const root=document.getElementById('cloudRequests')?.parentElement||document.body;
  if(root){
   const observer=new MutationObserver(()=>legacyEnhance());
   observer.observe(root,{childList:true,subtree:true});
   const staffInbox=document.getElementById('cloudStaffTab-inbox');
   if(staffInbox&&staffInbox!==root)observer.observe(staffInbox,{childList:true,subtree:true});
  }
 }
 legacyEnhance();
}
})();

/* In-place pull-to-refresh for supported account and game-list views. */
(function(){
'use strict';
if(typeof document.addEventListener!=='function'||document.documentElement?.dataset.p8SupportPullBound)return;
if(document.documentElement)document.documentElement.dataset.p8SupportPullBound='1';
let gesture=null,lastRefresh=-Infinity;
const byId=id=>document.getElementById(id);
const visible=node=>node&&!node.hidden&&node.getClientRects().length>0;
let refreshing=false;
function current(){
 const screen=document.body?.dataset.play80Screen;
 const cloud=window.Play80Cloud;
 if(screen==='account'){
  const thread=byId('p8SupportThread'),sessions=byId('p8SupportSessions');
  if(visible(thread))return {panel:thread,button:byId('p8MyMessagesRefresh'),scroller:byId('p8MyMessages'),key:'support-thread'};
  if(visible(sessions))return {panel:sessions,button:byId('p8SupportListRefresh'),scroller:byId('p8SupportSessionList'),key:'support-list'};
  const account=byId('cloudSignedIn'),section=account?.dataset.section;
  // Keep editable profile/number forms and active game screens untouched.
  if(visible(account)&&['wallet','history','bonus','referral'].includes(section)&&cloud?.user()&&typeof cloud.reloadAccount==='function')
   return {panel:account,key:section,refresh:()=>cloud.reloadAccount()};
 }
 if(['home','menu','bet'].includes(screen)&&cloud?.user()&&typeof cloud.reloadAccount==='function'){
  const panel=byId('screen-'+screen);
  if(visible(panel))return {panel,key:screen,refresh:()=>cloud.reloadAccount()};
 }
 return null;
}
function start(e){
 gesture=null;
 const view=current(),target=e.target;
 if(!view||e.touches.length!==1||!view.panel.contains(target)||target.closest?.('input,textarea,button,label,select,a,[contenteditable]'))return;
 if(window.scrollY>2||view.scroller?.scrollTop>2)return;
 for(let n=target;n&&n!==document.body;n=n.parentElement)if(n.scrollTop>2)return;
 const t=e.touches[0];gesture={panel:view.panel,key:view.key,id:t.identifier,x:t.clientX,y:t.clientY};
}
function end(e){
 const g=gesture;gesture=null;if(!g||e.touches.length)return;
 const view=current();if(!view||view.panel!==g.panel||view.key!==g.key||refreshing||(!view.refresh&&(!view.button||view.button.disabled)))return;
 const t=Array.from(e.changedTouches).find(t=>t.identifier===g.id);if(!t)return;
 const dy=t.clientY-g.y,dx=Math.abs(t.clientX-g.x),now=Date.now();
 if(dy<75||dx>dy*.5||now-lastRefresh<1500)return;
 if(window.scrollY>2||view.scroller?.scrollTop>2)return;
 lastRefresh=now;
 if(view.button){view.button.click();return;}
 refreshing=true;
 Promise.resolve().then(view.refresh).catch(()=>{}).finally(()=>{refreshing=false;});
}
document.addEventListener('touchstart',start,{passive:true});
document.addEventListener('touchmove',e=>{if(e.touches.length!==1)gesture=null;},{passive:true});
document.addEventListener('touchend',end,{passive:true});
document.addEventListener('touchcancel',()=>{gesture=null;},{passive:true});
document.addEventListener('play80:screen-changed',()=>{gesture=null;});
})();

/* Owner attachment icon retains the original input and shows its selected file. */
(function(){
'use strict';
if(typeof document.addEventListener!=='function')return;
document.addEventListener('change',event=>{
 const input=event.target;if(input?.id!=='p8OwnerReplyScreenshot')return;
 const warning=input.parentElement?.querySelector('small');if(!warning)return;
 if(!warning.dataset.p8OriginalWarning)warning.dataset.p8OriginalWarning=warning.textContent;
 const name=input.files?.[0]?.name;
 warning.textContent=(name?'সংযুক্ত ছবি: '+name+' · ':'')+warning.dataset.p8OriginalWarning;
});
})();

/* Guided support: compatible with installed Android shell and shared Web/PWA.
 * Information is local/read-only; only explicitly confirmed complaints create server tickets. */
(function(){
'use strict';
if(typeof document==='undefined'||!document.createElement)return;
const topics={
 'ডিপোজিট':{info:'মেনু → ডিপোজিট। ডেমো কয়েনের পরিমাণ ও ডেমো ট্রানজেকশন নম্বর লিখে রিকোয়েস্ট জমা দিন। প্রথম যোগ্য ১,০০০ কয়েনে ৫,০০০ বোনাস (মোট ৬,০০০), অথবা ৫,০০০ কয়েনে ২৫,০০০ বোনাস (মোট ৩০,০০০)। বাস্তব টাকা পাঠাবেন না।',issues:['কয়েন যোগ হয়নি','বোনাস পাইনি','রিকোয়েস্ট বাতিল','ভুল পরিমাণ','অন্যান্য সমস্যা'],fields:['ডেমো কয়েনের পরিমাণ','রিকোয়েস্টের তারিখ ও সময়','ডেমো ট্রানজেকশন নম্বর']},
 'উইথড্র':{info:'মেনু → উইথড্র। ব্যবহারযোগ্য কয়েন, বাকি টার্নওভার ও অপেক্ষমাণ রিকোয়েস্টের অবস্থা দেখুন। এটি নগদ মূল্যহীন ডেমো কয়েন অপসারণ, বাস্তব টাকা উত্তোলন নয়।',issues:['রিকোয়েস্ট হচ্ছে না','রিকোয়েস্ট অপেক্ষমাণ','রিকোয়েস্ট বাতিল','কয়েন ফেরত পাইনি','অন্যান্য সমস্যা'],fields:['কয়েনের পরিমাণ','রিকোয়েস্টের তারিখ ও সময়','ডেমো ট্রানজেকশন নম্বর']},
 'গেমস':{info:'গেমের Rules Panel-এ বর্তমান নিয়ম, কয়েনের খরচ, ফলাফলের শর্ত ও পূর্বনির্ধারিত ঝুঁকির ব্যাখ্যা দেখুন। সব কয়েন নগদ মূল্যহীন।',issues:['গেম চালু হচ্ছে না','কয়েন ভুল কেটেছে','ফলাফলে সমস্যা','ফলাফলের কয়েন যোগ হয়নি','গেম আটকে গেছে','অন্যান্য সমস্যা'],fields:['রাউন্ডের তারিখ ও সময়','রাউন্ডের কয়েন ও ID']},
 'রেফারেল':{info:'মেনু → রেফার বোনাস → নিজের রেফার কোড কপি করুন। নতুন অ্যাকাউন্ট নিবন্ধনের সময় কোডটি ব্যবহার করতে হবে। ইমেইল যাচাই ও প্রথম যোগ্য অনুমোদিত ডেমো ডিপোজিটের পর রেফারকারী ১,০০০ কয়েনে ৫০০ অথবা ৫,০০০ কয়েনে ৩,০০০ বোনাস পাবেন। প্রতি যোগ্য অ্যাকাউন্টে একবার; রেফার বোনাসের টার্নওভার ৩ গুণ।',issues:['কোড কাজ করছে না','নতুন প্লেয়ার তালিকায় নেই','রেফার বোনাস পাইনি','পরিমাণ ভুল','অন্যান্য সমস্যা'],fields:['রেফার করা প্লেয়ারের ইউজারনেম','নিবন্ধন বা ডেমো ডিপোজিটের সময়']},
 'বোনাস ও রিওয়ার্ড':{info:'ইমেইল যাচাইয়ের পর ৫৮ নিবন্ধন কয়েন। প্রতি ২৪ ঘণ্টায় ৫০ কয়েনের রিওয়ার্ড Bonus পেজ থেকে Claim করুন। প্রথম যোগ্য ১,০০০ বা ৫,০০০ ডেমো কয়েনে যথাক্রমে ৫,০০০ বা ২৫,০০০ বোনাস। রেফার বোনাস যোগ্যতার নিয়ম অনুযায়ী ৫০০ বা ৩,০০০।',issues:['রেজিস্ট্রেশন বোনাস','প্রথম ডিপোজিট বোনাস','দৈনিক রিওয়ার্ড','রেফার বোনাস','অন্যান্য বোনাস'],fields:['প্রত্যাশিত বোনাসের পরিমাণ','কবে পাওয়ার কথা ছিল']},
 'টার্নওভার':{info:'মেনু → টার্নওভার। সাধারণ ডেমো ডিপোজিট ১ গুণ; ৬,০০০-এর প্রথম বোনাসসহ টার্নওভার ১৮,০০০; ৩০,০০০-এর ক্ষেত্রে ১,৫০,০০০। ৫৮ নিবন্ধন কয়েন → ১৭৪; রেফার ৫০০ → ১,৫০০, ৩,০০০ → ৯,০০০; দৈনিক ৫০ → ১৫০।',issues:['টার্নওভার আপডেট হয়নি','হিসাব ভুল','পূরণ করেও উইথড্র হচ্ছে না','অন্যান্য সমস্যা'],fields:['সংশ্লিষ্ট ডেমো ডিপোজিট বা বোনাস','সমস্যার সময়']},
 'অ্যাকাউন্ট':{info:'Sign Up থেকে নিবন্ধন ও ইমেইল যাচাই করুন। PIN ভুললে Sign In → Reset PIN। ইমেইলের Inbox ও Spam ফোল্ডার দেখুন। প্রোফাইল থেকে নিজের তথ্য দেখুন। কখনো PIN, OTP বা পাসওয়ার্ড পাঠাবেন না।',issues:['লগইন সমস্যা','PIN রিসেট সমস্যা','ইমেইল যাচাই সমস্যা','প্রোফাইল সমস্যা','সাসপেন্ড পর্যালোচনা','অন্যান্য সমস্যা'],fields:['সমস্যা কখন শুরু হয়েছে','স্ক্রিনে দেখা Error (গোপন তথ্য ছাড়া)']},
 'টুর্নামেন্ট':{info:'টুর্নামেন্ট পেজে গেম বাছুন। নিবন্ধনের সময়, বর্তমান ফি, সময়সূচি ও পুরস্কারের শর্ত দেখুন। Practice Mode-এ Wallet পুরস্কার নিশ্চিত নয়।',issues:['নিবন্ধন সমস্যা','স্কোর সমস্যা','পুরস্কার সমস্যা','গেম চালু হচ্ছে না','অন্যান্য সমস্যা'],fields:['টুর্নামেন্ট বা রাউন্ডের সময়','স্কোর বা রিকোয়েস্টের তথ্য']},
 'কয়েন ট্রান্সফার':{info:'অনুমোদিত Owner বা Staff ভার্চুয়াল কয়েন ট্রান্সফার করতে পারেন। নিজের লেনদেনের ইতিহাস দেখুন। এটি বাস্তব অর্থ স্থানান্তর নয়।',issues:['কয়েন পাইনি','ভুল পরিমাণ','অন্যান্য সমস্যা'],fields:['কয়েনের পরিমাণ','কে পাঠিয়েছেন','তারিখ ও সময়','ডেমো ট্রানজেকশন নম্বর']},
 'অন্যান্য':{info:'অ্যাপের আপডেট, ওয়েবসাইট বা অন্যান্য প্রশ্নের জন্য Support ব্যবহার করুন।',issues:['অ্যাপ সমস্যা','ওয়েবসাইট সমস্যা','Remote Update সমস্যা','APK সমস্যা','মেসেজ সমস্যা','পরামর্শ','অন্যান্য সমস্যা'],fields:['সমস্যার সময় বা অ্যাপ সংস্করণ']},
 'Owner-এর সাহায্য':{info:'বিস্তারিত লিখে সরাসরি Management-এর কাছে পাঠান।',issues:['সরাসরি সাহায্য'],fields:[]}
};
const gameHelp={
 'Spin Time':'ছয় সেকেন্ডের মধ্যে একটি স্টেক। Bomb শূন্য, ১× মূল কয়েন ফেরত, ৫× মোট ফেরত। প্রকাশিত প্রতি ১০০ স্টেকের ব্লকে ৬০ Bomb, ৩৫ একগুণ ও ৫ পাঁচগুণ।',
 'Plinko':'ছয় সেকেন্ডে একটি স্টেক গ্রহণ হয়। বলের ফল সার্ভার নির্ধারণ করে। প্রকাশিত ১০০ স্টেকের তিন পর্যায়ে মোট ৬৬ শূন্য, ২০ একগুণ, ১০ দুইগুণ, ৪ পাঁচগুণ। নতুন ভিজিটে চক্র শুরু হয়।',
 'Avatar Dice':'বর্তমান Rules Panel-এ প্রথম ৫০ স্টেকের পূর্বনির্ধারিত ঝুঁকি এবং পরবর্তী ফলাফলের নিয়ম ব্যাখ্যা করা আছে। সম্মতির আগে পড়ুন।',
 'Sky Flight':'স্টেক গ্রহণের পর Crash হওয়ার আগে Cash Out করতে হয়। ফলাফল ও Cash Out সার্ভার নির্ধারণ করে; Auto Cash Out-এর বর্তমান সীমা Rules Panel-এ দেখুন।',
 'Scratch Cards':'পাঁচ সারির প্রথম সারি থেকে একটি ঘর বেছে নিন। প্রথম তিন স্টেকের পূর্বনির্ধারিত ক্ষতি; এরপর সঠিক ঘর পেলে পরের সারি বা সংগ্রহ করা যায়।',
 'Cup Shuffle':'বল কোন কাপের নিচে আছে অনুসরণ করুন। বর্তমান Practice বা Rules Panel অনুসরণ করুন।',
 'Fruit Slots':'তিন রিলের প্রতীক মিলিয়ে ফল নির্ধারিত হয়; প্রথম তিন ক্ষতি ও পরবর্তী ব্লকের পূর্বনির্ধারিত ফলের ব্যাখ্যা Rules Panel-এ রয়েছে।',
 'Carnival Wheel':'চাকা ঘোরানোর ফল ও প্রথম তিন ক্ষতিসহ পরবর্তী ব্লকের বণ্টন Rules Panel-এ দেখুন।',
 'Apple Tree':'প্রথম তিন ক্ষতির পর প্রতি সারিতে নিরাপদ আপেল বাছুন; Fire হলে রাউন্ড শেষ।',
 'Mines':'প্রথম তিন ক্ষতির পর প্রতি সারিতে একটি নিরাপদ ঘর। নিরাপদ ঘর পেলে সংগ্রহ বা পরের সারি।',
 'Roulette':'সংখ্যা বাছাই; প্রথম তিন স্টেকের পূর্বনির্ধারিত ক্ষতির নিয়ম প্রযোজ্য।',
 'Blackjack':'২১ অতিক্রম না করে ডিলারের চেয়ে কাছাকাছি যাওয়ার চেষ্টা। প্রথম তিন ক্ষতি এবং পরিবর্তিত কার্ড বণ্টনের নিয়ম পড়ুন।',
 'Keno':'১–২০ থেকে চারটি সংখ্যা নির্বাচন। ছয়টি সংখ্যা ড্র করা হয়। প্রথম তিন ক্ষতি ও পরবর্তী ব্লকের নিয়ম দেখুন।',
 'Crazy Wheel Show':'সময়ের মধ্যে অপশন নির্বাচন; সার্ভারে গ্রহণ করা স্টেক ও প্রদর্শিত নিয়ম অনুযায়ী ফল নিষ্পত্তি হয়।',
 'Color Ludo':'ডাইস ও টোকেনের নিয়ম অনুসরণ করুন। বর্তমান Arena নিয়ম দেখুন।',
 'Chess':'সাদা প্রথম চাল দেয়; চেকমেট লক্ষ্য। বর্তমান Arena নিয়ম দেখুন।'
};
const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!=null)x.textContent=String(text);if(cls)x.className=cls;return x;};
const num=n=>Number(n||0).toLocaleString('bn-BD');
const stamp=v=>v&&Number.isFinite(Date.parse(v))?new Intl.DateTimeFormat('bn-BD',{timeZone:'Asia/Dhaka',dateStyle:'medium',timeStyle:'short'}).format(new Date(v)):'—';
const statusName=s=>({approved:'অনুমোদিত',pending:'অপেক্ষমাণ',rejected:'বাতিল',new:'নতুন অভিযোগ',reviewing:'যাচাই চলছে',resolved:'সমাধান হয়েছে'})[s]||String(s||'অজানা');
function install(){
 if(!document.body||document.getElementById('p8GuidedSupport'))return;
 const style=el('style');style.textContent='#p8GuidedSupport{box-sizing:border-box;width:min(94vw,570px);max-height:89dvh;overflow:auto;margin:auto;padding:16px;background:#21182f;color:#f5edff;border:1px solid #af88dd;border-radius:18px}#p8GuidedSupport::backdrop{background:#090510cf}#p8GuidedSupport h2{color:#ffe2a1;margin:0 0 9px}#p8GuidedSupport p{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.55}#p8GuidedSupport button,.p8-guided-launch,.p8-ticket-controls button{min-height:42px;border:1px solid #987bc6!important;border-radius:10px!important;background:#4b327b!important;color:#fff!important;padding:8px;font-weight:650;white-space:normal}#p8GuidedSupport button:disabled{opacity:.5}#p8GuidedSupport .p8-guide-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:9px 0}#p8GuidedSupport input,#p8GuidedSupport textarea{box-sizing:border-box;width:100%;min-height:44px;background:#15152b;color:#f3eaff;border:1px solid #9278ba;border-radius:9px;padding:10px;font:inherit;margin:5px 0}#p8GuidedSupport textarea{min-height:95px}#p8GuidedSupport label{display:block;margin-top:10px;font-size:.9rem}#p8GuidedSupport .p8-guide-panel{background:#302344;border:1px solid #69517e;border-radius:11px;padding:12px;margin:8px 0}#p8GuidedSupport .p8-guide-nav{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.p8-ticket-controls{display:flex;gap:5px;flex-wrap:wrap;margin-top:8px}.p8-ticket-controls small{color:#ffe2a1;width:100%}.p8-ticket-card{border-color:#c7a15a!important}.p8-guided-launch{flex:none!important;width:100%}';document.head.append(style);
 const d=el('dialog');d.id='p8GuidedSupport';d.setAttribute('aria-label','PLAY80 Customer Support');
 const heading=el('h2'),content=el('div'),nav=el('div',null,'p8-guide-nav');d.append(heading,content,nav);document.body.append(d);
 const cloud=()=>window.Play80Cloud,user=()=>cloud()?.user?.();
 let viewer=null,topic='',mode='',game='',issue='',values=[],step=0,detail='',ticketId='',file=null,busy=false,rev=0;
 const valid=()=>d.open&&viewer&&viewer===user()?.id;
 const key=()=>viewer?'play80.support.draft.v1:'+viewer:'';
 function save(){try{if(key()&&mode==='issue'&&issue)sessionStorage.setItem(key(),JSON.stringify({topic,mode,game,issue,values,step,detail,ticketId}));}catch(_){}}
 function clearDraft(){try{sessionStorage.removeItem(key());}catch(_){}}
 function reset(){topic='';mode='';game='';issue='';values=[];step=0;detail='';ticketId='';file=null;}
 function btn(label,fn,root=content){const b=el('button',label);b.type='button';b.onclick=()=>{if(!busy&&valid())fn();};root.append(b);return b;}
 function grid(items,fn){const g=el('div',null,'p8-guide-grid');for(const item of items)btn(item,()=>fn(item),g);content.append(g);}
 function panel(text){const p=el('p',text,'p8-guide-panel');content.append(p);return p;}
 function base(title,back){++rev;heading.textContent=title;content.replaceChildren();nav.replaceChildren();if(back)btn('← আগের অপশন',back,nav);if(title!=='PLAY80 Customer Support')btn('প্রধান মেনু',()=>{save();reset();main();},nav);btn('বন্ধ করুন',()=>{save();d.close();},nav);d.scrollTop=0;}
 function main(){base('PLAY80 Customer Support');panel('PLAY80 সাপোর্টে স্বাগতম। কোন বিষয়ে জানতে চান অথবা সমস্যার সম্মুখীন হয়েছেন?');grid(Object.keys(topics),selectTopic);try{const draft=JSON.parse(sessionStorage.getItem(key())||'null');if(draft&&topics[draft.topic]?.issues.includes(draft.issue)&&draft.mode==='issue'&&Array.isArray(draft.values)&&typeof draft.ticketId==='string')btn('অসম্পূর্ণ অভিযোগ চালিয়ে যান',()=>{({topic,mode,game,issue,values,step,detail,ticketId}=draft);fieldStep();});}catch(_){}}
 function selectTopic(t){reset();topic=t;base(t,main);panel(t+' সম্পর্কে কী জানতে চান?');if(t==='Owner-এর সাহায্য'){mode='issue';startIssue(topics[t].issues[0]);return;}btn('বিস্তারিত তথ্য জানতে চাই',()=>choose('info'));btn('আমার বর্তমান হিসাব বা স্ট্যাটাস',()=>choose('status'));btn('সমস্যা হয়েছে / অভিযোগ করুন',()=>choose('issue'));}
 function gameNames(t){const set=new Set();if(t==='গেমস'){for(const x of document.querySelectorAll('#screen-home [data-game-id]')){const n=x.querySelector('strong')?.textContent.trim();if(n&&getComputedStyle(x).display!=='none')set.add(n);}for(const x of document.querySelectorAll('[data-arena-info]')){const n=x.querySelector('strong')?.textContent.trim();if(n)set.add(n);}}else for(const x of document.querySelectorAll('[data-tour-choice]')){const n=x.getAttribute('aria-label');if(n)set.add(n);}return [...set];}
 function choose(m){mode=m;game='';if(topic==='গেমস'||topic==='টুর্নামেন্ট'){base(topic,()=>selectTopic(topic));panel('সংশ্লিষ্ট গেমটি নির্বাচন করুন।');grid(gameNames(topic),g=>{game=g;afterGame();});btn('অন্যান্য / তালিকায় নেই',()=>{game='অন্যান্য';afterGame();});}else afterGame();}
 function afterGame(){if(mode==='issue')issueMenu();else void info();}
 function issueMenu(){base(topic,()=>choose('issue'));panel((game?game+' গেমে ':'')+'কী ধরনের সমস্যা হয়েছে?');grid(topics[topic].issues,startIssue);}
 function startIssue(i){issue=i;values=[];step=0;detail='';ticketId=crypto.randomUUID();file=null;save();fieldStep();}
 async function info(){
  base(topic+(game?' · '+game:''),()=>selectTopic(topic));panel(topics[topic].info+(gameHelp[game]?'\n\n'+gameHelp[game]:''));
  if(mode==='status'||topic==='রেফারেল'||topic==='টুর্নামেন্ট'){
   const r=rev,box=panel('সার্ভারের তথ্য লোড হচ্ছে…');
   try{
    const x=await cloud().rpc('play80_support_my_snapshot',{});if(!valid()||r!==rev)return;
    let lines=[];
    if(topic==='ডিপোজিট'||topic==='উইথড্র')lines=x.requests.filter(q=>q.request_kind===(topic==='ডিপোজিট'?'demo_credit':'demo_debit')).map(q=>num(q.amount)+' কয়েন · '+statusName(q.status)+'\n'+stamp(q.created_at)+'\nডেমো ট্রানজেকশন নম্বর: '+q.id);
    else if(topic==='রেফারেল'){const y=await cloud().rpc('play80_my_rewards',{});if(!valid()||r!==rev)return;lines=['আপনার রেফার কোড: '+(y?.referral_code||'পাওয়া যায়নি'),...x.referrals.map(q=>(q.username||'অজানা')+' · '+(q.awarded_at?num(q.bonus)+' কয়েন':'অপেক্ষমাণ')+' · '+stamp(q.registered_at))];if(y?.referral_code)btn('রেফার কোড কপি করুন',()=>{navigator.clipboard?.writeText(y.referral_code).then(()=>{if(valid()&&r===rev)box.textContent=lines.join('\n\n')+'\nকপি হয়েছে।';}).catch(()=>{});});}
    else if(topic==='টার্নওভার'){const t=await cloud().rpc('play80_my_turnover',{});if(!valid()||r!==rev)return;lines=['মোট বাকি: '+num(t.items.reduce((s,i)=>s+Math.max(0,Number(i.required)-Number(i.completed)),0)),'উইথড্রযোগ্য কয়েন: '+num(t.withdrawable_coins),...t.items.map(i=>i.source+': '+num(i.completed)+' / '+num(i.required))];}
    else if(topic==='বোনাস ও রিওয়ার্ড'){const y=await cloud().rpc('play80_my_rewards',{});if(!valid()||r!==rev)return;lines=['প্রথম ডেমো বোনাস: '+num(y.first_bonus_amount)+' কয়েন','অপেক্ষমাণ দৈনিক রিওয়ার্ড: '+num(y.pending_periods.length*50)+' কয়েন','পরবর্তী রিওয়ার্ড: '+stamp(y.next_at)];}
    else if(topic==='কয়েন ট্রান্সফার')lines=x.transfers.map(q=>num(q.delta)+' কয়েন · '+stamp(q.created_at)+'\nডেমো ট্রানজেকশন নম্বর: '+q.id);
    else if(topic==='অ্যাকাউন্ট')lines=['প্রোফাইল: '+(x.name||'—'),'ইউজারনেম: '+(x.username||'—')];
    else if(topic==='টুর্নামেন্ট')lines=x.tournaments.filter(t=>String(t.title).toLowerCase().includes(game.toLowerCase())).map(t=>t.title+' · '+statusName(t.status)+'\nফি: '+num(t.entry_fee)+' কয়েন\nশুরু: '+stamp(t.starts_at)+'\nশেষ: '+stamp(t.ends_at)+'\nপুরস্কারের শর্ত টুর্নামেন্ট পেজে দেখুন।');
    box.textContent=lines.length?lines.join('\n\n'):'সংশ্লিষ্ট বর্তমান রেকর্ড পাওয়া যায়নি।';
   }catch(_){if(valid()&&r===rev)box.textContent='সার্ভারের তথ্য এখন লোড হয়নি। আবার চেষ্টা করুন।';}
  }
  if(!valid())return;btn('সমাধান হয়েছে',()=>{reset();main();});btn('না, অভিযোগ করতে চাই',()=>{mode='issue';issueMenu();});
 }
 function fieldStep(){const fields=topics[topic].fields;if(step>=fields.length)return describe();base(topic+' · অভিযোগ',()=>{if(step>0){step--;fieldStep();}else issueMenu();});panel(fields[step]+' লিখুন।');const input=el('input');input.maxLength=70;input.autocomplete='off';input.value=values[step]||'';input.setAttribute('aria-label',fields[step]);content.append(input);btn('পরবর্তী',()=>{const v=input.value.trim();if(!v){input.focus();return;}values[step++]=v;save();fieldStep();});btn('জানা নেই',()=>{values[step++]='জানা নেই';save();fieldStep();});}
 function describe(){base(topic+' · বিস্তারিত',()=>{if(!topics[topic].fields.length){issueMenu();return;}step=topics[topic].fields.length-1;fieldStep();});panel('সমস্যাটি বিস্তারিত লিখুন। PIN, OTP, পাসওয়ার্ড বা বাস্তব পেমেন্টের তথ্য দেবেন না।');const area=el('textarea');area.maxLength=250;area.value=detail;area.setAttribute('aria-label','সমস্যার বিস্তারিত');area.oninput=()=>{detail=area.value;save();};content.append(area);const label=el('label','অ্যাপের স্ক্রিনশট (ঐচ্ছিক)');const input=el('input');input.type='file';input.accept='image/png,image/jpeg,image/webp';input.onchange=()=>{file=input.files?.[0]||null;};label.append(input);content.append(label);if(file)panel('নির্বাচিত ছবি: '+file.name);btn('অভিযোগ পর্যালোচনা করুন',()=>{detail=area.value.trim();if(!detail){area.focus();return;}save();review();});}
 function body(){return [game?'গেম: '+game:'','সমস্যা: '+issue,...topics[topic].fields.map((q,i)=>q+': '+(values[i]||'জানা নেই')),'বিস্তারিত: '+detail].filter(Boolean).join('\n');}
 async function picture(f){if(!f)return null;if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>8*1024*1024)throw Error('সর্বোচ্চ ৮ MB PNG/JPEG/WebP ছবি দিন।');const url=URL.createObjectURL(f);try{const img=new Image();img.src=url;await img.decode();if(img.naturalWidth*img.naturalHeight>30000000)throw Error('ছবির আকার বেশি।');const canvas=el('canvas'),k=Math.min(1,1100/Math.max(img.naturalWidth,img.naturalHeight));canvas.width=Math.max(1,Math.round(img.naturalWidth*k));canvas.height=Math.max(1,Math.round(img.naturalHeight*k));const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);const v=canvas.toDataURL('image/jpeg',.65);if(v.length>900000)throw Error('ছবিটি আরও ছোট করুন।');return v;}finally{URL.revokeObjectURL(url);}}
 function review(){base('অভিযোগ নিশ্চিত করুন',describe);panel(body());if(file)panel('স্ক্রিনশট: '+file.name);const err=el('p','');err.setAttribute('role','alert');content.append(err);const send=btn('Owner-এর কাছে অভিযোগ জমা দিন',async()=>{const payload=body();if(payload.length>750){err.textContent='অভিযোগ ৭৫০ অক্ষরের মধ্যে সংক্ষিপ্ত করুন।';return;}busy=true;send.disabled=true;err.textContent='পাঠানো হচ্ছে…';try{const image=await picture(file);if(!valid())return;const r=await cloud().rpc('play80_support_ticket_submit',{p_id:ticketId,p_topic:topic,p_details:payload,p_image:image});if(!valid())return;if(!r?.ok||r.id!==ticketId)throw Error('সার্ভার নিশ্চিত করেনি');clearDraft();const id=ticketId;reset();base('অভিযোগ গ্রহণ করা হয়েছে');panel('ধন্যবাদ। PLAY80 Management আপনার অভিযোগ যাচাই করে যত দ্রুত সম্ভব সমস্যাটি সমাধানের চেষ্টা করবে।\nTicket ID: '+id);document.getElementById('p8MyMessagesRefresh')?.click();document.getElementById('p8SupportListRefresh')?.click();}catch(e){if(valid())err.textContent='পাঠানো নিশ্চিত হয়নি: '+e.message+'। একই টিকেট পুনরায় চেষ্টা করুন।';}finally{busy=false;send.disabled=false;}});}
 function open(t){const u=user();if(d.open||!u?.id||!['player','dsr'].includes(u.app_metadata?.role||'player'))return;viewer=u.id;reset();d.showModal();if(t)selectTopic(t);else main();}
 d.addEventListener('cancel',e=>{if(busy){e.preventDefault();return;}save();});
 d.addEventListener('close',()=>{++rev;viewer=null;reset();});
 document.addEventListener('play80:screen-changed',()=>{if(d.open&&!valid())d.close();});
 function enhance(){
  const label=document.querySelector('label[for="cloudNote"]'),input=document.getElementById('cloudNote');
  if(label&&label.textContent!=='ডেমো ট্রানজেকশন নম্বর')label.textContent='ডেমো ট্রানজেকশন নম্বর';
  if(input&&input.placeholder!=='যেমন DEMO-TXN-1001')input.placeholder='যেমন DEMO-TXN-1001';
  const warning=document.querySelector('#play80DemoReferenceField small');if(warning&&warning.textContent!=='এখানে রেফার কোড বা বাস্তব পেমেন্টের তথ্য দেবেন না।')warning.textContent='এখানে রেফার কোড বা বাস্তব পেমেন্টের তথ্য দেবেন না।';
  for(const [id,target] of [['p8SupportSessions','p8GuideListLaunch'],['p8SupportThread','p8GuideChatLaunch']]){const root=document.getElementById(id);if(root&&!document.getElementById(target)){const b=el('button','স্বয়ংক্রিয় সহায়তা মেনু','p8-guided-launch');b.id=target;b.type='button';b.onclick=()=>open();root.firstElementChild?.after(b);}}
  const u=user();if(!u?.id)return;
  for(const card of document.querySelectorAll('#p8MyMessages .p8-chat-bubble,#p8OwnerInboxList .p8-chat-bubble')){
   const m=(card.querySelector('p')?.textContent||'').match(/^(?:\[স্ক্রিনশট সংযুক্ত\] )?PLAY80 SUPPORT TICKET #([0-9a-f-]{36})/i);
   if(!m||card.dataset.p8TicketBound)continue;card.dataset.p8TicketBound='1';card.classList.add('p8-ticket-card');const ctl=el('div',null,'p8-ticket-controls'),state=el('small','টিকেট স্ট্যাটাস লোড হচ্ছে…');ctl.append(state);card.append(ctl);
   const id=m[1],actor=u.id;let loading=false;const refresh=async(next=null)=>{if(loading||user()?.id!==actor)return;loading=true;try{const r=await cloud().rpc('play80_support_ticket_status',{p_id:id,p_status:next});if(card.isConnected&&user()?.id===actor)state.textContent='স্ট্যাটাস: '+statusName(r.status);}catch(_){if(card.isConnected)state.textContent='স্ট্যাটাস যাচাই করা যায়নি।';}finally{loading=false;}};
   if(['owner','admin'].includes(u.app_metadata?.role)){for(const [s,l] of [['reviewing','যাচাই চলছে'],['resolved','সমাধান হয়েছে']]){const b=el('button',l);b.type='button';b.onclick=()=>refresh(s);ctl.append(b);}}void refresh();
  }
 }
 document.addEventListener('click',e=>{const b=e.target?.closest?.('#p8MyMessages .p8-chat-options button');if(!b||d.open||!user()?.id)return;const t=({'ডিপোজিট':'ডিপোজিট','উইথড্রয়াল':'উইথড্র','অন্যান্য':'অন্যান্য'})[b.textContent.trim()];if(t){e.preventDefault();e.stopImmediatePropagation();open(t);}},true);
 enhance();if(typeof MutationObserver!=='undefined')new MutationObserver(enhance).observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();


/* Support read receipts — shared by Web/PWA and the existing signed Android module.
 * A receipt acknowledges only a matching incoming message, never another conversation.
 * Polls the authoritative RPC while the support screen is visible. */
(function(){
'use strict';
if(typeof window==='undefined'||typeof document==='undefined'||!document.createElement||typeof document.addEventListener!=='function'||!document.head)return;
if(window.Play80SupportReceiptsInstalled)return;
window.Play80SupportReceiptsInstalled=true;
const byId=id=>document.getElementById(id);
const visible=n=>!!(n&&n.isConnected&&!n.hidden&&n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden');
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const style=document.createElement('style');
style.textContent='.p8-message-receipt{display:block;text-align:right;margin-top:4px;font-size:10px;line-height:1.3;color:#ded0ef}.p8-message-receipt[data-state=seen]{color:#73d6ff}.p8-message-receipt[data-state=delivered]{color:#d7c7ee}.p8-support-unread-count{display:inline-block;font-size:11px;color:#ffe09b;font-weight:600}';
(document.head||document.documentElement).append(style);
function current(){
 const cloud=window.Play80Cloud,u=cloud?.user?.();
 if(!u?.id||typeof cloud.rpc!=='function'||document.hidden)return null;
 const screen=document.body?.dataset.play80Screen;
 const staff=['owner','admin'].includes(u.app_metadata?.role);
 if(staff){
  const panel=byId('cloudStaffTab-inbox'),log=byId('p8OwnerChatLog');
  if(screen!=='remote-owner'||!visible(panel)||!visible(log))return null;
  const id=[...panel.querySelectorAll('.p8-support-thread-head small')].map(n=>n.textContent.trim()).find(s=>uuid.test(s));
  return id?{cloud,actor:u.id,target:id,staff,log,panel}:null;
 }
 const panel=byId('p8SupportThread'),sessions=byId('p8SupportSessions'),log=byId('p8MyMessages');
 if(screen!=='account'||byId('cloudSignedIn')?.dataset.section!=='support'||(!visible(panel)&&!visible(sessions)))return null;
 return {cloud,actor:u.id,target:null,staff,log,panel,sessions};
}
function same(a,b){return b&&a.actor===b.actor&&a.target===b.target&&a.log===b.log&&a.panel===b.panel;}
function match(log,rows,staff){
 const nodes=[...log.querySelectorAll('.p8-chat-bubble')];
 const byMessageId=new Map(rows.map(r=>[r.id,r]));
 if(nodes.length&&nodes.every(n=>uuid.test(n.dataset.p8MessageId||''))){
  return nodes.flatMap(n=>{const r=byMessageId.get(n.dataset.p8MessageId);return r?[[n,r]]:[];});
 }
 // Older Android shells lack IDs. Match the complete ordered suffix, including
 // server timestamp, body and direction. Do not guess when the DOM differs.
 if(nodes.length<rows.length)return [];
 const tail=nodes.slice(nodes.length-rows.length);
 if(!rows.length)return [];
 const pairs=tail.map((n,i)=>[n,rows[i]]);
 if(pairs.some(([n,r])=>n.querySelector('p')?.textContent!==r.body||
  n.classList.contains('p8-chat-outgoing')!==(r.sender_role===(staff?'owner':'player'))||
  !n.querySelector('small')?.textContent.endsWith(new Date(r.created_at).toLocaleString())))return [];
 return pairs;
}
function inViewport(n,log){
 if(!visible(n)||!visible(log)||!visible(log.closest('.p8-chat-log')||log))return false;
 const a=n.getBoundingClientRect(),b=log.getBoundingClientRect();
 return a.bottom>Math.max(0,b.top)&&a.top<Math.min(innerHeight,b.bottom)&&a.right>Math.max(0,b.left)&&a.left<Math.min(innerWidth,b.right);
}
function render(n,r){
 let el=n.querySelector('.p8-message-receipt');
 const state=r.seen_at?'seen':r.delivered_at?'delivered':'sent';
 const label=state==='seen'?'✓✓ Seen':state==='delivered'?'✓✓ Delivered':'✓ Sent';
 const stamp=r.seen_at?new Date(r.seen_at).toLocaleString():'';
 if(!el){el=document.createElement('small');el.className='p8-message-receipt';n.append(el);}
 if(el.dataset.state!==state)el.dataset.state=state;
 if(el.textContent!==label+(stamp?' · '+stamp:''))el.textContent=label+(stamp?' · '+stamp:'');
}
function unread(view,rows){
 if(view.staff||!visible(view.sessions))return;
 const card=byId('p8SupportSessionList')?.querySelector('.p8-thread-preview');if(!card)return;
 const count=rows.filter(r=>r.sender_role==='owner'&&!r.seen_at).length;
 let node=card.querySelector('.p8-support-unread-count');
 if(!count){node?.remove();return;}
 if(!node){node=document.createElement('small');node.className='p8-support-unread-count';card.append(node);}
 const label=count+' Unread';if(node.textContent!==label)node.textContent=label;
}
let busy=false;
async function refresh(){
 const view=current();if(!view||busy)return;busy=true;
 try{
  const args={p_user:view.target,p_delivered:[],p_seen:[]};
  let rows=await view.cloud.rpc('play80_support_receipts',args);
  if(!same(view,current())||!Array.isArray(rows))return;
  const incoming=view.staff?'player':'owner',outgoing=view.staff?'owner':'player';
  let pairs=visible(view.panel)&&visible(view.log)?match(view.log,rows,view.staff):[];
  args.p_delivered=rows.filter(r=>r.sender_role===incoming&&!r.delivered_at).map(r=>r.id);
  args.p_seen=pairs.filter(([n,r])=>r.sender_role===incoming&&!r.seen_at&&inViewport(n,view.log)).map(([,r])=>r.id);
  if(args.p_delivered.length||args.p_seen.length){
   if(!same(view,current()))return;
   rows=await view.cloud.rpc('play80_support_receipts',args);
   if(!same(view,current())||!Array.isArray(rows))return;
  }
  pairs=visible(view.panel)&&visible(view.log)?match(view.log,rows,view.staff):[];
  for(const [n,r] of pairs)if(r.sender_role===outgoing)render(n,r);
  unread(view,rows);
 }catch(_){/* Never display a fabricated receipt when the RPC is unavailable. */}
 finally{busy=false;}
}
setInterval(refresh,4000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refresh();});
document.addEventListener('play80:screen-changed',()=>void refresh());
void refresh();
})();
