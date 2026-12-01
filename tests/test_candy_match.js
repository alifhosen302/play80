'use strict';
const assert = require('node:assert/strict');
const Candy = require('../assets/play80_candy_match');

const regular = color => ({ color, special: null });
const fixture = (changes, level = 0) => {
  const state = Candy.start(level, 1);
  state.board = Array.from({ length: 64 }, (_, i) => regular((Math.floor(i / 8) + i % 8) % 6));
  for (const [index, tile] of Object.entries(changes)) state.board[index] = typeof tile === 'number' ? regular(tile) : tile;
  return state;
};

for (let seed = 0; seed < 100; seed++) {
  const a = Candy.start(seed % Candy.LEVELS.length, seed);
  const b = Candy.start(a.levelIndex, seed);
  assert.equal(a.board.length, 64);
  assert.deepEqual(a, b);
  assert.equal(Candy.findRuns(a.board).length, 0);
  const move = Candy.findLegalSwap(a.board);
  assert(move);
  const before = JSON.stringify(a);
  const next = Candy.swap(a, ...move);
  assert(next.ok);
  assert.equal(next.state.moves, a.moves - 1);
  assert.equal(next.state.board.length, 64);
  assert.equal(Candy.findRuns(next.state.board).length, 0);
  assert.deepEqual(next, Candy.swap(b, ...move));
  assert.equal(JSON.stringify(a), before, 'a turn must not change its input state');
}

const rejected = fixture({});
assert.equal(Candy.swap(rejected, 7, 8).reason, 'not-adjacent');
assert.equal(Candy.swap(rejected, -1, 0).reason, 'not-adjacent');
assert.equal(Candy.swap(rejected, 0, 1).reason, 'no-match');
assert.equal(Candy.swap(rejected, 0, 1).state, rejected);

const line = Candy.swap(fixture({ 0: 0, 1: 1, 2: 0, 3: 0, 9: 0 }), 1, 9);
assert(line.ok);
assert(line.frames[0].board.some(tile => tile.special === 'row'));
const prism = Candy.swap(fixture({ 0: 0, 1: 0, 2: 1, 3: 0, 4: 0, 10: 0 }), 2, 10);
assert(prism.ok);
assert(prism.frames[0].board.some(tile => tile.special === 'prism'));
const cross = Candy.swap(fixture({ 17: 0, 18: 0, 19: 0, 26: 0, 33: 0, 34: 4 }), 33, 34);
assert(cross.ok);
assert(cross.frames[0].board.some(tile => tile.special === 'blast'));

const prismPair = fixture({ 0: { color: null, special: 'prism' }, 1: { color: null, special: 'prism' } });
assert.equal(Candy.swap(prismPair, 0, 1).frames[0].removed.length, 64);
const prismColor = fixture({ 0: { color: null, special: 'prism' }, 1: 2 });
const byColor = Candy.swap(prismColor, 0, 1);
assert.equal(byColor.frames[0].removed.length, prismColor.board.filter(tile => tile.color === 2).length + 1);
const mixed = fixture({ 9: { color: 0, special: 'row' }, 10: { color: 1, special: 'column' } });
assert.equal(Candy.swap(mixed, 9, 10).frames[0].removed.length, 15);

const finalMove = Candy.start(0, 23);
finalMove.moves = 1;
const lost = Candy.swap(finalMove, ...Candy.findLegalSwap(finalMove.board)).state;
assert.equal(lost.status, 'lost');
assert.equal(Candy.swap(lost, 0, 1).reason, 'finished');

const layered = fixture({ 26: { color: null, special: 'prism' }, 27: { color: null, special: 'prism' } }, 3);
const firstLayer = Candy.swap(layered, 26, 27).frames[0];
assert.equal(firstLayer.layers[27], 1);
assert.equal(layered.layers[27], 2);
assert.equal(firstLayer.layers[18], 0);
const victory = fixture({ 0: { color: null, special: 'prism' }, 1: { color: null, special: 'prism' } });
victory.score = Candy.LEVELS[0].targetScore;
assert.equal(Candy.swap(victory, 0, 1).state.status, 'won');
assert.throws(() => Candy.start(4, 1), RangeError);
console.log('PASS Candy Match 8×8 seeds, legal swaps, cascades, all specials, layers, progression and terminal states');
