/* A separate presentation timeline. No outcome or credit calculation. */
'use strict';
async function departure({tier,spins,name,lang,still,fast,noSkip,play,images}){
  const film=document.getElementById('film'),get=key=>film.querySelector('#'+key);
  const fr=lang==='fr',stage=get('cabin'),skip=get('skip');
  film.dataset.level=tier;
  get('filmTitle').textContent=name;
  get('filmTotal').textContent=spins;
  get('filmUnit').textContent=fr?'tours gratuits':'free spins';
  get('filmStars').textContent='✦ '.repeat(tier).trim();
  get('filmStamp').textContent=tier+' SCATTERS';
  get('filmLabel').textContent=fr?'Billet de nuit':'Night ticket';
  skip.textContent=fr?'Passer  ›':'Skip  ›';skip.hidden=noSkip;
  stage.replaceChildren(...images.map(im=>im.cloneNode()));
  const conductor=new MeoActor(stage,[...stage.children],still);
  const c=get('embers'),ctx=c.getContext('2d'),span=still?1050:fast?2100:4920;
  let elapsed=0,last=0,out=false,didStamp=false,cheered=false;
  const particles=Array.from({length:130},(_,i)=>({
    x:Math.random(),y:Math.random(),v:.5+Math.random()*1.5,colour:i%3?'#ffcd63':'#fff6be',r:Math.random()*2+.8
  }));
  const resize=()=>{c.width=Math.min(1680,innerWidth);c.height=Math.round(c.width*innerHeight/innerWidth)};
  function draw(progress){
    const W=c.width,H=c.height;
    ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation='lighter';
    const beam=ctx.createRadialGradient(W*.14,H*.326,1,W*.14,H*.326,W*.24);
    beam.addColorStop(0,'#fff9bb');beam.addColorStop(.24,'#ffaa393b');beam.addColorStop(1,'#ffca4400');
    ctx.globalAlpha=.58+Math.sin(progress*12)*.28;ctx.fillStyle=beam;ctx.fillRect(0,0,W,H);
    for(const pt of particles){
      const life=(pt.x+progress*pt.v*1.8)%1;
      const x=W*(1-life*1.13),y=H*(pt.y+life*.16);
      ctx.globalAlpha=Math.sin(life*Math.PI)*.78;
      ctx.strokeStyle=pt.colour;ctx.lineWidth=pt.r*.76;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+W*pt.v*.012,y-H*.003);ctx.stroke();
    }
    if(progress<.43){
      const x=(.88-progress*.98)*W,y=(.055+progress*.55)*H;
      const meteor=ctx.createLinearGradient(x,y,x+.18*W,y-.099*H);
      meteor.addColorStop(0,'#ffefaf');meteor.addColorStop(1,'#ffbc4500');
      ctx.strokeStyle=meteor;ctx.globalAlpha=1;ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.18*W,y-.099*H);ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  const animations=[];
  function animate(id,frames,offset,duration,easing='ease-out'){
    if(still)return;
    const a=get(id).animate(frames,{delay:offset*span,duration:duration*span,fill:'both',easing});
    a.pause();a.currentTime=0;animations.push(a);
  }
  film.hidden=false;document.body.classList.add('cutscene');
  resize();addEventListener('resize',resize);
  animate('vista',[{transform:'scale(1.04) translate3d(1%,0,0)'},{transform:'scale(1.28) translate3d(-6%,2%,0)'}],0,1,'linear');
  animate('cabin',[{transform:'translate(-120%,15%)',opacity:0},{transform:'translate(0,0)',opacity:1}],.24,.21);
  animate('ticket',[{transform:'translate3d(95%,20%,-300px) rotateY(-86deg) rotateZ(21deg)',opacity:0},{transform:'rotateY(9deg) rotateZ(-3deg)',opacity:1,offset:.79},{transform:'none',opacity:1}],.14,.32,'cubic-bezier(.2,.62,.28,1)');
  animate('filmStamp',[{transform:'scale(3) rotate(-19deg)',opacity:0},{transform:'scale(.93) rotate(-7deg)',opacity:1,offset:.66},{transform:'scale(1) rotate(-6deg)',opacity:1}],.48,.082);
  animate('filmTotal',[{opacity:0,transform:'translateY(45%)'},{opacity:1,transform:'none'}],.32,.16);
  animate('iris',[{opacity:1},{opacity:0,offset:.11},{opacity:0,offset:.92},{opacity:1}],0,1,'linear');
  conductor.cue('salute');play('rail',.45);
  document.dispatchEvent(new CustomEvent('meow:film',{detail:{tier,spins}}));
  try {
    await new Promise(resolve=>{
      const end=()=>{if(out)return;out=true;resolve()};
      skip.onclick=end;
      function render(now){
        if(out)return;
        if(!document.hidden){
          elapsed+=last?Math.min(80,now-last):0;
          let u=Math.min(1,elapsed/span);
          for(const anim of animations)anim.currentTime=elapsed;
          if(!still)draw(u);
          if(!didStamp&&u>.5){didStamp=true;play('punch',.6);conductor.cue('board')}
          if(!cheered&&u>.75){cheered=true;play('call',.39);conductor.cue('clap')}
          last=now;
          if(u>=1){end();return}
        }else last=0;
        requestAnimationFrame(render);
      }
      requestAnimationFrame(render);
    });
  }finally{
    for(const anim of animations)anim.cancel();
    conductor.dispose();stage.replaceChildren();skip.onclick=null;
    removeEventListener('resize',resize);
    film.hidden=true;document.body.classList.remove('cutscene');
    c.width=c.height=1;
  }
}

