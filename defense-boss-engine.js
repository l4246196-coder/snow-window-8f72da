'use strict';
// "Дима": game time is in seconds, positions in cells. No clock or DOM dependency.
const DIMA_CONFIG={
 hp:3390,
 defenders:{kittyHp:175,cd:[4,2.1,7,5.5,6.5,25]},
 pair:{hp:430,delay:9},
 phases:['ПРОСМОТРЕНО ПАРУ ТАЙТЛОВ','АНИМЕ-ГУРУ','АНИМЕ-БОГ'],
 gates:[.70,.35,0], limits:[9,12,15], transform:2.2, recovery:4.5,
 // Two full-strength shots per Masha cycle; extra shots always chip the barrier.
 resonance:{full:2,span:1.07,chip:.05},
 firstCast:1.3, interval:[5.5,6.5,7.2], recoveryOpen:1.0,
 pressure:{steps:10,pulseGap:4.7},
 fire:{warn:3,open:5.6,speed:3.75,bounceTime:.4},
 spark:{warn:2.2,open:4.4,damage:46},
 purple:{warn:4.5,open:6,quiet:6,cooldown:24,separation:8},
 meaning:{stun:4,boost:6,multiplier:2,open:2.5}, blast:180,
 guru:{shield:3.2,open:5.25},
 vortex:{warn:3,open:5.1,max:4,reposition:3.45},
 opening:{warn:4,damage:158,open:7.7,quiet:7.7},
 fall:{warn:3.2,damage:105,open:6.4,quiet:4.8,cells:4},
 summon:{warn:4.3,required:100,open:6.1,interrupted:7.4,quiet:4.8},
 swap:{warn:3,open:4.8},episode:{warn:2.8,open:5},
 guests:{first:5.3,interval:[5.1,4.1,3.7],batch:[2,3,3],order:[0,1,3,2,4],cap:9},
 bolt:{speed:3.4,range:4.45,interval:3.1,damage:18},
 ward:{duration:2.15,interval:5.1,range:2.1,factor:.89},
 dash:{first:2.25,interval:5.2,wind:.56,length:.36,speed:2.5},
 guard:{duration:2.2,interval:5.25,reduction:.89,storyFactor:.86},
 ordinaryHp:[116,70,194,118,200],
 reinforcements:[
  {kind:'clone',name:'Тень Димы',hp:48,speed:.48,damage:14},
  {kind:'fast',name:'Вишня',hp:70,speed:.56,damage:12},
  {kind:'tank',name:'Индиго',hp:192,speed:.235,damage:22},
  {kind:'sword',name:'Рэй Стриж',hp:112,speed:.48,damage:24,interval:.8},
  {kind:'heavy',name:'Бран Гром',hp:258,speed:.195,damage:54,interval:2.05},
  {kind:'mage',name:'Люма',hp:144,speed:.25,damage:14}
 ],
 skillDecks:[
  ['fire','clone','army','episode','spark'],
  ['purple','clone','meaning','swap','fire','vortex','shield','episode','spark','filler','army'],
  ['wave','spark','opening','swap','fall','summon','friends','meaning','clone','shield','episode','vortex','army','purple','fire','filler']
 ]
};
for(const rival of DIMA_CONFIG.reinforcements)rivals.push(rival);

Garden.prototype.bossSnapshot=function(){
 const {time,team,energy,rescue,score,bonus,ready,frost}=this;
 return JSON.parse(JSON.stringify({time,team,energy,rescue,score,bonus,ready,frost}));
};
Garden.quickBossSnapshot=function(){
 const game=new Garden(2);
 game.time=86;game.bonus=87;game.energy=325;game.score=game.wave.length;
 for(let row=0;row<game.rows;row++){
  const setup=[[0,1,1,-1,2],[0,1,-1,4,2],[3,1,1,-1,2],[0,1,-1,4,2],[0,1,1,-1,2]][row];
  setup.forEach((type,col)=>{
   if(type<0)return;
   game.team.push({row,col,type,hp:units[type].hp,tick:game.time+(type===0?2:row*.14+col*.25),flash:0,food:0});
  });
 }
 return game.bossSnapshot();
};
Garden.fromBossSnapshot=function(snapshot,emit){
 const game=Object.assign(new Garden(2,emit),JSON.parse(JSON.stringify(snapshot)));
 game.next=game.wave.length;
 game.boss=new DimaFinale(game);
 for(const a of game.team)if(a.type===2)a.hp=Math.ceil(Math.max(0,a.hp)*game.defenderHp(a.type)/units[a.type].hp);
 for(let id=0;id<game.ready.length;id++)if(game.ready[id]>game.time)game.ready[id]=game.time+(game.ready[id]-game.time)*game.defenderCooldown(id)/units[id].cd;
 return game;
};

class DimaFinale{
 constructor(game){
  Object.defineProperty(this,'game',{value:game});
  const c=this.config=DIMA_CONFIG;
  this.phase=1;this.phaseName=c.phases[0];this.hp=this.maxHp=c.hp;
  this.started=game.time;this.elapsed=0;this.nextCast=game.time+c.firstCast;
  this.transformLeft=0;this.openUntil=0;this.lastCast=this.warning=null;
  this.silenceUntil=this.boostUntil=this.restUntil=this.shieldUntil=0;
  this.purpleAt=this.purpleImpact=this.meaningAt=-Infinity;
  this.lastPurple=-1;this.quiet=Array(game.rows).fill(0);
  this.fireballs=[];this.bolts=[];this.round=0;this.waveNumber=0;
  this.cracks=[];
  this.guestAt=game.time+c.guests.first;this.guest=0;this.pick=0;
  this.resonanceEnd=0;this.hits=0;
  this.deck=[];this.previous='';this.serial=0;
  this.phaseDeckStarted=false;this.pressureStep=0;this.pressurePending=false;this.pulseAt=0;
  this.seed=((Math.round(game.time*121)^(game.energy<<3))|1)>>>0;
 }
 rand(n){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return Math.floor(this.seed/4294967296*n)}
 get vulnerable(){return this.game.time<this.openUntil}
 get limit(){return this.config.limits[this.phase-1]}
 damage(p,base){return base*(p.boost>this.game.time?this.config.meaning.multiplier:1)}
 mitigation(e,amount){
  if(e.kind==='clone'&&!e.fragment){this.split(e);return e.hp}
  const t=this.game.time,c=this.config;
  const armor=e.shield>t?c.guard.storyFactor:e.guard>t?c.guard.reduction:e.mageBoost>t?c.ward.factor:1;
  return amount*armor*(amount>=150?1:.68);
 }
 applyStatus(p){
  if([0,3,4].includes(p.type))p.mute=Math.max(p.mute||0,this.silenceUntil);
  else if([1,2,5].includes(p.type))p.boost=this.boostUntil;
 }
 open(duration,breather=true){
  const t=this.game.time;
  this.openUntil=Math.max(this.openUntil,t+duration);
  if(breather)this.nextCast=Math.max(this.nextCast,this.openUntil+this.config.recoveryOpen);
  this.game.emit('bossOpen',{end:this.openUntil});
 }
 hit(shot){
  const g=this.game,c=this.config;
  let damage=0;
  const gate=Math.round(c.gates[this.phase-1]*this.maxHp);
  if(this.vulnerable&&this.hp>gate){
   if(g.time>=this.resonanceEnd){this.hits=0;this.resonanceEnd=g.time+c.resonance.span}
   const part=this.hits++<c.resonance.full?1:c.resonance.chip;
   damage=Math.min(this.hp-gate,Math.max(1,Math.round((shot.damage??20)*part)));
   this.hp-=damage;
  }
  g.emit('bossHit',{row:shot.row,damage},shot);
  if(!damage)return;
  if(this.phase===3&&this.hp===0){this.warning=null;this.openUntil=0;g.result=true;g.emit('bossWin',this);return}
  if(this.warning?.kind==='summon'){
   this.warning.progress+=damage;
   if(this.warning.progress>=this.warning.needed){
    const interrupted=this.warning;
    this.warning=null;this.restUntil=g.time+c.summon.quiet;
    g.emit('bossInterrupt',interrupted);
    this.open(c.summon.interrupted);
   }
  }
  if(this.hp>gate){
   const start=this.phase===1?this.maxHp:Math.round(c.gates[this.phase-2]*this.maxHp);
   const step=Math.min(c.pressure.steps-1,Math.floor((start-this.hp)*c.pressure.steps/(start-gate)));
   // Crossing several marks with one burst earns only one pending beat; boss healing cannot re-arm a mark.
   if(step>this.pressureStep){this.pressureStep=step;this.pressurePending=true}
   return
  }
  this.openUntil=0;
  this.phase++;this.phaseName=c.phases[this.phase-1];
  this.round=0;this.lastCast=this.warning=null;this.shieldUntil=0;this.deck=[];
  this.phaseDeckStarted=false;this.pressureStep=0;this.pressurePending=false;this.pulseAt=0;
  this.transformLeft=this.phase===3?c.transform:0;
  this.restUntil=this.nextCast=g.time+c.recovery;
  this.filler=null;this.guestAt=Math.max(this.guestAt,this.restUntil+3);
  if(this.phase===3)this.pairAt=this.restUntil;
  g.emit('bossPhase',{phase:this.phase,duration:this.transformLeft});
 }
 rows(n,exclude=[],spawn=false,preferOccupied=false){
  const g=this.game,order=[];
  for(let i=0;i<g.rows;i++){
   const r=(this.pick+2*i)%g.rows;
   if(!exclude.includes(r)&&(!spawn||(g.time>=this.quiet[r]&&!g.enemies.some(e=>e.row===r&&e.x>6.36))))order.push(r);
  }
  if(preferOccupied)order.sort((a,b)=>Number(g.team.some(p=>p.row===b))-Number(g.team.some(p=>p.row===a)));
  const selected=order.slice(0,n);
  this.pick=((selected.at(-1)??this.pick)+1)%g.rows;
  return selected;
 }
 spawn(type,row,offset=0,formation=null,escort=null){
  const g=this.game,unit=rivals[type];
  if(row==null||row<0||row>=g.rows||this.quiet[row]>g.time||g.time<this.restUntil||type>=5&&this.count()>=this.limit)return null;
  const hp=this.config.ordinaryHp[type]??unit.hp;
  const e={row,type,x:g.cols+.24+offset,hp,max:hp,slow:0,flash:0,biting:false,born:g.time};
  if(type>=5)Object.assign(e,{kind:unit.kind,name:unit.name,variant:this.serial++%4});
  if(formation)e.formation=formation;
  if(escort)e.escort=escort;
  if(type===8)e.dashAt=g.time+this.config.dash.first;
  if(type===9){e.guard=g.time+this.config.guard.duration;e.guardAt=g.time+this.config.guard.interval}
  if(type===10)e.wardAt=g.time+.72;
  g.enemies.push(e);g.emit('enter',e);return e;
 }
 count(){return this.game.enemies.filter(e=>e.hp>0&&e.type>=5).length}
 launch(groups,rows,formation){
  rows.forEach((row,i)=>{
   let lead=null;
   groups[i].forEach((type,j)=>{
    const behind=j>0&&[6,8].includes(type)?lead:null;
    const e=this.spawn(type,row,.64*j,formation,behind);
    if(!j)lead=e;
   });
  });
 }
 summon(kind,groups,elite=false){
  const rows=this.rows(groups.length,[],true);
  // Don't stack two elite squads. Basic guests can still use other rows.
  if(elite&&this.game.enemies.some(e=>e.hp>0&&e.formation==='elite'))return false;
  this.signal(kind,rows);
  this.launch(groups,rows,elite?'elite':null);
  return !!rows.length;
 }
 signal(kind,rows=[],duration=0,details={}){
  const g=this.game;
  this.lastCast={kind,rows,start:g.time,end:g.time+duration,...details};
  if(['swap','episode','fire','spark','purple','vortex','opening','fall','summon'].includes(kind))this.warning=this.lastCast;
  g.emit('bossCast',this.lastCast);
 }
 eligible(kind,t){
  const c=this.config;
  if(kind==='purple')return t>=this.purpleAt+c.purple.cooldown&&t>=this.meaningAt+c.meaning.stun+c.purple.separation;
  if(kind==='meaning')return t>=this.purpleImpact+c.purple.separation;
  if(kind==='vortex')return this.game.enemies.some(e=>e.hp>0);
  return true;
 }
 skill(){
  const t=this.game.time,c=this.config;
  if(!this.deck.length){
   this.deck=c.skillDecks[this.phase-1].slice();
   if(this.phaseDeckStarted){
    for(let i=this.deck.length-1;i>0;i--){const j=this.rand(i+1);[this.deck[i],this.deck[j]]=[this.deck[j],this.deck[i]]}
   }else{
    // Keep an identifiable opening; vary compatible beats without burying the inherited techniques.
    const options=[[1,2],[5,6],[4,5]][this.phase-1];
    if(this.rand(2)){const [i,j]=options;[this.deck[i],this.deck[j]]=[this.deck[j],this.deck[i]]}
   }
   this.phaseDeckStarted=true;
  }
  let i=this.deck.findIndex(k=>k!==this.previous&&this.eligible(k,t));
  if(i<0)i=this.deck.findIndex(k=>this.eligible(k,t));
  return i<0?'clone':this.deck.splice(i,1)[0];
 }
 pressure(t){
  if(!this.pressurePending||this.warning||this.transformLeft>0||this.fireballs.length||
     this.restUntil>t||this.shieldUntil>t||this.filler?.hp>0||this.friends||t<this.pulseAt)return;
  if(this.vulnerable){
   // A light reinforcement during an ordinary window doesn't cancel the opening,
   // apply an effect to defenders, or start a second urgent telegraph.
   if(this.game.enemies.filter(e=>e.hp>0).length>=this.limit-2)return;
   const rows=this.rows(1,[],true);
   if(!rows.length)return;
   this.signal('clone',rows);this.launch([[5]],rows,null);
  }else{
   if(this.openUntil>0&&t<this.openUntil+this.config.recoveryOpen)return;
   this.nextCast=Math.min(this.nextCast,t);
  }
  this.pressurePending=false;this.pulseAt=t+this.config.pressure.pulseGap;
 }
 front(rows){
  const g=this.game,cells=[];
  for(const row of rows){
   const line=g.team.filter(p=>p.row===row&&p.hp>0).sort((a,b)=>b.col-a.col);
   if(line.length)cells.push({row,col:line[0].col});
  }
  return cells;
 }
 fallCells(){
  const g=this.game,targeted=this.rows(Math.min(3,g.rows),[],false,true);
  const uncovered=[];
  for(const row of targeted){
   const populated=g.team.filter(p=>p.row===row&&p.hp>0);
   const p=populated[this.rand(populated.length)];
   const col=p?.col??(1+this.rand(g.cols-2));
   uncovered.push({row,col});
  }
  while(uncovered.length<this.config.fall.cells){
   const first=uncovered[this.rand(uncovered.length)];
   const col=first.col===g.cols-1?first.col-1:first.col+1;
   if(!uncovered.some(p=>p.row===first.row&&p.col===col))uncovered.push({row:first.row,col});
  }
  return uncovered;
 }
 cast(forced){
  const g=this.game,c=this.config,t=g.time;
  if(this.filler?.hp>0){this.nextCast=t+.3;return false}
  if(this.warning||this.transformLeft>0||this.openUntil>t&&!forced)return false;
  if(!forced&&(t<this.restUntil||this.fireballs.length||this.friends||t<this.shieldUntil))return false;
  const kind=forced??this.skill();
  if(!kind||!this.eligible(kind,t)&&kind!=="vortex"){this.nextCast=t+1.25;return false}
  this.round++;
  this.previous=kind;
  const after=t+c.interval[this.phase-1]+(this.rand(9)-4)*.13;
  this.nextCast=after;
  switch(kind){
   case 'fire':{
    const row=this.rows(1,[],false,true)[0];
    const other=row===g.rows-1?row-1:row+1;
    this.signal(kind,[row,other],c.fire.warn);break
   }
   case 'episode':{
    const rows=this.rows(g.rows,[],true);
    rows.sort((a,b)=>g.enemies.filter(e=>e.row===a).length-g.enemies.filter(e=>e.row===b).length);
    this.signal(kind,rows.slice(0,2),c.episode.warn);break
   }
   case 'swap':{
    const a=g.enemies.find(e=>e.hp>0&&e.x>3)?.row??this.rows(1)[0];
    const b=this.rows(1,[a])[0];
    if(!g.enemies.some(e=>e.row===a))this.spawn(7,a);
    this.signal(kind,[a,b],c.swap.warn);break
   }
   case 'filler':{
    const rows=this.rows(1,[],true);
    this.filler=this.spawn(7,rows[0]);
    if(this.filler){this.filler.label='Предыстория';this.signal(kind,rows)}
    else this.open(4);
    break
   }
   case 'friends':{
    if(this.friendsUsed){this.summon("army",[[7,6],[8]]);this.open(4);break}
    this.friendsUsed=true;
    const rows=this.rows(2,[],true);
    this.friends=rows.map(row=>this.spawn(8,row)).filter(Boolean);
    for(const e of this.friends){e.label='♥';e.hp=e.max=158}
    this.signal(kind,rows);this.friendDeadline=t+7;
    break
   }
   case 'clone':this.summon(kind,[[5],[5]]);break;
   case 'army':this.summon(kind,this.waveNumber++%2?[[7,6],[6],[5]]:[[7,6],[7],[5]]);break;
   case 'spark':{
    const row=this.rows(1,[],false,true)[0],other=row===0?1:row===g.rows-1?row-1:row+(this.rand(2)?1:-1);
    const rows=[row,other].sort((a,b)=>a-b);
    this.signal(kind,rows,c.spark.warn,{cells:this.front(rows)});break
   }
   case 'purple':{
    const rows=this.rows(1,[this.lastPurple],false,true);
    this.purpleAt=t;this.lastPurple=rows[0];this.signal(kind,rows,c.purple.warn);break
   }
   case 'meaning':
    this.meaningAt=t;this.silenceUntil=t+c.meaning.stun;this.boostUntil=t+c.meaning.boost;
    g.team.forEach(p=>this.applyStatus(p));this.signal(kind,[],c.meaning.boost);this.open(c.meaning.open);break;
   case 'vortex':{
    const choices=this.rows(g.rows,[],false).filter(r=>this.quiet[r]<=t);
    const target=choices.find(r=>!g.enemies.some(e=>e.hp>0&&e.row===r))??choices[0];
    const aligned=g.enemies.filter(e=>e.hp>0&&e.row!==target&&e.x>=c.vortex.reposition).sort((a,b)=>b.x-a.x);
    const moves=aligned.slice(0,c.vortex.max).map(e=>({e,from:e.row,to:target}));
    if(!moves.length){this.summon('army',[[7,6],[5]]);break}
    this.signal(kind,[target],c.vortex.warn,{target,from:[...new Set(moves.map(m=>m.from))],moves});break
   }
   case 'shield':
    this.openUntil=0;this.shieldUntil=t+c.guru.shield;
    this.summon(kind,[[7,6],[7,6],[5]]);this.lastCast.end=this.shieldUntil;break;
   case 'wave':
    this.summon(kind,this.waveNumber++%2?[[9,8],[10,6],[5]]:[[9,8,10],[9,6],[5]],true);break;
   case 'opening':this.signal(kind,this.rows(3,[],false,true),c.opening.warn);break;
   case 'fall':{
    const cells=this.fallCells();this.signal(kind,[...new Set(cells.map(p=>p.row))],c.fall.warn,{cells});break
   }
   case 'summon':{
    const rows=this.rows(3,[],true);
    this.signal(kind,rows,c.summon.warn,{progress:0,needed:c.summon.required});
    this.open(c.summon.warn,false);break
   }
  }
  return true;
 }
 hurtDefender(p,amount){
  p.hp-=amount;p.flash=this.game.time+.22;
  if(p.hp<=0)this.game.emit('lost',p);
 }
 strike(){
  const g=this.game,c=this.config,w=this.warning;
  if(!w)return false;
  this.warning=null;
  if(w.kind==='spark')w.cells=this.front(w.rows);
  if(w.kind==='vortex')w.moves=(w.moves??[]).filter(({e,from})=>e.hp>0&&e.row===from&&g.enemies.includes(e));
  g.emit('bossStrike',w);
  switch(w.kind){
   case 'swap':{
    const [a,b]=w.rows;
    for(const e of g.enemies){
     if(e.row!==a&&e.row!==b)continue;
     e.row=e.row===a?b:a;e.escort=null;e.biting=false;
    }
    break
   }
   case 'episode':
    for(const row of w.rows)this.spawn(this.guest++%2?1:0,row);
    break;
   case 'fire':this.fireballs.push({bounce:w.rows[1],row:w.rows[0],x:g.cols+.18,born:g.time});break;
   case 'spark':
   case 'fall':
    for(const {row,col} of w.cells){
     const p=g.at(row,col);
     if(p?.hp>0)this.hurtDefender(p,c[w.kind].damage);
    }
    if(w.kind==='fall'){
     this.restUntil=g.time+c.fall.quiet;
     this.cracks=w.cells.map(cell=>({...cell,end:g.time+3}))
    }
    break;
   case 'purple':
   case 'opening':{
    const purple=w.kind==='purple';
    if(purple){
     this.purpleImpact=g.time;
     this.quiet[w.rows[0]]=g.time+c.purple.quiet;
    }else this.restUntil=g.time+c.opening.quiet;
    for(const p of g.team)if(p.hp>0&&w.rows.includes(p.row))this.hurtDefender(p,purple?p.hp:c.opening.damage);
    break
   }
   case 'vortex':
    for(const [i,{e,to}] of w.moves.entries()){
     e.x=Math.max(e.x,c.vortex.reposition+.22*i);
     e.row=to;e.escort=null;e.flash=g.time+.13;
    }
    break;
   case 'summon':{
    if(!g.enemies.some(e=>e.hp>0&&e.formation==='elite')){
     const rows=w.rows.filter(r=>!g.enemies.some(e=>e.row===r&&e.x>6.36&&e.hp>0));
     this.launch([[9,8,10],[9,6],[5]],rows,'elite');
    }
    this.restUntil=g.time+c.summon.quiet;
    break
   }
  }
  this.open(c[w.kind].open);
  return true;
 }
 attack(e,target,speed,dt){
  const g=this.game,c=this.config,t=g.time;
  if(e.sprint&&!target)e.x-=.21*dt*speed;
  if(e.kind==='sword'){
   const d=c.dash;
   const guarded=e.escort?.hp>0&&e.escort.row===e.row&&g.enemies.includes(e.escort);
   if(!target&&!guarded&&t>=e.dashAt&&e.x>1.8){
    e.dashAt=t+d.interval;e.dashMove=t+d.wind;e.dash=t+d.wind+d.length;
   }
   if(e.dash>t){
    if(target){e.dash=t}
    else{
     if(t>=e.dashMove){
      const inFront=g.team.filter(p=>p.hp>0&&p.row===e.row&&e.x-p.col>1.02).sort((a,b)=>b.col-a.col)[0];
      const min=Math.max(1.02,(inFront?.col??0)+1.02);
      e.x=Math.min(e.x,Math.max(min,e.x-d.speed*speed*dt));
     }
     return true
    }
   }
  }
  if(e.kind==='heavy'&&t>=e.guardAt){e.guard=t+c.guard.duration;e.guardAt=t+c.guard.interval}
  if(e.kind==='mage'){
   if(t>=e.wardAt){
    e.wardAt=t+c.ward.interval;
    const friends=g.enemies.filter(a=>a!==e&&a.hp>0&&Math.abs(a.row-e.row)<=1&&e.x+.4>=a.x&&e.x-a.x<=c.ward.range).slice(0,2);
    if(friends.length){
     e.supportAt=t+c.ward.duration;e.supportTarget={row:friends[0].row,x:friends[0].x};
     for(const a of friends)a.mageBoost=e.supportAt;
    }
   }
   const inReach=g.team.some(p=>p.hp>0&&p.row===e.row&&e.x>p.col+.15&&e.x-p.col-.5<=c.bolt.range);
   if(!inReach)return false;
   e.biting=true;
   if(t>=(e.reload||0)){
    e.reload=t+c.bolt.interval/speed;e.toss=t+.36;
    this.bolts.push({row:e.row,x:e.x,from:e.x,born:t});
   }
   return true;
  }
  const u=rivals[e.type];
  if(!target||!u.interval)return false;
  if(t>=(e.reload||0)){
   e.reload=t+u.interval/speed;e.toss=t+.32;
   this.hurtDefender(target,u.damage);
  }
  return true;
 }
 spacing(){
  const g=this.game;
  for(const e of g.enemies){
   const lead=e.escort;
   if(!lead)continue;
   if(lead.hp<=0||lead.row!==e.row||!g.enemies.includes(lead)){e.escort=null;e.sprint=true;continue}
   e.x=Math.max(e.x,lead.x+.62);
  }
 }
 split(e){
  if(e.kind!=='clone'||e.fragment||e.split)return;
  e.split=true;
  for(const row of [e.row-1,e.row+1]){
   const child=this.spawn(5,row);
   if(child){child.fragment=true;child.hp=child.max=27;child.x=Math.max(2.4,e.x)}
  }
 }
 updateLinks(t){
  const g=this.game;
  if(this.filler&&!g.enemies.includes(this.filler)){
   this.filler=null;this.open(6);g.emit("bossBreak",this)
  }
  if(!this.friends)return;
  const alive=this.friends.filter(e=>g.enemies.includes(e));
  if(alive.length&&t<this.friendDeadline)return;
  if(alive.length){
   this.hp=Math.min(Math.round(this.maxHp*.35),this.hp+55*alive.length);
   for(const e of alive)e.label='';
   g.emit('bossHeal',this)
  }else {this.open(6);g.emit("bossBreak",this)}
  this.friends=null
 }
 move(projectiles,kind,config,dt){
  const g=this.game;
  for(const a of projectiles){
   if(a.rebound&&g.time<a.rebound.end)continue;
   a.rebound=null;
   const oldX=a.x;a.x-=config.speed*dt;
   let first;
   for(const p of g.team){
    if(p.row!==a.row||p.hp<=0||p.col+.5>oldX+.35||p.col+.5<a.x-.35)continue;
    if(!first||p.col>first.col)first=p;
   }
   if(first){
    this.hurtDefender(first,kind==='fire'?first.hp:config.damage);
    g.emit('bossImpact',{kind,row:a.row,x:first.col+.5});
    if(a.bounce!=null){
     a.rebound={x:first.col+.5,row:a.row,end:g.time+config.bounceTime};
     g.emit('bossBounce',{row:a.row,to:a.bounce});
     a.row=a.bounce;
     a.bounce=null;
     a.x=g.cols+.18;
     a.born=g.time;
    }else a.x=-1;
   }
  }
  return projectiles.filter(a=>a.x>0);
 }
 updatePair(t){
  const g=this.game,c=this.config.pair;
  if(this.phase!==3)return;
  if(this.pairEnemy){
   if(g.enemies.includes(this.pairEnemy)&&this.pairEnemy.hp>0)return;
   this.pairEnemy=null;this.pairAt=t+c.delay;
  }
  if(t<(this.pairAt??Infinity)||t<this.restUntil||this.warning||this.fireballs.length||this.transformLeft>0)return;
  let row=this.rows(1,this.lastPairRow==null?[]:[this.lastPairRow],true)[0];
  if(row==null)row=this.rows(1,[],true)[0];
  if(row==null)return;
  const e={row,type:2,pair:true,x:g.cols+.24,hp:c.hp,max:c.hp,slow:0,flash:0,biting:false,born:g.time};
  this.pairEnemy=e;this.lastPairRow=row;g.enemies.push(e);g.emit('enter',e);g.emit('bossPair',e);
 }
 step(dt){
  const g=this.game,c=this.config,t=g.time;
  this.elapsed=t-this.started;this.updateLinks(t);
  if(this.cracks.length&&t>=this.cracks[0].end)this.cracks=[];
  if(this.warning&&t>=this.warning.end)this.strike();
  if(this.shieldUntil&&t>=this.shieldUntil){this.shieldUntil=0;this.open(c.guru.open)}
  this.pressure(t);
  if(!this.warning&&t>=this.nextCast)this.cast();
  this.updatePair(t);
  if(t>=this.guestAt&&t>=this.restUntil&&!this.warning){
   const guestsAlive=g.enemies.filter(e=>e.type<5&&e.hp>0).length;
   const count=Math.max(0,Math.min(c.guests.batch[this.phase-1],c.guests.cap-guestsAlive));
   const rows=count?this.rows(count,[],true):[];
   for(const row of rows){
    const type=c.guests.order[this.guest++%c.guests.order.length];
    const lead=this.spawn(type,row);
    if(lead&&this.phase>1&&(type===2||type===4))this.spawn(6,row,.75,null,lead)
   }
   if(rows.length)this.guestAt=t+c.guests.interval[this.phase-1];
  }
  this.fireballs=this.move(this.fireballs,'fire',c.fire,dt);
  this.bolts=this.move(this.bolts,'mage',c.bolt,dt);
  g.team=g.team.filter(p=>p.hp>0);
 }
}
