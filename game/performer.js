/* Méo · animation by pose, with a second actor for the film.
   Pass eight matching images in model order to re-use this controller. */
'use strict';
class MeoActor {
  static scenes={
    salute:[[0,0],[2,105],[3,1350],[2,100],[0,200]],
    blink:[[1,110],[0,700]],
    waiting:[[4,525],[0,520]],
    board:[[4,330],[5,940],[4,220],[0,650]],
    launch:[[2,120],[3,700],[2,110],[0,420]],
    clap:[[4,120],[6,165],[7,350],[6,125],[7,620],[6,200],[0,450]],
    cheer:[[6,120],[7,430],[6,135],[0,320]],
    nod:[[1,145],[0,900]],
    stand:[[0,180]]
  };
  constructor(root,images,still=false){
    this.root=root;this.still=still;this.images=images;this.current=0;this.counter=0;
    this.show(0);
  }
  show(i){
    if(!this.images[i])return;
    this.root.dataset.frame=i;
    this.images[this.current].hidden=true;
    this.images[i].hidden=false;
    this.current=i;
  }
  // Each new reaction cancels the previous sequence. Feet share the same contact point.
  cue(action,loop=false){
    const frames=MeoActor.scenes[action]||MeoActor.scenes.stand;
    this.root.dataset.action=action;
    clearTimeout(this.timer);
    if(this.still){this.show(({salute:3,board:5,cheer:6,clap:7,waiting:4,launch:2})[action]||0);return}
    let at=0;
    const run=()=>{
      if(document.hidden){this.timer=setTimeout(run,170);return}
      if(at>=frames.length){
        if(loop)at=0;else{this.show(0);this.root.dataset.action='idle';return}
      }
      const [i,ms]=frames[at++];
      this.show(i);
      if(i===7)this.root.animate([{translate:'0 0'},{translate:'0 -7%',offset:.42},{translate:'0 0'}],{duration:360,easing:'cubic-bezier(.34,.07,.55,.92)'});
      this.timer=setTimeout(run,ms);
    };
    run();
  }
  idle(){
    if(this.still)return;
    this.idleTimer=setInterval(()=>{
      if(!document.hidden&&this.root.dataset.action==='idle'){
        this.cue(++this.counter%4===0?'salute':'blink');
      }
    },2550);
  }
  dispose(){
    clearInterval(this.idleTimer);clearTimeout(this.timer);
    this.show(0);
  }
}

