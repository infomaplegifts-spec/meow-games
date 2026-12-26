/* Diagnostic only. The exact table is authoritative. Run from the root using Node 24. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),webcrypto=require('node:crypto').webcrypto;
const ctx=vm.createContext({URLSearchParams,location:{search:''},crypto:webcrypto});
for(const p of ['game/config.js','tools/model.js','game/session.js']){
  new vm.Script(fs.readFileSync(p,'utf8'),{filename:p}).runInContext(ctx);
}
(async()=>{
 const s=vm.runInContext('session',ctx);
 await s.open();
 const n=process.argv[2]==='large'?2000000:250000;
 s.balance=(n+1)*1e6;
 let sum=0,above=0,hit=0,bonus=0,max=0;
 for(let i=0;i<n;i++){
  const r=await s.start();await s.finish(r);
  sum+=r.total;above+=Number(r.total>100);hit+=Number(r.total>0);
  bonus+=Number(r.events[0].extra>0);max=Math.max(max,r.total);
 }
 if(s.balance!==1e6+10000*sum)throw Error('Accounting mismatch');
 const exact=JSON.parse(fs.readFileSync('qa/stats.json','utf8'));
 const m={n,rtp:sum/(100*n),above_play:above/n,nonzero:hit/n,moon:bonus/n,maximum_seen:max/100,
   standard_error_rtp:exact.sd/Math.sqrt(n),credit_ledger_ok:true};
 console.log(m);
 fs.writeFileSync(n===250000?'qa/sample.json':'qa/sample-large.json',JSON.stringify(m,null,2)+'\n');
 if(Math.abs(m.rtp-exact.rtp)>6*m.standard_error_rtp) throw Error('Inspect sample RTP outlier');
 for(const key of ['above_play','nonzero','moon']){
  const p=exact[key];
  if(Math.abs(m[key]-p)>6*Math.sqrt(p*(1-p)/n))throw Error('Inspect sample frequency outlier: '+key);
 }
})();
