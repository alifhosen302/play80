function initial(g,seed){
 return {g,seed,t:0,x:g===2?195:g===0?480:270,y:270,c:704,h:g%2?100:3,b:100,e:0,p:0,cd:0,atk:0,wind:0,plan:0,next:14,guard:0,inv:0,lock:0,rage:0,seen:Array(12).fill(-1),repeat:0,used:0,score:0,heat:25,win:0,events:[],fish:[],target:[24,100,19,100,100][g],limit:[640,900,700,900,640][g]};
}
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function tick(s,input){
 const {g,seed}=s,t=++s.t,roll=(seed+71*t+3*t*t)%997,F=Math.floor;
 s.events=[];
 if(g%2){
  const bot=g===3,dist=s.c-s.x,dir=(input&2?1:0)-(input&1?1:0);
  s.guard=0;s.walk=0;s.cwalk=0;
  if(s.cd>0)s.cd--;
  if(s.inv>0)s.inv--;
  if(s.lock>0)s.lock--;
  if(!s.lock&&!s.cd){
   if(input&16){s.guard=1;s.rage++}
   else{
    s.rage=Math.max(0,s.rage-2);
    if(dir){s.walk=dir;s.x=clamp(s.x+dir*10,77,s.c-98)}
    let a=(input&32)&&s.e>=100?3:input&8?2:input&4?1:0;
    if(a){s.repeat=s.atk===a?Math.min(4,s.repeat+1):0;s.atk=a;s.cd=[0,10,16,20][a];if(a===3)s.e=0}
   }
  }
  if(!s.inv&&!s.wind){
   const gap=s.c-s.x;
   if(gap>(bot?201:139)){s.c-=Math.min(gap-98,6+F(t/300)+roll%4);s.cwalk=-1}
   else if(t>=s.next){
    s.plan=roll%10<5?1:roll%10<8?2:3;
    s.wind=Math.max(5,[0,10,14,19][s.plan]-F(t/200));
    s.events.push('warn')
   }else if(gap<145&&roll%4===0){s.c=Math.min(880,s.c+13);s.cwalk=1}
  }
  if(s.cd===[-1,7,10,12][s.atk]){
   const a=s.atk,reach=bot?[0,219,167,355][a]:[0,157,208,270][a];
   if(s.c-s.x<=reach){
    const block=a!==3&&(s.repeat>=2||(!s.wind&&roll%5<2));
    const d=block?0:[0,9,14,26][a];
    s.b=Math.max(0,s.b-d);s.c=Math.min(880,s.c+(block?5:17));if(block&&s.repeat>=2){s.lock=7;s.x=Math.max(77,s.x-22);s.next=t+1;}s.inv=block?3:5;
    if(!block&&a!==3)s.e=Math.min(100,s.e+24);
    s.events.push(block?'parry':'hit');
    if(a===3){s.wind=0;s.next=t+13}
   }else s.events.push('miss')
  }
  if(s.wind>0&&--s.wind===0&&s.b>0){
   s.next=t+Math.max(7,17-F(t/100))+roll%10;
   const a=s.plan,reach=bot?[0,246,194,380][a]:[0,171,214,258][a];
   if(s.c-s.x<=reach){
    if(s.guard&&s.rage<23&&a!==3){s.e=Math.min(100,s.e+13);s.events.push('block')}
    else{
     s.h=Math.max(0,s.h-[0,12,17,23][a]);s.x=Math.max(77,s.x-30);s.lock=5;s.cd=0;s.events.push('hurt')
    }
   }else s.events.push('dodge')
  }
  s.score=100-s.b;
 }else if(g===4){
  const k=F(t/48),bias=(seed+k*113+k*k*7)%17;
  s.heat=clamp(s.heat+(input?(bias<6?4:3):-3),0,100);
  s.zone=35+bias+Math.abs(24-t%48);
  s.band=21-F(t/110);
  if(Math.abs(s.heat-s.zone)<=s.band){s.p+=input?2:1;if(s.p>=5){s.score++;s.p-=5;s.events.push('catch')}}
  if(s.heat>=100){s.h=0;s.events.push('hurt')}
 }else{
  const reef=g===0;
  let tx=input%1000,ty=F(input/1000);
  if(input){if(reef)s.x+=clamp(tx-s.x,-36,36);s.y+=clamp(ty-s.y,reef?-29:-15,reef?29:15)}
  if(s.inv>0)s.inv--;
  s.fish=[];
  for(let i=0;i<(reef?11:7);i++){
   const v=seed+97*i+37*i*i,fast=F(t/175),speed=(reef?6:9)+v%5+fast;
   const travel=t*speed-175*fast*(fast+1)/2+v*5,raw=travel%1140,pass=F(travel/1140),z=v+pass*173;
   if(s.seen[i]===pass)continue;
   const x=reef&&i%2?raw-90:1050-raw;
   const y=108+z%266+Math.abs(52-(t*(2+i%3)+v)%104);
   const kind=(z+F(z/7))%10,enemy=kind<(reef?2:3),gold=kind===9;
   const radius=enemy?42:gold?26:30;
   const hit=(x-s.x)**2+(y-s.y)**2<(radius+(reef?28:21))**2;
   if(hit&&(reef?!!input:enemy||!!input)&&t>18){
    s.seen[i]=pass;
    if(enemy){if(!s.inv){s.h--;s.inv=26;s.events.push('hurt')}}
    else{s.score+=gold?3:1;s.events.push(gold?'gold':'catch')}
   }else s.fish.push({x,y,i,enemy,gold,flip:!reef||!(i%2),kind})
  }
 }
 if(s.h<=0)s.win=-1;else if(s.score>=s.target)s.win=1;else if(t>=s.limit)s.win=-1;
}
const TAU=Math.PI*2;
