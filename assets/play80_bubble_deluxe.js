/* PLAY80 Bubble Shooter — premium cannon demo. Virtual free practice only. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),root=$('screen-p8-practice');if(!root)return;
const wrap=document.createElement('div');wrap.id='p8BubbleDeluxe';wrap.className='hidden';
wrap.innerHTML='<div id="p8BubbleStats">🎯 BUBBLE SHOOTER <strong id="p8BubbleScore">Score: 0</strong></div><canvas id="p8BubbleCanvas" width="400" height="590" role="img" aria-label="Aimable cannon and bubble board"></canvas><div id="p8BubbleControls"><button id="p8BubbleBomb" type="button">💣 BOMB ×2</button></div><p id="p8BubbleMessage" role="status">Aim above the cannon and tap to shoot.</p>';
$('p8PracticeGrid').before(wrap);
const css=document.createElement('style');css.textContent=[
'#p8BubbleDeluxe{max-width:430px;margin:10px auto;color:white}',
'#p8BubbleCanvas{width:100%;height:auto;aspect-ratio:400/590;display:block;background:#17172d;border:3px solid #d8ab60;border-radius:16px;box-sizing:border-box;touch-action:none;box-shadow:0 9px 28px #0008}',
'#p8BubbleStats{display:flex;justify-content:space-between;align-items:center;background:#292045;padding:12px;border-radius:13px;margin-bottom:9px;font-weight:900}',
'#p8BubbleScore{color:#ffdf8c}',
'#p8BubbleControls{display:grid;grid-template-columns:1fr;gap:6px;margin:6px 0}',
'#p8BubbleControls button{min-height:36px;background:linear-gradient(120deg,#9e55d9,#583092);border:1px solid #ffca7d;color:white;border-radius:12px;font-weight:800}',
'#p8BubbleControls button:disabled{opacity:.45}',
'#p8BubbleMessage{min-height:30px;font-size:13px;text-align:center;color:#ffe0a1}'
].join('\n');document.head.append(css);
const canvas=$('p8BubbleCanvas'),ctx=canvas.getContext('2d'),COLS=8,ROWS=12,R=20,CX=22,D=46,Y0=33,DY=39;
const palette=['#f44b78','#3fc5fa','#f9d34f','#62e89b','#aa78f9'];const rand=n=>Math.floor(Math.random()*n),position=(r,c)=>({x:CX+c*D+(r%2)*21,y:Y0+r*DY});
let board=[],score=0,current=0,next=0,aim={x:200,y:120},moving=null,frame=0,effectFrame=0,effects=[],bombs=2,bombMode=false,over=false,lastTick=null;
const visible=()=>!wrap.classList.contains('hidden')&&!root.classList.contains('hidden')&&!document.hidden;
function ball(x,y,color,r=R){const grad=ctx.createRadialGradient(x-r*.4,y-r*.55,2,x,y,r);grad.addColorStop(0,'#fff');grad.addColorStop(.22,palette[color]);grad.addColorStop(.85,palette[color]);grad.addColorStop(1,'#2a103b');ctx.fillStyle=grad;ctx.shadowColor=palette[color];ctx.shadowBlur=6;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#fff9';ctx.lineWidth=1.5;ctx.stroke();}
function draw(){
const bg=ctx.createLinearGradient(0,0,0,590);bg.addColorStop(0,'#2b2059');bg.addColorStop(.67,'#11162c');bg.addColorStop(1,'#391b52');ctx.fillStyle=bg;ctx.fillRect(0,0,400,590);
for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){if(board[r][c]!==null){const p=position(r,c);ball(p.x,p.y,board[r][c]);}}
ctx.strokeStyle='#ffde9966';ctx.setLineDash([6,9]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(200,548);
let dx=aim.x-200,dy=Math.min(-32,aim.y-548),len=Math.hypot(dx,dy),vx=dx/len*10,vy=dy/len*10,x=200,y=548;
for(let i=0;i<1000;i++){x+=vx/2;y+=vy/2;if(x<R||x>400-R){x=Math.min(400-R,Math.max(R,x));vx=-vx;}ctx.lineTo(x,y);if(y<=R+8||board.some((row,r)=>row.some((color,c)=>color!==null&&Math.hypot(x-position(r,c).x,y-position(r,c).y)<R*2-3)))break;}ctx.stroke();ctx.setLineDash([]);
// Royal gold carriage and amethyst hub, matching the tournament icon.
ctx.save();ctx.translate(200,548);ctx.shadowColor='#0009';ctx.shadowBlur=10;
const gold=ctx.createLinearGradient(-48,-18,48,18);gold.addColorStop(0,'#8c4916');gold.addColorStop(.24,'#ffd36b');gold.addColorStop(.48,'#fff5bd');gold.addColorStop(.72,'#d58d25');gold.addColorStop(1,'#774014');
ctx.fillStyle=gold;ctx.strokeStyle='#ffdc85';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-51,23);ctx.lineTo(-27,-9);ctx.quadraticCurveTo(0,-30,27,-9);ctx.lineTo(51,23);ctx.closePath();ctx.fill();ctx.stroke();ctx.shadowBlur=0;
ctx.rotate(Math.atan2(dy,dx)+Math.PI/2);
const barrel=ctx.createLinearGradient(-15,0,15,0);barrel.addColorStop(0,'#80400c');barrel.addColorStop(.23,'#ffb83d');barrel.addColorStop(.48,'#fff2a8');barrel.addColorStop(.7,'#e2a538');barrel.addColorStop(1,'#97501a');
ctx.fillStyle=barrel;ctx.strokeStyle='#ffe09b';ctx.beginPath();ctx.roundRect(-12,-64,24,59,6);ctx.fill();ctx.stroke();
ctx.fillStyle=gold;ctx.beginPath();ctx.roundRect(-17,-66,34,10,3);ctx.fill();ctx.stroke();
const jewel=ctx.createRadialGradient(-7,-12,1,0,0,27);jewel.addColorStop(0,'#f2caff');jewel.addColorStop(.35,'#b95aff');jewel.addColorStop(1,'#46208e');
ctx.fillStyle=jewel;ctx.strokeStyle='#ffe28c';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,24,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();
if(moving)ball(moving.x,moving.y,moving.color,19);else if(bombMode){ctx.font='37px system-ui';ctx.fillText('💣',182,560);}else ball(200,548,current,22);
ctx.textAlign='center';ctx.fillStyle='#fbe2a3';ctx.font='bold 12px system-ui';ctx.fillText('NEXT · TAP',342,513);ball(341,545,next,19);
const now=performance.now();
for(const e of effects){const t=(now-e.start)/e.duration;if(t>=1)continue;ctx.save();ctx.globalAlpha=1-t;if(e.kind==='fall'){ball(e.x,e.y+330*t*t,e.color,18);}else{ctx.strokeStyle=palette[e.color];ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,20+21*t,0,Math.PI*2);ctx.stroke();for(let i=0;i<6;i++){let a=i*Math.PI/3;ball(e.x+Math.cos(a)*(12+26*t),e.y+Math.sin(a)*(12+26*t),e.color,Math.max(1,4*(1-t)));}}ctx.restore();}
effects=effects.filter(e=>now-e.start<e.duration);
}
function announce(s){$('p8BubbleMessage').hidden=!over;$('p8BubbleMessage').textContent=s;$('p8BubbleScore').textContent='Score: '+score;}
function neighbors(r,c){const center=position(r,c),out=[];for(let rr=Math.max(0,r-2);rr<=Math.min(ROWS-1,r+2);rr++)for(let cc=Math.max(0,c-2);cc<=Math.min(COLS-1,c+2);cc++)if((rr!==r||cc!==c)&&Math.hypot(position(rr,cc).x-center.x,position(rr,cc).y-center.y)<R*2.4)out.push([rr,cc]);return out;}
function cluster(r,c,match){const seen=new Set(),stack=[[r,c]];while(stack.length){const [rr,cc]=stack.pop(),key=rr*COLS+cc;if(seen.has(key)||board[rr][cc]===null||!match(board[rr][cc]))continue;seen.add(key);for(const n of neighbors(rr,cc))stack.push(n);}return seen;}
function removeBubble(r,c,kind){const color=board[r][c];if(color===null)return;const p=position(r,c);effects.push({...p,color,kind,start:performance.now(),duration:kind==='fall'?650:230});board[r][c]=null;}
function animateEffects(){cancelAnimationFrame(effectFrame);if(!effects.length||!visible())return;draw();if(effects.length)effectFrame=requestAnimationFrame(animateEffects);}
function dropFloating(){const attached=new Set();for(let c=0;c<COLS;c++)if(board[0][c]!==null)for(const key of cluster(0,c,()=>true))attached.add(key);
let fallen=0;for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(board[r][c]!==null&&!attached.has(r*COLS+c)){removeBubble(r,c,'fall');fallen++;}score+=fallen*15;return fallen;}
function land(b){
let row=0,col=0,dmin=1e9;for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(board[r][c]===null){const p=position(r,c),d=Math.hypot(p.x-b.x,p.y-b.y);if(d<dmin){row=r;col=c;dmin=d;}}
if(dmin===1e9){over=true;announce('BOARD FULL');return;}
if(b.bomb){let gone=0;const where=position(row,col);for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(board[r][c]!==null&&Math.hypot(position(r,c).x-where.x,position(r,c).y-where.y)<R*4){removeBubble(r,c,'pop');gone++;}
score+=gone*15;dropFloating();announce('💣 BOOM! '+gone+' bubbles destroyed');}
else{board[row][col]=b.color;const group=cluster(row,col,v=>v===b.color);if(group.size>=3){for(const k of group)removeBubble(Math.floor(k/COLS),k%COLS,'pop');score+=group.size*10;const fallen=dropFloating();announce('Matched '+group.size+' bubbles!'+(fallen?' · '+fallen+' fell':''));}else announce('Match 3+ bubbles to pop');}
if(board.every(r=>r.every(v=>v===null))){score+=300;over=true;announce('🏆 BOARD CLEARED! +300');}
if(board.slice(10).some(r=>r.some(v=>v!==null))){over=true;announce('GAME OVER — bubbles reached the cannon');}
updateButtons();draw();animateEffects();}
function tick(now){frame=0;if(!moving||!visible()){lastTick=null;return;}const dt=lastTick===null?1000/60:Math.max(0,Math.min(50,now-lastTick));lastTick=now;const units=dt/(1000/60),steps=Math.max(1,Math.ceil(units*2));for(let n=0;n<steps;n++){moving.x+=moving.vx*units/steps;moving.y+=moving.vy*units/steps;if(moving.x<R||moving.x>400-R){moving.x=Math.min(400-R,Math.max(R,moving.x));moving.vx=-moving.vx;}
let hit=moving.y<=R+8;
if(!hit)for(let r=0;r<ROWS&&!hit;r++)for(let c=0;c<COLS;c++)if(board[r][c]!==null&&Math.hypot(moving.x-position(r,c).x,moving.y-position(r,c).y)<R*2-3){hit=true;break;}
if(hit){const shot=moving;moving=null;lastTick=null;land(shot);break;}}
draw();if(moving)frame=requestAnimationFrame(tick);}
function updateButtons(){$('p8BubbleBomb').disabled=bombs<=0||!!moving||over;$('p8BubbleBomb').textContent=(bombMode?'💣 CANCEL':'💣 BOMB')+' ×'+bombs;}
function fire(){if(!visible()||over||moving)return;let dx=aim.x-200,dy=Math.min(-32,aim.y-548),l=Math.hypot(dx,dy);moving={x:200,y:548,vx:dx/l*10,vy:dy/l*10,color:current,bomb:bombMode};
canvas.dataset.shots=String(Number(canvas.dataset.shots||0)+1);if(bombMode){bombs--;bombMode=false;}current=next;next=rand(palette.length);updateButtons();lastTick=null;frame=requestAnimationFrame(tick);}
function reset(){canvas.dataset.shots='0';cancelGesture();cancelAnimationFrame(frame);cancelAnimationFrame(effectFrame);frame=0;effectFrame=0;lastTick=null;effects=[];moving=null;score=0;over=false;bombs=2;bombMode=false;aim={x:200,y:110};board=Array.from({length:ROWS},(_,r)=>Array.from({length:COLS},()=>r<4?rand(palette.length):null));current=rand(palette.length);next=rand(palette.length);updateButtons();announce('Tap NEXT or cannon to swap · Aim above to fire');draw();}
function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*400/r.width,y:(e.clientY-r.top)*590/r.height};}
let gesture=null;
function ballAt(p){
 if(Math.hypot(p.x-200,p.y-548)<=36)return 'current';
 if(Math.hypot(p.x-341,p.y-545)<=35)return 'next';
 return '';
}
function cancelGesture(){gesture=null;}
canvas.addEventListener('pointerdown',e=>{
 if(!visible()||over||moving||gesture||!e.isPrimary||e.button!==0)return;
 const p=point(e),ball=ballAt(p);
 if(!ball&&p.y>=480)return;
 e.preventDefault();canvas.setPointerCapture(e.pointerId);
 gesture={id:e.pointerId,ball};
 if(!ball){aim=p;draw();}
});
canvas.addEventListener('pointermove',e=>{
 if(!gesture||gesture.id!==e.pointerId||gesture.ball||!visible())return;
 const p=point(e);if(p.y<480){aim=p;draw();}
});
canvas.addEventListener('pointerup',e=>{
 if(!gesture||gesture.id!==e.pointerId)return;
 const {ball}=gesture,p=point(e);cancelGesture();
 if(!visible()||over||moving)return;
 if(ball){if(ballAt(p)===ball)swapBalls();return;}
 if(p.x<0||p.x>400||p.y<0||p.y>=480)return;
 aim=p;fire();
});
for(const event of ['pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{
 if(gesture?.id===e.pointerId)cancelGesture();
});
function swapBalls(){if(!visible()||moving||over)return;bombMode=false;[current,next]=[next,current];updateButtons();draw();announce('Current and next bubbles swapped');}
$('p8BubbleBomb').addEventListener('click',()=>{if(!visible()||bombs<1||moving||over)return;bombMode=!bombMode;updateButtons();draw();});
function launch(){wrap.classList.remove('hidden');$('p8PracticeGrid').classList.add('hidden');$('p8PracticeShapes').classList.add('hidden');$('p8PracticeScore').classList.add('hidden');reset();}
function hide(){cancelGesture();wrap.classList.add('hidden');$('p8PracticeGrid').classList.remove('hidden');$('p8PracticeShapes').classList.remove('hidden');$('p8PracticeScore').classList.remove('hidden');cancelAnimationFrame(frame);cancelAnimationFrame(effectFrame);frame=0;effectFrame=0;lastTick=null;effects=[];moving=null;}
function syncAnimation(){if(!visible()){cancelGesture();cancelAnimationFrame(frame);cancelAnimationFrame(effectFrame);frame=0;effectFrame=0;lastTick=null;return;}if(moving&&!frame)frame=requestAnimationFrame(tick);if(effects.length)animateEffects();}
document.addEventListener('visibilitychange',syncAnimation);
document.addEventListener('play80:screen-changed',syncAnimation);
window.Play80BubbleDeluxe=Object.freeze({launch,hide,reset});
})();