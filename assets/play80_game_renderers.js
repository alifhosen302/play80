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
function paintLudoBoard(board,colors){
 if(!board)return;const shell=board.closest('.ludoBoardShell');
 for(let p=0;p<4;p++){
  const color=colors[p];board.style.setProperty('--seat'+p,color.hex);if(shell)shell.style.setProperty('--seat'+p,color.hex);
  board.style.setProperty('--seat'+p+'-light',color.light);
  board.style.setProperty('--seat'+p+'-dark',color.dark);
 }
}
function renderLudoStrip(host,players){
 host.replaceChildren();
 for(const p of players){
  const tag=document.createElement('span');tag.className='ludoPlayerTag';
  const dot=document.createElement('span');dot.className='colorDot';dot.style.background=p.color;
  const name=document.createElement('span');name.textContent=p.label;
  tag.classList.toggle('isCurrent',p.current);tag.append(dot,name);host.append(tag);
 }
}
function renderLudoFrames(board,seats){
 board.querySelectorAll('.ludoBaseFrame').forEach(el=>el.remove());
 const placements=[{left:0,top:0},{left:60,top:0},{left:60,top:60},{left:0,top:60}];
 for(let p=0;p<4;p++){
  const f=document.createElement('div');f.className='ludoBaseFrame baseFrame'+p;
  f.style.left=placements[p].left+'%';f.style.top=placements[p].top+'%';
  f.style.setProperty('--baseColor',seats[p].color);
  const label=document.createElement('span');label.className='ludoBaseName';label.textContent=seats[p].label;
  f.append(label);board.append(f);
 }
}
function renderLudoFinished(holder,players){
 if(!holder)return;holder.replaceChildren();
 for(const p of players){
  const indicator=document.createElement('span');indicator.className='ludoFinishedCount f'+p.seat+(p.done?' hasFinished':'');
  const count=document.createElement('span');count.textContent=p.done?'🏠'+p.done:'';
  indicator.append(count);holder.append(indicator);
 }
}
function ludoBoardPosition(p,i,step,home,track,lanes,offsets){if(step<0)return home[p][i];if(step<51)return track[(offsets[p]+step)%52];if(step<=55)return lanes[p][step-51];return [7,7];}
function renderCardHands(dealer,player,scores,dealerFaces,playerFaces,scoreText){
 for(const [host,faces] of [[dealer,dealerFaces],[player,playerFaces]]){
  host.replaceChildren(...faces.map(face=>{const card=document.createElement('span');card.className='arcadeCardFace';card.textContent=face;return card;}));
 }
 scores.textContent=scoreText;
}
function makeLudoPawn(p,i,pigment,label,legal){
 const pawn=document.createElement('button');pawn.className='ludoPawn p'+p;pawn.type='button';pawn.textContent=i+1;pawn.dataset.player=p;pawn.dataset.pawn=i;
 const ring=document.createElement('span');ring.className='pawnReadyRing';ring.setAttribute('aria-hidden','true');pawn.append(ring);
 pawn.style.setProperty('--p',pigment.hex);pawn.style.setProperty('--pLight',pigment.light);pawn.style.setProperty('--pDark',pigment.dark);
 if(legal)pawn.classList.add('legal');
 pawn.setAttribute('aria-label',label+' token '+(i+1));return pawn;
}
function stackLudoPawns(cells){
 cells.forEach(cell=>{
   const pawns=Array.from(cell.querySelectorAll('.ludoPawn'));
   const size=Math.max(1,Math.min(4,pawns.length));
   pawns.forEach((pawn,index)=>{pawn.classList.add('stack-'+size,'stack-index-'+Math.min(3,index));});
 });
}
function animateLudoDie(b,p,n,turns,pipPositions){
 const faceLabel=b.querySelector('.dieResultFace');
 faceLabel.dataset.special=n>6?String(n):'';
 if(n>6){b.classList.remove('rolling');b.classList.add('hasResult');return;}
 const cube=b.querySelector('.ludoCube');
 const orientation={1:[0,0],2:[-90,0],3:[0,-90],4:[0,90],5:[90,0],6:[0,180]};
 turns[p]+=720;const [x,y]=orientation[n];
 const face=b.querySelector('.dieResultFace');
 face.querySelectorAll('[data-point]').forEach(el=>el.classList.toggle('cubePip',pipPositions[n].includes(Number(el.dataset.point))));
 b.classList.remove('hasResult');b.classList.add('rolling');
 cube.style.transform='rotateX('+(turns[p]+x)+'deg) rotateY('+(turns[p]+y)+'deg)';
 if(b.resultTimer)clearTimeout(b.resultTimer);
 b.resultTimer=setTimeout(()=>{b.classList.remove('rolling');b.classList.add('hasResult');},690);
}
function makeLudoDiceButton(p,label,pigment,faces,pipPositions){
  const button=document.createElement('button');button.type='button';button.className='playerDice d'+p;button.dataset.ludoDice=String(p);
  const scene=document.createElement('span');scene.className='cubeScene';const cube=document.createElement('span');cube.className='ludoCube';
  faces.forEach(([name,n])=>cube.appendChild(makeLudoCubeFace(name,n,pipPositions)));scene.appendChild(cube);
  const face=document.createElement('span');face.className='dieResultFace';face.setAttribute('aria-hidden','true');
  for(let j=1;j<=9;j++){const point=document.createElement('span');point.dataset.point=String(j);face.append(point)}
  scene.append(face);
  const name=document.createElement('span');name.className='diceSeatName';name.textContent=label;
  const caption=document.createElement('span');caption.className='diceCaption';caption.textContent='ROLL';
  const icon=document.createElement('span');icon.className='dicePlayerPawn';icon.style.setProperty('--p',pigment.hex);icon.style.setProperty('--pLight',pigment.light);icon.style.setProperty('--pDark',pigment.dark);button.append(icon,name,scene,caption);
 return button;
}
async function animateLudoCapture(pawn,base,host){
 const start=pawn.getBoundingClientRect(),target=base.getBoundingClientRect();
 const ghost=pawn.cloneNode(true);ghost.classList.remove('legal','suggested');
 ghost.classList.add('captureGhost');
 Object.assign(ghost.style,{left:start.left+'px',top:start.top+'px',width:start.width+'px',height:start.height+'px',minWidth:'0',maxWidth:'none',margin:'0'});
 host.append(ghost);pawn.style.visibility='hidden';
 const dx=target.left+target.width/2-(start.left+start.width/2);
 const dy=target.top+target.height/2-(start.top+start.height/2);
 const animation=ghost.animate([
  {transform:'translate(0,0) scale(1)',opacity:1,offset:0},
  {transform:'translate('+Math.round(dx*.5)+'px,'+Math.round(dy*.5-26)+'px) scale(.9)',opacity:1,offset:.55},
  {transform:'translate('+Math.round(dx)+'px,'+Math.round(dy)+'px) scale(.77)',opacity:.2,offset:1}
 ],{duration:Math.min(720,Math.max(420,Math.hypot(dx,dy)*1.25)),easing:'cubic-bezier(.25,.65,.18,1)'});
 try{await animation.finished}catch(_e){}
 ghost.remove();
}
function formatSpinReceipt(stake,reward){
 const fmt=n=>n.toLocaleString('bn-BD');
 const net=reward-stake;
 return 'কর্তন: '+fmt(stake)+' · জমা: '+fmt(reward)+' · নিট পরিবর্তন: '+(net>0?'+':net<0?'−':'')+fmt(Math.abs(net))+' কয়েন';
}
function renderLudoSavedList(list,count,saves){
 list.replaceChildren();count.textContent='💾 Saved Matches ('+saves.length+')';
 if(!saves.length){const empty=document.createElement('p');empty.className='savedEmpty';empty.textContent='No saved matches on this phone yet.';list.append(empty);return [];}
 return saves.map(item=>{
  const row=document.createElement('div');row.className='savedGameRow';
  const meta=document.createElement('div');const title=document.createElement('b');title.textContent=({one:'2 Players',three:'3 Players',four:'4 Players',team:'2 vs 2 Teams',bot:'vs AI Model'}[item.mode]||'Color Ludo');
  const desc=document.createElement('small');const at=new Date(item.savedAt);
  desc.textContent=(Number.isNaN(at.getTime())?'Saved match':at.toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'}))+' · '+item.players+' players';
  meta.append(title,desc);
  const button=document.createElement('button');button.type='button';button.className='resumeMatch';button.textContent='▶ Resume';
  button.setAttribute('aria-label','Resume '+title.textContent+' saved '+desc.textContent);
  row.append(meta,button);list.append(row);return button;
 });
}
function renderLudoSoundControl(button,enabled){
 if(!button)return;button.textContent=enabled?'🔊 Sound':'🔇 Muted';button.setAttribute('aria-pressed',String(enabled));
}
function updateLudoDiceDisplay(b,label,pigment,itsTurn,die){
 b.setAttribute('aria-label',label+' '+(die&&itsTurn?'rolled '+die:'roll die'));
 b.style.setProperty('--dice-seat',pigment.hex);const icon=b.querySelector('.dicePlayerPawn');if(icon){icon.style.setProperty('--p',pigment.hex);icon.style.setProperty('--pLight',pigment.light);icon.style.setProperty('--pDark',pigment.dark);}
 b.querySelector('.diceSeatName').textContent=label;
 b.querySelector('.diceCaption').textContent=itsTurn?(die?' '+die:'ROLL'):'';
 const scene=b.querySelector('.cubeScene');let dim=scene.getBoundingClientRect().width;if(dim<=0)dim=34;b.style.setProperty('--diceHalf',Math.max(11,Math.round(dim/2))+'px');
}

// The bundled round handler writes the settled fields and starts the wheel in
// one turn. Keep the previous displayed amounts until its transform finishes.
function installShowReveal(){
 const wheel=document.getElementById('cwWheelCanvas');
 if(!wheel)return;
 const center=wheel.parentElement.querySelector('.cwWheelCenter');
 const fields=['cwLast','cwAvailable','headerCoins'].map(id=>document.getElementById(id));
 const css=document.createElement('style');
 css.textContent=`
 #cwWheelCanvas{transition:none!important}
 .cwWheelCenter[data-spinning]>*{display:none!important}
 .cwWheelCenter[data-spinning]::after{content:'ঘুরছে…';color:white;font-weight:700}
 body[data-play80-screen="crazyshow"] [data-wheel-pending]{position:relative;visibility:hidden!important}
 body[data-play80-screen="crazyshow"] [data-wheel-pending]::after{content:attr(data-wheel-pending);position:absolute;inset:0;visibility:visible;text-align:center;white-space:nowrap}
 body[data-wheel-spinning] .flightGoldCoin{visibility:hidden}
 `;
 document.head.append(css);
 let rotation=wheel.style.transform||'rotate(0deg)';
 let previous=fields.map(el=>el.textContent);
 let motion=null;
 function reveal(){
   const old=motion;
   motion=null;
   if(old)old.cancel();
   center.removeAttribute('data-spinning');
   document.body.removeAttribute('data-wheel-spinning');
   for(const el of fields)el.removeAttribute('data-wheel-pending');
   previous=fields.map(el=>el.textContent);
 }
 const observer=new MutationObserver(()=>{
   const target=wheel.style.transform||'rotate(0deg)';
   const start=rotation;
   rotation=target;
   if(document.hidden||document.body.dataset.play80Screen!=='crazyshow'){reveal();return;}
   if(start!==target){
     if(motion)reveal();
     center.setAttribute('data-spinning','');
     document.body.setAttribute('data-wheel-spinning','');
     fields.forEach((el,i)=>el.setAttribute('data-wheel-pending',previous[i]));
     // Preserve the unwrapped server-selected angle, including its full turns.
     // The horizontal end tangent gives zero angular speed at the pointer.
     const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?160:3000;
     const spin=wheel.animate([{transform:start},{transform:target}],{
       duration,easing:'cubic-bezier(0.18, 0.58, 0.48, 1)',fill:'none'
     });
     motion=spin;
     const finish=()=>{if(motion===spin)reveal();};
     spin.finished.then(finish,finish);
   }else if(!motion){
     const values=fields.map(el=>el.textContent);
     if(values[1]===previous[1])values[2]=previous[2];
     previous=values;
   }
 });
 observer.observe(wheel,{attributes:true,attributeFilter:['style']});
 for(const el of fields)observer.observe(el,{childList:true,subtree:true,characterData:true});
 document.addEventListener('visibilitychange',reveal);
 document.addEventListener('play80:screen-changed',reveal);
}

const api=Object.freeze({drawWheel,createDice,show3dDice,drawHistory,flightDraw,makeLudoCubeFace,paintLudoBoard,renderLudoStrip,renderLudoFrames,renderLudoFinished,ludoBoardPosition,renderCardHands,makeLudoPawn,stackLudoPawns,animateLudoDie,makeLudoDiceButton,animateLudoCapture,formatSpinReceipt,renderLudoSavedList,renderLudoSoundControl,updateLudoDiceDisplay});
if(typeof module==='object'&&module.exports)module.exports=api;else {
 root.Play80GameRenderers=api;
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installShowReveal,{once:true});
 else installShowReveal();
}
})(globalThis);
