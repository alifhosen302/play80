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
