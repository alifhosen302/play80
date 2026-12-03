/* Free skill games with optional server-verified personal scores. */
(function(){
'use strict';
const meta={"temple":{"name":"Temple Trail","color":"#217e62","desc":"পথের বাধা এড়িয়ে দৌড়ান।"},"candy":{"name":"Candy Match","color":"#9d4fb5","desc":"তিনটি একই রঙের মিষ্টি মেলান।"},"subway":{"name":"Metro Dash","color":"#2866b4","desc":"লেন বদলে ট্রেন ও বাধা এড়ান।"},"coinrun":{"name":"Coin Quest","color":"#a26424","desc":"বাধা টপকে সংগ্রহযোগ্য গেম টোকেন নিন।"}};
const has=k=>Object.prototype.hasOwnProperty.call(meta,k);
const screen=document.createElement('section');screen.id='screen-skill-preview';screen.className='screen hidden';
screen.innerHTML='<div class="play80Surface p8SkillSurface"><button type="button" id="p8SkillBack" class="play80SecondaryBtn">‹ টুর্নামেন্ট</button><h2 id="p8SkillTitle"></h2><p id="p8SkillRules"></p><div class="p8SkillStats"><b id="p8SkillScore">Score: 0</b><span id="p8SkillMode">ফ্রি প্রিভিউ</span></div><canvas id="p8SkillCanvas" width="360" height="480" aria-label="Original running game"></canvas><p id="p8CandyGoal" hidden></p><div id="p8SkillCandy" class="p8SkillCandy" hidden></div><div id="p8SkillControls" class="p8SkillControls"><button data-skill="left">◀</button><button data-skill="jump">JUMP</button><button data-skill="slide">SLIDE</button><button data-skill="right">▶</button></div><div id="p8RunnerActions"><button type="button" id="p8RunnerPause" class="play80SecondaryBtn" disabled>বিরতি</button><button type="button" id="p8RunnerSound" class="play80SecondaryBtn" aria-pressed="false">শব্দ চালু</button></div><p id="p8SkillStatus" role="status">প্রস্তুত</p><button type="button" id="p8SkillStart" class="play80PrimaryBtn">START</button><button type="button" id="p8SkillOnline" class="play80SecondaryBtn">সার্ভার স্কোরে খেলুন</button><p id="p8SkillSaved" role="status"></p><p>ফ্রি খেলা। স্কোর Wallet, টার্নওভার বা টুর্নামেন্টে যোগ হয় না।</p></div>';
document.querySelector('main').append(screen);
const style=document.createElement('style');style.textContent='.p8SkillSurface{max-width:420px;margin:auto;padding:12px}.p8SkillSurface h2{margin:8px 0;color:#ffe5a3}.p8SkillSurface p{font-size:12px;color:#d4cce1}.p8SkillStats{display:flex;justify-content:space-between;margin:8px 0;font-size:13px}#p8SkillCanvas{display:block;width:100%;max-height:54vh;object-fit:contain;border:1px solid #c5a26a;border-radius:14px;touch-action:none}.p8SkillControls{display:flex;gap:8px;margin:8px 0}.p8SkillControls button{flex:1;min-height:42px;border-radius:9px;background:#35284c;color:white;border:1px solid #ad8cc7}.p8SkillCandy{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;padding:8px;background:#211b35;border-radius:10px}.p8SkillCandy[hidden],#p8SkillCanvas[hidden],.p8SkillControls[hidden]{display:none}.p8SkillCandy button{aspect-ratio:1;min-width:0;padding:0;border:1px solid #fff5;border-radius:9px;color:white;font-size:20px;box-shadow:inset 0 3px 3px #fff4,0 2px 2px #0006}.p8SkillCandy button.selected{outline:3px solid #fff;outline-offset:-2px}.p8SkillCandy button.frosted{border:2px solid #b3e8ff;box-shadow:inset 0 0 0 2px #abdaff80}.p8SkillCandy button.clearing{opacity:.4;transform:scale(.72);transition:transform .11s,opacity .11s}.p8SkillCandy button:focus-visible{outline:3px solid #fff;outline-offset:-2px}@media(prefers-reduced-motion:reduce){.p8SkillCandy button.clearing{transition:none}}';document.head.append(style);
const $=id=>document.getElementById(id),canvas=$('p8SkillCanvas'),ctx=canvas.getContext('2d'),board=$('p8SkillCandy');
let game='temple',running=false,frame=0,last=0,score=0,runState=null,accumulator=0,paused=false,touch=null;
let candyState=null,candyLevel=0,selection=-1,candyTimer=0;
const runner=window.Play80Runner,candyRules=window.PLAY80Candy;
let audio,serverRound=null,ticks=0,moves=[],opening=null,saving=null;
const cloud=()=>window.Play80Cloud;
const player=()=>{const account=cloud()?.user?.();return (account?.app_metadata?.role??'player')==='player'?account?.id:null;};
const pendingKey=(id,mode)=>'p8.skill.pending:'+id+':'+mode;
function saved(text){$('p8SkillSaved').textContent=text;}
function loadPending(){
 try{return JSON.parse(localStorage.getItem(pendingKey(player(),game)));}catch(_){return null;}
}
async function sendResult(payload,owner=player()){
 if(!owner||!payload||saving||owner!==player())return false;
 const key=pendingKey(owner,payload.game);
 saving=payload;
 try{localStorage.setItem(key,JSON.stringify(payload));}catch(_){}
 try{
  const result=await cloud().skillScore(payload);
  if(result?.id!==payload.id||!Number.isSafeInteger(result.score)||!Number.isSafeInteger(result.best))throw Error('Invalid score receipt');
  try{localStorage.removeItem(key);}catch(_){}
  if(visible()&&game===payload.game&&owner===player())saved('সার্ভারে সেভ: '+result.score+' · সেরা: '+result.best);
  return true;
 }catch(_){
  if(visible()&&game===payload.game&&owner===player())saved('স্কোর পাঠানো যায়নি। সংযোগ ফিরলে সার্ভার বাটন চাপুন।');
  return false;
 }finally{saving=null;}
}
function finishScore(){
 if(!serverRound)return;
 const round=serverRound;serverRound=null;
 if(round.owner!==player())return;
 void sendResult({action:'finish',id:round.id,game,level:candyLevel,ticks,moves},round.owner);
}
function tone(frequency, duration=.12) {
 if ($('p8RunnerSound').getAttribute('aria-pressed')!=='true'||!audio||audio.state!=='running')return;
 const note=audio.createOscillator(),volume=audio.createGain(),end=audio.currentTime+duration;
 note.frequency.value=frequency;volume.gain.setValueAtTime(.065,audio.currentTime);
 volume.gain.exponentialRampToValueAtTime(.001,end);note.connect(volume).connect(audio.destination);
 note.start();note.stop(end);
}
$('p8RunnerSound').onclick=async()=>{
 const button=$('p8RunnerSound'),enabled=button.getAttribute('aria-pressed')!=='true';
 try{
  if(enabled){audio??=new AudioContext();await audio.resume();}
  else if(audio)await audio.suspend();
  button.setAttribute('aria-pressed',String(enabled));button.textContent=enabled?'শব্দ বন্ধ':'শব্দ চালু';
 }catch(_){status('শব্দ চালু করা যায়নি।');}
};
const seed=()=>Math.floor(Math.random()*4294967296),visible=()=>!screen.classList.contains('hidden')&&!document.hidden;
const navigate=name=>document.dispatchEvent(new CustomEvent('play80:menu-navigate',{detail:name}));
function stop(){clearTimeout(candyTimer);candyTimer=0;running=false;paused=false;cancelAnimationFrame(frame);frame=0;last=0;accumulator=0;touch=null;$('p8RunnerPause').disabled=true;$('p8RunnerPause').textContent='বিরতি';}
function status(s){$('p8SkillStatus').textContent=s;}
function points(){ $('p8SkillScore').textContent='Score: '+Math.floor(score); }
function action(name){
 if(!running||!visible()||!runState||paused)return;
 if(serverRound){
  if(moves.length>=512)return;
  if(moves.length>=8&&moves[moves.length-8][0]===ticks)return;
  moves.push([ticks,name]);
 }
 runner.input(runState,name);
 if(name==='jump'||name==='slide')tone(name==='jump'?400:180);
}
function draw(){
 const g=ctx.createLinearGradient(0,0,0,480);
 g.addColorStop(0,meta[game].color);g.addColorStop(1,'#131926');ctx.fillStyle=g;ctx.fillRect(0,0,360,480);
 const distance=runState?.distance||0;
 for(let n=0;n<7;n++){
  const y=(distance*4+n*71)%520-24, w=32+y*.15;
  ctx.fillStyle=game==='subway'?'#172a46':'#143529';
  if(game==='subway'){ctx.fillRect(0,y-65,w,66);ctx.fillRect(360-w,y-65,w,66);}
  else{for(const x of [w/2,360-w/2]){ctx.beginPath();ctx.ellipse(x,y,w*.55,w*.7,0,0,Math.PI*2);ctx.fill();}}
 }
 ctx.fillStyle='#ffffff17';ctx.beginPath();ctx.moveTo(145,40);ctx.lineTo(215,40);ctx.lineTo(350,480);ctx.lineTo(10,480);ctx.fill();
 for(let k=1;k<3;k++){ctx.strokeStyle='#ffffff44';ctx.beginPath();ctx.moveTo(145+k*70/3,40);ctx.lineTo(10+k*340/3,480);ctx.stroke();}
 for(const item of runState?.objects||[]){
  const y=400-(item.distance-distance)*3.6;
  if(y<32||y>440)continue;
  const scale=.18+y/480,x=180+(item.lane-1)*106*scale;
  if(['coin','shield','magnet'].includes(item.kind)){
   ctx.fillStyle={coin:'#ffd878',shield:'#60d9f8',magnet:'#bd92ff'}[item.kind];
   ctx.beginPath();ctx.arc(x,y-12*scale,12*scale,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#202138';ctx.font='bold '+Math.max(8,12*scale)+'px sans-serif';ctx.textAlign='center';
   ctx.fillText({coin:'•',shield:'S',magnet:'M'}[item.kind],x,y-8*scale);
   continue;
  }
  ctx.fillStyle={train:'#a2c6de',barrier:'#d08852',arch:'#e4b873',gap:'#15111f'}[item.kind];
  if(item.kind==='gap'){ctx.beginPath();ctx.ellipse(x,y,33*scale,15*scale,0,0,Math.PI*2);ctx.fill();}
  else if(item.kind==='arch'){ctx.fillRect(x-31*scale,y-50*scale,62*scale,16*scale);ctx.fillRect(x-31*scale,y-40*scale,8*scale,40*scale);ctx.fillRect(x+23*scale,y-40*scale,8*scale,40*scale);}
  else{const h=(item.kind==='train'?70:32)*scale;ctx.beginPath();ctx.roundRect(x-30*scale,y-h,60*scale,h,5);ctx.fill();if(item.kind==='train'){ctx.fillStyle='#203a58';ctx.fillRect(x-20*scale,y-h+9*scale,40*scale,21*scale);}}
 }
 const x=180+((runState?.lane??1)-1)*96,sliding=runState?.slide>0,y=411-(runState?.lift||0);
 ctx.fillStyle='#0006';ctx.beginPath();ctx.ellipse(x,426,19,7,0,0,Math.PI*2);ctx.fill();
 if(runState?.shield>0){ctx.strokeStyle='#80efff';ctx.beginPath();ctx.ellipse(x,y-20,25,39,0,0,Math.PI*2);ctx.stroke();}
 ctx.fillStyle=game==='subway'?'#67c4f0':'#f6b647';
 ctx.beginPath();ctx.roundRect(x-15,y-(sliding?4:22),sliding?37:30,sliding?12:31,8);ctx.fill();
 ctx.fillStyle='#ffe0ad';ctx.beginPath();ctx.arc(x+(sliding?20:0),y-(sliding?0:35),10,0,Math.PI*2);ctx.fill();
 const stride=sliding?0:Math.sin(distance*1.5)*9;
 ctx.strokeStyle='#e1c9a8';ctx.lineWidth=5;ctx.beginPath();
 ctx.moveTo(x-7,y+7);ctx.lineTo(x-12+stride,y+20);
 ctx.moveTo(x+7,y+7);ctx.lineTo(x+12-stride,y+20);ctx.stroke();
}
function pauseRun(){
 if(!runState||runState.status!=='running'||paused)return;
 paused=true;cancelAnimationFrame(frame);frame=0;last=0;touch=null;
 $('p8RunnerPause').textContent='আবার চালু';status('রান থেমে আছে।');
 if(audio?.state==='running')audio.suspend().catch(()=>{});
}
$('p8RunnerPause').onclick=()=>{
 if(!paused){pauseRun();return;}
 if(!visible())return;
 paused=false;$('p8RunnerPause').textContent='বিরতি';status('বাধা এড়িয়ে চলুন।');
 if($('p8RunnerSound').getAttribute('aria-pressed')==='true')audio?.resume().catch(()=>{});
 frame=requestAnimationFrame(tick);
};
function tick(now){
 if(!running||paused)return;
 if(!visible()){pauseRun();return;}
 if(last)accumulator+=Math.min(.12,(now-last)/1000);
 last=now;
 while(accumulator>=runner.STEP){
  accumulator-=runner.STEP;
  const event=runner.step(runState);ticks++;
  if(event==='coin')tone(630);else if(event==='power')tone(840);else if(event==='stumble'||event==='shield')tone(185);
  if(event==='stumble')status('হোঁচট · গতি সাময়িক কমেছে।');
  if(event==='crash'||(serverRound&&ticks===36000)){
   tone(110,.25);
   status('রাউন্ড শেষ · '+Math.floor(runState.distance)+' মিটার · '+runState.coins+' টোকেন।');
   finishScore();stop();break;
  }
 }
 score=runner.score(runState);points();draw();
 if(running&&!paused)frame=requestAnimationFrame(tick);
}
const colors=['#a92151','#24658d','#8f430f','#257044','#6c398d','#797020'];
const shapes=['●','◆','★','♥','✿','⬟'];
const colorNames=['গোলাপি','নীল','কমলা','সবুজ','বেগুনি','হলুদ'];
const specialIcons={row:'↔',column:'↕',blast:'✦',prism:'✧'};
function candyRender(tiles,layers,cleared=[]){
 for(const [i,tile] of tiles.entries()){
  const button=board.children[i],name=colorNames[tile.color]??'প্রিজম';
  button.textContent=specialIcons[tile.special]??shapes[tile.color];
  button.style.backgroundColor=colors[tile.color]??'#562e73';
  button.classList.toggle('selected',i===selection);
  button.classList.toggle('frosted',layers[i]>0);
  button.classList.toggle('clearing',cleared.includes(i));
  button.setAttribute('aria-pressed',String(i===selection));
  button.setAttribute('aria-label',name+' · '+(i+1)+(tile.special?' · বিশেষ মিষ্টি':'')+(layers[i]?' · বরফ '+layers[i]:''));
 }
}
function candyEndTurn(reshuffled=false){
 const {board:tiles,layers,score:total,moves,collected,status:result}=candyState;
 candyRender(tiles,layers);score=total;points();
 const level=candyRules.LEVELS[candyLevel];
 const goals=['লেভেল '+(candyLevel+1)+' · লক্ষ্য '+level.targetScore+' স্কোর'];
 if(level.collectCount)goals.push(colorNames[level.collectColor]+' '+collected[level.collectColor]+'/'+level.collectCount);
 if(Object.keys(level.layers).length)goals.push('বরফ বাকি '+layers.reduce((sum,count)=>sum+count,0));
 $('p8CandyGoal').textContent=goals.join(' · ');
 if(result==='playing'){
  status((reshuffled?'বোর্ড সাজানো হয়েছে · ':'')+'বাকি চাল: '+moves);
  return;
 }
 running=false;
 const hasNext=result==='won'&&candyLevel+1<candyRules.LEVELS.length;
 status(result==='won'?(hasNext?'লেভেল সম্পন্ন।':'সব লেভেল সম্পন্ন!'):'চাল শেষ। আবার খেলুন।');
 $('p8SkillStart').textContent=hasNext?'পরের লেভেল':'আবার খেলুন';
}
function candyStart(roundSeed){
 candyState=candyRules.start(candyLevel,roundSeed);selection=-1;running=true;
 board.replaceChildren(...candyState.board.map((_,i)=>{
  const button=document.createElement('button');
  button.type='button';button.dataset.tile=i;return button;
 }));
 $('p8SkillStart').textContent='আবার শুরু';candyEndTurn();
}
function showCascade(result,index=0){
 const frame=result.frames[index];
 if(!frame){candyTimer=0;candyEndTurn(result.reshuffled);return;}
 candyRender(frame.previous,frame.layers,frame.removed);
 score=frame.score;points();
 candyTimer=setTimeout(()=>showCascade(result,index+1),115);
}
board.addEventListener('click',event=>{
 const button=event.target.closest('[data-tile]');
 if(!button||candyTimer||!running||!visible()||game!=='candy')return;
 const i=Number(button.dataset.tile),j=selection,size=candyRules.SIZE;
 const adjacent=j>=0&&Math.abs(Math.floor(i/size)-Math.floor(j/size))+Math.abs(i%size-j%size)===1;
 if(!adjacent){
  selection=i===j?-1:i;candyRender(candyState.board,candyState.layers);return;
 }
 selection=-1;
 const result=candyRules.swap(candyState,j,i);
 if(!result.ok){candyEndTurn();status('মিল হয়নি · বাকি চাল: '+candyState.moves);return;}
 candyState=result.state;
 if(serverRound){moves.push([j,i]);if(candyState.status!=='playing')finishScore();}
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)candyEndTurn(result.reshuffled);
 else showCascade(result);
});
async function start(online=false){
 if(saving||opening)return;
 const owner=player(),currentGame=game;
 if(online&&!owner){saved('সার্ভার স্কোরের জন্য লগইন করুন।');return;}
 const pending=online&&loadPending();
 if(pending){void sendResult(pending,owner);return;}
 const level=currentGame==='candy'&&candyState?.status==='won'?(candyLevel+1)%candyRules.LEVELS.length:
  currentGame==='candy'?candyLevel:0;
 stop();serverRound=null;
 let roundSeed=seed();
 if(online){
  const request={};opening=request;
  saved('সার্ভারে রাউন্ড খোলা হচ্ছে…');
  try{
   const round=await cloud().skillScore({action:'start',game:currentGame,level});
   if(opening!==request||!visible()||game!==currentGame||player()!==owner)return;
   if(round.game!==currentGame||round.level!==level||typeof round.id!=='string'||!Number.isSafeInteger(round.seed))throw Error('Invalid round receipt');
   serverRound={id:round.id,owner};roundSeed=round.seed;
  }catch(_){if(opening===request&&visible())saved('সার্ভার রাউন্ড খোলা যায়নি। আবার চেষ্টা করুন।');return;}
  finally{if(opening===request)opening=null;}
 }
 candyLevel=level;moves=[];ticks=0;score=0;points();saved('');
 $('p8SkillMode').textContent=online?'সার্ভার স্কোর':'ফ্রি প্রিভিউ';
 if(currentGame==='candy'){candyStart(roundSeed);return;}
 runState=runner.start(currentGame,roundSeed);
 if($('p8RunnerSound').getAttribute('aria-pressed')==='true')audio?.resume().catch(()=>{});
 running=true;$('p8RunnerPause').disabled=false;status('বাধা এড়িয়ে চলুন।');frame=requestAnimationFrame(tick);
}
$('p8SkillStart').onclick=()=>start(false);
$('p8SkillOnline').onclick=()=>start(true);
window.addEventListener('online',()=>{if(visible()&&player())void sendResult(loadPending());});
$('p8SkillBack').onclick=()=>{stop();const back=window.Play80TournamentMenu?.returnToSelected;if(back)back();else navigate('tournament');};$('p8SkillControls').onclick=e=>{const b=e.target.closest('[data-skill]');if(b)action(b.dataset.skill);};
canvas.addEventListener('pointerdown',e=>{if(!running||!visible()||touch||e.isPrimary===false)return;touch={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture?.(e.pointerId);});canvas.addEventListener('pointerup',e=>{if(!touch||touch.id!==e.pointerId)return;const dx=e.clientX-touch.x,dy=e.clientY-touch.y;touch=null;if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>18)action(dx>0?'right':'left');else action(dy>18?'slide':'jump');});const clearPointer=e=>{if(touch?.id===e.pointerId)touch=null;};canvas.addEventListener('pointercancel',clearPointer);canvas.addEventListener('lostpointercapture',clearPointer);
document.addEventListener('play80:screen-changed',e=>{if(e.detail!=='skill-preview'){opening=null;serverRound=null;stop();if(audio?.state==='running')audio.suspend().catch(()=>{});}});document.addEventListener('visibilitychange',()=>{if(document.hidden&&running&&game!=='candy')pauseRun();});
function open(k){if(!has(k))return;stop();game=k;score=0;points();saved('');$('p8SkillMode').textContent='ফ্রি প্রিভিউ';$('p8SkillOnline').hidden=!player();$('p8SkillTitle').textContent=meta[k].name;$('p8SkillRules').textContent=meta[k].desc;const candy=k==='candy';candyState=null;candyLevel=0;$('p8CandyGoal').hidden=!candy;$('p8CandyGoal').textContent='';$('p8SkillStart').textContent='START';canvas.hidden=candy;board.hidden=!candy;$('p8SkillControls').hidden=candy;board.replaceChildren();runState=null;$('p8RunnerActions').hidden=candy;if(!candy)draw();status('START চাপুন।');navigate('skill-preview');}
window.Play80SkillPreview=Object.freeze({has,open});
const info=$('p8ArenaGameInfo');document.querySelectorAll('[data-arena-info]').forEach(b=>b.addEventListener('click',()=>{const l=b.dataset.arenaInfo==='ludo';$('p8ArenaInfoTitle').textContent=l?'Color Ludo':'Chess';$('p8ArenaInfoText').textContent=l?'চার গুটি ঘরে পৌঁছানো লক্ষ্য। বৈধ পাশা ও গুটির চাল অনুসরণ করুন। বর্তমান কম্পিউটার মোডের বিশেষ নিয়ম মূল গেমে দেখানো হয়।':'সাদা প্রথম চাল দেয়। বৈধ চাল, চেক, চেকমেট ও ড্র প্রযোজ্য।';info.hidden=false;}));$('p8ArenaInfoClose').onclick=()=>{info.hidden=true};
})();
