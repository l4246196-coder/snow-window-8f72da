'use strict';
// Время в секундах, координаты — в клетках. Логика не зависит от частоты экрана.
const units=[
 {cost:50,hp:90,period:7,cd:4},
 {cost:75,hp:110,period:1.1,cd:1.8},
 {cost:50,hp:265,period:.7,cd:6},
 {cost:100,hp:95,period:7,cd:4},
 {cost:125,hp:200,period:1.25,cd:5},
 {cost:100,hp:80,period:0,cd:12}
];
const rivals=[
 {hp:80,speed:.29,damage:19},
 {hp:89,speed:.59,damage:16},
 {hp:310,speed:.32,damage:24},{hp:100,speed:.17,damage:4},{hp:440,speed:.23,damage:25}
];
const waves=[
 [[2,0],[12,1,3],[22,2],[31,0,3],[34,2],[40,1],[43,0],[43,2]],
 [[3,1],[10,3],[16,0],[20,2],[26,1,1],[29,3],[31,0],[34,2,3],[40,1],[44,3,1],[46,2,1],[49,0,3],[51,2],[51,0,1],[53,3],[56,1,1],[59,2,1],[62,0,3],[62,3,3],[64,1],[65,2],[67,2,4]],
 [[3,2],[9,0],[14,4],[19,1],[22,3],[25,0,1],[28,2,2],[30,4],[32,1,1],[35,3,2],[38,0,2],[39,4,1],[41,2,1],[43,1,2],[46,3],[47,0,1],[48,4,2],[50,2,2],[52,1,1],[53,3,1],[55,4,1],[57,0,2],[58,1,2],[59,3,2],[61,2,1],[63,0,1],[65,4,2],[67,3,1],[68,1,1],[70,2,2],[71,0,2],[73,3,2],[74,4,1],[75,1,2],[77,0,1],[77,2,1],[78,3,1],[79,4,2]]
];
class Garden{
 constructor(level,emit=()=>{}){
  this.level=level;this.emit=emit;this.rows=3+level;this.cols=7;
  this.wave=waves[level];this.time=0;this.next=0;this.score=0;this.result=null;
  this.energy=[200,225,225][level];this.bonus=4;
  this.team=[];this.enemies=[];this.pulses=[];this.throws=[];this.shots=[];this.ready=units.map(()=>0);this.frost=Array(this.rows).fill(0);
  this.rescue=level===0?3:1;
 }
 defenderHp(type){return this.boss&&type===2?this.boss.config.defenders.kittyHp:units[type]?.hp}
 defenderCooldown(type){return this.boss?.config.defenders.cd[type]??units[type]?.cd}
 at(row,col){return this.team.find(p=>p.row===row&&p.col===col)}
 place(row,col,type){
  if(this.result!==null||this.boss?.transformLeft>0||row<0||row>=this.rows||col<0||col>=this.cols)return false;
  const old=this.at(row,col);
  if(type===-1){
   if(!old)return false;
   this.team.splice(this.team.indexOf(old),1);this.emit('remove',old);
   this.energy+=Math.floor(units[old.type].cost/50)*25;return true
  }
  if(this.boss?.cracks.some(cell=>cell.row===row&&cell.col===col))return false;
  const u=units[type];
  if(type>=2+2*this.level||old||!u||this.energy<u.cost||this.ready[type]>this.time)return false;
  this.energy-=u.cost;this.ready[type]=this.time+this.defenderCooldown(type);
  const placed={row,col,type,hp:this.defenderHp(type),tick:this.time+(type===0?4:0),flash:0,food:0};
  this.boss?.applyStatus(placed);this.team.push(placed);this.emit('place',placed);return true
 }
 hurt(e,amount){
  if(e.hp<=0)return;
  e.hp-=this.boss?this.boss.mitigation(e,amount):amount*(e.shield>this.time?.3:1);e.flash=this.time+.14;
  if(e.hp<=0){this.emit('pop',e);this.score++}
 }
 step(dt){
  if(this.result!==null)return;
  if(this.boss?.transformLeft>0){this.boss.transformLeft=Math.max(0,this.boss.transformLeft-dt);return}
  this.time+=dt;
  if(this.boss)this.boss.step(dt);
  if(this.time>=this.bonus){
   this.bonus+=[4,5,5.5][this.level];this.energy+=25;this.emit('income')
  }
  while(this.next<this.wave.length&&this.wave[this.next][0]<=this.time){
   if(this.wave[this.next][2]===4&&this.enemies.length)break;
   const [,row,type=0]=this.wave[this.next++];
   const e={row,type,x:this.cols+.24,hp:rivals[type].hp*(this.level===2?1.32:this.level===1?1.12:1),slow:0,flash:0,biting:false};
   if(this.level===2&&type===2&&!this.boss){e.pair=true;e.hp=530}
   e.born=this.time;e.max=e.hp;this.enemies.push(e);this.emit('enter',e)
  }
  for(const p of this.team){
   if(this.time<p.mute||this.time<p.tick)continue;
   const near=(e,range)=>e.hp>0&&e.row===p.row&&Math.abs(e.x-p.col-.5)<=range;
   if(p.type===0){this.energy+=25;this.emit('earn',p)}
   if(p.type===1){
    if(!this.boss&&!this.enemies.some(e=>e.hp>0&&e.row===p.row&&e.x>=p.col+.15))continue;
    const launch=p.col+.55;
    const shot={x:launch,launch,row:p.row,food:p.food,born:this.time};
    if(this.boss)shot.damage=this.boss.damage(p,20);
    this.shots.push(shot);p.food=(p.food+1)%5;this.emit('shoot',p,shot);
   }
   if(p.type===2){
    const enemy=this.enemies.find(e=>near(e,1.15));
    if(!enemy)continue;
    this.hurt(enemy,this.boss?this.boss.damage(p,13):13);this.emit('claw',p,enemy)
   }
   if(p.type===3){
    if(!this.enemies.some(e=>e.hp>0&&e.row===p.row))continue;
    this.frost[p.row]=this.time+4.5;this.emit('freeze',p)
   }
   if(p.type===4){
    const enemy=this.enemies.find(e=>e.hp>0&&Math.abs(e.row-p.row)<=1&&Math.abs(e.x-p.col-.5)<=1.65&&
     this.team.some(m=>[0,1,5].includes(m.type)&&m.hp>0&&m.row===e.row&&Math.abs(e.x-m.col-.5)<=2));
    if(!enemy)continue;
    this.hurt(enemy,this.boss?82:125);this.emit('punch',enemy,p)
   }
   if(p.type===5){
    if(!this.enemies.some(e=>near(e,1.05)))continue;
    p.hp=0;this.emit('blast',p);
    for(const e of this.enemies)if(Math.abs(e.row-p.row)<=1&&Math.abs(e.x-p.col-.5)<=1.5)this.hurt(e,this.boss?this.boss.damage(p,this.boss.config.blast):Infinity)
   }
   p.flash=this.time+.18;p.tick=this.time+units[p.type].period*(p.type===1&&this.time<this.rush?(this.boss?.8:.58):1)
  }
  this.team=this.team.filter(p=>p.hp>0);
  for(const a of this.shots){
   a.x+=dt*4.8;
   let hit;
   for(const e of this.enemies)if(e.hp>0&&e.row===a.row&&Math.abs(e.x-a.x)<.38&&(!hit||e.x<hit.x))hit=e;
   if(!hit){if(this.boss&&a.x>=this.cols+.27){a.dead=true;this.boss.hit(a)}continue}
   a.dead=true;this.hurt(hit,a.damage??20);this.emit('impact',hit,a)
  }
  this.shots=this.shots.filter(a=>!a.dead&&a.x<this.cols+.6);
  this.enemies=this.enemies.filter(e=>e.hp>0);
  if(this.result!==null||this.boss?.transformLeft>0)return;
  for(const e of this.enemies){
   e.slow=this.frost[e.row];
   const target=this.team.find(p=>p.hp>0&&p.row===e.row&&e.x-p.col<=1.09&&e.x-p.col>.15);
   const v=rivals[e.type],speed=e.slow>this.time?.5:1;
   e.biting=!!target;
   if(e.pair){
    // Lock the victim by identity. A replacement gets a fresh wind-up.
    if(e.recover>this.time){e.biting=true;continue}
    if(target){
     if(e.victim!==target){
      e.victim=target;e.swing=0;e.reach=e.x-target.col-.5;
      this.emit('windup',e)
     }
     e.swing+=dt*speed;
     if(e.swing>=.84){
      target.hp=0;e.victim=null;e.swing=0;e.recover=this.time+.64;
      this.emit('slam',target,e);this.emit('lost',target)
     }
     continue
    }
    e.victim=null;e.swing=0
   }
   if(e.type>=5&&this.boss?.attack(e,target,speed,dt))continue;
   if(e.type===4&&this.time-e.born>1&&this.time>=(e.reload||0)){
    e.reload=this.time+4.5;
    e.story=e.story===0?1:0;
    if(e.story===0){
     for(const p of this.team)if(p.row===e.row)p.mute=this.boss?Math.max(p.mute||0,this.time+1.35):this.time+1.35
    }else e.shield=this.time+2.4;
    this.emit('story',e)
   }
   if(e.type===1){
    if(target){
     if(this.time>=(e.butt||0)){
      e.butt=this.time+.85/speed;e.lunge=this.time+.32;
      target.hp-=16;target.flash=this.time+.2;this.emit('bump',e);
      if(target.hp<=0)this.emit('lost',target)
     }
     continue
    }
    if(this.time-e.born>.45&&this.time>=(e.reload||0)){
     e.reload=this.time+3.3;
     this.pulses.push({row:e.row,x:e.x});this.emit('shout',e)
    }
   }
   if(e.type===3&&!target&&e.x<7.1&&this.time>=(e.reload||0)){
    const victim=this.team.filter(p=>p.row===e.row&&p.col+.5<e.x&&p.hp>0).sort((a,b)=>b.col-a.col)[0];
    if(victim){
     this.throws.push({from:e.x,victim,u:0});
     e.reload=this.time+3.4;e.toss=this.time+.32;this.emit('toss',e)
    }
   }
   if(target){target.hp-=v.damage*dt*speed;if(target.hp<=0)this.emit('lost',target)}
   else e.x-=(e.pair?.215:v.speed)*dt*speed;
   if(e.x<.02){
    if(!this.rescue){this.result=false;return}
    this.rescue--;this.emit('rescue',e);
    const count=this.enemies.length;this.enemies=this.enemies.filter(o=>o.row!==e.row);
    this.score+=count-this.enemies.length;break
   }
  }
  this.boss?.spacing();
  for(const a of this.pulses){
   a.x-=dt*3.1;
   const p=this.team.find(p=>p.hp>0&&p.row===a.row&&Math.abs(p.col+.5-a.x)<.36);
   if(p){p.hp-=9;p.flash=this.time+.22;a.x=-1;if(p.hp<=0)this.emit('lost',p)}
  }
  this.pulses=this.pulses.filter(a=>a.x>0);
  for(const a of this.throws){
   a.u+=dt/1.35;
   if(a.u>=1&&this.team.includes(a.victim)&&a.victim.hp>0){
    a.victim.hp-=5;a.victim.flash=this.time+.2;this.emit('land',a.victim);
    if(a.victim.hp<=0)this.emit('lost',a.victim)
   }
  }
  this.throws=this.throws.filter(a=>a.u<1);
  this.team=this.team.filter(p=>p.hp>0);
  if(!this.boss&&this.next===this.wave.length&&!this.enemies.length)this.result=true
 }
}




