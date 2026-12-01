const assert=require('node:assert/strict');
const rules=require('../assets/play80_show_rules');
assert.deepEqual(rules.numbers.map(n=>rules.counts[n]),[50,30,10,5]);
assert.equal(Object.values(rules.counts).reduce((a,b)=>a+b,0),100);
assert(Object.keys(rules.bonuses).every(n=>rules.counts[n]===1));
assert(Math.min(...rules.bonuses.mega)>Math.max(...Object.entries(rules.bonuses).filter(([k])=>k!=='mega').flatMap(([,v])=>v)));
assert.deepEqual([1,2,5,10].map(n=>rules.payout(10,n)),[10,20,50,100]);
assert.equal(rules.payout(10,5,3),150);
const buckets=[0,0,0,0];
for(let i=0;i<100;i++)for(const u of [0,.5,.999999]){
 const x=rules.crashPoint(i,u);
 buckets[x===1?0:x<1.5?1:x<5?2:3]++;
 assert(x>=1&&x<=30);
}
assert.deepEqual(buckets,[60,126,84,30]);
assert(rules.flightMultiplier(1000)<1.2);
assert(rules.flightMultiplier(2600)>1.48);
assert.equal(rules.flightMultiplier(100000),30);
console.log('PASS 100 wheel segments, exact payout, bonus ranges and all flight probability buckets');
