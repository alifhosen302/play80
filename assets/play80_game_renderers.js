/* Signed visual renderers. No wagers, scoring, network, persistence or settlement. */
(function(root){
'use strict';
function drawWheel(canvas,wheelValues,wheelColors,wheelStake){const ctx=canvas.getContext('2d'),w=canvas.width,c=w/2,r=c-3;ctx.clearRect(0,0,w,w);const step=Math.PI*2/wheelValues.length;ctx.textAlign='center';ctx.textBaseline='middle';wheelValues.forEach((v,i)=>{const start=-Math.PI/2+i*step,end=start+step;ctx.beginPath();ctx.moveTo(c,c);ctx.arc(c,c,r,start,end);ctx.closePath();ctx.fillStyle=wheelColors[i];ctx.fill();ctx.strokeStyle='#f8edffc7';ctx.lineWidth=4;ctx.stroke();ctx.save();ctx.translate(c,c);ctx.rotate(start+step/2);ctx.fillStyle='#fff';ctx.font='900 '+(wheelStake>=1000?'27':'32')+'px system-ui';ctx.shadowColor='#000b';ctx.shadowBlur=3;ctx.fillText(v===0?'💣':Number(v*wheelStake).toLocaleString('en-US'),r*.67,0);ctx.restore()});ctx.beginPath();ctx.arc(c,c,r,0,7);ctx.strokeStyle='#f7d8ff';ctx.lineWidth=10;ctx.stroke()}
function createDice(el,pipPositions){
 const faces3=[['front',1],['back',6],['right',3],['left',4],['top',2],['bottom',5]];
 faces3.forEach(([side,n])=>{const face=document.createElement('div');face.className='diceFace '+side;pipPositions[n].forEach(([x,y])=>{const dot=document.createElement('span');dot.className='pip';dot.style.left='calc('+x+'% - 8.5px)';dot.style.top='calc('+y+'% - 8.5px)';face.append(dot)});el.append(face)});
}
function show3dDice(cube,twist,value){
 const orientations={1:[0,0],2:[-90,0],3:[0,-90],4:[0,90],5:[90,0],6:[0,180]};
 const [x,y]=orientations[value];
 cube.style.transform='rotateX(-17deg) rotateY(-18deg) rotateX('+(twist+x)+'deg) rotateY('+(twist+y)+'deg)';
 cube.dataset.face=String(value);
}
function drawHistory(host,recent){
  host.replaceChildren(...recent.map(x=>{const b=document.createElement('span');b.textContent=(x.cents/100).toFixed(2)+'×';return b;}));
 }
function flightDraw(plane,curve,p){plane.style.left=(10+65*p)+'%';plane.style.bottom=(22+54*p*p)+'%';const x=12+315*p,y=248-205*p*p;const path='M12 248 Q'+(35+80*p)+' '+(245-30*p)+' '+x.toFixed(1)+' '+y.toFixed(1);curve.setAttribute('d',path)}
function makeLudoCubeFace(name,num,LUDO_DICE_PIP_POS){const face=document.createElement('div');face.className='cubeFace '+name;
 for(let r=1;r<=9;r++){const slot=document.createElement('span');if(LUDO_DICE_PIP_POS[num].includes(r))slot.className='cubePip';face.appendChild(slot);}return face;}
const api=Object.freeze({drawWheel,createDice,show3dDice,drawHistory,flightDraw,makeLudoCubeFace});
if(typeof module==='object'&&module.exports)module.exports=api;else root.Play80GameRenderers=api;
})(globalThis);
