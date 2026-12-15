import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const src=fs.readFileSync('docs/drafts/PLAY80_HARD_MODE_CLIENT.js','utf8');
const baseline=fs.readFileSync('docs/drafts/PLAY80_WAVE2_ENGINE_BASELINE.js','utf8');
new vm.Script(src);
function engine(s){return new Function(s.slice(s.indexOf('function initial(g,seed'),s.indexOf('const TAU=Math.PI*2'))+'\nreturn {initial,tick};')()}
const old=engine(baseline),{initial,tick}=engine(src);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function choose(s){
 if(s.g===4){const t=s.t+1,k=Math.floor(t/48),bias=(s.seed+k*113+k*k*7)%17,zone=35+bias+Math.abs(24-t%48);return +(s.heat<zone)}
 if(s.g%2){const dist=s.c-s.x;if(s.wind&&s.wind<=2&&s.plan!==3&&s.rage<15)return 16;if(s.wind&&s.plan===3&&s.wind<=5)return 1;if(s.cd||s.lock)return 0;if(s.e>=100&&dist<=(s.g===3?345:260))return 32;if(dist>150)return 2;return s.atk===1?8:4;}
 const reef=s.g===0;
 function fishAt(dt){const t=s.t+dt,ff=[];for(let i=0;i<(reef?11:7);i++){const v=s.seed+97*i+37*i*i,fast=Math.floor(t/175),speed=(reef?6:9)+v%5+fast+(s.hard?1:0),travel=t*speed-175*fast*(fast+1)/2+v*5,raw=travel%1140,pass=Math.floor(travel/1140),z=v+pass*173;if(s.seen[i]===pass)continue;const x=reef&&i%2?raw-90:1050-raw,y=108+z%266+Math.abs(52-(t*(2+i%3)+v)%104),kind=(z+Math.floor(z/7))%10;ff.push({x,y,enemy:kind<(reef?2:3),gold:kind===9});}return ff;}
 let options=[0];for(let d of [1,4,9])for(const f of fishAt(d))if(!f.enemy&&(reef||Math.abs(f.x-s.x)<110))options.push(clamp(Math.round(f.x),24,936)+1000*clamp(Math.round(f.y),75,486));
 for(let y of [90,170,270,380,480])options.push(clamp(s.x,24,936)+1000*y);
 let best=-1e9,action=0;for(const a of [...new Set(options)]){
  let c={...s,seen:s.seen.slice(),fish:[],events:[]};for(let d=0;d<5&&!c.win;d++)tick(c,a);
  const next=fishAt(6);let near=400;for(const f of next)if(!f.enemy&&(reef||Math.abs(f.x-c.x)<140))near=Math.min(near,Math.hypot(f.x-c.x,f.y-c.y)/(f.gold?1.5:1));
  const danger=next.filter(f=>f.enemy).reduce((n,f)=>n+Math.max(0,100-Math.hypot(f.x-c.x,f.y-c.y)),0);
  const val=(c.score-s.score)*1000+(c.h-s.h)*3500+(c.win===1?1e6:c.win===-1?-1e6:0)-near*1.5-danger*(c.inv>6?0.1:4);
  if(val>best){best=val;action=a;}
 }return action;
}
let checks=0;
for(let g=0;g<5;g++)for(const seed of [0,90,173,4096,65535]){
 const a=old.initial(g,seed),b=initial(g,seed,2);
 for(let t=0;t<1000&&!a.win;t++){
  const input=g%2?[0,2,4,8,16,32][(t*13+seed)%6]:g===4?(t+seed)%2:((t+seed)%4===0?0:1000*(75+(t*13+seed)%412)+24+(t*17+seed)%913);
  old.tick(a,input);tick(b,input);const {hard,...rest}=b;assert.deepEqual(rest,a);checks++;
 }
}
const rows=[];
function replay(g,seed,v,idle){const s=initial(g,seed,v),inputs=[];while(!s.win){const a=idle?0:choose(s);inputs.push(a);tick(s,a)}return {g,seed,v,inputs,outcome:s.win,idle}}
for(let g=0;g<5;g++)for(let v of [2,3]){
 let wins=0;
 for(let i=0;i<12;i++)for(const idle of [false,true]){
  const row=replay(g,i===0?0:(i*2719+90)%65536,v,idle);rows.push(row);
  if(idle)assert.equal(row.outcome,-1);else wins+=row.outcome===1;
 }
 assert(wins>0,'at least one solvable fixture for '+g+'/'+v);
}
const arr=a=>'ARRAY['+a.join(',')+']::int[]';
let output=rows.map(r=>'select pg_temp.ok(private.play80_wave'+r.v+'_result('+r.g+','+r.seed+','+arr(r.inputs)+')='+r.outcome+', '+JSON.stringify('replay '+r.g+'/'+r.v+'/'+r.seed+'/'+r.idle).replaceAll('"',"'")+');').join('\n');
for(const v of [2,3]){
 const r=rows.find(r=>r.g===4&&r.seed===0&&r.v===v&&!r.idle);
 assert.equal(r.outcome,1);
 output+='\nCREATE TEMP TABLE replay_v'+v+' AS SELECT '+arr(r.inputs)+' AS inputs;';
}
const loss=rows.find(r=>r.g===4&&r.seed===0&&r.v===3&&r.idle);
output+='\nCREATE TEMP TABLE replay_loss AS SELECT '+arr(loss.inputs)+' AS inputs;\n';
fs.writeFileSync('/tmp/play80-hard-replays.sql',output);
console.log('PASS: '+checks+' legacy steps; '+rows.length+' deterministic SQL parity fixtures generated');
