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
