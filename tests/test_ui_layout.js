const assert=require('node:assert/strict');const api=require('../assets/play80_ui_layout.js');
const a={id:'a',hidden:true,onclick:()=>1},b={id:'b',disabled:true,onclick:()=>2},c={id:'c'};
const p={children:[a,b,c],append(...nodes){this.children=nodes;}};
api.rankChildren(p,['b','a','b','not-present'],x=>x.id);
assert.deepEqual(p.children,[b,a,c]);assert.equal(a.hidden,true);assert.equal(b.disabled,true);assert.equal(b.onclick(),2);
api.rankChildren(p,[],x=>x.id);assert.deepEqual(p.children,[b,a,c]);
assert.equal(api.translate('Game Rules'),'Game Rules');assert.equal(api.translate('Game Rules',{'Game Rules':'খেলার নিয়ম'}),'খেলার নিয়ম');assert.equal(api.translate('Game Rules',{'Game Rules':'\u0000'}),'Game Rules');
assert.equal(api.translate('toString',{}),'toString');console.log('Signed layout order, existing handlers and exact-text translations passed');
