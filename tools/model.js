/* Moonlight Express | deterministic book author, never loaded in the RGS client */
'use strict';
const RailModel=(()=>{
  const table=[
    [30,60,120,300,750,2500],[40,80,160,400,1000,3000],
    [50,100,200,500,1250,4000],[60,120,250,600,1500,5000],
    [100,200,400,1000,2500,7500],[150,300,600,1500,4000,10000],
    [250,500,1000,2500,6000,15000],[500,1000,2000,5000,10000,20000]
  ];
  const thresholds=[20,38,54,68,79,87,93,97];
  const sizes=[4,5,6,7,8,10], cap=20000, count=200000;
  function clusters(board) {
    const visited=new Set(), groups=[];
    for (let i=0;i<20;i++) {
      if(visited.has(i)||board[i]===8) continue;
      const cells=[i];visited.add(i);
      for (const n of cells) {
        for(const p of [n-5,n+5,n%5?n-1:-1,n%5!==4?n+1:-1]){
          if(!visited.has(p)&&board[p]===board[i]) {visited.add(p);cells.push(p)}
        }
      }
      if(cells.length>=4) groups.push({symbol:board[i],cells});
    }
    return groups;
  }
  const tiers={0:{spins:0,limit:20000,start:2},3:{spins:6,limit:2000000,start:3},4:{spins:9,limit:4000000,start:5},5:{spins:12,limit:6000000,start:8}};
  function book(id){
    // Separate reproducible simulation streams. Runtime selection belongs to the RGS.
    let seed=(id^0x6d4e732b)>>>0;
    function draw(n){
      let t=seed=(seed+0x6D2B79F5)>>>0;
      t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);
      return Math.floor((((t^(t>>>14))>>>0)/4294967296)*n);
    }
    const symbol=()=>{const z=draw(97); return thresholds.findIndex(x=>x>z)};
    // Stratified catalogue, not equally likely. The LUT defines all probabilities.
    const slot=(id-1)%1000, lot=Math.floor((id-1)/1000);
    const tier=slot<20?3:slot<29?4:slot<34?5:0;
    const spec=tiers[tier],extra=spec.spins,events=[];
    const countMoon=tier||[0,0,0,0,0,1,1,1,1,2][draw(10)];
    const first=slot===0||slot===20||slot===29;
    const express=first&&lot<60, floorCase=first&&lot===60;
    const peak=(express&&lot<4)||(!tier&&slot===34&&lot<4);
    const rush=express?1+draw(extra):0;
    let total=0,base=0;
    for(let stop=0;stop<=extra;stop++){
      const limit=stop?spec.limit:cap;
      const ticket=stop===0?1:stop===rush?(peak?100*(tier-2):[5,10,15,25,40,50,75,100][draw(8)]):[1,1,1,1,1,1,1,2,3,5][draw(10)];
      let board,track=draw(4);
      do {
        board=Array.from({length:20},symbol);
        if(!stop){
          const cols=[0,1,2,3,4];
          for(let n=0;n<countMoon;n++)board[5*draw(4)+cols.splice(draw(cols.length),1)[0]]=8;
        }
      }while(floorCase&&clusters(board).length);
      // Special matching groups occur on a small subset of the catalogue.
      if((express&&stop===rush)||(!tier&&peak)){
        const gem=peak?7:draw(8), n=peak?10:5+draw(6);
        const stream=[track*5+draw(5)];
        while(stream.length<n){
          const neighbours=stream.flatMap(i=>[i-5,i+5,i%5?i-1:-1,i%5===4?-1:i+1])
            .filter(i=>i>=0&&i<20&&!stream.includes(i));
          stream.push(neighbours[draw(neighbours.length)]);
        }
        stream.forEach(i=>board[i]=gem);
      }
      for(let cascade=0;;cascade++){
        const boost=Math.min(10,(stop?spec.start:2)+cascade);
        const wins=clusters(board),removed=new Set();
        let raw=0;
        for(const win of wins){
          const m=(win.cells.some(p=>Math.floor(p/5)===track)?boost:1)*ticket;
          const col=sizes.filter(x=>x<=win.cells.length).length-1;
          win.mult=m;win.amount=table[win.symbol][col]*m;
          raw+=win.amount;
          win.cells.forEach(p=>removed.add(p));
        }
        const guarantee=stop&&stop===extra&&!wins.length?Math.max(0,30-(total-base)):0;
        const amount=Math.min(raw+guarantee,limit-total);
        total+=amount;
        events.push({index:events.length,type:'station',stop,cascade,track,boost,ticket,board,wins,amount,total,extra,tier,guarantee});
        if(!wins.length||total===limit)break;
        const next=[];
        for(let c=0;c<5;c++){
          let dst=15+c;
          for(let p=dst;p>=0;p-=5)if(!removed.has(p)){next[dst]=board[p];dst-=5}
          while(dst>=0){next[dst]=symbol();dst-=5}
        }
        board=next;track=(track+1)%4;
      }
      if(!stop)base=total;
      if(total===spec.limit)break;
    }
    events.push({index:events.length,type:'finalWin',amount:total});
    return {id,events,payoutMultiplier:total};
  }
  function band(p,tier){
    if(!p)return 'zero';
    if(tier&&p===tiers[tier].limit)return 'peak'+tier;
    if(!tier)return p===100?'even':p<100?'partial':p<200?'low':p<500?'regular':p<1000?'mid':p<4000?'large':'high';
    return p<500?'trip':p<2000?'tour':p<10000?'line':p<50000?'night':p<200000?'gold':p<1000000?'silver':'lunar';
  }
  function weight(id,p,tier,cfg){
    const k=band(p,tier);
    return cfg.weights[k]+(id<=cfg.cutoff[k]?1:0)+(id===cfg.adjust.id?cfg.adjust.add:0);
  }
  return {book,table,cap,count,sizes,tiers,band,weight};
})();
if(typeof module!=='undefined')module.exports=RailModel;
