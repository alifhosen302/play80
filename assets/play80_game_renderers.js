/* Signed visual renderers. No wagers, scoring, network, persistence or settlement. */
(function(root){
'use strict';
function drawWheel(canvas,wheelValues,wheelColors,wheelStake){const ctx=canvas.getContext('2d'),w=canvas.width,c=w/2,r=c-3;ctx.clearRect(0,0,w,w);const step=Math.PI*2/wheelValues.length;ctx.textAlign='center';ctx.textBaseline='middle';wheelValues.forEach((v,i)=>{const start=-Math.PI/2+i*step,end=start+step;ctx.beginPath();ctx.moveTo(c,c);ctx.arc(c,c,r,start,end);ctx.closePath();ctx.fillStyle=wheelColors[i];ctx.fill();ctx.strokeStyle='#f8edffc7';ctx.lineWidth=4;ctx.stroke();ctx.save();ctx.translate(c,c);ctx.rotate(start+step/2);ctx.fillStyle='#fff';ctx.font='900 '+(wheelStake>=1000?'27':'32')+'px system-ui';ctx.shadowColor='#000b';ctx.shadowBlur=3;ctx.fillText(v===0?'💣':String(v)+'×',r*.67,0);ctx.restore()});ctx.beginPath();ctx.arc(c,c,r,0,7);ctx.strokeStyle='#f7d8ff';ctx.lineWidth=10;ctx.stroke()}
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
 const slot=document.getElementById('cwBoostView').parentElement;
 const labels={'1':'1','2':'2','5':'5','10':'10',coin:'Coin Flip',pachinko:'Pachinko',gem:'Gem Draw',mega:'Credit Time'};
 const spots=Object.keys(labels),factors=[1,2,3,5];
 const panel=document.createElement('div');
 panel.className='cwDrawPanel';
 panel.innerHTML='<div class="cwReel"><small>বেটের ঘর</small><div><b>—</b></div></div><div class="cwReel"><small>বোনাস গুণক</small><div><b>—</b></div></div><span class="cwDrawNote" aria-live="polite">বেট বন্ধ হলে ড্র হবে</span>';
 slot.after(panel);
 const [spotReel,factorReel]=panel.querySelectorAll('.cwReel b');
 const note=panel.querySelector('.cwDrawNote');
 const choices=document.getElementById('cwBetChoices');
 const css=document.createElement('style');
 css.textContent=`
 #cwWheelCanvas{transition:none!important}
 #cwScene .cwTopSlot{display:none!important}
 .cwDrawPanel{display:grid;grid-template-columns:1.4fr 1fr;gap:5px;max-width:350px;margin:0 auto 8px;padding:7px 9px 4px;border:2px solid #e6b34e;border-radius:14px;background:linear-gradient(#4d214e,#231330);box-shadow:inset 0 0 0 2px #774635,0 0 12px #dda53744;text-align:center}
 .cwReel small{display:block;color:#ffe197;font-size:11px}.cwReel>div{overflow:hidden;height:31px;background:linear-gradient(#a88651,#ffedc5 35%,#fff3cd 56%,#c49a62);border-radius:6px;color:#49223b;font:bold 19px/31px system-ui}
 .cwReel b,.cwReel i{display:block;font-style:normal}.cwDrawNote{grid-column:1/-1;font-size:12px;color:#ffe6b1}
 #cwBetChoices [data-quote]::after{content:attr(data-quote);display:block;font:bold 11px/1.2 system-ui;color:#ffe296}
 #cwBetChoices [data-spot]{position:relative}
 #cwBetChoices .cwLandedFactor{position:absolute;inset:3px 4px auto auto;border-radius:8px;background:#ffd264;color:#381928;padding:1px 5px;font:bold 12px/1.2 system-ui;visibility:hidden;pointer-events:none}
 #cwBetChoices [data-boosted] .cwLandedFactor{visibility:visible}
 #cwBetChoices [data-boosted]{outline:2px solid #ffcf58;outline-offset:-3px}
 .cwFlyingFactor{position:fixed;z-index:10000;pointer-events:none;padding:3px 9px;color:#381928;background:#ffd264;border-radius:12px;font-weight:bold}
 .cwWheelCenter[data-spinning]>*{display:none!important}.cwWheelCenter[data-spinning]::after{content:attr(data-spinning);color:white;font-weight:700}
 body[data-play80-screen="crazyshow"] [data-wheel-pending]{position:relative;visibility:hidden!important}body[data-play80-screen="crazyshow"] [data-wheel-pending]::after{content:attr(data-wheel-pending);position:absolute;inset:0;visibility:visible;text-align:center;white-space:nowrap}
 body[data-wheel-spinning] .flightGoldCoin{visibility:hidden}
 `;
 document.head.append(css);
 let rotation=wheel.style.transform||'rotate(0deg)',previous=fields.map(el=>el.textContent);
 let motion=null,receipt=null,bridge=null,epoch=0,flight=null;
 const active=()=>!document.hidden&&document.body.dataset.play80Screen==='crazyshow';
 function clearQuotes(){
   for(const el of choices.querySelectorAll('[data-spot]')){
     el.removeAttribute('data-quote');el.removeAttribute('data-boosted');
     el.querySelector('.cwLandedFactor')?.remove();
   }
 }
 function idle(){
   for(const reel of [spotReel,factorReel])for(const anim of reel.getAnimations())anim.cancel();
   clearQuotes();spotReel.textContent='—';factorReel.textContent='—';note.textContent='বেট বন্ধ হলে ড্র হবে';
 }
 // Observe successful receipts from the installed shell. The original RPC arguments,
 // returned promise, debit, settlement and retry semantics belong to that shell.
 function listen(){
   const original=root.play80ShowWallet;
   if(typeof original!=='function'||original===bridge)return;
   bridge=function(...args){
     const pending=original.apply(this,args),version=epoch;
     pending.then(row=>{
       if(!active()||version!==epoch)return;
       if(!row.settled&&receipt?.id!==row.id){if(motion){epoch++;reveal();}idle();}
       receipt=row;
     },()=>{});
     return pending;
   };
   root.play80ShowWallet=bridge;
 }
 function reveal(){
   const old=motion;motion=null;if(old)old.cancel();
   flight?.remove();flight=null;
   center.removeAttribute('data-spinning');document.body.removeAttribute('data-wheel-spinning');
   for(const el of fields)el.removeAttribute('data-wheel-pending');
   previous=fields.map(el=>el.textContent);
 }
 function reset(){epoch++;receipt=null;reveal();idle();listen();}
 function roll(reel,items,winner,duration){
   const values=[...items,...items,winner];
   reel.replaceChildren(...values.map(value=>{const el=document.createElement('i');el.textContent=value;return el;}));
   const distance=(values.length-1)*reel.parentElement.clientHeight;
   const anim=reel.animate([{transform:'translateY(0)'},{transform:'translateY(-'+distance+'px)'}],{duration,easing:'cubic-bezier(.2,.55,.35,1)',fill:'forwards'});
   return anim.finished.then(()=>{if(reel.lastChild?.textContent===winner)reel.textContent=winner;anim.cancel();},()=>{});
 }
 function quotes(row){
   for(const btn of choices.querySelectorAll('[data-spot]')){
     const key=btn.dataset.spot,stake=Number(row.bets?.[key]||0);
     const rate=row.spot_rates?.[key]??(Number(key)*(key===row.boost?row.factor:1));
     if(stake&&rate>0)btn.dataset.quote='জিতলে '+(stake*rate).toLocaleString('bn-BD')+' কয়েন';
     if(key===row.boost&&row.factor>1)btn.dataset.boosted='';
   }
 }
 async function draw(row,start,target,token){
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   const factor=Number(row.factor),label=labels[row.boost]||'—';
   const current=()=>token===epoch&&active();
   center.dataset.spinning='বোনাস ড্র';document.body.dataset.wheelSpinning='';
   fields.forEach((el,i)=>el.setAttribute('data-wheel-pending',previous[i]));
   note.textContent='বোনাস ড্র চলছে';
   // Hold the preceding angle throughout both reels and the flying badge.
   const spin=wheel.animate([{transform:start},{transform:target}],{duration:reduced?200:4500,easing:'cubic-bezier(.18,.58,.48,1)'});
   motion=spin;spin.pause();spin.currentTime=0;
   await Promise.all([roll(spotReel,spots.map(k=>labels[k]),label,reduced?60:780),roll(factorReel,factors.map(n=>n+'×'),factor+'×',reduced?80:1100)]);
   if(!current())return;
   const dest=Array.from(choices.querySelectorAll('[data-spot]')).find(el=>el.dataset.spot===row.boost);
   let landed=null;
   if(factor>1&&dest){
     landed=document.createElement('span');landed.className='cwLandedFactor';landed.textContent=factor+'×';
     // The shell updates the final child with the stake on every countdown tick.
     dest.insertBefore(landed,dest.lastChild);
   }
   if(landed&&!reduced){
     const from=factorReel.parentElement.getBoundingClientRect(),to=landed.getBoundingClientRect();
     const badge=document.createElement('span');flight=badge;badge.className='cwFlyingFactor';badge.textContent=factor+'×';
     badge.style.left=(from.left+from.width/2)+'px';badge.style.top=(from.top+from.height/2)+'px';document.body.append(badge);
     const move=badge.animate([{transform:'translate(-50%,-50%)'},{transform:'translate(calc(-50% + '+(to.left+to.width/2-from.left-from.width/2)+'px),calc(-50% + '+(to.top+to.height/2-from.top-from.height/2)+'px))'}],{duration:520,easing:'ease-in-out'});
     await move.finished.catch(()=>{});badge.remove();if(!current())return;flight=null;
   }
   quotes(row);note.textContent=factor===1?'১× · বাড়তি বোনাস নেই':label+' ঘরে '+factor+'× বোনাস';
   center.dataset.spinning='ঘুরছে…';spin.play();
   await spin.finished.catch(()=>{});
   if(current()&&motion===spin)reveal();
 }
 const observer=new MutationObserver(()=>{
   const target=wheel.style.transform||'rotate(0deg)',start=rotation;rotation=target;
   if(!active())return;
   if(start!==target&&receipt?.settled){
     if(motion)reveal();
     void draw(receipt,start,target,++epoch);
   }else if(!motion){
     const values=fields.map(el=>el.textContent);
     if(values[1]===previous[1])values[2]=previous[2];
     previous=values;
   }
 });
 observer.observe(wheel,{attributes:true,attributeFilter:['style']});
 for(const el of fields)observer.observe(el,{childList:true,subtree:true,characterData:true});
 document.addEventListener('visibilitychange',reset);document.addEventListener('play80:screen-changed',reset);listen();
}

function installSpinTime(){
 const screen=document.getElementById('screen-wheel'),wheel=document.getElementById('wheelRot');
 const result=document.getElementById('wheelResult'),header=document.getElementById('headerCoins');
 if(!screen||!wheel||!result||!header)return;
 const center=screen.querySelector('.wheelCenter'),picker=screen.querySelector('#boardPicker');
 if(!picker)return;
 const legacy=screen.querySelector('#spinBtn');if(legacy)legacy.hidden=true;
 picker.replaceChildren();picker.className='p8-spin-stake-panel';
 const title=document.createElement('label');title.htmlFor='p8SpinStake';title.textContent='বেটের পরিমাণ';
 const input=document.createElement('input');input.id='p8SpinStake';input.type='number';input.min='1';input.max='1000';input.step='1';input.inputMode='numeric';input.value='10';input.setAttribute('aria-label','বেটের পরিমাণ');
 const presets=document.createElement('div');presets.className='p8-spin-presets';
 const options=[1,5,10,20,50,100,200,500,1000].map(n=>{const b=document.createElement('button');b.type='button';b.className='boardBtn';b.dataset.spinAmount=n;b.textContent=n.toLocaleString('bn-BD');presets.append(b);return b;});
 const bet=document.createElement('button');bet.type='button';bet.id='p8SpinConfirm';bet.className='action';bet.textContent='বেট ধরুন';
 picker.append(title,input,presets,bet);
 const headline=screen.querySelector('.eyebrow');if(headline)headline.textContent='SPIN TIME · MULTIPLIERS';
 const values=[0,5,1,0,5,1,0,5,1,0,1,0],colors=values.map(v=>v===5?'#713bcc':v===1?'#239786':'#b54061');
 drawWheel(document.getElementById('wheelCanvas'),values,colors,1);
 const snapshot=document.createElement('span');snapshot.id='spinTimeBalance';header.after(snapshot);
 const css=document.createElement('style');
 css.textContent='#spinTimeBalance,#screen-wheel #spinBtn{display:none!important}body[data-play80-screen="wheel"] .footerNav{display:none!important}body[data-play80-screen="wheel"] .app{padding-bottom:env(safe-area-inset-bottom,0px)!important}body[data-play80-screen="wheel"] #screen-wheel{padding-bottom:calc(18px + env(safe-area-inset-bottom,0px))!important}body[data-play80-screen="wheel"][data-timed-spin] #headerCoins{display:none!important}body[data-play80-screen="wheel"][data-timed-spin] #spinTimeBalance{display:inline!important}#wheelRot{transition:none!important;will-change:transform}#screen-wheel .boardBtn:disabled{pointer-events:none}#screen-wheel .p8-spin-stake-panel{display:grid;gap:8px;padding:12px;border:1px solid #8a6bab;border-radius:14px;background:linear-gradient(145deg,#302049,#17172d);margin:10px 0}#screen-wheel .p8-spin-stake-panel label{color:#ffe4a7;font-weight:700;font-size:14px}#p8SpinStake{width:100%;box-sizing:border-box;min-height:44px;padding:9px 12px;border:1px solid #796098;border-radius:10px;background:#151329;color:#fff;font-size:17px}#screen-wheel .p8-spin-presets{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}#screen-wheel .p8-spin-presets .boardBtn{width:100%;min-width:0;min-height:36px;padding:6px;font-size:14px}#p8SpinConfirm{width:100%;margin:0;min-height:46px;background:linear-gradient(135deg,#874cdb,#6028b1);color:#fff;border:1px solid #c89bf8;border-radius:12px;font-weight:800}';
 document.head.append(css);
 screen.querySelectorAll('.ruleStats strong').forEach((el,i)=>el.textContent=['60%','5%','35%'][i]);
 const amount=n=>Number(n).toLocaleString('bn-BD');
 let epoch=0,account='',row=null,until=0,busy=false,timer=null,animation=null,angle=0;
 function active(){return !document.hidden&&document.body.dataset.play80Screen==='wheel';}
 function present(){
   const left=Math.max(0,until-performance.now()),open=row?.phase==='bet'&&left>0;
   const locked=!open||busy||row.stake>0;input.disabled=locked;bet.disabled=locked||!Number.isInteger(Number(input.value))||Number(input.value)<1||Number(input.value)>1000;for(const btn of options){btn.disabled=locked;btn.classList.toggle('selected',Number(btn.dataset.spinAmount)===Number(input.value));}bet.textContent=row?.stake?'বেট গৃহীত · '+amount(row.stake):'বেট ধরুন';
   if(row?.phase==='bet')center.textContent=open?Math.ceil(left/1000)+' সেঃ':'…';
 }
 function stop(){
   epoch++;clearTimeout(timer);timer=null;
   animation?.cancel();animation=null;row=null;busy=false;until=0;account='';
   document.body.removeAttribute('data-timed-spin');
 }
 function schedule(action,ms){
   clearTimeout(timer);timer=setTimeout(()=>{if(active())void sync(action);},ms);
 }
 function spin(r){
   const current=angle%360,landing=(360-(r.sector+.5)*30)%360;
   const target=angle+4*360+(landing-current+360)%360;
   const start=angle;angle=target;wheel.style.transform='rotate('+target+'deg)';
   center.textContent='ঘুরছে…';result.textContent='চাকা ঘুরছে…';
   const time=Number(r.ms),motion=wheel.animate([{transform:'rotate('+start+'deg)'},{transform:'rotate('+target+'deg)'}],
     {duration:Math.max(1,time),easing:'cubic-bezier(.2,.65,.46,1)'});animation=motion;
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)motion.effect.updateTiming({duration:Math.min(time,160)});
   const version=epoch;
   motion.finished.then(()=>{if(epoch===version){animation=null;schedule('read',Math.max(0,until-performance.now())+30);}},()=>{});
 }
 async function sync(action,stake){
   if(!active()||busy)return;
   const cloud=root.Play80Cloud,user=cloud?.user?.()?.id;
   if(!user){stop();center.textContent='—';result.textContent='খেলতে লগইন করুন';present();return;}
   if(account&&user!==account)stop();
   account=user;const version=epoch;busy=true;clearTimeout(timer);present();
   try{
     const r=await cloud.rpc('play80_timed_spin',{p_action:action,p_round:row?.id||null,p_stake:stake??null});
     if(version!==epoch||!active()||cloud.user()?.id!==user)return;
     const before=row;row=r;until=performance.now()+Number(r.ms);
     snapshot.textContent=amount(r.balance);document.body.dataset.timedSpin='';
     if(r.stake&&r.stake!==before?.stake){
       input.value=String(r.stake);
     }
     if(action==='bet'||(r.phase==='result'&&r.stake>0))void cloud.reloadAccount().catch(()=>{});
     if(r.phase==='bet'){
       result.className='result';result.textContent=r.stake?'বেট গৃহীত · কর্তন '+amount(r.stake)+' কয়েন':'পরিমাণ নির্বাচন করে বেট ধরুন চাপুন';
       schedule('read',Number(r.ms)+25);
     }else if(r.phase==='spin'){
       if(before?.phase!=='spin'||before.id!==r.id)spin(r);
       else schedule('read',Number(r.ms)+35);
     }else{
       const multiplier=[0,5,1,0,5,1,0,5,1,0][r.sector];
       if(before?.phase!=='spin'||before.id!==r.id){
         angle=(360-(r.sector+.5)*30)%360;wheel.style.transform='rotate('+angle+'deg)';
       }
       center.textContent=multiplier?multiplier+'×':'💣';
       result.className=r.reward?'result win':'result';
       result.textContent=r.stake?formatSpinReceipt(r.stake,r.reward):'এই রাউন্ডে বেট ছিল না';
       schedule('next',1500);
     }
   }catch(error){
     if(version===epoch){result.textContent=error.message||'সংযোগ আবার যাচাই হচ্ছে';schedule('read',650);}
   }finally{if(version===epoch){busy=false;present();}}
 }
 for(const btn of options)btn.addEventListener('click',()=>{input.value=btn.dataset.spinAmount;present();});
 input.addEventListener('input',present);
 bet.addEventListener('click',()=>{const n=Number(input.value);if(!active()||busy||row?.phase!=='bet'||row.stake||performance.now()>=until||!Number.isInteger(n)||n<1||n>1000)return;void sync('bet',n);});
 function enter(){stop();if(active()){center.textContent='…';result.textContent='রাউন্ড লোড হচ্ছে…';present();void sync('read');}}
 document.addEventListener('play80:screen-changed',enter);document.addEventListener('visibilitychange',enter);
 setInterval(()=>{if(active()){if(account&&root.Play80Cloud?.user?.()?.id!==account)enter();else present();}},100);
 enter();
}

const api=Object.freeze({drawWheel,createDice,show3dDice,drawHistory,flightDraw,makeLudoCubeFace,paintLudoBoard,renderLudoStrip,renderLudoFrames,renderLudoFinished,ludoBoardPosition,renderCardHands,makeLudoPawn,stackLudoPawns,animateLudoDie,makeLudoDiceButton,animateLudoCapture,formatSpinReceipt,renderLudoSavedList,renderLudoSoundControl,updateLudoDiceDisplay});
if(typeof module==='object'&&module.exports)module.exports=api;else {
 root.Play80GameRenderers=api;
 const install=()=>{installShowReveal();installSpinTime();};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});
 else install();
}
})(globalThis);

/* Scratch Path v1 — bridge the bundled IIFE through its exported wallet and screen events. */
(function(){
'use strict';
if(typeof window==='undefined'||typeof document==='undefined')return;
function install(){
 const original=window.play80Orchard;if(typeof original!=='function')return;
 const screen=document.getElementById('screen-arcade'),play=document.getElementById('arcadePlay'),actions=document.getElementById('arcadeActions'),status=document.getElementById('arcadeStatus');
 if(!screen||!play||!actions||!status)return;
 const rates=[130,170,230,320,500];
 const uuid=()=>{const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;const h=Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);};
 const onScratch=()=>document.body.dataset.play80Screen==='arcade'&&screen.dataset.table==='scratch';
 let ctx=null;
 const active=v=>ctx===v&&onScratch()&&window.Play80Cloud?.user?.()?.id===v.uid;
 function makeContext(){return {visit:uuid(),uid:window.Play80Cloud?.user?.()?.id,mode:'checking',pending:null,mounted:false};}
 function text(tag,value,cls){const e=document.createElement(tag);e.textContent=value;if(cls)e.className=cls;return e;}
 const css=text('style',`
 #screen-arcade[data-table="scratch"] .p8-scratch-loading{min-height:100px}
 #screen-arcade[data-table="scratch"] .p8ScratchPath{box-sizing:border-box;width:100%;padding:14px 9px;border:1px solid #bda063;border-radius:18px;background:radial-gradient(ellipse at top,#4a3067,#17152f 70%);box-shadow:inset 0 0 25px #ac7de31a,0 8px 24px #08061280;color:#f5dfaf}
 .p8ScratchPath h2{font-size:clamp(19px,5.6vw,28px);text-align:center;margin:0 0 6px;color:#ffe3a0}
 .p8ScratchPath .p8ScratchStep{text-align:center;font-size:12px;color:#e1c9ef;margin:0 0 12px;min-height:16px}
 .p8ScratchPath .p8ScratchRows{display:grid;gap:7px}
 .p8ScratchPath .p8ScratchRow{display:grid;grid-template-columns:clamp(43px,13vw,65px) repeat(5,minmax(0,1fr));align-items:center;gap:4px;padding:5px;border:1px solid transparent;border-radius:10px;opacity:.38}
 .p8ScratchPath .p8ScratchRow.is-active{opacity:1;border-color:#f7cf76;background:#8d61ba40;box-shadow:0 0 14px #f5cb7060}
 .p8ScratchPath .p8ScratchRow.is-complete{opacity:.84}
 .p8ScratchPath .p8ScratchRow strong{font-size:clamp(12px,3.7vw,18px);color:#ffdd90;text-align:center;white-space:nowrap}
 .p8ScratchPath .p8ScratchRow button{min-width:0;width:100%;aspect-ratio:.9;min-height:35px;height:auto;padding:0!important;margin:0!important;border:1px solid #9a75ca!important;border-radius:8px;background:linear-gradient(140deg,#553983,#251d43)!important;color:#e6d2ff!important;font-size:clamp(16px,5vw,24px);box-shadow:inset 0 0 9px #b794e233}
 .p8ScratchPath .p8ScratchRow.is-active button:not(:disabled){border-color:#ffda84!important;background:linear-gradient(140deg,#9870cb,#54327d)!important;box-shadow:0 0 10px #e6bd5d55}
 .p8ScratchPath .p8ScratchRow button:disabled{cursor:default;opacity:1}
 .p8ScratchPath .p8ScratchRow button.opened{background:linear-gradient(135deg,#584030,#31223e)!important;border-color:#e6b95f!important}
 #arcadeActions.p8ScratchActions{display:grid!important;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center}
 #arcadeActions.p8ScratchActions label{min-width:0;display:grid;gap:4px}
 #arcadeActions.p8ScratchActions input{width:100%;min-width:0;box-sizing:border-box}
 #arcadeActions.p8ScratchActions .cupStakeChips,#arcadeActions.p8ScratchActions [data-scratch="cash"],#arcadeActions.p8ScratchActions [data-scratch="retry"]{grid-column:1/-1}
 #arcadeActions.p8ScratchActions [hidden]{display:none!important}
 #screen-arcade[data-table="scratch"] .p8ScratchPath .p8ScratchRow button:focus-visible{outline:2px solid #ffe29c}
 `);
 document.head.append(css);
 function mount(v,initial){
  if(!active(v)||v.mounted)return;v.mounted=true;v.mode='path';
  let state=initial,busy=false,ready=!!initial,startKey=null;const cells=[],rows=[];
  play.classList.remove('forestArena');play.replaceChildren();
  const panel=text('div','','p8ScratchPath'),title=text('h2','Scratch Cards'),notice=text('p','','p8ScratchStep'),board=text('div','','p8ScratchRows');
  panel.append(title,notice,board);play.append(panel);
  actions.replaceChildren();actions.classList.add('p8ScratchActions');
  const label=text('label','বেটের কয়েন'),input=text('input','');input.type='number';input.min='1';input.max='1000000';input.step='1';input.value='10';input.inputMode='numeric';label.append(input);
  const button=(value,kind)=>{const b=text('button',value);b.type='button';b.dataset.scratch=kind;return b;};
  const start=button('বেট দিন','start'),cash=button('ক্যাশ আউট','cash'),retry=button('আবার চেষ্টা করুন','retry'),chips=text('div','','cupStakeChips');
  actions.append(label,start,cash,retry,chips);retry.hidden=ready;
  for(let row=0;row<5;row++){
   const line=text('div','','p8ScratchRow');line.dataset.scratchRow=row;line.append(text('strong',(rates[row]/100).toFixed(2)+'×'));board.append(line);rows.push(line);
   for(let col=0;col<5;col++){const b=text('button','✧');b.type='button';b.dataset.scratchCell=col;b.setAttribute('aria-label','Row '+(row+1)+', column '+(col+1));b.onclick=()=>{if(!busy&&ready&&state?.id&&state.paid===null&&state.picks.length===row)void send('pick',col);};cells.push(b);line.append(b);}
  }
  for(const n of [1,2,10,20,50,100,200,500,1000]){const b=text('button',String(n));b.type='button';b.onclick=()=>{input.value=n;paint();};chips.append(b);}
  function paint(){
   const live=!!state?.id&&state.paid===null,depth=state?.picks?.length||0;
   label.hidden=start.hidden=chips.hidden=live;start.disabled=busy||!ready;input.disabled=busy||!ready;
   cash.hidden=!(live&&depth>0);cash.disabled=busy||!ready;if(!cash.hidden)cash.textContent='ক্যাশ আউট · '+Math.floor(state.stake*rates[depth-1]/100)+' কয়েন';
   for(const b of chips.children){b.disabled=busy||!ready;b.setAttribute('aria-pressed',String(Number(b.textContent)===Number(input.value)));}
   rows.forEach((line,row)=>{line.classList.toggle('is-active',live&&row===depth);line.classList.toggle('is-complete',row<depth);});
   cells.forEach((b,i)=>{const row=Math.floor(i/5),sym=state?.symbols?.[i];b.disabled=busy||!ready||!live||row!==depth;b.textContent=sym==='star'?'⭐':sym==='bomb'?'💣':'✧';b.classList.toggle('opened',!!sym);});
   notice.textContent=live?'সারি '+(depth+1)+' · একটি ঘর নির্বাচন করুন':!ready?'বোর্ড লোড হচ্ছে…':state?.id&&state.paid===0?'রাউন্ড শেষ': 'বেট দিয়ে প্রথম সারি শুরু করুন';
  }
  async function send(action,col=null){
   if(!active(v)||busy)return;const stake=Number(input.value);
   if(action==='start'&&(!Number.isSafeInteger(stake)||stake<1||stake>1000000)){status.textContent='সঠিক পরিমাণ লিখুন।';return;}
   if(action==='start'&&!startKey)startKey=uuid();busy=true;retry.hidden=true;paint();
   try{const cloud=window.Play80Cloud;const row=await cloud.rpc('play80_scratch_path',{p_visit:v.visit,p_action:action,p_id:action==='start'?startKey:state?.id||null,p_stake:action==='start'?stake:null,p_step:state?.picks?.length||0,p_cell:col,p_intro_ack:action==='start'});
    if(!active(v))return;if(row.legacy_game||!Array.isArray(row.picks)||!Number.isInteger(row.intro_remaining))throw Error('Round response not ready');
    state=row;ready=true;startKey=null;status.textContent=!row.id?'বেট দিয়ে শুরু করুন':row.paid===null?'বেট · '+row.stake+' কয়েন':row.paid>0?'ফেরত '+row.paid+' কয়েন':'বেট হারিয়েছেন';void cloud.reloadAccount().catch(()=>{});
   }catch(e){if(active(v)){ready=false;retry.hidden=false;status.textContent=e.message||'সংযোগ যাচাই করুন।';}}
   finally{busy=false;if(active(v))paint();}
  }
  start.onclick=()=>void send('start');cash.onclick=()=>void send('cash');retry.onclick=()=>void send(startKey?'start':'read');input.oninput=paint;
  status.textContent=state?.id?'বেট · '+state.stake+' কয়েন':'বেট দিয়ে শুরু করুন';paint();
 }
 document.addEventListener('play80:screen-changed',()=>{actions.classList.remove('p8ScratchActions');ctx=onScratch()?makeContext():null;});
 window.play80Orchard=async function(payload){
  if(!onScratch()||!['scratch','scratch25'].includes(payload?.p_game))return original.apply(this,arguments);
  const v=ctx||(ctx=makeContext());
  if(payload.p_action!=='read'){if(v.mode==='legacy')return original.apply(this,arguments);throw Error('Use the active Scratch Path board');}
  if(v.mode==='legacy')return original.apply(this,arguments);
  if(!v.pending)v.pending=Promise.resolve().then(()=>window.Play80Cloud.rpc('play80_scratch_path',{p_visit:v.visit,p_action:'read'})).then(row=>{
   if(row.legacy_game){v.mode='legacy';return row;}v.mode='path';return row;
  }).catch(error=>{v.mode='path';return null;});
  const row=await v.pending;if(!active(v))throw Error('View closed');
  if(v.mode==='legacy')return original.apply(this,arguments);
  // Both bundled legacy read calls finish in microtasks before this task mounts the replacement.
  setTimeout(()=>mount(v,row),0);
  return {id:null,paid:null,picks:[],symbols:{},balance:row?.balance,held_balance:row?.held_balance};
 };
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();

/* Timed Plinko v2: six-second server window, disclosed 100-stake visit cycle, and remote Rules Panel. */
(function(){
'use strict';
if(typeof window==='undefined'||typeof document==='undefined')return;

function installPlinkoRulesDisclosure(){
 const render=()=>{
  const overlay=document.getElementById('p8RulesOverlay');
  const title=document.getElementById('p8RulesTitle');
  const body=document.getElementById('p8RulesBody');
  if(!overlay?.classList.contains('open')||title?.textContent.trim()!=='Plinko'||!body)return;
  if(body.querySelector('[data-plinko-v2-marker]'))return;
  body.replaceChildren();
  const heading=value=>{const h=document.createElement('h3');h.textContent=value;body.append(h);};
  const paragraph=value=>{const p=document.createElement('p');p.textContent=value;body.append(p);};
  const list=items=>{const ol=document.createElement('ol');for(const value of items){const li=document.createElement('li');li.textContent=value;ol.append(li);}body.append(ol);};
  heading('HOW TO PLAY');
  list([
   'Choose the virtual-coin stake you want to use with the suggested amount buttons or the amount field.',
   'Place your bet during the six-second betting countdown. The server accepts one stake for the round.',
   'When the countdown ends, betting closes and the ball is released automatically. You cannot add or change a stake while the ball is dropping or after the result.',
   'The accepted stake is deducted once from your main PLAY80 virtual wallet. A round without an accepted bet does not deduct coins.',
   'Wait for the ball to land. The server-selected slot is the official result; the animation only displays that result.',
   'Any return is credited once after the result is settled. A new six-second betting window opens for the next round.'
  ]);
  heading('MULTIPLIERS AND RETURNS');
  const returns=document.createElement('ul');
  for(const value of [
   '0× — Returns 0 coins. The full accepted stake is lost.',
   '1× — Returns the original stake. This is a stake return, not a profit.',
   '2× — Returns 2 times the stake in total, including the original stake.',
   '5× — Returns 5 times the stake in total, including the original stake.'
  ]){const li=document.createElement('li');li.textContent=value;returns.append(li);}
  body.append(returns);
  heading('FIXED 100-ROUND DISTRIBUTION');
  paragraph('The server follows the exact outcome counts below for every 100 accepted, coin-funded bets in one visit. Each row shows how many results of each multiplier occur in that stage.');
  const table=document.createElement('table');
  table.setAttribute('aria-label','Plinko fixed 100-round outcome distribution');
  table.style.cssText='width:100%;border-collapse:collapse;margin:10px 0 16px;font-size:13px;text-align:center';
  const head=document.createElement('thead'),hr=document.createElement('tr');
  for(const value of ['Accepted rounds','0×','1×','2×','5×']){const th=document.createElement('th');th.textContent=value;th.style.cssText='padding:8px 4px;border-bottom:1px solid #bda6df;color:#ffe3a2';hr.append(th);}
  head.append(hr);table.append(head);
  const rows=[
   ['1–60','43','12','5','0'],
   ['61–80','13','4','3','0'],
   ['81–100','10','4','2','4'],
   ['TOTAL','66','20','10','4']
  ];
  const tbody=document.createElement('tbody');
  for(const values of rows){const tr=document.createElement('tr');values.forEach((value,index)=>{const td=document.createElement('td');td.textContent=value;td.style.cssText='padding:8px 4px;border-bottom:1px solid #8c79aa66'+(index===0?';text-align:left':'');if(values[0]==='TOTAL')td.style.fontWeight='900';tr.append(td);});tbody.append(tr);}
  table.append(tbody);body.append(table);
  heading('HOW THE SCHEDULE WORKS');
  paragraph('Rounds 1–60 contain 43 results of 0×, 12 results of 1× and five results of 2×. No 5× result is scheduled in this stage.');
  paragraph('Rounds 61–80 contain 13 results of 0×, four results of 1× and three results of 2×. No 5× result is scheduled in this stage.');
  paragraph('Rounds 81–100 contain ten results of 0×, four results of 1×, two results of 2× and four results of 5×. The 5× multiplier appears only in these final twenty accepted rounds.');
  paragraph('The server enforces the exact counts for each stage. The order of outcomes is randomized within that stage, but the result is not fully random and is not an independent random Plinko draw.');
  paragraph('Only accepted bets count toward the 100-round schedule. Empty betting windows and rounds with no accepted stake do not consume a position in the schedule.');
  heading('VISIT RESET AND ACTIVE ROUNDS');
  paragraph('Leaving Plinko and entering it again starts a new 100-round visit cycle at round 1. The counter is reset for that new visit.');
  paragraph('If a bet was already accepted before you left, that recorded round is preserved and settled first. The next new-visit bet then starts at round 1; the accepted old round is not charged again.');
  paragraph('Only one active Plinko visit is allowed per account. Opening Plinko in another app session or device takes over the active visit. Any already accepted stake remains recorded and is settled.');
  paragraph('If you remain in the same visit after round 100, the next accepted bet starts a new cycle at round 1.');
  heading('RETURN SUMMARY');
  paragraph('With the same stake on all 100 accepted bets, the scheduled total return is 60% of the total stake. For 100 equal one-coin stakes, 60 coins are returned in total: a 40% average net loss over the complete cycle. This is a schedule summary, not a guarantee for an individual visit.');
  paragraph('If stake amounts differ between rounds, the actual total coin return depends on the amount staked on each result. Leaving and re-entering resets the schedule.');
  heading('MAIN WALLET AND VIRTUAL COINS');
  paragraph('Plinko uses the main PLAY80 virtual-coin wallet. There is no separate practice wallet. Virtual coins have no cash value and cannot be redeemed or converted into money.');
  paragraph('The wallet debit and any server-confirmed return are recorded by the server. Do not treat the displayed ball animation as a separate result from the server record.');
  const marker=document.createElement('span');marker.hidden=true;marker.dataset.plinkoV2Marker='true';body.append(marker);
  body.scrollTop=0;
 };
 const observer=new MutationObserver(render);
 observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
 render();
}
function install(){
 installPlinkoRulesDisclosure();
 const panel=document.getElementById('screen-arcade'),actions=document.getElementById('arcadeActions'),status=document.getElementById('arcadeStatus');
 if(!panel||!actions||!status)return;
 let acknowledged=false,ctx=null;
 const inPlinko=()=>document.body.dataset.play80Screen==='arcade'&&panel.dataset.table==='plinko';
 document.addEventListener('click',e=>{
  if(e.target?.closest?.('#p8RulesAccept')&&document.getElementById('p8RulesOverlay')?.classList.contains('open')){
   acknowledged=document.getElementById('p8RulesTitle')?.textContent.trim()==='Plinko'&&!!document.querySelector('#p8RulesBody [data-plinko-v2-marker]');
  }
 },true);
 // The packaged openPlinko is private. Its screen event precedes its synchronous
 // board setup and legacy read. Suppress only that obsolete read; no other API is changed.
 document.addEventListener('play80:screen-changed',()=>{
  if(ctx){ctx.stop?.();ctx=null;}
  if(!inPlinko()){acknowledged=false;return;}
  const cloud=window.Play80Cloud,uid=cloud?.user?.()?.id,consent=acknowledged;acknowledged=false;
  const v={cloud,uid,consent,stop:null};ctx=v;
  const bridge=cloud&&{...cloud,rpc:(name,args)=>name==='play80_plinko_play'?Promise.resolve({id:null}):cloud.rpc(name,args)};
  if(bridge)window.Play80Cloud=bridge;
  queueMicrotask(()=>{
   if(window.Play80Cloud===bridge)window.Play80Cloud=cloud;
   if(ctx!==v||!inPlinko())return;
   mount(v);
  });
 });
 function mount(v){
 const pegs=document.getElementById('plinkoPegs'),bins=document.getElementById('plinkoBins'),ball=document.getElementById('fallingPegBall'),stakePanel=document.getElementById('tableStake');
 if(!pegs||!bins||!ball||!stakePanel)return;
 const note=bins.nextElementSibling?.tagName==='P'?bins.nextElementSibling:document.createElement('p');note.setAttribute('aria-live','polite');if(!note.isConnected)bins.after(note);
 const rates=[5,2,0,1,5,0,1,2,5,0,1,2,0,5,0];
 const legacyRates=[5,2,0,1,2,0,1,5,1,0,2,1,0,2,5];
 const labelBins=values=>{Array.from(bins.children).forEach((cell,i)=>{cell.textContent=values[i]+'×';});};
 labelBins(rates);
 const button=document.createElement('button');button.type='button';button.id='p8PlinkoConfirm';button.textContent='বেট দিন';button.disabled=true;actions.replaceChildren(button);
 const {cloud,uid}=v,active=()=>ctx===v&&inPlinko()&&window.Play80Cloud?.user?.()?.id===uid;
 const arHelp=message=>{status.textContent=message;};
 const stake=()=>Number(stakePanel.querySelector('input')?.value);
 const validTableStake=()=>Number.isSafeInteger(stake())&&stake()>=1&&stake()<=1000000;
 if(!v.consent||!uid||!cloud?.rpc){note.textContent='নিয়ম গ্রহণ করে আবার গেম খুলুন';for(const el of stakePanel.querySelectorAll('input,button'))el.disabled=true;return;}
 const visitId=(()=>{try{if(window.crypto?.randomUUID)return window.crypto.randomUUID();}catch(_){}return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const n=Math.random()*16|0;return (c==='x'?n:(n&3|8)).toString(16);});})();
 let state=null,deadline=0,busy=false,retryAt=0,shown='',animation=null,timer=null,initialized=false;
 const stop=()=>{clearTimeout(timer);animation?.cancel();document.removeEventListener('visibilitychange',onVisibility);};
 v.stop=stop;
 const onVisibility=()=>{if(active()&&!document.hidden&&!busy){clearTimeout(timer);if(initialized)void sync();else void beginVisit();tick();}};
 function paint(){
  const left=Math.max(0,Math.ceil((deadline-performance.now())/1000));
  const accepting=state?.phase==='bet'&&left>0&&state.stake==null&&!busy;
  button.disabled=!accepting;
  for(const el of stakePanel.querySelectorAll('input,button'))el.disabled=!accepting;
  if(!state){note.textContent='রাউন্ড লোড হচ্ছে…';return;}
  const cycle=Number(state.cycle_round)>0?'রাউন্ড '+state.cycle_round+'/100':'আগের রাউন্ড';
  if(state.phase==='bet'){note.textContent=cycle+' · '+(left?'বেটের সময় · '+left+' সেকেন্ড':'বেট বন্ধ · বল ছাড়া হচ্ছে…');button.textContent=state.stake==null?'বেট দিন':'বেট গ্রহণ হয়েছে · '+state.stake;}
  else if(state.phase==='drop'){note.textContent=cycle+' · বল পড়ছে…';button.textContent='বেট বন্ধ';}
  else if(state.phase==='result'){note.textContent=state.stake==null?'কোনো বেট ছিল না · পরবর্তী বেট '+cycle:cycle+' · '+(state.cycle_round==null?legacyRates:rates)[state.slot]+'× · ফেরত '+(state.paid?state.reward:'অপেক্ষা করুন')+' কয়েন';button.textContent='পরবর্তী রাউন্ড';}
 }
 function show(r){
  const key=r.round+':'+r.phase;if(shown===key)return;shown=key;
  labelBins(r.stake!=null&&r.cycle_round==null?legacyRates:rates);
  if(r.phase==='bet'){animation?.cancel();animation=null;bins.querySelector('.landed')?.classList.remove('landed');ball.style.left='50%';ball.style.top='0%';}
  else if(r.phase==='drop'&&Number.isInteger(r.slot)){
   const slot=r.slot;let right=0;const frames=[{left:'50%',top:'0%',offset:0}];
   for(let row=0;row<14;row++){const current=7.5+right-row/2,remaining=14-row,goRight=slot-right===remaining||(slot>right&&Math.random()<(slot-right)/remaining),top=(row+1)*100/15;
    frames.push({left:(current*100/15)+'%',top:'calc('+top+'% - 8px)',offset:(row+1)/15,easing:'cubic-bezier(.25,.08,.65,1)'});
    frames.push({left:((current+(goRight?.33:-.33))*100/15)+'%',top:(top+1.5)+'%',offset:(row+1.42)/15,easing:'ease-in'});if(goRight)right++;
   }
   frames.push({left:((slot+.5)*100/15)+'%',top:'100%',offset:1});ball.style.left=frames.at(-1).left;ball.style.top='100%';
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){animation=ball.animate(frames,{duration:Math.max(0,Math.min(3200,Number(r.ms)||0))});}
  }else if(r.phase==='result'&&Number.isInteger(r.slot)){
   animation?.cancel();animation=null;ball.style.left=((r.slot+.5)*100/15)+'%';ball.style.top='100%';bins.querySelector('.landed')?.classList.remove('landed');bins.children[r.slot]?.classList.add('landed');
  }
 }
 async function beginVisit(){
  if(!active()||busy||initialized)return;
  busy=true;note.textContent='নতুন সেশন শুরু হচ্ছে…';
  try{
   if(!uid||!cloud?.rpc)throw Error('আগে লগইন করুন');
   const r=await cloud.rpc('play80_plinko_begin_visit',{p_visit:visitId});
   if(!active())return;
   if(!r?.ok)throw Error('Plinko visit could not be started');
   initialized=true;retryAt=0;
  }catch(e){if(active()){retryAt=performance.now()+1500;arHelp(e.message||'সংযোগ যাচাই করুন');}}
  finally{busy=false;if(active())paint();}
 }
 async function sync(bet=false){
  if(!active()||busy||!initialized)return;
  if(bet&&(state?.phase!=='bet'||state.stake!=null||performance.now()>=deadline||!validTableStake()))return;
  busy=true;paint();const started=performance.now();
  try{
   if(!uid||!cloud?.rpc)throw Error('আগে লগইন করুন');
   const r=await cloud.rpc('play80_plinko_window_v2',bet?{p_visit:visitId,p_round:state.round,p_stake:stake()}:{p_visit:visitId});
   if(!active())return;
   if(!r.round||!['bet','drop','result'].includes(r.phase)||!Number.isFinite(Number(r.ms)))throw Error('Invalid round response');
   state=r;deadline=started+Math.max(0,Number(r.ms));retryAt=0;show(r);
   arHelp(r.rejection|| (r.stake!=null&&r.phase==='bet'?'বেট গৃহীত · '+r.stake+' কয়েন':''));
   if(bet||r.phase==='result')void cloud.reloadAccount().catch(()=>{});
  }catch(e){if(active()){deadline=0;retryAt=performance.now()+1000;arHelp(e.message||'সংযোগ যাচাই করুন');}}
  finally{busy=false;if(active())paint();}
 }
 button.addEventListener('click',()=>void sync(true));
 function tick(){if(!active()){stop();return;}paint();if(!document.hidden&&!busy&&performance.now()>=retryAt){if(!initialized)void beginVisit();else if(performance.now()>=deadline)void sync();}timer=setTimeout(tick,100);}
 document.addEventListener('visibilitychange',onVisibility);tick();
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
})();
