/* PLAY80: premium game art & mandatory game-entry rules screen */
(()=>{
'use strict';
const rules={"2048":["2048 Practice","2048","Swipe to merge equal tiles into larger numbers. Only server-verified tournament results qualify for tournament rewards."],"wheel":["Spin Time","wheel","Choose a coin amount during the six-second betting window. The wheel spins automatically when betting closes. The server settles after the spin. A round without a bet costs nothing."],"dice":["Avatar Dice","dice","Place stakes on the three available options during the six-second countdown. DOWN covers totals 2–6, SEVEN covers 7, and UP covers 8–12. A winning DOWN or UP stake returns 1.80× with only one side bet, or 1.70× when both sides are bet. Seven returns 5× on its own stake. Only the positive net result across all stakes advances turnover. Each player's block of 100 completed rounds contains exactly fifteen results of 7 in randomized order. This applies from the first round."],"flight":["Sky Flight","flight","A stake placed during the countdown is deducted from the wallet. Cash out before the crash to receive the server-calculated return. Both automatic switches are off on each visit. Auto Cash Out defaults to 1.15× and accepts 1.15× through 21.00×. Each shuffled 100-round block has 35 crashes below 1.00×, seven at 1.01–1.14×, 15 at 1.16–1.49×, 33 at 1.50–1.99× and ten at 2.01–21.00×. The server fixes cash-out before the crash and posts the payout after the flight ends."],"ludo":["Color Ludo","ludo","Choose 2, 3 or 4 local players, teams or AI. Roll dice and move tokens according to the game rules. Remote live turns are not enabled."],"chess":["Chess","chess","You play White and the computer plays Black. White moves first. Standard check, checkmate, castling, en passant and promotion rules apply. Free chess does not deduct coins."],"crazyshow":["Crazy Wheel Show","crazyshow","Choose a chip and select an option during the six-second countdown. Accepted stakes are deducted from the wallet. Matching results return coins according to the displayed multiplier."],"bubble":["Bubble Shooter","carnival","Tap a column to shoot the next bubble. Groups of three or more matching bubbles disappear. Practice only; no tournament prize."],"block":["Block Puzzle","2048","Select one shape and place it in open cells. Fill complete rows or columns to clear them. Practice only; no tournament prize."],"memory":["Memory Challenge","scratch","Flip cards to find matching pairs. Tournament rewards require a server-verified finished match."],"carnival":["Carnival Wheel","carnival","The wheel has a 20% chance of landing on a multiplier and an 80% chance of landing on chocolate. Of the ten sectors, two show 5×, three show 2× and five show chocolate. Chocolate returns zero."],"cups":["Cup Shuffle","cups","Each round starts with five cups. The first three paid rounds are losses. If you choose the cup with the ball during those rounds, a final visible swap moves it away before reveal. Later correct guesses return 1.8× including the stake."],"apples":["Apple Tree","apples","Your first three rounds are losses. After that, each row contains one apple and two fires. Find an apple to cash out or choose the next row. The multipliers are 1.30×, 1.70×, 2.30×, 3.20×, 5.50× and 10×. Fire loses the stake."],"slots":["Fruit Slots","slots","After the first three losses, each player's randomized block of 100 spins contains 19 ordinary wins and one 777 jackpot. A pair returns 1.5×, an ordinary triple returns 6×, and 777 returns 10×, including the stake."],"roulette":["Roulette","roulette","Choose numbers from 0 to 36 during the betting window. The first three staked rounds land on an unselected number. Leave at least one number available. In later rounds a matching stake returns 36× including the original stake."],"blackjack":["Blackjack","blackjack","The first three paid hands are losses: the dealer opens with 21 and wins ties during those hands. Later cards are not dealt with the same neutral distribution as standard blackjack. In each player's randomized block of 100 rounds, the player starts with the stronger hand in 10 rounds and the dealer in 90. This is not the win rate. Select Hit to draw or Stand to stop; the dealer draws below 17."],"plinko":["Plinko","plinko","Choose a virtual coin stake and drop the ball. The server chooses one of fifteen landing slots. The displayed multiplier determines the total coin return. A 1× outcome returns the original stake and 0× loses it."],"mines":["Mines","mines","There are five rows of five tiles. The first three rounds are losses. After that, each row independently has one safe tile among five. Collect after a safe choice or continue. Rows one through five return 1.30×, 1.70×, 2.30×, 3.20× and 5.00× respectively."],"keno":["Keno","keno","Choose four numbers from 1 to 20. In six draws, matching 0, 1, 2, 3 or 4 numbers returns 0×, 0.5×, 1.5×, 4× or 10× respectively. Fractional coins are rounded down."],"scratch":["Scratch Cards","scratch","Reveal all 25 cells. The first three tickets contain bombs and lose. Subsequent shuffled blocks have 20 winning tickets out of 100. One row of five matching fruits wins the displayed 1.30×, 1.70×, 2.30×, 3.20× or 5.00× total return. All other tickets return zero."]};
Object.assign(rules,{
 temple:['Temple Trail','2048','Switch lanes and jump to stay on the trail. Avoid hazards and collect available tokens before the run ends.'],
 candy:['Candy Match','block','Swap adjacent pieces to match three or more of the same color. Complete the displayed targets within the move limit.'],
 subway:['Metro Dash','2048','Switch lanes and jump to avoid obstacles and trains. Collect tokens along the route.'],
 coinrun:['Coin Quest','2048','Move and jump through the route to collect game tokens and avoid hazards.'],
});
const gameDetails={
 wheel:['Predict a paid wheel landing by placing one stake during the countdown.','In each randomly ordered block of 100 staked spins, 60 are Bomb, 35 return 1×, and five return 5×. Bomb returns zero. 1× returns the stake.','The server accepts one stake per round. The wheel also runs in rounds without a stake.'],
 dice:['Predict the total of the two dice.','Fifteen of each 100 rounds total seven. Remaining rounds use non-seven combinations. Winning UP and DOWN returns include the stake; fractional coins round down.','Predicting both sides costs both stakes. Only positive net winnings advance turnover.'],
 flight:['Cash out at an available multiplier before the crash.','When cash-out is accepted, the server fixes your multiplier. A crash at the selected Auto Cash Out multiplier is a loss unless a prior cash-out was accepted.','The two automatic switches can be used independently. Only accepted stakes affect the wallet.'],
 crazyshow:['Match the wheel segment, optionally with a drawn boost.','Base segment weights per 100 independent draws are 51 for 1, 30 for 2, 10 for 5, five for 10, and one each for Coin Flip, Pachinko, Gem Draw and Credit Time. The independent boost can be 1×, 2×, 3× or 5×.','Only the matching option pays. The quote shown for a selected option is the total return for that option.'],
 carnival:['Land on a prize segment.','The first three plays return zero. Each following randomized block of 100 has 20 paying spins. Among the five prize sectors, two pay 5× and three pay 2×. Other results pay zero.','The numerical and chocolate sectors have different outcome weights.'],
 cups:['Track the ball through the cup swaps.','Correct choices return 1.80× and incorrect choices return zero. After the first three rounds, a blind guess has a 20% chance with five cups. Following the movement can change your success rate.','The ball follows its cup. Wait until the shuffle ends before choosing.'],
 apples:['Find safe apples and decide when to collect.','After the first three losing rounds, each row has one randomly selected safe cell out of three. Continuing puts the whole current return at risk.','Collecting ends the round. A fire ends it with zero return.'],
 slots:['Match symbols across the three reels.','The first three plays return zero. After that, nineteen ordinary wins and one jackpot occur in each randomized block of 100 spins. The other 80 have no payout.','A pair, an ordinary triple and 777 have different payout amounts.'],
 roulette:['Predict the winning number.','After the first three staked rounds, the server selects from all 37 pockets uniformly. A single straight-up number then has a 1-in-37 chance and returns 36× when it matches.','A different number loses the wager.'],
 blackjack:['Finish closer to 21 than the dealer without going over.','The opening-hand distribution is described above. Actual win probability depends on the subsequent cards and player choices.','The server deals and evaluates the cards. An opening-hand statistic is not a guarantee of a payout.'],
 plinko:['Drop a ball and land in a paying slot.','A payback at 1× is a returned stake. Profit outcomes are 2× and 5×, totaling 25 of each 100 staked plays.','The server picks the slot. The animation shows that same landing.'],
 mines:['Open safe tiles or collect before uncovering a mine.','After the first three losses, a blind choice has one safe option out of five in each row. Collecting after a safe row returns the multiplier shown for that row.','The fifth row pays at most 5×.'],
 keno:['Match your four selected numbers to the six drawn numbers.','The first three tickets match zero numbers. After that, each randomized block of 100 contains 20 profit outcomes with two or more matches. Other outcomes have zero or one match. Six distinct numbers are drawn. A 0.5× return is a partial loss.','Select exactly four unique numbers before drawing.'],
 scratch:['Reveal the entire ticket to find a matching row.','After the first three losing tickets, each shuffled block of 100 contains 20 winning tickets. A winning ticket pays one row multiplier, at most 5×.','Reveal all 25 cells to settle. Each row pays only if all five symbols match.'],
 ludo:['Move all of your tokens home.','The dice determine available moves. Player strategy and captures affect the result.','Follow the chosen local match rules.'],
 chess:['Checkmate the opposing king.','Chess is a strategy game with no random payout multiplier.','Moves that leave your own king in check are illegal.'],
 '2048':['Merge tiles and build your score.','Matching tiles merge when moved together. There is no betting return in practice.','Move in any of four directions until no legal move remains.'],
 block:['Clear rows and columns by fitting the offered blocks.','The score depends on placement and clears. There is no betting return in practice.','A placed piece must fit completely in empty cells.'],
 bubble:['Clear bubbles by matching colors.','The score depends on cleared bubbles. There is no betting return in practice.','Aim before shooting. Matches require a connected group of at least three of the same color.'],
 memory:['Find all matching card pairs.','Accuracy and completion determine the score. There is no practice-game multiplier.','Only verified competitions can award tournament rewards.'],
 temple:['Run as far as possible while surviving the trail.','Distance, obstacles and tokens affect the score. There are no virtual-wallet odds or payout multipliers in practice.','A tournament score requires a server-verified replay.'],
 candy:['Meet each level objective before running out of moves.','Matches clear pieces and affect score and targets. There is no practice bet or payout.','A swap must produce a valid match. Only verified scores count where online scoring is available.'],
 subway:['Survive the route and collect tokens.','Score comes from the run, rather than a random virtual-coin payout.','A browser practice run does not credit the wallet. Ranked submission requires verification.'],
 coinrun:['Collect as many tokens as possible and complete the run.','Tokens belong to the run. There is no chance-based payout in practice.','Online scoring requires a complete server-verified run.'],

};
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
const detail=gameDetails[game];
if(detail){txt(b,'h3','Game Objective');txt(b,'p',detail[0]);}
txt(b,'h3','How to Play');txt(b,'p',r[2]);
if(detail){txt(b,'h3','Payout, Odds and Mechanics');txt(b,'p',detail[1]);txt(b,'h3','Important Restrictions');txt(b,'p',detail[2]);}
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