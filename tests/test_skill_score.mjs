import assert from 'node:assert/strict';
import runner from '../assets/play80_runner_rules.js';
import candy from '../assets/play80_candy_match.js';
import {readFileSync} from 'node:fs';
import {verifySkillRound} from '../supabase/functions/play80-skill-score/verify.mjs';

for(const engine of ['play80_runner_rules.js','play80_candy_match.js']){
 assert.deepEqual(readFileSync('assets/'+engine),readFileSync('supabase/functions/play80-skill-score/'+engine));
}
for(const game of ['temple','subway','coinrun']){
 const seed=123;
 const state=runner.start(game,seed);
 let ticks=0;
 do{runner.step(state);ticks++;}while(state.status!=='ended'&&ticks<36000);
 const round={game,seed,level:0};
 assert.deepEqual(verifySkillRound(round,{ticks,moves:[],score:99999},runner,candy),{score:runner.score(state),ticks});
 assert.throws(()=>verifySkillRound(round,{ticks:1,moves:[]},runner,candy),/Incomplete/);
 assert.throws(()=>verifySkillRound(round,{ticks,moves:[[0,'teleport']]},runner,candy),/Invalid runner/);
 if(ticks<36000)assert.throws(()=>verifySkillRound(round,{ticks:ticks+1,moves:[]},runner,candy),/after crash/);
}
for(let level=0;level<4;level++){
 const round={game:'candy',seed:661,level};
 const moves=[];
 let state=candy.start(level,round.seed);
 while(state.status==='playing'){
  const move=candy.findLegalSwap(state.board);
  const swap=candy.swap(state,...move);
  assert(swap.ok);
  moves.push(move);state=swap.state;
 }
 assert.equal(verifySkillRound(round,{moves,score:99999},runner,candy).score,state.score);
 assert.throws(()=>verifySkillRound(round,{moves:[[3,63]]},runner,candy),/Illegal candy swap/);
 assert.throws(()=>verifySkillRound(round,{moves:[]},runner,candy),/Incomplete/);
}
console.log('PASS: all 3 runners and 4 candy levels replay on server, invalid and unfinished games rejected');
