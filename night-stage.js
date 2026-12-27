'use strict';
function nightStage(canvas,rooms,stills,reducedMotion){
  const c=canvas.getContext('2d',{alpha:false});
  const w=canvas.width,h=canvas.height;
  const {sin,cos,abs,min,max}=Math;
  const locations=[[836,481],[0,0],[0,481],[836,0]];
  const vignette=c.createRadialGradient(w/2,h*.45,110,w/2,h*.45,725);
  vignette.addColorStop(0,'rgba(1,4,10,0)');
  vignette.addColorStop(.7,'rgba(0,4,10,.21)');
  vignette.addColorStop(1,'#000207ec');
  let cat=.24,catStride=0,stride=0,x=.43,aimX=.7,aimY=.5,face=1;
  let lastRoom=0,lastMode='',transition=0;
  function veil(fill){
    c.fillStyle=fill;c.fillRect(0,0,w,h);
  }
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function actor(who,position,direction,size,pose){
    c.save();
    c.translate(position*w,609);
    c.scale(direction*size,size);
    if(who==='kitty')MorningKitty(c,pose);
    else MorningActors.draw(c,who,{...pose,night:true});
    c.restore();
  }
  function picture(index,zoom,focusX,focusY){
    const width=stills.width/2-4,height=stills.height/2-4;
    const sx=(index%2)*stills.width/2+2+width*(1-1/zoom)*focusX;
    const sy=Math.floor(index/2)*stills.height/2+2+height*(1-1/zoom)*focusY;
    c.drawImage(stills,sx,sy,width/zoom,height/zoom,0,0,w,h);
  }
  function cinema(s,t){
    const {mode,age,speaker}=s;
    const travel=reducedMotion?0:1-Math.exp(-age*.23);
    const breath=.5+.5*sin(t*1.7);
    if(['wake','objects','outside','snow'].includes(mode)){
      const index=['wake','objects','outside','snow'].indexOf(mode);
      picture(index,1+travel*.04,.49,.5);
      if(!index)glow(375,465,300,'rgba(87,180,255,'+(.06+.06*breath)+')');
      if(index===1)glow(465,134,37,'rgba(250,35,22,'+(.06+.3*breath)+')');
    }else if(mode==='warm'){
      picture(3,1.08-.075*travel,.51,.45);
      glow(255,450,430,'rgba(255,164,76,'+(.065+.04*breath)+')');
    }else if(mode==='intro'||mode==='lost'||mode==='caught'){
      const close=mode!=='intro';
      picture(0,close?2.45+travel*.68:1+travel*.075,.93,.2);
      if(!close){
        const doorLight=reducedMotion?.23:.08+.62*Math.pow(.5+.5*cos(t*.85),3);
        c.fillStyle='rgba(0,2,9,'+doorLight+')';
        c.fillRect(w*(.79-travel*.012),0,w*.23,h);
        glow(410,485,340,'rgba(79,180,255,'+(.08+.06*breath)+')');
      }else veil('rgba(86,0,10,'+(.12+.14*breath)+')');
    }else if(['phone','whisper','blackout'].includes(mode)){
      picture(1,(mode==='whisper'?1.28:1)+travel*.13,mode==='whisper'?.78:.3,.27);
      glow(345,432,315,'rgba(97,198,255,'+(.09+.08*breath)+')');
      if(mode==='blackout')veil('rgba(0,2,8,'+min(.96,age*1.9)+')');
    }else if(mode==='ask'||mode==='compare'){
      const anxious=mode==='compare';
      c.drawImage(rooms,836,481,836,455,0,0,w,h);
      veil('#010919df');
      const lookLeft=sin(t*1.65)>.1;
      const glance=sin(t*2.35);
      for(const side of [0,1]){
        const reacting=side===Number(!lookLeft);
        const concern=anxious?'scared':'confused';
        const expression=reacting?'suspicious':glance<-.5?'sad':concern;
        const position=side?.81:.19;
        glow(position*w,285,320,reacting?'#2360803d':'#87424844');
        actor('dima',position,side?-1:1,2.52,{
          t:t+side*.53,emotion:expression,action:'guess',
          p:reducedMotion?0:.094+.045*sin(t*2+side*2),
          lean:.025*sin(t*3+side),tilt:reacting?.16*glance:-.11
        });
      }
      actor('masha',.5,lookLeft?-1:1,2.52,{
        t,emotion:anxious?'scared':glance<0?'suspicious':'confused',
        tilt:.08*sin(t*3),lean:-.06
      });
      veil('#0618394d');
    }else{
      const side=speaker===0?.12:.94;
      const focus=speaker!=null;
      picture(2,(focus?1.5:1)+travel*.075,focus?side:.5,.24);
      if(focus){
        const shade=c.createLinearGradient(0,0,w,0);
        shade.addColorStop(speaker,'#02081700');
        shade.addColorStop(1-speaker,'#020713ef');
        veil(shade);
      }
      if(mode==='mirror'){
        const dark=c.createLinearGradient(0,0,w,0);
        dark.addColorStop(s.real,'#7ecaff22');
        dark.addColorStop(.5,'#030916bb');
        dark.addColorStop(1-s.real,'#01030aff');
        veil(dark);
        c.strokeStyle='#c2dfeb88';c.lineWidth=2;
        c.beginPath();c.moveTo(820,0);c.lineTo(580,250);c.lineTo(636,354);
        c.lineTo(350,h);c.moveTo(580,250);c.lineTo(258,106);c.stroke();
      }
    }
  }
  function search(s,t,dt){
    const {room,danger,mode,age}=s;
    if(lastRoom!==room){
      x=s.entry;cat=x;lastRoom=room;
      aimX=.5;aimY=.5;transition=.32;
    }
    const [sx,sy]=locations[room];
    c.drawImage(rooms,sx,sy,836,455,0,0,w,h);
    veil('#010819bd');
    const threat=min(1,max(0,(danger-6)/8));
    const hiding=mode==='hide';
    const shelter=hiding?min(1,age*4):0;
    const moving=abs(x-s.target)>.006;
    const dx=Math.sign(s.target-x)*min(abs(s.target-x),dt*.45);
    x+=dx;stride+=abs(dx)*w/1.66;
    if(moving)face=Math.sign(dx)||face;
    else face=s.light<x?-1:1;
    const follow=x>.76?x-.14:x<.24?x+.14:x-.145*face;
    const step=Math.sign(follow-cat)*min(abs(follow-cat),dt*.46);
    cat+=step;catStride+=abs(step)*w/1.28;
    aimX+=(s.light-aimX)*min(1,dt*7);
    aimY+=(s.lightY-aimY)*min(1,dt*7);
    const tx=aimX*w+sin(t*3)*6,ty=aimY*h+7*cos(t*2.7);
    const tilt=Math.atan2(ty-451,max(85,abs(tx-x*w)));
    const fromX=x*w+face*(80+cos(tilt)*34);
    const fromY=451+sin(tilt)*77+(moving?16:0);
    if(hiding||danger>6){
      const p=hiding?age/3.5:threat;
      const position=hiding?1.1-1.27*p:1.04-.35*p;
      c.save();
      c.globalAlpha=hiding?.96:min(.92,threat*1.65);
      actor('dima',position,-1,1.7+.26*p,{
        t:t*.66,emotion:p>.77?'neutral':'suspicious',action:'walk',stride:p*380,
        tilt:.24*sin(4*p),lean:.08
      });
      c.restore();
      veil('#01071669');
    }
    if(!hiding){
      c.save();
      const mask=c.createRadialGradient(tx,ty,16,tx,ty,225);
      mask.addColorStop(0,'#02051911');mask.addColorStop(1,'#010819d6');
      c.beginPath();c.arc(tx,ty,225,0,Math.PI*2);c.clip();
      c.drawImage(rooms,sx,sy,836,455,0,0,w,h);veil(mask);
      c.restore();
      const beam=c.createLinearGradient(fromX,fromY,tx,ty);
      beam.addColorStop(0,'#e1faff75');beam.addColorStop(1,'#bde6ff14');
      c.fillStyle=beam;
      const offsetX=sin(tilt)*105*face,offsetY=cos(tilt)*105;
      c.beginPath();c.moveTo(fromX,fromY);c.lineTo(tx-offsetX,ty+offsetY);
      c.lineTo(tx+offsetX,ty-offsetY);c.fill();
      glow(x*w,600,145,'#010412ee');
      const alarm=threat>.46||s.fright>0||mode==='lure';
      const emotion=alarm?'scared':mode==='clue'?'suspicious':moving?'confused':sin(t*1.54)>.75?'confused':'suspicious';
      actor('masha',x,face,1.66,{
        t,emotion,action:moving?'tiptoe':'idle',stride,lamp:tilt,
        tilt:tilt*.23+.042*sin(t*3.1)+(alarm?.046*sin(t*16):0),
        lean:alarm?-.13:.035*cos(t*2)
      });
      actor('kitty',cat,abs(step)>.0005?Math.sign(step):alarm?1:face,1.28,{
        t,stride:catStride,action:abs(step)>.0005?'walk':alarm?'surprised':'idle'
      });
      glow(fromX,fromY,42,'#e8ffffba');
      veil('#03132938');
    }else{
      const gap=(1-shelter)*w/2+115+9*sin(t*4);
      c.fillStyle='#010207';c.fillRect(0,0,w/2-gap,h);c.fillRect(w/2+gap,0,w/2,h);
      if(age>1.12&&age<2.68){
        const reveal=min(1,(age-1.12)*4,(2.68-age)*4);
        const drift=reducedMotion?0:sin(age*4)*33;
        c.save();
        c.globalAlpha=reveal;
        c.drawImage(stills,stills.width*.377,stills.height*.051,stills.width*.052,stills.height*.254,
          w/2-164+drift,0,318,h);
        c.restore();
        veil('#040b2352');
        c.fillStyle='#010207';c.fillRect(0,0,w/2-gap,h);c.fillRect(w/2+gap,0,w/2,h);
      }
    }
    if(threat>0&&!hiding){
      const pulse=.15+.13*sin(t*7);
      glow(w,310,525,'rgba(163,12,32,'+pulse*threat+')');
    }
  }
  return function draw(s,dt){
    if(lastMode!==s.mode){
      if(!['search','clue','notes'].includes(s.mode))transition=.36;
      lastMode=s.mode;
    }
    const t=reducedMotion?0:s.time;
    if(['search','clue','notes','hide','lure'].includes(s.mode))search(s,t,dt);
    else cinema(s,t);
    veil(vignette);
    if(!reducedMotion){
      for(let i=1;i<=38;i++){
        const px=(i*347+sin(i+t*.24)*21)%w,py=(i*193+t*(4+i%12))%h;
        c.fillStyle='rgba(192,225,249,'+(.15+.11*sin(t+i))+')';
        c.fillRect(px,py,1+i%3,1+i%3);
      }
      if(transition>0)veil('rgba(1,3,9,'+transition*1.9+')');
    }
    transition=max(0,transition-dt);
  };
}
