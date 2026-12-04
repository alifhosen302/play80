/* Signed presentation-only styles; no changes to account or tournament state. */
(function(){
'use strict';
const anchor=document.currentScript;
if(!anchor||!anchor.parentNode)return;
const style=document.createElement('style');
style.textContent=".p8-menu-heading{display:flex;align-items:center;justify-content:space-between;gap:8px}\n.p8-menu-heading small{color:#c8c1df;white-space:nowrap}\n#p8MenuQuick{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0 19px}\n#p8MenuQuick .action{position:relative;display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:6px 9px;border:1px solid #75619d;border-radius:12px;background:#38295a;color:#fff;font-size:13px}\n#p8MenuQuick .action:first-child{background:#174646;border-color:#507e84}\n#p8MenuItems{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:0}\n#p8MenuItems .action{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:7px;min-height:83px;padding:7px 3px;border:1px solid #3b3854;border-radius:12px;background:#191c31;text-align:center;font-size:12px;line-height:1.25;overflow-wrap:anywhere}\n#p8MenuItems .p8-menu-label{max-width:100%}\n.p8-menu-icon{display:grid;place-items:center;background:#342951;border-radius:13px;width:36px;height:36px;font-size:18px;flex:none}\n#p8MenuQuick .p8-menu-icon{width:29px;height:29px;border-radius:9px;background:#ffffff20}\n.p8-menu-caption{font-size:15px;color:#e2d8f4;margin:0 0 9px}\n";
anchor.parentNode.insertBefore(style,anchor);
})();
