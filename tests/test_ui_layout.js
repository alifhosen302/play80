const assert=require('node:assert/strict');const api=require('../assets/play80_ui_layout.js');
const a={id:'a',hidden:true,onclick:()=>1},b={id:'b',disabled:true,onclick:()=>2},c={id:'c'};
const p={children:[a,b,c],append(...nodes){this.children=nodes;}};
api.rankChildren(p,['b','a','b','not-present'],x=>x.id);
assert.deepEqual(p.children,[b,a,c]);assert.equal(a.hidden,true);assert.equal(b.disabled,true);assert.equal(b.onclick(),2);
api.rankChildren(p,[],x=>x.id);assert.deepEqual(p.children,[b,a,c]);
assert.equal(api.translate('Game Rules'),'Game Rules');assert.equal(api.translate('Game Rules',{'Game Rules':'খেলার নিয়ম'}),'খেলার নিয়ম');assert.equal(api.translate('Game Rules',{'Game Rules':'\u0000'}),'Game Rules');
assert.equal(api.translate('toString',{}),'toString');console.log('Signed layout order, existing handlers and exact-text translations passed');

const tn={nodeType:3,textContent:'Menu'},icon={nodeType:1,textContent:'☰'},menu={dataset:{open:'menu'},childNodes:[icon,tn],hidden:true},games={dataset:{open:'home'},childNodes:[{nodeType:3,textContent:'Games'}],disabled:true};
const nav={children:[games,menu],append(...nodes){this.children=nodes;}};
api.applyFooter({querySelector:()=>nav},['menu','home'],{menu:'মেনু'});assert.deepEqual(nav.children,[menu,games]);assert.equal(tn.textContent,'মেনু');assert.equal(icon.textContent,'☰');assert.equal(menu.hidden,true);assert.equal(games.disabled,true);
const field={setAttribute(k,v){this[k]=v;}},message={textContent:'unchanged'},send={textContent:'Send',disabled:true};
api.applyChrome({getElementById:id=>({p8SupportText:field,p8SendMessage:send,p8MyMessages:message})[id],querySelector:()=>null},{'p8SupportText:placeholder':'Write here','p8SendMessage:textContent':'Send message','p8MyMessages:textContent':'forbidden'});assert.equal(field.placeholder,'Write here');assert.equal(send.textContent,'Send message');assert.equal(send.disabled,true);assert.equal(message.textContent,'unchanged');

assert.deepEqual(api.supportPreview(false),{title:'নতুন কথোপকথন',empty:'সাপোর্টে মেসেজ লিখুন'});assert.equal(api.supportPreview(true).title,'সাপোর্ট কথোপকথন');

// Build 1238 creates the manual button for both staff and customer menus.
for(const quickArea of [false,true]){
 const parent={children:[]};
 function item(label){return {querySelector:()=>({textContent:label}),remove(){parent.children=parent.children.filter(node=>node!==this);}};}
 for(let render=0;render<2;render++){
  const profile=item('প্রোফাইল'),logout=item('লগআউট');
  parent.children=[profile,item('গেম আপডেট'),logout];
  api.applyMenu(quickArea?null:parent,quickArea?parent:null);
  assert.deepEqual(parent.children,[profile,logout]);
 }
}

const scratchRules=api.translate('Reveal the entire ticket to find a matching row.');
assert(scratchRules.includes('risk of losing virtual coins'));
assert(api.translate('After the first three losing tickets, each shuffled block of 100 contains 20 winning tickets. A winning ticket pays one row multiplier, at most 5×.').includes('every visit are scripted losses'));

assert(api.translate("Place stakes on the three available options during the six-second countdown. DOWN covers totals 2–6, SEVEN covers 7, and UP covers 8–12. A winning DOWN or UP stake returns 1.80× with only one side bet, or 1.70× when both sides are bet. Seven returns 5× on its own stake. Only the positive net result across all stakes advances turnover. Each player's block of 100 completed rounds contains exactly fifteen results of 7 in randomized order. This applies from the first round.").includes('SCRIPTED RISK DEMONSTRATION'));
assert(api.translate("Place stakes on the three available options during the six-second countdown. DOWN covers totals 2–6, SEVEN covers 7, and UP covers 8–12. A winning DOWN or UP stake returns 1.80× with only one side bet, or 1.70× when both sides are bet. Seven returns 5× on its own stake. Only the positive net result across all stakes advances turnover. Each player's block of 100 completed rounds contains exactly fifteen results of 7 in randomized order. This applies from the first round.").includes('After 50 staked rounds'));
