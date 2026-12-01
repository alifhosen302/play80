const assert = require('node:assert/strict');
const rules = require('../assets/play80_runner_rules');
function encounter(game, kind, prepare = () => {}) {
  const state = rules.start(game, 431);
  state.objects.push({kind, lane: 1, distance: .1});
  prepare(state);
  return [rules.step(state), state];
}
assert.equal(encounter('subway', 'train')[0], 'crash');
assert.equal(encounter('temple', 'barrier')[0], 'stumble');
assert.equal(encounter('temple', 'gap')[0], 'crash');
assert.equal(encounter('subway', 'arch', s => rules.input(s, 'slide'))[0], null);
assert.equal(encounter('subway', 'barrier', s => {s.lift=50;})[0], null);
assert.equal(encounter('subway', 'train', s => {s.shield=4;})[1].shield, 0);
assert.equal(encounter('coinrun', 'coin')[1].coins, 1);
assert.equal(encounter('coinrun', 'coin', s => {s.lane=0;s.magnet=4;})[1].coins, 1);
const jump=rules.start('subway',1);
rules.input(jump,'jump');
for(let i=0;i<62;i++)rules.step(jump);
assert.equal(jump.lift,0);
function replay(seed){
 const state=rules.start('temple',seed);
 for(let t=0;t<1000;t++){
  if(t%57===0)rules.input(state,'left');
  if(t%81===0)rules.input(state,'jump');
  rules.step(state);
 }
 return state;
}
assert.deepEqual(replay(123),replay(123));
console.log('PASS fixed-step runner replay, jump, slide, tokens, shield, stumble and terminal rules');
