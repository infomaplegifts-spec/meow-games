/* Moonlight Express • Meow Games */
'use strict';
(()=>{
const $=id=>document.getElementById(id),s=session,D=document.body;
const t=(fr,en)=>s.lang==='fr'?fr:en;
const src=n=>typeof symbols!=='undefined'?symbols[n]:'art/'+n+'.webp';
const wait=ms=>new Promise(resolve=>{
  let start=null,elapsed=0;
  function step(now){
    if(!document.hidden){if(start!==null)elapsed+=Math.min(120,now-start);start=now}else start=null;
    if(elapsed>=ms)resolve();else requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
});
const low=matchMedia('(prefers-reduced-motion:reduce)').matches;
const poses=[...$('meo').children],meo=new MeoActor($('meo'),poses,low);
const route=tier=>({3:t('Clair de lune','Moonlight'),4:t('Aurore boréale','Northern lights'),5:t('Étoile polaire','North star')})[tier];
const paths={
  play:'M7 4l12 8-12 8Z',info:'M12 10v7m0-11v.4M9 17h6M10 10h2',
  sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6l-5 6',
  speed:'M4 6l6 6-6 6m9-12 6 6-6 6',minus:'M5 12h14',plus:'M5 12h14M12 5v14',
  records:'M3 10a9 9 0 1 1 1 7M3 5v5h5m4-3v5l4 2',
  spin:'M4 10a8.3 8.3 0 0 1 14.7-3L21 10M21 4v6h-6M20 14a8.3 8.3 0 0 1-14.7 3L3 14m0 6v-6h6',
  close:'M6 6l12 12M6 18 18 6',arrow:'M4 12h15m-6-6 6 6-6 6'};
function icon(key){
  return '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="'+(key==='play'?'currentColor':'none')+'"><path d="'+paths[key]+'"/></svg>';
}
function nameButton(id,label,key=id){
  const b=$(id);b.innerHTML=icon(key);b.title=label;b.setAttribute('aria-label',label);
}
const money=n=>(n/1e6).toLocaleString(t('fr-CA','en-CA'),{minimumFractionDigits:2,maximumFractionDigits:6})+(s.currency?' '+s.currency:'');
const ratio=n=>Number((n/100).toFixed(2)).toLocaleString(t('fr-CA','en-CA'))+'×';
const credit=(n,unit=s.amount)=>money(Math.round(unit*n/100));
const betName=()=>s.social?'Play':t('Mise','Bet');
const movieLabel=()=>t('Rediffusion','Replay');
const imgNames=[['Cœur','Heart'],['Émeraude','Emerald'],['Saphir','Sapphire'],['Améthyste','Amethyst'],['Montre','Watch'],['Valise','Case'],['Locomotive','Locomotive'],['Étoile','Star'],['Lune','Moon']];
const name=n=>t(...imgNames[n]);
let busy=false,ready=false,blocked=false,fast=false,playing=false,muted=true,exhibit=false;
let win=0,last=null,history=[],epoch=Date.now();
const cells=Array.from({length:20},()=>{
  const el=document.createElement('div');el.className='cell';el.append(new Image());$('grid').append(el);return el;
});
const cues=['music','rail','punch','call'];
function sound(id,level=.55){
  if(muted||document.hidden)return;
  const a=$(id);a.volume=level;
  if(id!=='music')a.currentTime=0;
  a.play().catch(()=>{});
}
function toggle(){
  muted=!muted;
  if(muted){cues.forEach(k=>$(k).pause())}
  else{sound('music',.27);sound('call',.46)}
  soundButton();
}
function soundButton(){
  nameButton('sound',muted?t('Activer le son','Enable sound'):t('Couper le son','Mute sound'),muted?'mute':'sound');
  $('sound').setAttribute('aria-pressed',String(!muted));
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    cues.forEach(k=>$(k).pause());
    for(const a of document.getAnimations())if(a.playState==='running'&&a.effect?.target?.closest('#grid')){a.pause();a.meoPaused=true}
  }else{
    for(const a of document.getAnimations())if(a.meoPaused){a.play();a.meoPaused=false}
    sound('music',.27);
  }
});
$('sound').onclick=toggle;
$('meo').onclick=()=>{if(!busy){meo.cue('salute');sound('call',.41)}};

const canvas=$('night'),ctx=canvas.getContext('2d'),dust=[],sparks=[];
function resize(){
  let d=Math.min(devicePixelRatio,2);
  canvas.width=innerWidth*d;canvas.height=innerHeight*d;ctx.setTransform(d,0,0,d,0,0);
}
resize();addEventListener('resize',resize);
for(let i=0;i<65;i++)dust.push({u:Math.random(),v:Math.random(),r:.4+Math.random()*1.45});
function burst(el){
  if(low)return;
  const r=el.getBoundingClientRect();
  for(let i=0;i<10;i++){
    let a=Math.random()*Math.PI*2,v=Math.random()*150+32;
    sparks.push({x:r.x+r.width/2,y:r.y+r.height/2,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,life:1});
  }
}
let before=0;
function particles(now){
  requestAnimationFrame(particles);
  if(document.hidden||now-before<(sparks.length?14:32))return;
  const dt=Math.min((now-before)/1000,.05);before=now;ctx.clearRect(0,0,innerWidth,innerHeight);
  ctx.fillStyle='#ffe5a0';
  for(let d of dust){
    const x=(d.u*innerWidth+Math.sin(now*.0004+d.r*12)*13),y=(d.v*innerHeight-now*.009*d.r%innerHeight+innerHeight)%innerHeight;
    if(playing&&Math.abs(x-innerWidth/2)<innerWidth*.30)continue;
    ctx.globalAlpha=.36+.29*Math.sin(now*.0013+d.u*65);
    ctx.beginPath();ctx.arc(x,y,d.r,0,Math.PI*2);ctx.fill();
  }
  for(let i=sparks.length-1;i>=0;i--){
    let b=sparks[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=420*dt;b.life-=dt*1.75;
    if(b.life<=0){sparks.splice(i,1);continue}
    ctx.globalAlpha=b.life;ctx.fillRect(b.x,b.y,3,4);
  }
  ctx.globalAlpha=1;
}
if(!low)requestAnimationFrame(particles);
function lock(){
  const stop=busy||blocked||!ready;
  for(const key of ['spin','unit','records','showcase','start','speed','lang'])$(key).disabled=stop;
  $('minus').disabled=stop||s.levels.indexOf(s.amount)<=0;
  $('plus').disabled=stop||s.levels.indexOf(s.amount)>=s.levels.length-1;
  $('info').disabled=$('brand').disabled=busy;
  $('meo').setAttribute('aria-disabled',String(busy));
  D.classList.toggle('busy',busy);
}
function indicators(){
  $('bal').textContent=money(s.balance);
  $('win').textContent=money(win);
  $('bet').textContent=money(s.amount);
  $('speed').classList.toggle('on',fast);
  $('speed').setAttribute('aria-pressed',String(fast));
  $('mode').textContent=exhibit||s.replay?movieLabel():s.demo?t('Démo','Demo'):'';
  fitAmounts();
  lock();timer();
}
function fitAmounts(){
  if(!playing)return;
  const small=innerHeight<=300&&innerWidth>innerHeight;
  for(const el of document.querySelectorAll('.amount b')){
    el.style.fontSize='';
    const w=el.parentElement.clientWidth-8;
    const fs=parseFloat(getComputedStyle(el).fontSize);
    if(el.scrollWidth>w&&w>10)el.style.fontSize=Math.max(small?6:9,Math.floor(fs*w/el.scrollWidth))+'px';
  }
}
window.addEventListener('resize',fitAmounts);
function timer(){
  const seconds=Math.floor((Date.now()-epoch)/1000);
  const fields=[];
  if(exhibit)fields.push(t('Exemple choisi • Solde inchangé','Selected example • Balance unchanged'));
  if(s.replay&&s.movie)fields.push('BASE  ·  '+betName()+' '+money(s.amount)+'  ·  1×  ·  '+ratio(s.movie.total));
  if(s.rules.displaySessionTimer)fields.push(Math.floor(seconds/60)+'m '+seconds%60+'s');
  if(s.rules.displayNetPosition)fields.push('Net '+money(s.net));
  if(s.rules.displayRTP)fields.push(t('TRJ 96,30 %','RTP 96.30%'));
  $('details').textContent=fields.join('  •  ');
}
function hint(){
  return t('3, 4 ou 5 Scatters  ·  6, 9 ou 12 tours gratuits','3, 4 or 5 Scatters  ·  6, 9 or 12 free spins');
}
function labels(){
  document.documentElement.lang=s.lang;
  $('intro').textContent=t('Meow Games présente','Meow Games presents');
  $('subtitle').textContent=t('À bord du train de minuit','All aboard the midnight train');
  $('start').innerHTML=(s.resume?t('Reprendre','Resume'):s.replay?t('Revoir','Replay'):t('Embarquer','All aboard'))+icon('arrow');
  $('showcase').hidden=!s.demo;
  $('showcase').innerHTML=icon('play')+t('Voir le bonus animé','Preview the animated bonus');
  $('foot').textContent=s.demo?t('Crédits fictifs  ·  Aucune valeur monétaire','Virtual credits  ·  No monetary value'):'© 2026 Meow Games';
  $('meo').title=t('Saluer Méo','Say hello to Méo');
  $('lang').hidden=s.social;$('lang').textContent=t('EN','FR');
  $('lang').title=t('English','Français');
  nameButton('info',t('Règles et symboles','Rules and symbols'));
  nameButton('records',t('Carnet de voyage','Travel log'));
  nameButton('spin',s.replay?movieLabel():t('Jouer','Play'),s.replay?'play':'spin');
  nameButton('minus',t('Diminuer','Decrease'));nameButton('plus',t('Augmenter','Increase'));
  nameButton('close',t('Fermer','Close'));nameButton('speed',t('Mode rapide','Quick mode'));
  soundButton();
  $('balLabel').textContent=s.demo?t('Crédits','Credits'):s.social?'Coins':t('Solde','Balance');
  $('winLabel').textContent=t('Gain','Win');
  $('betLabel').textContent=betName();
  $('speed').hidden=s.rules.disabledTurbo===true;
  $('records').hidden=$('selector').hidden=$('funds').hidden=s.replay;
  D.classList.toggle('replay',s.replay);
  $('strip').textContent=last?summary(last):hint();
  indicators();
}
function summary(r){
  const n=r.total;
  if(!n)return t('Fin du tour  ·  Aucun gain','Round complete  ·  No win');
  const tag=n===config.tiers[r.tier||0].limit?t('Plafond atteint','Maximum reached'):n<100?t('Sous la mise','Below '+betName().toLowerCase()):n===100?t('Mise retrouvée','Even'):t('Gain','Win');
  return tag+'  ·  '+ratio(n)+'  ·  '+credit(n,r.unit);
}
function select(a){
  if(busy||s.replay||!s.levels.includes(a))return;
  s.amount=a;indicators();sound('punch',.25);
}
$('minus').onclick=()=>select(s.levels[s.levels.indexOf(s.amount)-1]);
$('plus').onclick=()=>select(s.levels[s.levels.indexOf(s.amount)+1]);
$('lang').onclick=()=>{s.lang=t('en','fr');labels()};
$('speed').onclick=()=>{if(!s.rules.disabledTurbo){fast=!fast;indicators()}};
const modal=$('modal'),body=$('content');
function dialog(title,tabs=[]){
  $('heading').textContent=title;$('tabs').replaceChildren();body.replaceChildren();
  tabs.forEach(([label,fn],i)=>{
    const b=document.createElement('button');b.textContent=label;
    b.onclick=()=>{
      $('tabs').querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));
      body.replaceChildren();fn();modal.scrollTop=0;
    };
    $('tabs').append(b);if(i===0)b.click();
  });
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function choice(label,tag,act,current=false){
  const button=document.createElement('button');button.className='choice'+(current?' current':'');
  button.append(document.createTextNode(label));
  const b=document.createElement('b');b.textContent=tag;button.append(b);
  button.onclick=()=>{modal.close();act()};
  body.append(button);
}
function add(text,el='p'){
  const node=document.createElement(el);node.textContent=text;body.append(node);
}
$('close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target===modal&& !blocked)modal.close()});
$('unit').onclick=()=>{
  dialog(betName());
  for(const amount of s.levels)choice(money(amount),s.amount===amount?'✓':'',()=>select(amount),s.amount===amount);
};
function guide(){
  add(t('Le départ','Departure'),'h3');
  add(t('Choisis ta mise avec − et + ou touche son montant. Le bouton circulaire lance un seul tour sur une grille de 5 colonnes et 4 rangées.','Use − and + or select the amount. The circular button starts one round on five columns and four rows.')+(s.rules.disabledSpacebar?'':t(' La barre d’espace lance aussi un tour.',' The space bar also starts a round.'))+(s.rules.disabledTurbo?'':t(' Les doubles chevrons accélèrent les animations.',' The double arrow speeds up animations.')));
  add(t('Le haut-parleur active ou coupe le son. Le logo ouvre la fiche du studio et Méo salue quand on le touche. L’horloge affiche les 20 derniers tours de cette session. Le bouton Passer, si disponible, abrège seulement la cinématique.','The speaker toggles audio. The studio logo opens studio information and tapping Méo triggers a salute. The clock shows the last 20 rounds in this session. Where available, Skip only shortens the cinematic.'));
  if(!s.social)add(t('EN ou FR change la langue.','EN or FR switches language.'));
  add(t('Les groupes et la voie turquoise' ,'Groups and the turquoise track'),'h3');
  add(t('Au moins 4 symboles identiques reliés par les côtés forment un groupe. Les diagonales ne comptent pas. Chaque groupe gagne une fois selon sa taille. Tous les groupes gagnants disparaissent ensemble. Les symboles tombent et de nouveaux arrivent par le haut. Les cascades continuent tant qu’un groupe se forme.','At least 4 identical symbols connected horizontally or vertically form a group. Diagonals do not count. Each group wins once according to its size. All winning groups clear together. Symbols drop and new ones fall in from the top until no new group forms.'));
  add(t('Un groupe qui touche la voie reçoit son multiplicateur une seule fois. La voie débute à 2×, descend d’une rangée à chaque cascade, revient en haut après la dernière et gagne +1 jusqu’à 10×.','A group touching the track gets its multiplier once. The track starts at 2×, moves down one row each cascade, wraps to the top and gains +1 up to 10×.'));
  add(t('Les billets de Méo','Méo’s tickets'),'h3');
  add(t('Seule la première grille peut déclencher un bonus. Les lunes SCATTER apparaissent au plus une fois par colonne, sans valeur directe. Elles restent sur la grille pendant les cascades. Aucun nouveau Scatter ni redéclenchement.','Only the first grid can trigger free spins. SCATTER moons appear at most once per column and have no direct value. They remain during cascades. No new Scatters or retriggers.'));
  add(t('Jeu de base • 0 à 200×. Quand le plafond de base est atteint, ses cascades se terminent. Un bonus déjà obtenu démarre ensuite.','Base game • 0 to 200×. Reaching the base limit stops base cascades. Any awarded bonus then starts.'));
  for(const n of [3,4,5]){
    const spec=config.tiers[n];
    add(route(n)+'  ·  '+n+' Scatters','h3');
    add(spec.spins+t(' tours gratuits  ·  voie à ',' free spins  ·  track starts at ')+spec.start+'×  ·  '+ratio(30)+t(' à ',' to ')+ratio(spec.limit));
  }
  add(t('La voie repart à sa valeur initiale à chaque tour gratuit. Le billet affiché multiplie tous les groupes de ce tour et de ses cascades, en plus de la voie. Valeurs possibles de 1× à 100×, jusqu’à 200× avec 4 Scatters et 300× avec 5.','The track resets for each free spin. The displayed ticket multiplies all groups on that spin and its cascades, in addition to the track. Ticket values range from 1× to 100×, up to 200× with 4 Scatters and 300× with 5.'));
  add(t('Billets communs aux trois bonus','Ticket values shared by all tiers')+'  ·  1×, 2×, 3×, 5×, 10×, 15×, 25×, 40×, 50×, 75×, 100×.');
  add(t('Billet supplémentaire avec 4 Scatters, 200×. Avec 5 Scatters, 300×.','Extra ticket with 4 Scatters, 200×. With 5 Scatters, 300×.'));
  add(t('Le minimum de 0,3× est garanti sur l’ensemble des tours gratuits. Un complément apparaît au besoin à la fin. Le plafond du bonus inclut le gain de base et termine immédiatement la partie, même si des tours restent.','The 0.3× minimum applies to all free spins combined. A top-up appears at the end if needed. The bonus cap includes the base win and ends the round immediately, even with spins left.'));

}
function table(){
  add(t('Valeurs en multiples de la mise, avant le bonus de voie. La première ligne indique la taille du groupe.','Values are multiples of the selected amount before the track multiplier. The top row shows group size.'));
  const a=document.createElement('table');
  a.innerHTML='<thead><tr><th>✦</th>'+['4','5','6','7','8–9','10+'].map(n=>'<th>'+n+'</th>').join('')+'</tr></thead><tbody>'+config.table.map((row,n)=>'<tr><td><img src="'+src(n)+'" alt="'+name(n)+'" title="'+name(n)+'"></td>'+row.map(v=>'<td>'+ratio(v).slice(0,-1)+'</td>').join('')+'</tr>').join('')+'</tbody>';
  body.append(a);
  add(t('Quatre montres sur la voie à 2× donnent 1 × 2 = 2× la mise. En bonus, le billet multiplie aussi ce résultat.','Four watches touching a 2× track give 1 × 2 = 2× the selected amount. A bonus ticket also multiplies this result.'),'small');
}
function facts(){
  add(t('Retour théorique de 96,30 %','Theoretical RTP of 96.30%'),'h3');
  const pct=v=>(v*100).toLocaleString(t('fr-CA','en-CA'),{minimumFractionDigits:2,maximumFractionDigits:2})+' %';
  const one=v=>Math.round(1/v).toLocaleString(t('fr-CA','en-CA'));
  const r=config.rates;
  add(t('Gain brut non nul','Nonzero win')+'  ·  '+pct(r.nonzero));
  add(t('Gain supérieur à la mise','Win above cost')+'  ·  '+pct(r.above));
  add(t('Tous bonus confondus','Any bonus')+'  ·  '+pct(r.bonus));
  for(const k of [3,4,5])add(route(k)+'  ·  '+pct(r['tier'+k]));
  add(t('Plafond de 60 000×, environ 1 tour sur ','60,000× limit, about 1 round in ')+one(r.top));
  add(t('Volatilité élevée. Un gain inférieur à la mise représente une perte nette. Les tours sont indépendants. Ces probabilités ne prédisent aucune session.','High volatility. A win below the play amount is a net loss. Rounds are independent. These probabilities cannot predict any session.'));
  if(s.demo)add(t('Démo locale à crédits fictifs, sans dépôt ni retrait. Les exemples du carnet sont présélectionnés et ne changent jamais le solde. Une actualisation réinitialise la démo.','Local demo with virtual credits. No deposits or withdrawals. Travel log examples are preselected and never affect the balance. Reloading resets the demo.'));
  else add(t('Le serveur de jeu détermine le résultat et le montant versé. Les actions dans le navigateur ne les modifient pas. Le retour théorique se calcule sur un grand nombre de tours. Les animations illustrent le résultat sans simuler une machine physique. Une connexion stable est requise. En cas d’interruption, recharge le jeu pour reprendre un tour en cours. Tout dysfonctionnement annule les parties et gains.','The game server alone determines results and amounts won. Browser actions cannot change them. Expected return is a long-run average across many plays. Animations are illustrative and do not simulate a physical device. A stable connection is required. Reload after interruption to resume any pending round. A malfunction voids all plays and wins.'));
  add('Moonlight Express · Meow Games · V2.0'+(s.demo?'':' · TM and © 2026 Engine.'),'small');
}
function about(){
  dialog('Moonlight Express',[[t('Règles','Rules'),guide],[t('Symboles','Symbols'),table],[t('Probabilités','Probabilities'),facts]]);
}
$('info').onclick=about;
$('brand').onclick=()=>{
  dialog('Meow Games');
  add(t('À la mémoire de Méo','In memory of Méo'),'h3');
  add(t('Un chat roux aux yeux verts, un harnais noir et une nouvelle casquette. Chaque nuit, Méo accompagne le dernier train autour du lac.','A ginger tabby with green eyes, a black harness and a new cap. Every night, Méo guides the last train around the lake.'));
  choice(t('Règles du jeu','Game rules'),'→',about);
  if(playing&&!s.replay)choice(t('Retour à la gare','Back to the station'),'→',()=>{home(true);exhibit=false;indicators()});
};
function records(){
  dialog(t('Carnet de voyage','Travel log'));
  /* OFFLINE BEGIN */
  if(s.demo){
    add(t('Exemples choisis, sans effet sur les crédits','Selected examples, no effect on credits'),'h3');
    for(const [key,title] of [['blank',t('Sans gain','No win')],['double',t('Deux groupes','Two groups')],['cascade',t('Cascades','Cascades')],['moon3',route(3)+' · 3 Scatters'],['max',t('Plafond de base','Base limit')+' · 200×'],['moon4',route(4)+' · 4 Scatters'],['moon5',route(5)+' · 5 Scatters'],...[3,4,5].map(k=>['max'+k,route(k)+' · '+ratio(config.tiers[k].limit)]),...[3,4,5].map(k=>['floor'+k,route(k)+' · '+ratio(30)])]){
      choice(title,'▶',()=>example(key));body.lastChild.dataset.preview=key;
    }
  }
  /* OFFLINE END */
  add(t('Les 20 derniers tours de cette session','Last 20 rounds in this session'),'h3');
  if(!history.length)add(t('Aucun tour enregistré.','No rounds yet.'));
  for(const item of history)add(money(item.unit)+'   ·   '+summary(item));
  if(s.demo)choice(t('Réinitialiser les crédits fictifs','Reset virtual credits'),'1 000',()=>{
    s.balance=1000e6;s.net=win=0;last=null;history=[];exhibit=false;$('strip').textContent=hint();indicators();
  });
}
$('records').onclick=records;
const ms=n=>Math.round(n*(low?.13:fast?.35:1));
async function showBanner(title,value,caption,duration){
  const node=$('bonus');node.replaceChildren();node.hidden=false;
  for(const [type,str] of [['span',title],['b',value],['small',caption]]){
    const el=document.createElement(type);el.textContent=str;node.append(el);
  }
  if(!low)node.animate([{opacity:0},{opacity:1}],{duration:ms(200)});
  await wait(Math.max(ms(duration),low?370:0));
  node.hidden=true;
}
function resetCells(board){
  $('grid').classList.remove('hit');
  for(let p=0;p<20;p++){
    const el=cells[p],n=board[p];el.className='cell';const img=el.firstChild;
    if(img.dataset.id!==String(n)){img.dataset.id=String(n);img.src=src(n)}
    img.alt=name(n);el.classList.toggle('scatter',n===8);
  }
}
// Determine the exact vertical displacement of survivors and replacements in each column.
function drops(prev){
  const removed=new Set(prev.wins.flatMap(w=>w.cells)),out=[];
  for(let c=0;c<5;c++){
    let dst=15+c;
    for(let p=dst;p>=0;p-=5)if(!removed.has(p)){out[dst]=(dst-p)/5;dst-=5}
    const height=(dst-c)/5+1;
    while(dst>=0){out[dst]=height;dst-=5}
  }
  return out;
}
async function reveal(e,prev){
  const fresh=e.cascade===0;
  const label=e.stop?t('Tour gratuit ','Free spin ')+e.stop+'/'+e.extra:t('Départ','Departure');
  if(e.stop&&fresh){
    if(e.stop===1){
      await departure({tier:e.tier,spins:e.extra,name:route(e.tier),lang:s.lang,still:low,fast,noSkip:s.rules.disabledSlamStop===true||s.rules.disabledTurbo===true,play:sound,images:poses});
      D.dataset.level=e.tier;
    }
    $('pass').hidden=false;
    $('pass').textContent=e.stop+' / '+e.extra+'   •   '+t('BILLET','TICKET')+' ×'+e.ticket;
    $('pass').classList.toggle('premium',e.ticket>1);
    meo.cue(e.ticket>1?'board':'launch');
    if(!low)$('pass').animate([{opacity:.4,translate:'-50% -8px'},{opacity:1,translate:'-50% 0'}],{duration:ms(260)});
  }else if(fresh){meo.cue('waiting')}
  $('strip').textContent=label;$('flag').hidden=true;$('grid').classList.add('falling');
  if(fresh&&!low){
    await Promise.all(cells.map((c,i)=>c.firstChild.animate([{transform:'none'},{transform:'translateY(108%)',opacity:0}],{duration:ms(142),delay:ms((i%5)*28),easing:'ease-in',fill:'forwards'}).finished));
  }
  if(document.hidden)await wait(1);
  cells.forEach(c=>c.firstChild.getAnimations().forEach(a=>a.cancel()));
  resetCells(e.board);
  const dist=fresh?null:drops(prev);
  $('frame').style.setProperty('--rail',e.track);
  $('factor').textContent='×'+e.boost;
  $('strip').textContent=label+(e.cascade?'  ·  Cascade '+e.cascade:'')+t('  ·  Voie ','  ·  Track ')+e.boost+'×';
  $('flag').hidden=true;
  const motion=[];
  for(let i=0;i<20&&!low;i++){
    const d=fresh?4:dist[i];if(!d)continue;
    const dy=Math.round(d*100/.91);
    const keys=[{transform:'translateY(-'+dy+'%)',easing:'cubic-bezier(.41,.04,.78,.45)'},
      {transform:'translateY(0)',offset:.82,easing:'ease-out'},
      {transform:'translateY(-5%)',offset:.91},{transform:'translateY(0)'}];
    motion.push(cells[i].firstChild.animate(keys,{duration:ms(fresh?415:215+d*55),delay:ms((i%5)*(fresh?62:20)),fill:'backwards'}).finished);
  }
  await Promise.all(motion);$('grid').classList.remove('falling');if(document.hidden)await wait(1);sound('punch',.3);
  document.dispatchEvent(new CustomEvent('meow:frame',{detail:{index:e.index,track:e.track,total:e.total,stop:e.stop,ticket:e.ticket,tier:e.tier}}));
  if(!e.stop&&fresh&&e.extra){
    for(let i=0;i<20;i++)if(e.board[i]===8){cells[i].classList.add('lunar');burst(cells[i])}
    meo.cue('board');sound('call',.47);$('strip').textContent=e.tier+' Scatters · '+route(e.tier);
    await wait(Math.max(ms(930),300));
    cells.forEach(c=>c.classList.remove('lunar'));
  }
  if(e.amount){
    if(e.amount>=100)meo.cue(e.amount>=1000?'clap':'cheer');
    await wait(ms(155));if(e.wins.length)$('grid').classList.add('hit');
    const winners=e.wins.flatMap(g=>g.cells);
    for(const i of winners){
      cells[i].classList.add('winner');
      if(!low)cells[i].firstChild.animate([{transform:'scale(1)'},{transform:'scale(1.13)'},{transform:'scale(1)'}],{duration:ms(450)});
      burst(cells[i]);
    }
    win=Math.round(s.amount*e.total/100);
    $('win').textContent=money(win);fitAmounts();
    $('flag').textContent='+'+credit(e.amount)+'   ·   '+ratio(e.amount);
    $('flag').hidden=false;
    $('strip').textContent=e.guarantee?t('Complément du bonus','Bonus minimum top-up'):label+'  ·  '+e.wins.map(w=>w.cells.length+' '+name(w.symbol)+(w.mult>1?' ×'+w.mult:'')).join('  +  ');
    await wait(Math.max(ms(815),low?390:fast?465:250));
    if(e.total<(e.stop?config.tiers[e.tier].limit:config.cap)&&!low){
      await Promise.all(winners.map(i=>cells[i].firstChild.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.15)'}],{duration:ms(177),fill:'forwards'}).finished));
    }
  }else await wait(ms(130));
}
function home(on){
  playing=!on;
  D.classList.toggle('home',on);D.classList.toggle('playing',!on);
  $('cover').hidden=$('foot').hidden=!on;
  $('machine').hidden=$('console').hidden=on;fitAmounts();
}
function fail(){
  blocked=true;busy=false;lock();
  dialog(t('Partie suspendue','Play paused'));
  add(t('Impossible de confirmer la session ou le résultat. Vérifie la connexion et rouvre le jeu depuis la plateforme. Aucune nouvelle demande de tour ne sera envoyée automatiquement.','Unable to confirm the session or result. Check your connection and reopen the game from the platform. No new round will be requested automatically.'));
  choice(t('Recharger','Reload'),'↻',()=>location.reload());
}
  /* OFFLINE BEGIN */
function example(key){
  if(!s.demo||busy||!ready)return;
  const b=RailModel.book(config.examples[key]);
  home(false);play({events:b.events,total:b.payoutMultiplier});
}
  /* OFFLINE END */
async function play(exampleRound=null){
  if(busy||blocked||!ready||!playing||modal.open)return;
  if(!exampleRound&&!s.replay&&!s.resume&&s.balance<s.amount){
    dialog(t('Solde insuffisant','Insufficient balance'));
    add(t('Choisis un montant inférieur.','Select a lower amount.'));
    if(s.demo)choice(t('Ouvrir le carnet','Open travel log'),'→',records);
    return;
  }
  busy=true;exhibit=!!exampleRound;win=0;last=null;delete D.dataset.level;$('pass').hidden=true;
  const start=performance.now();indicators();
  $('strip').textContent=t('En route…','Departing…');
  try{
    const r=exampleRound||await s.start();
    indicators();
    for(let i=0;i<r.events.length-1;i++)await reveal(r.events[i],r.events[i-1]);
    const duration=Number(s.rules.minimumRoundDuration||0);
    if(duration>0)await wait(Math.max(0,duration-(performance.now()-start)));
    if(!exampleRound)await s.finish(r);
    win=Math.round(s.amount*r.total/100);
    const tier=r.events[0].tier;
    last={unit:s.amount,total:r.total,tier};
    if(!s.replay&&!exhibit){history.unshift(last);history.length=Math.min(history.length,20)}
    $('flag').hidden=true;
    $('strip').textContent=summary(last);
    $('pass').hidden=true;
    const max=r.total===config.tiers[tier].limit;
    meo.cue(r.total>100?'clap':r.total?'stand':'nod');
    if(r.total>=1000||tier){
      if(r.total>100)sound('call',.42);
      await showBanner(max?t('Plafond atteint','Maximum reached'):tier?t('Total du tour','Round total'):t('Arrivée','Arrival'),ratio(r.total),money(win),1550);
    }
    delete D.dataset.level;busy=false;indicators();
    document.dispatchEvent(new CustomEvent('meow:done',{detail:{...last,win,example:exhibit}}));
  }catch(err){fail()}
}
function replayInfo(){
  dialog(movieLabel());
  const total=s.movie.total;
  for(const [label,val] of [
    [t('Mode','Mode'),'BASE'],
    [s.social?'Base play':t('Mise de base','Base bet'),money(s.amount)],
    [s.social?'Feature multiplier':t('Multiplicateur du coût','Cost multiplier'),'1×'],
    [s.social?'Total play worth':t('Coût total','Total bet cost'),money(s.amount)],
    [s.social?'Final multiplier':t('Multiplicateur du gain','Payout multiplier'),ratio(total)],
    [t('Gain total','Total win'),credit(total)]])add(label+'   ·   '+val);
  choice(t('Voir la rediffusion','Play replay'),'▶',()=>{home(false);play()});
}
$('spin').onclick=()=>s.replay?replayInfo():play();
  /* OFFLINE BEGIN */
$('showcase').onclick=()=>example('moon3');
  /* OFFLINE END */
$('start').onclick=()=>{
  if(s.replay){replayInfo();return}
  sound('rail',.39);home(false);meo.cue('salute');
  if(s.resume)play();
};
addEventListener('keydown',ev=>{
  if(ev.code!=='Space'||s.rules.disabledSpacebar||s.replay||!playing||modal.open||ev.altKey||ev.metaKey||ev.ctrlKey)return;
  if(document.activeElement.matches('button:focus-visible')&&document.activeElement!==$('spin'))return;
  ev.preventDefault();if(!ev.repeat)play();
});
async function init(){
  labels();
  try{
    await Promise.all([s.open(),...poses.map(im=>im.decode()),...Array.from({length:9},(_,n)=>{const im=new Image();im.src=src(n);return im.decode()})]);
    resetCells([4,1,2,3,6,2,0,4,1,4,3,6,1,0,3,4,8,1,6,8]);
    $('frame').style.setProperty('--rail',1);
    meo.cue('salute');meo.idle();
    ready=true;labels();
    if(s.rules.displaySessionTimer)setInterval(timer,1000);
  }catch(e){fail()}
}
init();
})();
