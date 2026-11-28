const assert=require('node:assert/strict');
const rules=require('../assets/play80_block_rules.js');
const one={shape:[[0,0]],color:'#ef547b'};
const six={shape:[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]],color:'#35bcec'};
let board=Array(64).fill(null);
assert(rules.canPlace(board,six,0,0));
assert(!rules.canPlace(board,six,7,7));
let result=rules.place(board,six,2,2);
assert.equal(result.score,6);assert.equal(result.board.filter(Boolean).length,6);
assert.equal(board.filter(Boolean).length,0);
assert.equal(rules.place(result.board,one,2,2),null);
board=Array(64).fill(null);
for(let c=0;c<7;c++)board[7*8+c]='#aaa';
for(let r=0;r<7;r++)board[r*8+7]='#bbb';
result=rules.place(board,one,7,7);
assert.equal(result.lines,2);assert.equal(result.cleared.length,15);assert.equal(result.score,76);
assert.equal(result.board.filter(Boolean).length,0);
assert(!rules.hasMove(Array(64).fill('#aaa'),[one,six,null]));
assert(rules.SHAPES.some(s=>s.length===6));assert(rules.SHAPES.some(s=>s.length===1));
assert.equal(rules.makePieces(()=>0.1).length,3);
console.log('PASS: colored block geometry, invalid placement, horizontal and vertical clear, intersection score, game over');

// Malformed practice pieces must never create phantom cells or extra points.
const clean=Array(64).fill(null);
for(const shape of [[],[[0,0],[0,0]],[[0,0.5]],[[0]],[[0,NaN]],Array(1),null]){
  const malformed={shape,color:'#aaa'};
  assert.equal(rules.canPlace(clean,malformed,0,0),false);
  assert.equal(rules.place(clean,malformed,0,0),null);
}
assert.equal(rules.canPlace([],one,0,0),false);
assert.equal(rules.place(null,one,0,0),null);
console.log('PASS malformed piece and board rejection');
