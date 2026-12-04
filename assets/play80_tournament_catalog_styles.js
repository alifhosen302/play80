/* Signed presentation-only styles; no changes to account or tournament state. */
(function(){
'use strict';
const anchor=document.currentScript;
if(!anchor||!anchor.parentNode)return;
const style=document.createElement('style');
style.textContent=".p8TourGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;padding:4px 0 26px}\n.p8TourCard{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;min-width:0;min-height:190px;padding:13px 8px;background:linear-gradient(150deg,#332258,#141a37);border:1px solid #ac85f4;border-radius:19px;color:#fff;box-shadow:0 7px 21px #0005;cursor:pointer}\n.p8TourCard strong{font-size:16px;text-align:center}\n.p8TourCard small{font-size:11px;color:#ecd69b}\n.p8TourLogo{object-fit:contain;display:grid;place-items:center;width:112px;height:112px;max-width:95%;aspect-ratio:1/1;border-radius:22px;background:radial-gradient(circle at 30% 20%,#a565eb,#4c287a 58%,#181731);font-size:61px;text-shadow:0 4px 7px #0009;box-shadow:inset 0 0 0 2px #dbac68,0 5px 15px #000a}\n";
anchor.parentNode.insertBefore(style,anchor);
})();
