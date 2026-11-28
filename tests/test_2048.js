const assert=require('node:assert/strict');
const {compactLine,move,canMove}=require('../assets/play80_practice_2048.js');
assert.deepEqual(compactLine([2,2,2,2]),{line:[4,4,0,0],gain:8});
assert.deepEqual(compactLine([4,4,8,8]),{line:[8,16,0,0],gain:24});
assert.deepEqual(compactLine([2,0,2,2]),{line:[4,2,0,0],gain:4});
assert.deepEqual(compactLine([0,0,0,0]),{line:[0,0,0,0],gain:0});
assert.deepEqual(move([[2,0,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]],'left').grid[0],[4,0,0,0]);
assert.deepEqual(move([[2,0,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]],'right').grid[0],[0,0,0,4]);
assert.deepEqual(move([[2,0,0,0],[2,0,0,0],[0,0,0,0],[0,0,0,0]],'up').grid[0],[4,0,0,0]);
assert.deepEqual(move([[2,0,0,0],[2,0,0,0],[0,0,0,0],[0,0,0,0]],'down').grid[3],[4,0,0,0]);
assert.equal(move([[2,4,8,16],[32,64,128,256],[512,1024,2,4],[8,16,32,64]],'left').moved,false);
assert.equal(canMove([[2,4,8,16],[32,64,128,256],[512,1024,2,4],[8,16,32,64]]),false);
assert.equal(canMove([[2,2,8,16],[32,64,128,256],[512,1024,2,4],[8,16,32,64]]),true);
assert.throws(()=>move([[2,4,0,0]],'left'));
console.log('PASS 12 focused tests: merges, no double merge, 4 directions, game over, input validation');

const max=2**48;
assert.deepEqual(compactLine([max,max,0,0]),{line:[max,max,0,0],gain:0});
for(const bad of [-2,3,1.5,NaN,Infinity,'2',2**49])assert.throws(()=>move([[bad,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]],'left'));
assert.equal(canMove(Array.from({length:4},()=>Array(4).fill(max))),false);
assert.equal(canMove([[2,0,0,0]]),false);
console.log('PASS invalid restored tile, safe tile cap and terminal board checks');

// Invalid tile values and sparse grids must not enter the practice engine.
const emptyGrid=()=>Array.from({length:4},()=>Array(4).fill(0));
for(const bad of [1,2**47+1,2**48-1]){
  const grid=emptyGrid();grid[0][0]=bad;
  assert.equal(canMove(grid),false);
  assert.throws(()=>move(grid,'left'),/Invalid grid/);
}
for(const grid of [Array(4),[Array(4),...emptyGrid().slice(1)]]){
  assert.equal(canMove(grid),false);
  assert.throws(()=>move(grid,'left'),/Invalid grid/);
}
for(let power=1;power<=48;power++){
  const grid=emptyGrid();grid[0][0]=2**power;
  assert.equal(move(grid,'right').grid[0][3],2**power);
}
console.log('PASS strict tile values, sparse grid rejection and all supported powers of two');
