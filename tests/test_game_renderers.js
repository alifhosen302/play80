const assert=require('node:assert/strict');
const api=require('../assets/play80_game_renderers.js');
function element(){return {style:{},dataset:{},children:[],append(x){this.children.push(x)},appendChild(x){this.children.push(x)},replaceChildren(...x){this.children=x},setAttribute(k,v){this[k]=v}}}
global.document={createElement:element};
const cube=element();api.createDice(cube,{1:[[50,50]],2:[],3:[],4:[],5:[],6:[]});assert.equal(cube.children.length,6);assert.equal(cube.children[0].children.length,1);
api.show3dDice(cube,720,5);assert.equal(cube.dataset.face,'5');assert.equal(cube.style.transform,'rotateX(-17deg) rotateY(-18deg) rotateX(810deg) rotateY(720deg)');
const plane=element(),curve=element();api.flightDraw(plane,curve,0);assert.equal(plane.style.left,'10%');assert.equal(plane.style.bottom,'22%');assert.equal(curve.d,'M12 248 Q35 245 12.0 248.0');
api.flightDraw(plane,curve,1);assert.equal(plane.style.left,'75%');assert.equal(plane.style.bottom,'76%');
const history=element();api.drawHistory(history,[{cents:123},{cents:200}]);assert.deepEqual(history.children.map(x=>x.textContent),['1.23×','2.00×']);
const face=api.makeLudoCubeFace('top',2,{2:[1,9]});assert.equal(face.children.length,9);assert.equal(face.children.filter(x=>x.className==='cubePip').length,2);
const labels=[];const ctx=new Proxy({fillText(text){labels.push(text)}},{get(t,k){return k in t?t[k]:()=>{}},set(t,k,v){t[k]=v;return true}});api.drawWheel({width:300,getContext(){return ctx}},[0,2],['#000','#fff'],100);assert.deepEqual(labels,['💣','200']);
console.log('Signed visual game renderers passed');

const holder=element();api.renderLudoFinished(holder,[{seat:0,done:2},{seat:2,done:0}]);assert.equal(holder.children[0].className,'ludoFinishedCount f0 hasFinished');assert.equal(holder.children[0].children[0].textContent,'🏠2');assert.equal(holder.children[1].children[0].textContent,'');
const colors=Array.from({length:4},()=>({hex:'#fff',light:'#eee',dark:'#111'}));
const props={};api.paintLudoBoard({closest(){return null},style:{setProperty(k,v){props[k]=v}}},colors);assert.equal(props['--seat3-dark'],'#111');
global.document.createElement=()=>{const e=element();e.classList={toggle(k,v){e[k]=v}};e.style.setProperty=(k,v)=>{e.style[k]=v};e.append=(...nodes)=>e.children.push(...nodes);return e;};
const strip=element();api.renderLudoStrip(strip,[{color:'#abc',label:'Player',current:true}]);assert.equal(strip.children[0].isCurrent,true);assert.equal(strip.children[0].children[1].textContent,'Player');
const board=element();board.querySelectorAll=()=>[];api.renderLudoFrames(board,colors.map((c,i)=>({color:c.hex,label:String(i)})));assert.equal(board.children.length,4);assert.equal(board.children[2].style.left,'60%');

const track=Array.from({length:52},(_,i)=>[i,0]),home=[[ [1,2] ]],lanes=[[ [6,7] ]],offsets=[13];assert.deepEqual(api.ludoBoardPosition(0,0,-1,home,track,lanes,offsets),[1,2]);assert.deepEqual(api.ludoBoardPosition(0,0,50,home,track,lanes,offsets),[11,0]);assert.deepEqual(api.ludoBoardPosition(0,0,51,home,track,lanes,offsets),[6,7]);assert.deepEqual(api.ludoBoardPosition(0,0,56,home,track,lanes,offsets),[7,7]);
const dealer=element(),player=element(),score=element();api.renderCardHands(dealer,player,score,['A♠','🂠'],['K♠'],'Player 10 • Dealer ?');assert.deepEqual(dealer.children.map(c=>c.textContent),['A♠','🂠']);assert.equal(score.textContent,'Player 10 • Dealer ?');

// Pawn presentation receives the legal flag; the bundled engine computes it.
global.document.createElement=()=>{const e=element();e.classes=new Set();e.classList={add(...names){names.forEach(n=>e.classes.add(n))}};e.style.setProperty=(k,v)=>{e.style[k]=v};return e;};
const pigment={hex:'#fff',light:'#eee',dark:'#111'};
const pawnA=api.makeLudoPawn(0,1,pigment,'Player',true),pawnB=api.makeLudoPawn(2,3,pigment,'Other',false);
assert.equal(pawnA['aria-label'],'Player token 2');assert.equal(pawnA.dataset.pawn,1);assert.equal(pawnA.classes.has('legal'),true);assert.equal(pawnB.classes.has('legal'),false);
api.stackLudoPawns([{querySelectorAll:()=>[pawnA,pawnB]}]);assert.equal(pawnA.classes.has('stack-2'),true);assert.equal(pawnB.classes.has('stack-index-1'),true);
