/* All balances are integer millionths. The browser renders the event stream as received. */
'use strict';
const session=(()=>{
  const p=new URLSearchParams(location.search);
  const demo=typeof RailModel!=='undefined',replay=!demo&&p.get('replay')==='true';
  const sid=p.get('sessionID');
  let host;
  const assert=ok=>{if(!ok)throw Error('INVALID_RESPONSE')};
  const safe=n=>Number.isSafeInteger(n)&&n>=0;
  const s={demo,replay,social:p.get('social')==='true',lang:(p.get('lang')||(demo?'fr':'en')).slice(0,2)==='fr'?'fr':'en',
    resume:null,rules:{},balance:0,amount:1e6,levels:[],currency:'',net:0};
  if(s.social)s.lang='en';
  function stream(data){
    const events=data?.state?.events??data?.state??data?.events;
    assert(Array.isArray(events)&&events.length>=2&&events.length<500);
    let total=0,base=0,prev=null;
    const tier=events[0]?.tier,spec=config.tiers[tier];
    assert([0,3,4,5].includes(tier)&&spec);
    for(let i=0;i<events.length;i++){
      const e=events[i];
      assert(e?.index===i&&safe(e.amount));
      if(i===events.length-1){
        assert(e.type==='finalWin'&&total===e.amount&&prev);
        assert((prev.stop===spec.spins&&!prev.wins.length)||total===spec.limit);
        assert(!tier||total-base>=30);
        break;
      }
      assert(e.type==='station'&&Array.isArray(e.board)&&e.board.length===20&&e.board.every(n=>safe(n)&&n<=8));
      const limit=e.stop?spec.limit:config.cap;
      assert(e.tier===tier&&e.extra===spec.spins&&safe(e.stop)&&e.stop<=e.extra&&safe(e.track)&&e.track<=3&&safe(e.cascade)&&total<limit);
      const moons=e.board.flatMap((z,i)=>z===8?[i%5]:[]);
      assert(new Set(moons).size===moons.length&&(e.stop?moons.length===0:(moons.length>=3?moons.length:0)===tier));
      if(!prev||!prev.wins.length||(prev.stop===0&&total===config.cap)){
        assert(e.stop===(prev?prev.stop+1:0)&&e.cascade===0);
      }else assert(e.stop===prev.stop&&e.cascade===prev.cascade+1&&e.track===(prev.track+1)%4&&e.ticket===prev.ticket);
      assert(e.boost===Math.min(10,(e.stop?spec.start:2)+e.cascade));
      assert(e.stop?[1,2,3,5,10,15,25,40,50,75,100,100*(tier-2)].includes(e.ticket):e.ticket===1);
      const used=new Set();
      assert(Array.isArray(e.wins));
      let raw=0;
      for(const w of e.wins){
        assert(safe(w.symbol)&&w.symbol<8&&Array.isArray(w.cells)&&w.cells.length>=4);
        for(const n of w.cells){
          assert(safe(n)&&n<20&&e.board[n]===w.symbol&&!used.has(n));used.add(n);
        }
        const col=config.sizes.filter(n=>n<=w.cells.length).length-1;
        assert(w.mult===e.ticket*(w.cells.some(k=>Math.floor(k/5)===e.track)?e.boost:1));
        assert(w.amount===config.table[w.symbol][col]*w.mult);
        raw+=w.amount;
      }
      const floor=e.stop&&e.stop===e.extra&&!raw?Math.max(0,30-(total-base)):0;
      assert(e.guarantee===floor&&e.amount===Math.min(raw+floor,limit-total));
      total+=e.amount;
      if(!e.stop)base=total;
      assert(total===e.total&&total<=spec.limit);
      prev=e;
    }
    if(data.payoutMultiplier!=null)assert([total,total/100].includes(data.payoutMultiplier));
    if(data.payout!=null)assert(safe(data.payout)&&Math.abs(data.payout-Math.round(s.amount*total/100))<=1);
    return {events,total,active:!!data.active};
  }
  async function api(path,body){
    const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),18000);
    try{
      const req={method:body?'POST':'GET',signal:ctrl.signal,credentials:'omit',redirect:'error',cache:'no-store'};
      if(body){req.headers={'Content-Type':'application/json'};req.body=JSON.stringify({sessionID:sid,...body})}
      const response=await fetch(host+path,req);
      if(!response.ok)throw Error('NETWORK');
      const data=await response.json();
      assert(!data.error&&!data.code);
      return data;
    }finally{clearTimeout(timeout)}
  }
  function acceptBalance(b){
    assert(b&&safe(b.amount)&&/^[a-zA-Z0-9]{2,12}$/.test(b.currency)&&(!s.currency||b.currency===s.currency));
    s.balance=b.amount;s.currency=b.currency;
    if(['XSC','XGC'].includes(s.currency)){s.social=true;s.lang='en'}
  }
  s.open=async()=>{
  /* OFFLINE BEGIN */
    if(demo){
      s.balance=1000e6;s.levels=[.1,.2,.5,1,2,5,10,20,50].map(n=>Math.round(n*1e6));
      return;
    }
  /* OFFLINE END */
    const r=p.get('rgs_url')||'';
    assert(/^(?:https:\/\/)?[a-z0-9.-]+(?::\d{1,5})?\/?$/i.test(r));
    host=new URL(r.startsWith('https://')?r:'https://'+r).origin;
    if(replay){
      const parts=['game','version','mode','event'].map(k=>p.get(k));
      assert(parts.every(x=>x&&/^[a-z0-9_-]+$/i.test(x))&&parts[2].toLowerCase()==='base');
      s.amount=Number(p.get('amount')||1e6);
      assert(safe(s.amount)&&s.amount>0);
      acceptBalance({amount:0,currency:p.get('currency')||(s.social?'XGC':'USD')});
      const data=await api('/bet/replay/'+parts.join('/'));
      assert(Number(data.costMultiplier??1)===1);
      s.movie=stream(data);
      return;
    }
    assert(sid);
    const auth=await api('/wallet/authenticate',{language:s.lang});
    acceptBalance(auth.balance);
    const c=auth.config;s.rules=c.jurisdiction||{};
    s.social||=!!s.rules.socialCasino;
    if(s.social)s.lang='en';
    assert(safe(c.minBet)&&c.minBet&&safe(c.maxBet)&&safe(c.stepBet)&&c.stepBet);
    const valid=n=>safe(n)&&n>=c.minBet&&n<=c.maxBet&&n%c.stepBet===0;
    s.levels=[...new Set((c.betLevels?.length?c.betLevels:[c.minBet,c.defaultBetLevel,c.maxBet]).filter(valid))].sort((a,b)=>a-b);
    assert(s.levels.length);
    s.amount=s.levels.includes(c.defaultBetLevel)?c.defaultBetLevel:s.levels[0];
    if(auth.round?.active){
      assert(valid(auth.round.amount));
      s.amount=auth.round.amount;s.resume=stream(auth.round);
    }
  };
  /* OFFLINE BEGIN */
  // Uniform integer sampling without modulo bias, then acceptance by the published LUT weights.
  function uniform(n){
    const v=new Uint32Array(1),limit=Math.floor(4294967296/n)*n;
    do{crypto.getRandomValues(v)}while(v[0]>=limit);
    return v[0]%n;
  }
  /* OFFLINE END */
  s.start=async()=>{
    if(replay)return s.movie;
    if(s.resume){const result=s.resume;s.resume=null;return result}
    if(s.balance<s.amount)throw Error('BALANCE');
  /* OFFLINE BEGIN */
    if(demo){
      let b;
      do{b=RailModel.book(1+uniform(config.count))}
      while(uniform(config.maxWeight)>=RailModel.weight(b.id,b.payoutMultiplier,b.events[0].tier,config));
      s.balance-=s.amount;
      return stream(b);
    }
  /* OFFLINE END */
    const res=await api('/wallet/play',{amount:s.amount,currency:s.currency,mode:'base'});
    acceptBalance(res.balance);
    const round=stream(res.round);
    if(res.round.amount!=null)assert(res.round.amount===s.amount);
    return round;
  };
  s.finish=async round=>{
    if(replay)return;
    const win=Math.round(s.amount*round.total/100);
    if(demo)s.balance+=win;
    else if(round.active)acceptBalance((await api('/wallet/end-round',{})).balance);
    s.net+=win-s.amount;
  };
  return s;
})();
