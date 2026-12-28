'use strict';
// A single deterministic simulation is shared by the canvas and the level tests.
// Positions in design pixels, velocities in pixels / 60 Hz frame.
const SnowFort = (() => {
  const M=typeof require==='function'?require('./matter.min.js'):Matter;
  const {Bodies,Body,Composite,Events,Engine,Vector}=M;
  const {abs,sqrt,hypot,sin,cos,min,max}=Math;
  const X=160,Y=346,G=0.31,FLOOR=466,SPEED=19.25;
  const clamp=(n,a,b)=>min(b,max(a,n));
  const size={w:7.6,i:3.7,s:14,g:3,pig:3.5};
  function aim(dx,dy,length){
    const power=clamp(hypot(dx,dy)/length,0,1);
    const angle=clamp(Math.atan2(dy,max(0,dx)), -.19,1.31);
    return {vx:SPEED*power*cos(angle),vy:-min(14.55,SPEED*power*sin(angle)),power,angle};
  }
  function trace(x,y,vx,vy,t){return [x+vx*t,y+vy*t+G*t*(t+.5)/2]}
  function create(level,fx=()=>{}){
    const engine=Engine.create({positionIterations:8,velocityIterations:6,enableSleeping:true});
    engine.gravity.scale=G*.0036;
    let active=false,main=null,time=0,quiet=0,shot=0,dead=[],warped=false;
    const bodies=engine.world.bodies;
    const add=(b,tag,fields)=>{
      b.tag=tag;Object.assign(b,fields);
      b.hp=b.baseHP=size[tag]||Infinity;
      Composite.add(engine.world,b);return b;
    };
    function block(tag,x,bottom,w,h,extra={}){
      const fixed=tag==='land'||tag==='gate'||tag==='pad';
      return add(Bodies.rectangle(x,FLOOR-bottom-h/2,w,h,{
        isStatic:fixed,friction:tag==='i'?.29:.74,frictionStatic:1.6,restitution:tag==='pad'?.95:.04,
        density:tag==='s'?.0027:tag==='i'?.00072:.00115,frictionAir:.006,sleepThreshold:28
      }),tag,{w,h,...extra});
    }
    block('land',550,-170,1400,170,{floor:true});
    let slot=0;
    const cast=[];
    function pig(x,bottom,king){
      const face=level.cast[slot++],{kind,r:radius,hp}=level.pigs[face];
      const r=king?Math.round(radius*1.37):radius;
      const b=add(Bodies.circle(x,FLOOR-bottom-r-.1,r,{
        friction:.83,frictionAir:.016,restitution:.085,density:kind==='guard'?.0017:kind==='spark'?.00058:.001,sleepThreshold:25
      },16),'pig',{r,face,king,kind,bubble:kind==='bubble',jump:kind==='spring'});
      b.hp=b.baseHP=king?hp*1.65:hp;
      if(kind==='magnet')b.field=king?220:173;
      cast.push(b);
    }
    for(const [x,code,elev=0,w=134] of level.towers){
      if(elev)block('land',x,0,w+8,elev);
      let bottom=elev;
      // Each pair gives a structural material and the contents of that floor.
      for(let j=0;j<code.length;j+=2){
        const mat=code[j],item=code[j+1];
        if(mat==='P'||mat==='K'){pig(x,bottom,mat==='K');break}
        if(mat==='G'){block('g',x,bottom,44,44);break}
        const h=mat==='a'?94:66,side=w/2-17;
        const beam=mat==='a'?'w':mat;
        if(mat==='c'){
          block('w',x,bottom,32,h);
        }else{
          block(beam,x-side,bottom,21,h);
          block(beam,x+side,bottom,21,h);
        }
        if(item==='p')pig(x,bottom,false);
        if(item==='g')block('g',x,bottom,44,44);
        if(item==='d'){
          const a=level.pigs[level.cast[slot]].r,b=level.pigs[level.cast[slot+1]].r;
          const gap=(w-55-2*(a+b))/3;
          pig(x-b-gap/2,bottom,false);pig(x+a+gap/2,bottom,false);
        }
        if(item==='b')block('s',x,bottom,46,46);
        block(mat==='c'?'w':beam,x,bottom+h,w,18,{cap:true});
        bottom+=h+18;
      }
    }
    for(const [x,h,y=0,w=32] of level.walls||[])block('gate',x,y,w,h);
    for(const [x,w] of level.pads||[])block('pad',x,0,w,18);
    if(slot!==level.cast.length)throw Error('Проверь состав уровня '+level.name);
    const dist=(a,b)=>hypot(a.position.x-b.position.x,a.position.y-b.position.y);
    const builders=cast.filter(b=>b.kind==='engineer');
    function armored(b){
      return (b.tag==='s'||b.tag==='w'||b.tag==='i')&&builders.some(p=>!p.gone&&dist(p,b)<166);
    }
    function link(b){
      let ally=null;
      if(b.kind==='puppet')for(const p of cast){
        if(p.gone||p.kind==='puppet')continue;
        if(!ally||dist(b,p)<dist(b,ally))ally=p;
      }
      return ally;
    }
    function damage(b,d){
      if(b.gone||b.isStatic||b.tag==='shot'||d<.65)return;
      const {x,y}=b.position;
      if(b.kind==='puppet'){
        const ally=link(b);
        if(ally){
          fx('thread',x,y,{...ally.position});
          damage(ally,d);return;
        }
      }
      if(b.bubble){
        b.bubble=false;
        fx('shield',x,y,b.r*2.25);return;
      }
      if(armored(b))d*=.36;
      b.hp-=d;
      if(b.hp<=0){b.gone=true;dead.push(b)}
    }
    function kick(b,x,y){
      if(b.isStatic||b.gone)return;
      M.Sleeping.set(b,false);
      Body.setVelocity(b,{x:b.velocity.x+x,y:b.velocity.y+y});
    }
    function blast(x,y,rad,force,type){
      fx(type,x,y,rad);
      for(const b of bodies){
        if(b.isStatic||b.gone||b.tag==='shot')continue;
        const dx=b.position.x-x,dy=b.position.y-y,d=hypot(dx,dy)||1;
        const f=force*(1-d/rad);
        if(f<=0)continue;
        const impulse=type==='heart'?-1:1;
        kick(b,impulse*dx/d*f*.83,(impulse*dy/d-.42)*f*.66);
        damage(b,f*(type==='heart'?.5:1));
      }
    }
    function remove(b){
      if(b.removed)return;
      b.removed=true;Composite.remove(engine.world,b);
    }
    function flush(){
      while(dead.length){
        const b=dead.pop(),{x,y}=b.position;
        remove(b);
        fx('pop',x,y,b);
        if(b.tag==='g')blast(x,y,170,16,'gift');
        if(b.kind==='spark')blast(x,y,122,10.5,'spark');
        if(b.kind==='frost'){
          fx('frost',x,y,245);
          for(const part of bodies)if(part.tag==='i'&&dist(part,b)<245)damage(part,30);
        }
        if(b.kind==='engineer')fx('unlock',x,y,166);
      }
    }
    function collide(a,b,speed){
      if(a.tag==='shot'||a.isStatic||a.gone)return;
      if(b.tag==='shot'){
        if(a.kind==='guard'&&b.position.x<a.position.x-abs(b.position.y-a.position.y)*.9&&b.velocity.x>0){
          b.go={x:-max(4,b.velocity.x*.72),y:-5};
          fx('clang',a.position.x-a.r,a.position.y,42);
          return;
        }
        const direct=max(speed,b.speed*.7);
        damage(a,direct*(b.hit||1)*(a.tag==='pig'?1.5:1));
        if(a.gone&&b.pierce>0){
          b.pierce--;b.go={...b.velocity};
        }
      }else if(a.kind==='sleep'&&a.velocity.y>0&&b.bounds.max.y>a.position.y+a.r*.65&&b.bounds.min.y>=a.position.y-1){
        if(speed>2)fx('pillow',a.position.x,a.position.y,44);
      }else if(a.landing!=null&&a.velocity.y>0&&a.position.y<=a.landing+9&&b.bounds.min.y>=a.position.y){
        a.landing=null;
      }else if(speed>2.25){
        damage(a,(speed-1.6)*(a.tag==='pig'?1.35:1)*(b.tag==='s'?1.6:1));
      }
    }
    Events.on(engine,'collisionStart',({pairs})=>{
      if(!active)return;
      for(const pair of pairs){
        const {bodyA:a,bodyB:b,collision}=pair;
        const speed=abs(Vector.dot(Vector.sub(a.velocity,b.velocity),collision.normal));
        const ball=a.tag==='shot'?a:b.tag==='shot'?b:null,other=ball===a?b:a;
        if(ball){
          if(other.tag==='pad'){ball.bounce=true;continue}
          if(!ball.touch)ball.touch=time;
          if(ball.bomb){ball.explode=true;continue}
        }
        if(speed>3)fx('thump',collision.supports[0].x,collision.supports[0].y,speed);
        collide(a,b,speed);collide(b,a,speed);
      }
    });
    function projectile(kind,x,y,vx,vy,r,opts={}){
      const b=add(Bodies.circle(x,y,r,{density:.0034,restitution:.18,frictionAir:0,friction:.5,collisionFilter:{group:-1}},16),'shot',{r,kind,...opts});
      Body.setVelocity(b,{x:vx,y:vy});return b;
    }
    function launch(vx,vy){
      if(active||shot>=level.team.length)return;
      time=quiet=0;warped=false;active=true;
      main=projectile(level.team[shot++],X,Y,vx,vy,23);
      fx('shoot',X,Y,main.kind);
    }
    function canUse(){return active&&main&&!main.used&&!main.removed&&(!main.touch||time-main.touch<18)}
    function ability(){
      if(!canUse())return;
      main.used=true;
      const a=main,{x,y}=a.position,{x:vx,y:vy}=a.velocity;
      fx('power',x,y,a.kind);
      switch(a.kind){
        case 'd':
          a.pierce=3;a.hit=1.6;Body.setVelocity(a,{x:max(18,vx*1.52),y:vy*.45});break;
        case 'k':
          a.pierce=3;a.hit=1.8;Body.setVelocity(a,{x:0,y:26});break;
        case 'm':
          for(const j of [-1,0,1])projectile('love',x,y,max(12,vx),vy*.5+j*5.25,14,{hit:1.2});
          remove(a);break;
        case 'p':
          blast(x,y,176,17,'pizza');remove(a);break;
        case 't':
          for(const j of [-1,0,1])projectile('berry',x,y,j*4,7+abs(j)*2,12,{bomb:true});
          Body.setVelocity(a,{x:vx*.82,y:-4});break;
        case 'h':
          blast(x,y,220,12,'heart');remove(a);break;
        case 'b':
          Body.scale(a,1.55,1.55);a.r*=1.55;a.hit=2.2;a.pierce=2;
          Body.setVelocity(a,{x:max(11,vx),y:max(4,vy)});break;
        case 'r':
          fx('roar',x,y,300);
          for(const b of bodies){
            const dx=b.position.x-x;
            if(dx>-25&&dx<300&&abs(b.position.y-y)<65){
              kick(b,12,-2);damage(b,9);
            }
          }break;
        case 'q':
          fx('bolt',x,y,0);
          for(const b of bodies)if(abs(b.position.x-x)<63&&b.position.y>=y-40)damage(b,16);
          remove(a);break;
        case 'f':
          fx('ice',x,y,205);
          for(const b of bodies)if(!b.isStatic&&b.tag!=='shot'&&hypot(x-b.position.x,y-b.position.y)<205){
            if(b.tag==='i'||b.tag==='g')damage(b,20);
            else if(b.tag!=='pig'){b.tag='i';b.hp=b.baseHP=2;Body.setDensity(b,.00061)}
            kick(b,5,-4);
          }break;
      }
      flush();return true;
    }
    const left=()=>bodies.filter(b=>b.tag==='pig').length;
    function react(){
      for(const p of cast){
        if(p.gone||(!p.field&&!p.jump))continue;
        for(const a of bodies){
          if(a.tag!=='shot'||a.touch)continue;
          const dx=p.position.x-a.position.x,dy=p.position.y-a.position.y;
          if(p.jump&&dx>0&&dx<128&&abs(dy)<95&&a.velocity.x>0){
            p.jump=false;p.landing=p.position.y;
            kick(p,0,-10.7);fx('hop',p.position.x,p.position.y,65);
          }
          if(p.field&&dx>0){
            const d=hypot(dx,dy);
            if(d<p.field){
              const pull=(1-d/p.field)*.68;
              kick(a,dx/d*pull,dy/d*pull*1.9);
              if(time%5===0)fx('attract',a.position.x,a.position.y,{...p.position});
            }
          }
        }
      }
    }
    function tick(){
      if(!active)return;
      time++;
      react();
      Engine.update(engine,1000/120);
      flush();
      let moving=false;
      for(let j=bodies.length-1;j>=0;j--){
        const b=bodies[j];
        if(b.isStatic)continue;
        const {x,y}=b.position;
        if(b.tag==='shot'){
          if(b.explode){blast(x,y,102,13,'jam');remove(b);continue}
          if(b.go){Body.setVelocity(b,b.go);b.go=null}
          if(b.bounce){Body.setVelocity(b,{x:max(9,b.velocity.x),y:-13.5});b.bounce=false;fx('spring',x,y,60)}
          const portal=level.portal;
          if(portal&&!warped&&b===main&&hypot(x-portal[0],y-portal[1])<42){
            warped=true;fx('warp',x,y,50);Body.setPosition(b,{x:portal[2],y:portal[3]});
            Body.setVelocity(b,{x:8,y:5});fx('warp',portal[2],portal[3],50);
          }
          if(b===main&&time%3===0)fx('trace',x,y,b.kind);
          if(time>330||(b.touch&&time-b.touch>88&&b.speed<1.6)||x>1140||x< -38){remove(b);continue}
        }else if(x>1115||x< -45||y>550){b.gone=true;dead.push(b);continue}
        if(!b.isSleeping&&(b.speed>.48||abs(b.angularSpeed)>.04))moving=true;
      }
      flush();
      quiet=moving?0:quiet+1;
      if(quiet>=30||time>=545||!left()){
        for(const b of bodies.slice())if(b.tag==='shot')remove(b);
        active=false;main=null;
      }
    }
    // Settle all contacts, including stacked towers, before enabling damage.
    for(let i=0;i<34;i++)Engine.update(engine,1000/120);
    const total=left();
    return {launch,ability,canUse,tick,left,total,bodies,cast,link,armored,get time(){return time},get active(){return active},
      get shot(){return shot},get main(){return main}};
  }
  return {create,aim,trace,X,Y,FLOOR,SPEED,G};
})();
if(typeof module!=='undefined')module.exports=SnowFort;
