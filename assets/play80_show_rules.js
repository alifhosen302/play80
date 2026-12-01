(function(root,factory){
 const rules=factory();
 if(typeof module==='object'&&module.exports)module.exports=rules;
 else root.Play80ShowRules=rules;
})(globalThis,()=>{
 'use strict';
 const counts=Object.freeze({'1':50,'2':30,'5':10,'10':5,coin:1,pachinko:1,hunt:1,gem:1,mega:1});
 const bonuses=Object.freeze(Object.fromEntries(Object.entries({
  coin:[4,6,8,12,16],pachinko:[3,6,8,12,18,6,24,4],
  hunt:[5,8,10,15,20,30],gem:[8,12,18,24,35],
  mega:[40,50,75,100,150,200]
 }).map(([name,tiers])=>[name,Object.freeze(tiers)])));
 const boostOptions=Object.freeze([2,3,5]);
 const numbers=Object.freeze(['1','2','5','10']);
 function payout(stake,multiplier,boost=1){
  if(!Number.isSafeInteger(stake)||stake<0||!Number.isInteger(multiplier)||multiplier<1||!Number.isInteger(boost)||boost<1)throw Error('Invalid wheel payout');
  return stake*multiplier*boost;
 }
 function crashPoint(bucket,unit){
  if(bucket<20)return 1;
  if(bucket<62)return (101+Math.floor(unit*49))/100;
  if(bucket<90)return (150+Math.floor(unit*350))/100;
  return (500+Math.floor(unit*2501))/100;
 }
 function flightMultiplier(ms){return Math.min(30,Math.exp(Math.max(0,ms)/6500));}
 return Object.freeze({counts,bonuses,boostOptions,numbers,payout,crashPoint,flightMultiplier});
});
