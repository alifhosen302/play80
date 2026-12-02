'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('assets/index.html','utf8');
const arena=fs.readFileSync('assets/play80_bet_arena.js','utf8');
const chess=fs.readFileSync('assets/play80_chess.js','utf8');
const tournament=fs.readFileSync('assets/play80_tournament_menu.js','utf8');
const tourOnline=fs.readFileSync('assets/play80_tournament.js','utf8');
for(const key of ['bubble','block','memory','2048']){
  assert(html.includes('data-tour-choice="'+key+'"'),key+' tournament card missing');
}
for(const path of ['assets/tournament_bubble_premium.svg','assets/tournament_block_premium.svg','assets/tournament_memory_premium.svg','assets/tournament_puzzle_premium.svg']){
  assert(fs.statSync(path).size>500,path+' premium logo missing');
  assert(fs.readFileSync(path,'utf8').includes('<svg'),path+' invalid SVG');
}
assert(html.includes('id="p8TournamentCatalog"')&&html.includes('id="p8TournamentDetail"'),'Tournament catalog/detail');
assert(html.includes('data-open="account"')&&html.includes('id="cloudLoginEmail"')&&html.includes('id="cloudRegister"'),'Online account login controls');
assert(html.includes("name='account'")||html.includes("name='account'")||html.includes("name='account'"),'old local owner routes must be redirected to online login');
assert(tourOnline.includes('Public tournament status')&&tourOnline.includes('play80_tournament_public'),'Read-only event countdown before login');
assert(tournament.includes("if(!['bubble','block','memory'].includes(current))return;"),'Free previews use the local practice route');
const preview=tournament.slice(tournament.indexOf('function practice(){'),tournament.indexOf("$('p8TourPractice').addEventListener"));
assert(preview.includes('resetLocalMemory()')&&preview.includes("navigate('2048')"),'All four games have preview routes');
assert(!/\.rpc\(|play80_memory_start|play80_tournament_join|debitCoins/.test(preview),'Local preview must not join or debit a tournament');
assert(tourOnline.includes('t.rules?.late_registration===true')&&tourOnline.includes('for(const p of ranks){'),'Late join and full authenticated leaderboard');
assert(arena.includes('id="p8BlackName"')&&arena.includes('id="p8WhiteName"'),'Both chess player names');
for(const id of ['p8ChessLeave','p8ChessResign','p8ChessRestart','p8ChessWin'])assert(arena.includes('id="'+id+'"'),'Chess control '+id);
assert(!arena.includes("el('p8ChessBack')"),'Stale missing chess element handler');
assert(chess.includes('function resign')&&chess.includes('function agreeDraw'),'Chess game ends supported');
console.log('PASS V4.6: Tournament cards, source assets, login redirects, chess controls and terminal logic');

const vm=require('node:vm');
const show=html.slice(html.indexOf('// The wheel displays'),html.indexOf('// Game-only preferences'));
for(const key of ['1','2','5','10','coin','pachinko','gem','mega'])assert(show.includes("['"+key+"',"));
assert(!show.includes('state.points')&&!show.includes('Target Hunt'));
assert(show.includes('window.play80ShowWallet')&&show.includes('if(version!==generation||!active())return'));
assert(show.includes('deadline-performance.now()')&&show.includes('data.accepted'));
assert(html.includes('p8GameInteriorDesign'),'Premium game interior styling');
for(const marker of ['p8DiceHigh','p8DiceSeven','p8DiceLow','diceRenderHistory','diceCancel','diceGroup(sum)','dicePractice.history.slice(0,12)'])assert(html.includes(marker),marker);
const diceLogic=html.slice(html.indexOf('// Avatar Dice is a free probability practice'),html.indexOf('// Demo-only virtual point requests.'));
assert(!/award\(|debitCoins\(|state\.points|\.rpc\(/.test(diceLogic),'Free dice practice cannot alter wallet');
const groupSource=html.match(/function diceGroup\(sum\)\{[^}]+\}/)[0];
const group=vm.runInNewContext(groupSource+';diceGroup');
const outcomes=[0,0,0,0];
for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)outcomes[group(a+b)]++;
assert.deepEqual(outcomes,[0,15,6,15],'All 36 possible dice sums correctly classified');
console.log('PASS: Avatar Dice sum grouping, wallet isolation and visual controls');

// Every red pip face must be faithful to the actual die value.
const pipSource=html.match(/const diceMiniPositions=Object\.freeze\((\[[^\n]+\])\);/)[1];
const pipMap=JSON.parse(pipSource);
for(let face=1;face<=6;face++){assert.equal(pipMap[face].length,face);assert.equal(new Set(pipMap[face]).size,face);assert(pipMap[face].every(p=>p>=0&&p<=8));}
assert.deepEqual(pipMap[1],[4]);assert(html.includes('p8DiceMiniPip')&&html.includes('diceMiniFace(r.a),diceMiniFace(r.b)'));
console.log('PASS: six accurate 3D-styled red-pip miniature dice faces');

// Game-only quality/break controls, lifecycle and one-shot bonus choice.
for(const marker of ['p8GraphicsQuality','p8PlayTime','p8BreakMinutes','p8GamePerformance','flightPause','flightResume','flightDeadline=performance.now()+6000'])assert(html.includes(marker),marker);
assert(html.includes("if(screen!=='flight'||document.hidden){flightPause();return;}"),'Background flight is paused');
assert(html.includes("if(screen!=='arcade')return;const g=arc.game;"),'Hidden controls cannot start round');
console.log('PASS: game-only settings, flight lifecycle and bonus one-shot guards');

const skill=fs.readFileSync('assets/play80_skill_preview.js','utf8');
for(const key of ['temple','candy','subway','coinrun'])assert(html.includes('data-tour-choice="'+key+'"'),key);
assert(!/\.rpc\(|state\.points|reloadAccount|fetch\(/.test(skill),'Skill score code never touches the wallet');
assert(skill.includes('p8SkillOnline')&&skill.includes('skillScore(payload)'),'Server scores use explicit opt-in and the server receipt');
assert(html.includes("'p8-practice','skill-preview'"),'Preview route enabled');
