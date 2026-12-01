const maxTicks=36000;
const directions=new Set(['left','right','jump','slide']);
const isInteger=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;

export function verifySkillRound(round, input, runner, candy){
  const {game,seed,level}=round;
  const moves=input?.moves;
  if(!Array.isArray(moves))throw Error('Invalid action log');
  if(game==='candy'){
    let state=candy.start(level,seed);
    if(moves.length>state.moves)throw Error('Too many candy moves');
    for(const pair of moves){
      if(!Array.isArray(pair)||pair.length!==2)throw Error('Invalid candy swap');
      const result=candy.swap(state,...pair);
      if(!result.ok)throw Error('Illegal candy swap');
      state=result.state;
    }
    if(state.status==='playing')throw Error('Incomplete candy round');
    return {score:state.score,ticks:0};
  }
  const {ticks}=input;
  if(!isInteger(ticks,1,maxTicks)||moves.length>512)throw Error('Invalid run length');
  let previous=-1,atTick=0;
  for(const entry of moves){
    if(!Array.isArray(entry)||entry.length!==2||!isInteger(entry[0],0,ticks-1)
      ||entry[0]<previous||!directions.has(entry[1]))throw Error('Invalid runner input');
    atTick=entry[0]===previous?atTick+1:1;
    if(atTick>8)throw Error('Too many simultaneous inputs');
    previous=entry[0];
  }
  const state=runner.start(game,seed);
  let cursor=0;
  for(let i=0;i<ticks;i++){
    while(cursor<moves.length&&moves[cursor][0]===i)runner.input(state,moves[cursor++][1]);
    if(runner.step(state)==='crash'&&i!==ticks-1)throw Error('Inputs after crash');
  }
  if(state.status!=='ended'&&ticks!==maxTicks)throw Error('Incomplete runner round');
  return {score:runner.score(state),ticks};
}
