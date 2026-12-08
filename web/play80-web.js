(()=> {
  'use strict';
  if(location.protocol!=='https:'&&location.hostname!=='localhost')return;
  if('serviceWorker' in navigator)navigator.serviceWorker.register('./service-worker.js',{updateViaCache:'none'}).catch(()=>{});
  // Website only: show the official Android download on every full page visit. Dismiss only this page.
  // Stable release asset is replaced only after the signed APK release gates pass.
  const apkUrl='https://github.com/alifhosen302/play80/releases/download/qa-v5.2-unified-login-20261125/PLAY80.apk';
  {
    const banner=document.createElement('aside');banner.setAttribute('aria-label','PLAY80 Android app');
    banner.style.cssText='position:fixed;top:max(4px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:10020;display:flex;align-items:center;gap:10px;width:max-content;max-width:calc(100% - 12px);padding:6px 10px;background:#28163f;color:#fff;border:1px solid #d8b45b;border-radius:12px;box-shadow:0 3px 15px #0008';
    const logo=document.createElement('img');logo.src='./play80-icon-192.png';logo.alt='';logo.width=32;logo.height=32;
    const title=document.createElement('strong');title.textContent='PLAY80';
    const link=document.createElement('a');link.href=apkUrl;link.textContent='Install';link.style.cssText='padding:6px 10px;border-radius:8px;background:#ffdf86;color:#28163f;font-weight:750';
    const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','Close install banner');
    close.onclick=()=>{banner.remove();};
    banner.id='p8WebInstallBanner';
    banner.style.setProperty('display','flex','important');
    const style=document.createElement('style');
    style.textContent='body.p8-auth-locked.p8-guest-preview > #p8WebInstallBanner{display:flex!important;top:max(4px,env(safe-area-inset-top))!important;}body.p8-auth-locked.p8-guest-preview:has(> #p8WebInstallBanner) #p8GuestLobby{padding-top:54px;}body.p8-auth-locked.p8-guest-preview:has(> #p8WebInstallBanner) .p8GuestHeader{top:54px;}';
    document.head.append(style);
    banner.append(logo,title,link,close);document.body.append(banner);
  }
})();
