/* Original free skill previews. No account, wallet, wagering, payout or leaderboard mutation. */
(function(){
'use strict';
const meta={"temple":{"name":"Temple Trail","color":"#217e62","desc":"পথের বাধা এড়িয়ে দৌড়ান।"},"candy":{"name":"Candy Match","color":"#9d4fb5","desc":"তিনটি একই রঙের মিষ্টি মেলান।"},"subway":{"name":"Metro Dash","color":"#2866b4","desc":"লেন বদলে ট্রেন ও বাধা এড়ান।"},"coinrun":{"name":"Coin Quest","color":"#a26424","desc":"বাধা টপকে সংগ্রহযোগ্য গেম টোকেন নিন।"}};
const has=k=>Object.prototype.hasOwnProperty.call(meta,k);
const screen=document.createElement('section');screen.id='screen-skill-preview';screen.className='screen hidden';
screen.innerHTML='<div class="play80Surface p8SkillSurface"><button type="button" id="p8SkillBack" class="play80SecondaryBtn">‹ টুর্নামেন্ট</button><h2 id="p8SkillTitle"></h2><p id="p8SkillRules"></p><div class="p8SkillStats"><b id="p8SkillScore">Score: 0</b><span>ফ্রি প্রিভিউ</span></div><canvas id="p8SkillCanvas" width="360" height="480" aria-label="Original running game"></canvas><div id="p8SkillCandy" class="p8SkillCandy" hidden></div><div id="p8SkillControls" class="p8SkillControls"><button data-skill="left">◀</button><button data-skill="jump">JUMP</button><button data-skill="right">▶</button></div><p id="p8SkillStatus" role="status">প্রস্তুত</p><button type="button" id="p8SkillStart" class="play80PrimaryBtn">START</button><p>স্থানীয় অনুশীলন স্কোর। মূল Wallet, টার্নওভার বা টুর্নামেন্টে যোগ হয় না।</p></div>';
document.querySelector('main').append(screen);
const style=document.createElement('style');style.textContent='.p8SkillSurface{max-width:420px;margin:auto;padding:12px}.p8SkillSurface h2{margin:8px 0;color:#ffe5a3}.p8SkillSurface p{font-size:12px;color:#d4cce1}.p8SkillStats{display:flex;justify-content:space-between;margin:8px 0;font-size:13px}#p8SkillCanvas{display:block;width:100%;max-height:54vh;object-fit:contain;border:1px solid #c5a26a;border-radius:14px;touch-action:none}.p8SkillControls{display:flex;gap:8px;margin:8px 0}.p8SkillControls button{flex:1;min-height:42px;border-radius:9px;background:#35284c;color:white;border:1px solid #ad8cc7}.p8SkillCandy{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;padding:8px;background:#211b35;border-radius:10px}.p8SkillCandy[hidden],#p8SkillCanvas[hidden],.p8SkillControls[hidden]{display:none}.p8SkillCandy button{aspect-ratio:1;min-width:0;padding:0;border:1px solid #fff5;border-radius:9px;color:white;font-size:20px;box-shadow:inset 0 3px 3px #fff4,0 2px 2px #0006}.p8SkillCandy button.selected{outline:3px solid #fff;outline-offset:-2px}';document.head.append(style);
const $=id=>document.getElementById(id),canvas=$('p8SkillCanvas'),ctx=canvas.getContext('2d'),board=$('p8SkillCandy');
let game='temple',running=false,frame=0,last=0,score=0,lane=1,jump=0,objects=[],spawn=0,tiles=[],selection=-1,moves=0,touch=null;
const rnd=n=>Math.floor(Math.random()*n),visible=()=>!screen.classList.contains('hidden')&&!document.hidden;
const navigate=name=>document.dispatchEvent(new CustomEvent('play80:menu-navigate',{detail:name}));
function stop(){running=false;cancelAnimationFrame(frame);frame=0;last=0;touch=null;}
function status(s){$('p8SkillStatus').textContent=s;}
function points(){ $('p8SkillScore').textContent='Score: '+Math.floor(score); }
function action(a){if(!running||!visible()||game==='candy')return;if(a==='left')lane=Math.max(0,lane-1);if(a==='right')lane=Math.min(2,lane+1);if(a==='jump'&&!jump)jump=.8;}
function draw(){const g=ctx.createLinearGradient(0,0,0,480);g.addColorStop(0,meta[game].color);g.addColorStop(1,'#131926');ctx.fillStyle=g;ctx.fillRect(0,0,360,480);ctx.fillStyle='#ffffff17';ctx.beginPath();ctx.moveTo(145,40);ctx.lineTo(215,40);ctx.lineTo(350,480);ctx.lineTo(10,480);ctx.fill();for(let k=1;k<3;k++){ctx.strokeStyle='#ffffff33';ctx.beginPath();ctx.moveTo(145+k*70/3,40);ctx.lineTo(10+k*340/3,480);ctx.stroke();}
 for(const o of objects){const scale=.18+o.y/480, x=180+(o.lane-1)*100*scale;ctx.fillStyle=o.token?'#ffdc79':game==='subway'?'#b9d1de':'#c38653';ctx.beginPath();if(o.token)ctx.arc(x,o.y,10*scale,0,Math.PI*2);else ctx.roundRect(x-30*scale,o.y-44*scale,60*scale,44*scale,5);ctx.fill();if(!o.token&&game==='subway'){ctx.fillStyle='#24384d';ctx.fillRect(x-19*scale,o.y-35*scale,38*scale,17*scale);}}
 const x=180+(lane-1)*96,y=414-Math.sin(jump/.8*Math.PI)*65;ctx.fillStyle='#0005';ctx.beginPath();ctx.ellipse(x,426,19,7,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffe0ad';ctx.beginPath();ctx.arc(x,y-35,12,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f6b647';ctx.beginPath();ctx.roundRect(x-15,y-22,30,31,8);ctx.fill();ctx.strokeStyle='#f7e1b9';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x-7,y+8);ctx.lineTo(x-13,y+21);ctx.moveTo(x+7,y+8);ctx.lineTo(x+13,y+21);ctx.stroke();}
function tick(now){if(!running||!visible()){stop();status('বিরতি। নতুন করে শুরু করুন।');return;}const dt=last?Math.min(.05,(now-last)/1000):0;last=now;score+=dt*10;jump=Math.max(0,jump-dt);spawn-=dt;if(spawn<=0){objects.push({lane:rnd(3),y:40,token:game==='coinrun'&&rnd(2)===0,checked:false});spawn=1.05;}for(const o of objects){o.y+=dt*190;if(!o.checked&&o.y>=400){o.checked=true;if(o.lane===lane){if(o.token)score+=20;else if(!jump){stop();status('রাউন্ড শেষ · আবার শুরু করুন।');break;}}}}objects=objects.filter(o=>o.y<510);points();draw();if(running)frame=requestAnimationFrame(tick);}
const colors=['#db476a','#4bb0e5','#eaa33c','#6cbd6a','#9b72db','#e9d655'];
function matches(a){const out=new Set;for(let r=0;r<7;r++)for(let c=0;c<7;c++){const i=r*7+c;if(c<5&&a[i]===a[i+1]&&a[i]===a[i+2])for(let n=0;n<3;n++)out.add(i+n);if(r<5&&a[i]===a[i+7]&&a[i]===a[i+14])for(let n=0;n<3;n++)out.add(i+n*7);}return out;}
function candyRender(){board.replaceChildren(...tiles.map((v,i)=>{const b=document.createElement('button');b.type='button';b.dataset.tile=i;b.textContent=['●','◆','★','♥','✿','⬟'][v];b.style.background=colors[v];b.setAttribute('aria-label','Tile '+(i+1)+' shape '+v);b.classList.toggle('selected',i===selection);return b;}));points();status('বাকি চাল: '+moves);}
function hasLegalSwap(a){
 if(matches(a).size)return false;
 for(let i=0;i<49;i++)for(const j of [i%7<6?i+1:-1,i<42?i+7:-1]){
  if(j<0||a[i]===a[j])continue;
  const b=a.slice();[b[i],b[j]]=[b[j],b[i]];if(matches(b).size)return true;
 }
 return false;
}
function freshCandyBoard(){
 for(let attempt=0;attempt<20;attempt++){
  const a=[];for(let i=0;i<49;i++){
   const allowed=colors.map((_,j)=>j).filter(j=>!(i%7>=2&&a[i-1]===j&&a[i-2]===j)&&!(i>=14&&a[i-7]===j&&a[i-14]===j));a.push(allowed[rnd(allowed.length)]);
  }
  if(hasLegalSwap(a))return a;
 }
 const a=Array.from({length:49},(_,i)=>(Math.floor(i/7)+i%7)%6);a[1]=0;a[9]=0;return a;
}
function candyStart(){tiles=freshCandyBoard();moves=25;selection=-1;running=true;candyRender();}
board.addEventListener('click',e=>{const b=e.target.closest('[data-tile]');if(!b||!running||!visible()||game!=='candy')return;const i=Number(b.dataset.tile),j=selection;if(!Number.isInteger(i)||i<0||i>=49)return;selection=i;if(j<0||Math.abs(Math.floor(i/7)-Math.floor(j/7))+Math.abs(i%7-j%7)!==1){candyRender();return;}[tiles[i],tiles[j]]=[tiles[j],tiles[i]];selection=-1;let set=matches(tiles);if(!set.size){[tiles[i],tiles[j]]=[tiles[j],tiles[i]];candyRender();return;}moves--;for(let pass=0;set.size&&pass<20;pass++){score+=set.size*10;for(const k of set)tiles[k]=-1;for(let c=0;c<7;c++){const left=[];for(let r=6;r>=0;r--)if(tiles[r*7+c]>=0)left.push(tiles[r*7+c]);for(let r=6;r>=0;r--)tiles[r*7+c]=left[6-r]??rnd(6);}set=matches(tiles);}const refresh=moves>0&&(set.size>0||!hasLegalSwap(tiles));if(refresh)tiles=freshCandyBoard();candyRender();if(!moves){stop();status('রাউন্ড শেষ · আবার শুরু করুন।');}else if(refresh){status('নতুন বোর্ড · বাকি চাল: '+moves);}});
function start(){stop();score=0;points();if(game==='candy'){candyStart();return;}lane=1;jump=0;objects=[];spawn=.4;running=true;status('বাধা এড়িয়ে চলুন।');frame=requestAnimationFrame(tick);}
$('p8SkillStart').onclick=start;$('p8SkillBack').onclick=()=>{stop();navigate('tournament');};$('p8SkillControls').onclick=e=>{const b=e.target.closest('[data-skill]');if(b)action(b.dataset.skill);};
canvas.addEventListener('pointerdown',e=>{if(!running||!visible()||touch||e.isPrimary===false)return;touch={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture?.(e.pointerId);});canvas.addEventListener('pointerup',e=>{if(!touch||touch.id!==e.pointerId)return;const dx=e.clientX-touch.x,dy=e.clientY-touch.y;touch=null;if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>18)action(dx>0?'right':'left');else action('jump');});const clearPointer=e=>{if(touch?.id===e.pointerId)touch=null;};canvas.addEventListener('pointercancel',clearPointer);canvas.addEventListener('lostpointercapture',clearPointer);
document.addEventListener('play80:screen-changed',e=>{if(e.detail!=='skill-preview')stop();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){stop();status('বিরতি। নতুন করে শুরু করুন।');}});
function open(k){if(!has(k))return;stop();game=k;score=0;points();$('p8SkillTitle').textContent=meta[k].name;$('p8SkillRules').textContent=meta[k].desc;const candy=k==='candy';canvas.hidden=candy;board.hidden=!candy;$('p8SkillControls').hidden=candy;board.replaceChildren();objects=[];lane=1;jump=0;if(!candy)draw();status('START চাপুন।');navigate('skill-preview');}
window.Play80SkillPreview=Object.freeze({has,open});
const info=$('p8ArenaGameInfo');document.querySelectorAll('[data-arena-info]').forEach(b=>b.addEventListener('click',()=>{const l=b.dataset.arenaInfo==='ludo';$('p8ArenaInfoTitle').textContent=l?'Color Ludo':'Chess';$('p8ArenaInfoText').textContent=l?'চার গুটি ঘরে পৌঁছানো লক্ষ্য। বৈধ পাশা ও গুটির চাল অনুসরণ করুন। বর্তমান কম্পিউটার মোডের বিশেষ নিয়ম মূল গেমে দেখানো হয়।':'সাদা প্রথম চাল দেয়। বৈধ চাল, চেক, চেকমেট ও ড্র প্রযোজ্য।';info.hidden=false;}));$('p8ArenaInfoClose').onclick=()=>{info.hidden=true};
})();
