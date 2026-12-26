// Regenerate the complete catalogue from the studio root.
'use strict';
const fs=require('node:fs'), proc=require('node:child_process'), m=require('./model.js');
fs.mkdirSync('math',{recursive:true});fs.mkdirSync('qa',{recursive:true});
const fd=fs.openSync('math/books_base.jsonl','w');
const payouts=[],features=[],examples={},groups={};
for(let id=1;id<=m.count;id++){
 const b=m.book(id),p=b.payoutMultiplier,first=b.events[0],n=b.events.length,tier=first.tier;
 if(!p)examples.blank??=id;
 if(!tier&&p===m.cap)examples.max??=id;
 if(!tier&&p>=800&&n>=5&&n<=6)examples.cascade??=id;
 if(!tier&&first.wins.length>=2)examples.double??=id;
 if(tier){
   if(p===30)examples['floor'+tier]??=id;
   if(p===m.tiers[tier].limit)examples['max'+tier]??=id;
   if(p>=1000&&p<=8000&&n<=first.extra+5&&first.wins.length===0&&b.events.some(e=>e.stop>=2&&e.amount>=500&&e.ticket>1))examples['moon'+tier]??=id;
 }
 fs.writeSync(fd,JSON.stringify(b)+'\n');
 payouts.push(p);features.push(tier);
 const group=groups[m.band(p,tier)]??={sum:0,ids:[]};
 group.sum+=p;group.ids.push(id);
}
fs.closeSync(fd);
proc.execFileSync('zstd',['-q','-9','-f','--rm','math/books_base.jsonl']);
// Each budget is in thousandths of the selected amount. Allocate residual mass
// to the 1x and 0x outcomes. All products and sums are safe JS integers.
const budget={partial:83,low:120,regular:180,mid:140,large:128,high:68,
  trip:15,tour:38,line:48,night:33,gold:14,silver:8,lunar:5,peak3:2,peak4:3,peak5:4};
const T=1e12, target=963*T/10, weights={},cutoff={};
let paid=0,placed=0;
for(const [name,r] of Object.entries(budget)){
  const g=groups[name], w=weights[name]=Math.floor((r*T/10)/g.sum);
  if(!(w>0))throw Error(name);
  paid+=w*g.sum;placed+=w*g.ids.length;
}
const adjust={id:payouts.indexOf(30)+1,add:0};
while((target-paid)%100){adjust.add++;placed++;paid+=30}
function spread(key,n){
 const ids=groups[key].ids;
 weights[key]=Math.floor(n/ids.length);
 cutoff[key]=ids[n%ids.length-1]||0;
}
spread('even',(target-paid)/100);spread('zero',T-placed-(target-paid)/100);
const maxWeight=Math.max(...Object.values(weights))+10;
if(maxWeight>=2**32||Math.min(...Object.values(weights))<1||Object.keys(examples).length!==13)throw Error(JSON.stringify({weights,examples}));
const conf={table:m.table,sizes:m.sizes,cap:m.cap,tiers:m.tiers,count:m.count,weights,cutoff,adjust,maxWeight,examples};
const rates={nonzero:0,above:0,bonus:0,top:0,tier3:0,tier4:0,tier5:0};
let sum=0,total=0;
const lines=payouts.map((p,i)=>{
 const tier=features[i],w=m.weight(i+1,p,tier,conf);
 sum+=w*p;total+=w;
 if(p)rates.nonzero+=w;if(p>100)rates.above+=w;
 if(tier){rates.bonus+=w;rates['tier'+tier]+=w}
 if(p===6000000)rates.top+=w;
 return [i+1,w,p].join(',');
});
if(sum!==target||total!==T)throw Error('LUT mismatch');
conf.rates=Object.fromEntries(Object.entries(rates).map(([k,v])=>[k,v/T]));
fs.writeFileSync('game/config.js','const config='+JSON.stringify(conf)+';\n');
fs.writeFileSync('qa/examples.json',JSON.stringify(Object.fromEntries(Object.entries(examples).map(([k,id])=>[k,m.book(id)])),null,2));
fs.writeFileSync('math/lookUpTable_base_0.csv',lines.join('\n')+'\n');
fs.writeFileSync('math/index.json',JSON.stringify({modes:[{name:'base',cost:1,events:'books_base.jsonl.zst',weights:'lookUpTable_base_0.csv'}]},null,2));
console.log({weights,examples,rates:conf.rates});
