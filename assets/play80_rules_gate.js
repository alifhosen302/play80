/* PLAY80: premium game art & mandatory game-entry rules screen */
(()=>{
'use strict';
const rules={"2048":["2048 Practice","2048","Swipe to merge equal tiles into larger numbers. Only server-verified tournament results qualify for tournament rewards."],"wheel":["Spin Time","wheel","Choose a coin stake and spin the wheel. The displayed sectors determine the virtual reward."],"dice":["Avatar Dice","dice","Place stakes on the three available options during the six-second countdown. DOWN covers totals 2–6, SEVEN covers 7, and UP covers 8–12. A winning DOWN or UP stake returns 1.80× with only one side bet, or 1.70× when both sides are bet. Seven returns 5× on its own stake. Only the positive net result across all stakes advances turnover. Each player's block of 100 completed rounds contains exactly fifteen results of 7 in randomized order. This applies from the first round."],"flight":["Sky Flight","flight","A stake placed during the countdown is deducted from the wallet. Cash out before the crash to receive the server-calculated return. Both automatic switches are off on each visit. Auto Cash Out defaults to 1.15× and accepts 1.15× through 21.00×. Each shuffled 100-round block has 35 crashes below 1.00×, seven at 1.01–1.14×, 15 at 1.16–1.49×, 33 at 1.50–1.99× and ten at 2.01–21.00×. The server fixes cash-out before the crash and posts the payout after the flight ends."],"ludo":["Color Ludo","ludo","Choose 2, 3 or 4 local players, teams or AI. Roll dice and move tokens according to the game rules. Remote live turns are not enabled."],"chess":["Chess","chess","You play White and the computer plays Black. White moves first. Standard check, checkmate, castling, en passant and promotion rules apply. Free chess does not deduct coins."],"crazyshow":["Crazy Wheel Show","crazyshow","Choose a chip and select an option during the six-second countdown. Accepted stakes are deducted from the wallet. Matching results return coins according to the displayed multiplier."],"bubble":["Bubble Shooter","carnival","Tap a column to shoot the next bubble. Groups of three or more matching bubbles disappear. Practice only; no tournament prize."],"block":["Block Puzzle","2048","Select one shape and place it in open cells. Fill complete rows or columns to clear them. Practice only; no tournament prize."],"memory":["Memory Challenge","scratch","Flip cards to find matching pairs. Tournament rewards require a server-verified finished match."],"carnival":["Carnival Wheel","carnival","The wheel has a 20% chance of landing on a multiplier and an 80% chance of landing on chocolate. Of the ten sectors, two show 5×, three show 2× and five show chocolate. Chocolate returns zero."],"cups":["Cup Shuffle","cups","Each round starts with five cups. Follow the red ball and choose the cup containing it. A correct choice returns 1.8× the stake, including the original stake."],"apples":["Apple Tree","apples","Your first three rounds are losses. After that, each row contains one apple and two fires. Find an apple to cash out or choose the next row. The multipliers are 1.30×, 1.70×, 2.30×, 3.20×, 5.50× and 10×. Fire loses the stake."],"slots":["Fruit Slots","slots","Each player's randomized block of 100 spins contains 19 ordinary wins and one 777 jackpot. A pair returns 1.5×, an ordinary triple returns 6×, and 777 returns 10×, including the stake."],"roulette":["Roulette","roulette","Choose a number from 0 to 36. A matching result returns 36× the stake, including the original stake. Any other result loses the stake."],"blackjack":["Blackjack","blackjack","Cards are not dealt with the same neutral distribution as standard blackjack. In each player's randomized block of 100 rounds, the player starts with the stronger hand in 10 rounds and the dealer in 90. This is not the win rate. Select Hit to draw or Stand to stop; the dealer draws below 17."],"plinko":["Plinko","plinko","Choose a virtual coin stake and drop the ball. The server chooses one of fifteen landing slots. The displayed multiplier determines the total coin return. A 1× outcome returns the original stake and 0× loses it."],"mines":["Mines","mines","There are five rows of five tiles. The first three rounds are losses. After that, each row independently has one safe tile among five. Collect after a safe choice or continue. Rows one through five return 1.30×, 1.70×, 2.30×, 3.20× and 5.00× respectively."],"keno":["Keno","keno","Choose four numbers from 1 to 20. In six draws, matching 0, 1, 2, 3 or 4 numbers returns 0×, 0.5×, 1.5×, 4× or 10× respectively. Fractional coins are rounded down."],"scratch":["Scratch Cards","scratch","Reveal all 25 cells. The first three tickets contain bombs and lose. Subsequent shuffled blocks have 20 winning tickets out of 100. One row of five matching fruits wins the displayed 1.30×, 1.70×, 2.30×, 3.20× or 5.00× total return. All other tickets return zero."]};
const atlas={wheel:[0,0],dice:[1,0],flight:[2,0],ludo:[3,0],chess:[0,1],carnival:[1,1],cups:[2,1],apples:[3,1],slots:[0,2],roulette:[1,2],blackjack:[2,2],plinko:[3,2],mines:[0,3],keno:[1,3],scratch:[2,3],'2048':[3,3]};
const style=document.createElement('style');
style.textContent=[
".p8PremiumIcon{display:block;width:min(95%,112px);aspect-ratio:1;background:url('play80_premium_game_icons_atlas.webp') no-repeat;background-size:400% 400%;border-radius:18%;box-shadow:0 5px 24px #0009}",
".gameCard .art:has(.p8PremiumIcon){display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#6340a2,#16132c 80%)!important;padding:6px!important;overflow:hidden}",
".gameCard:has(.p8PremiumIcon){border-color:#a18ad7;box-shadow:0 8px 24px #0807198c}",
"#p8RulesOverlay{position:fixed;inset:0;z-index:100000;display:none;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;background:#08091cf5;color:#fff}",
"#p8RulesOverlay.open{display:flex}",
"#p8RulesSheet{display:flex;flex-direction:column;width:100%;max-width:590px;max-height:96%;overflow:hidden;border:1px solid #ae86ef;border-radius:20px;background:linear-gradient(145deg,#302046,#10172c)}",
"#p8RulesHead{display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid #8b68ba75}",
"#p8RulesHead .p8PremiumIcon{width:66px;flex:none}",
"#p8RulesHead h2{margin:0 0 4px;font-size:21px}",
"#p8RulesBody{overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;min-height:0;flex:1;padding:18px 20px 36px;line-height:1.75;font-size:14px}",
"#p8RulesBody h3{font-size:16px;color:#ffe3a2;margin:16px 0 7px}",
"#p8RulesBody li{padding:5px 0}",
"#p8RulesFoot{display:flex;gap:10px;flex:none;padding:13px 15px;border-top:1px solid #8b68ba75;background:#141730}",
"#p8RulesFoot button{flex:1;min-width:0;min-height:46px;border:1px solid #9071cc;border-radius:12px;background:#282141;color:#fff;font-weight:800}",
"#p8RulesAccept{background:linear-gradient(120deg,#ac62fa,#6845d6)!important}",
".p8RulesNotice{border-radius:10px;border:1px solid #9d78c8;padding:11px;background:#372749}",
"#screen-2048 .play80Surface>p,#screen-chess .play80Promo>p,#screen-chess .play80Surface>p.p8ChessNotice{display:none!important}"
].join('\n');
document.head.append(style);
function icon(name){const p=atlas[name];if(!p&&name!=='crazyshow')return null;const x=document.createElement('span');x.className='p8PremiumIcon';x.setAttribute('aria-hidden','true');if(name==='crazyshow'){x.style.backgroundImage="url('play80_crazyshow_premium.svg')";x.style.backgroundSize='100% 100%';x.style.backgroundPosition='center';}else{x.style.backgroundPosition=(p[0]*100/3)+'% '+(p[1]*100/3)+'%';}return x;}
const translated=value=>window.Play80UILayout?.translate(value)||value;
function txt(parent,tag,value){const x=document.createElement(tag);x.textContent=translated(value);parent.append(x);return x;}
const overlay=document.createElement('div');overlay.id='p8RulesOverlay';overlay.lang='en';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','p8RulesTitle');
overlay.innerHTML='<div id="p8RulesSheet"><header id="p8RulesHead"><div id="p8RulesIcon"></div><div><h2 id="p8RulesTitle">Game Rules</h2><small>PLAY80 · BEFORE YOU PLAY</small></div></header><div id="p8RulesBody" tabindex="0"></div><footer id="p8RulesFoot"><button type="button" id="p8RulesBack">BACK</button><button type="button" id="p8RulesAccept">OK, PLAY</button></footer></div>';
document.body.append(overlay);
if(window.Play80UILayout){overlay.lang=window.Play80UILayout.language;for(const node of [overlay.querySelector('#p8RulesHead small'),overlay.querySelector('#p8RulesBack'),overlay.querySelector('#p8RulesAccept')])if(node)node.textContent=translated(node.textContent);}
let pending=null,ignore=false,priorFocus=null;
function close(){overlay.classList.remove('open');document.body.style.removeProperty('overflow');pending=null;priorFocus?.focus?.();priorFocus=null;}
function show(game,target){
const r=rules[game];if(!r)return;pending=target;priorFocus=document.activeElement;
document.getElementById('p8RulesTitle').textContent=translated(r[0]);
const image=document.getElementById('p8RulesIcon');image.replaceChildren();const a=icon(r[1]);if(a)image.append(a);
const b=document.getElementById('p8RulesBody');b.replaceChildren();
txt(b,'h3','How to Play');txt(b,'p',r[2]);
if(game==='plinko'){txt(b,'h3','Payout and Odds');txt(b,'p','Each shuffled block of 100 plays has 55 losses (0×), 20 stake returns (1×), 20 results paying 2× and five paying 5×. The board has four slots each for 0×, 1× and 2×, and three for 5×.');}
txt(b,'h3','Before You Start');
const ul=txt(b,'ul','');
if(['mines','blackjack','scratch'].includes(game))txt(ul,'li','The server deducts the selected coins once when a round starts and credits any return. These coins have no cash value.');
else if(!['cups','apples','dice','flight','wheel','ludo','chess','carnival','slots','roulette','plinko','keno'].includes(game))txt(ul,'li','Practice points are separate from the authenticated wallet; only a server-verified result can change that wallet or turnover.');
txt(ul,'li','Review the game rules before starting.');
txt(ul,'li','Live results and important error messages appear during gameplay.');
const note=txt(b,'p','Virtual coins have no cash value. Review the rules before continuing.');note.className='p8RulesNotice';
b.scrollTop=0;overlay.classList.add('open');document.body.style.overflow='hidden';document.getElementById('p8RulesAccept').focus();
}
document.getElementById('p8RulesBack').addEventListener('click',close);
document.getElementById('p8RulesAccept').addEventListener('click',()=>{const el=pending;if(!el)return;close();ignore=true;try{el.click();}finally{ignore=false;}});
document.addEventListener('keydown',e=>{if(overlay.classList.contains('open')&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}},true);
document.addEventListener('click',e=>{
if(ignore||overlay.classList.contains('open'))return;
const el=e.target.closest('[data-arcade],[data-open],[data-arena-info],#p8OpenChess,#p8OpenBotLudo,#p8OpenFreeChess,#localLudoBtn,#tourPlay,#p8TourPractice');
if(!el)return;
const game=['p8OpenChess','p8OpenFreeChess'].includes(el.id)?'chess':el.id==='tourPlay'?'memory':el.id==='p8TourPractice'?(window.Play80TournamentMenu?.selected?.()||'2048'):['localLudoBtn','p8OpenBotLudo'].includes(el.id)?'ludo':el.dataset.arenaInfo||el.dataset.arcade||el.dataset.open;
if(!Object.prototype.hasOwnProperty.call(rules,game))return;
e.preventDefault();e.stopImmediatePropagation();show(game,el);
},true);
function decorate(){
document.querySelectorAll('.gameTile .gameCard').forEach(card=>{
const game=card.dataset.arcade||card.dataset.open,art=card.querySelector('.art');
if(!rules[game]||!art||art.querySelector('.p8PremiumIcon'))return;
const a=icon(rules[game][1]);if(a){art.replaceChildren(a);art.setAttribute('aria-label',rules[game][0]+' premium icon');}
});
}
decorate();new MutationObserver(decorate).observe(document.body,{childList:true,subtree:true});
window.PLAY80RulesGate=Object.freeze({games:Object.keys(rules),isOpen:()=>overlay.classList.contains('open')});
})();