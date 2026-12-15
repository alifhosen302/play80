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
const interior=fs.readFileSync('assets/play80_game_interior_styles.js','utf8');
assert(html.includes('src="play80_game_interior_styles.js"')&&interior.includes('p8GameInteriorDesign'),'Premium game interior styling');
for(const marker of ['p8DiceHigh','p8DiceSeven','p8DiceLow','play80DiceWallet','dicePicker','diceTimer'])assert(html.includes(marker),marker);
assert(!html.includes('id="rollBtn"'));
// Game-only quality/break controls, lifecycle and one-shot bonus choice.
for(const marker of ['p8GraphicsQuality','p8GamePerformance','flightAutoPlace','flightPreparing','play80FlightWallet'])assert(html.includes(marker)||interior.includes(marker),marker);
assert(html.includes("auto.checked=false;repeat.checked=false;"),'Every flight visit begins with both switches off');
assert(html.includes("if(screen!=='arcade')return;const g=arc.game;"),'Hidden controls cannot start round');
console.log('PASS: game-only settings, flight lifecycle and bonus one-shot guards');

const skill=fs.readFileSync('assets/play80_skill_preview.js','utf8');
for(const key of ['temple','candy','subway','coinrun'])assert(html.includes('data-tour-choice="'+key+'"'),key);
const arcStart=skill.indexOf('/* PLAY80 Arcade Five v1 */');
assert(arcStart>0);
const arc5=skill.slice(arcStart);
assert.strictEqual((arc5.match(/\.rpc\(/g)||[]).length,3);
assert(arc5.includes("api.rpc('play80_presence'")&&arc5.includes("signalVisit(v,'quit')")&&arc5.includes("addEventListener('offline',loseScreen)"));
assert(arc5.includes("api.rpc('play80_wave3',body)")&&arc5.includes("p_kind:'finish'")&&arc5.includes('p_inputs:inputs'));
assert(arc5.includes('Number(d.rules_version)===3?3:2')&&arc5.includes('hardGoals'),'Versioned rules and hard-mode disclosure');
assert(arc5.includes("api.rpc('play80_arc5_v1',req)")&&!/state\.points|fetch\(|skillScore\(/.test(arc5));
assert.strictEqual((arc5.match(/reloadAccount/g)||[]).length,3);
const jStart=skill.indexOf('/* Jilli v1.'),jEnd=skill.indexOf('const cmGrid=',jStart);
assert(jStart>0&&jEnd>jStart);
const jilli=skill.slice(jStart,jEnd);
assert.strictEqual((jilli.match(/\.rpc\(/g)||[]).length,1);
assert(jilli.includes("cloud.rpc('play80_jilli_v1',")&&jilli.includes('p_round_id:round.id'));
assert.strictEqual((jilli.match(/reloadAccount/g)||[]).length,1);
assert(!/state\.points|fetch\(|skillScore\(/.test(jilli));
assert(!/\.rpc\(|state\.points|reloadAccount|fetch\(/.test(skill.slice(0,jStart)+skill.slice(jEnd,arcStart)),'Skill score code never touches the wallet');
assert(skill.includes('p8SkillOnline')&&skill.includes('skillScore(payload)'),'Server scores use explicit opt-in and the server receipt');
assert(html.includes("'p8-practice','skill-preview'"),'Preview route enabled');
