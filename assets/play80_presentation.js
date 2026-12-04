/* Signed presentation-only module. No authentication, wallet or game-result logic. */
(function(){
'use strict';
const presentation=Object.freeze({
  menuUpdateLabel:'গেম আপডেট',
  updateReadyLabel:'নতুন আপডেট প্রস্তুত',
  accent:'#e5c57b'
});
window.Play80Presentation=presentation;
document.documentElement.style.setProperty('--p8-remote-accent',presentation.accent);
})();
