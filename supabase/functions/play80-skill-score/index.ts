import './play80_runner_rules.js';
import './play80_candy_match.js';
import {verifySkillRound} from './verify.mjs';

const url=Deno.env.get('SUPABASE_URL')!;
const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,apikey,content-type,x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS'};
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers});
const games=new Set(['temple','subway','coinrun','candy']);
const idPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const engines=globalThis as unknown as {Play80Runner:unknown,PLAY80Candy:unknown};

Deno.serve(async req=>{
  if(req.method==='OPTIONS')return new Response(null,{headers});
  const token=req.headers.get('authorization');
  if(req.method!=='POST'||!token?.startsWith('Bearer '))return reply({message:'Sign in first'},401);
  try{
    const auth=await fetch(url+'/auth/v1/user',{headers:{authorization:token,apikey:key}});
    if(!auth.ok)return reply({message:'Sign in first'},401);
    const user=await auth.json();
    if(!user.email_confirmed_at||user.is_anonymous||(user.app_metadata?.role??'player')!=='player')return reply({message:'Verified player required'},403);
    const body=await req.text();
    if(body.length>22000)return reply({message:'Action log too large'},413);
    const input=JSON.parse(body);
    if(!input||!games.has(input.game)||!['start','finish'].includes(input.action))return reply({message:'Invalid skill request'},400);
    const level=input.game==='candy'?input.level:0;
    if(!Number.isInteger(level)||level<0||level>3)return reply({message:'Invalid skill level'},400);
    const store=async(action:string,score:number|null=null,ticks=0)=>{
      const result=await fetch(url+'/rest/v1/rpc/play80_skill_round_store',{
        method:'POST',headers:{authorization:'Bearer '+key,apikey:key,'Content-Type':'application/json'},
        body:JSON.stringify({p_user:user.id,p_game:input.game,p_level:level,p_action:action,
          p_round:action==='start'?null:input.id,p_score:score,p_ticks:ticks})
      });
      if(!result.ok)throw Error('Skill round unavailable');
      return result.json();
    };
    if(input.action==='start')return reply(await store('start'));
    if(typeof input.id!=='string'||!idPattern.test(input.id))return reply({message:'Invalid skill round'},400);
    const round=await store('read');
    if(round.score!==null)return reply(await store('result'));
    const verification=verifySkillRound(round,input,engines.Play80Runner,engines.PLAY80Candy);
    return reply(await store('finish',verification.score,verification.ticks));
  }catch(error){
    return reply({message:error instanceof Error?error.message:'Skill score could not be verified'},400);
  }
});
