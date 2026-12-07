(()=> {
  'use strict';
  if(location.protocol!=='https:'&&location.hostname!=='localhost')return;
  if('serviceWorker' in navigator)navigator.serviceWorker.register('./service-worker.js',{updateViaCache:'none'}).catch(()=>{});
  if(!/Android/i.test(navigator.userAgent)||sessionStorage.getItem('play80.install.dismissed'))return;
  const pagesHost = location.hostname === 'play80.pages.dev' || location.hostname.endsWith('.play80.pages.dev');
  // GitHub Actions updates this manifest only after verifying the published APK.
  const apkManifest = pagesHost ? 'https://alifhosen302.github.io/play80/play80-apk.json' : './play80-apk.json';
  fetch(apkManifest,{cache:'no-store',credentials:pagesHost?'omit':'same-origin'}).then(r=>r.ok?r.json():null).then(apk=>{
    if(!apk||!/^https:\/\/github\.com\/alifhosen302\/play80\/releases\/download\/[a-z0-9._-]+\/PLAY80\.apk$/i.test(apk.url)||!/^([a-f0-9]{64})$/.test(apk.sha256))return;
    const banner=document.createElement('aside');banner.setAttribute('aria-label','PLAY80 Android app');
    banner.style.cssText='position:fixed;top:max(4px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:10020;display:flex;align-items:center;gap:10px;width:max-content;max-width:calc(100% - 12px);padding:6px 10px;background:#28163f;color:#fff;border:1px solid #d8b45b;border-radius:12px;box-shadow:0 3px 15px #0008';
    const logo=document.createElement('img');logo.src='./play80-icon-192.png';logo.alt='';logo.width=32;logo.height=32;
    const title=document.createElement('strong');title.textContent='PLAY80';
    const link=document.createElement('a');link.href=apk.url;link.textContent='Install';link.style.cssText='padding:6px 10px;border-radius:8px;background:#ffdf86;color:#28163f;font-weight:750';
    const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','Close install banner');
    close.onclick=()=>{sessionStorage.setItem('play80.install.dismissed','1');banner.remove();};
    banner.append(logo,title,link,close);document.body.append(banner);
  }).catch(()=>{});
})();
