'use strict';
// A single body and unilateral distance constraints. Logical pixels, 120 ticks per second.
const FishSim=(()=>{
  const dist=(x,y,p)=>Math.hypot(x-p[0],y-p[1]);
  function create(L){
    let [x,y]=L.start;
    const ropes=L.ropes.map(([a,b,r])=>({x:a,y:b,len:r||Math.hypot(x-a,y-b),state:r?'waiting':'on'}));
    return {L,x,y,vx:0,vy:0,tick:0,running:false,ropes,stars:[],used:[],bubble:false,gravity:1,
      fanTimes:[],jumpTimes:[],tilted:[],turned:false,gateTime:-100,flipTime:-100,events:[],status:''};
  }
  function act(s,id){
    if(s.status)return false;
    const i=+id.slice(1), L=s.L;
    switch(id[0]){
      case 's':
        if(L.springs?.[i]?.[4]==null)return false;
        s.tilted[i]=!s.tilted[i];s.events.push(id);return true;
      case 'p':
        if(L.gate?.[6]==null)return false;
        s.turned=!s.turned;s.events.push(id);return true;
      case 'c':{
        const r=s.ropes[i];
        if(!r||r.state!=='on')return false;
        r.state='cut';break;
      }
      case 'b':
        if(!s.bubble)return false;
        s.bubble=false;s.vy=Math.max(s.vy*.24,-75);break;
      case 'f':{
        const f=L.fans?.[i];
        if(!f||s.tick-s.fanTimes[i]<48)return false;
        const speed=f[3]||280;
        s.vx+=speed*Math.cos(f[2]);s.vy+=speed*Math.sin(f[2]);s.fanTimes[i]=s.tick;break;
      }
      case 'g':
        if(!L.flip||s.tick-s.flipTime<32)return false;
        s.gravity*=-1;s.flipTime=s.running?s.tick:-100;s.events.push(id);return true;
      default:return false;
    }
    s.running=true; s.events.push(id);return true;
  }
  function spikeAt(p,tick){
    const f=Math.sin(tick/120*(p[4]||2.6)+(p[5]||0));
    return [p[0]+(p[2]||0)*f,p[1]+(p[3]||0)*f];
  }
  function step(s){
    if(s.status||!s.running)return;
    const L=s.L;
    s.tick++;
    s.vy+=s.bubble?-5.4:s.gravity*7;
    s.vx*=s.bubble?.987:.9994;
    s.vy*=s.bubble?.972:.9994;
    const speed=Math.hypot(s.vx,s.vy);
    if(speed>900){s.vx*=900/speed;s.vy*=900/speed}
    s.x+=s.vx/120;s.y+=s.vy/120;
    for(const r of s.ropes){
      if(r.state==='waiting'&&Math.hypot(s.x-r.x,s.y-r.y)<=r.len){
        r.state='on';s.events.push('grab');
      }
    }
    for(let k=0;k<4;k++)for(const r of s.ropes){
      if(r.state!=='on')continue;
      let dx=s.x-r.x,dy=s.y-r.y,d=Math.hypot(dx,dy);
      if(d<r.len)continue;
      dx/=d;dy/=d;
      s.x=r.x+r.len*dx;s.y=r.y+r.len*dy;
      const out=Math.max(0,dx*s.vx+dy*s.vy);
      s.vx-=out*dx;s.vy-=out*dy;
    }
    L.stars?.forEach((p,i)=>{
      if(!s.stars.includes(i)&&dist(s.x,s.y,p)<39){s.stars.push(i);s.events.push('star'+i)}
    });
    if(dist(s.x,s.y,L.cat)<48){s.status='win';return}
    if(L.spikes?.some(p=>dist(s.x,s.y,spikeAt(p,s.tick))<43)){s.status='lose';s.cause='spike';return}
    L.bubbles?.forEach((p,i)=>{
      if(!s.bubble&&!s.used.includes(i)&&dist(s.x,s.y,p)<41){
        s.bubble=true;s.used.push(i);s.vy*=.10;s.vx*=.65;s.events.push('float');
      }
    });
    L.springs?.forEach(([x,y,a,v,alt],i)=>{
      if(s.tilted[i])a=alt;
      const dx=s.x-x,dy=s.y-y,c=Math.cos(a),q=Math.sin(a);
      const h=dy*c-dx*q;
      if(Math.abs(dx*c+dy*q)<60&&h>=-32&&h<0&&s.vy*c-s.vx*q>0&&!(s.tick-s.jumpTimes[i]<20)){
        s.jumpTimes[i]=s.tick;s.vx=v*q;s.vy=-v*c;s.events.push('jump'+i);
      }
    });
    if(L.gate&&s.gateTime<0&&dist(s.x,s.y,L.gate)<39){
      const [,,x,y,base,v,alt]=L.gate,a=s.turned?alt:base;
      s.gateTime=s.tick;s.x=x;s.y=y;s.vx=v*Math.cos(a);s.vy=v*Math.sin(a);
      for(const r of s.ropes)if(r.state==='on')r.state='cut';
      s.events.push('warp');
    }
    if(s.x< -38||s.x>518||s.y>746||s.y<12){s.status='lose';s.cause='out'}
  }
  return {create,act,step,spikeAt};
})();
if(typeof module!=='undefined')module.exports=FishSim;
