/* One-screen, same-device snowball tennis. No calendar, network, or save access. */
(() => {
 'use strict';
 const W=320,H=300,HALF=34,R=5.5,TOP=35,BOTTOM=265,STEP=1/120,LIMIT=50;
 // speed (court units/s), rally increment, cap, mitten radius, Kitty speed/lag, target goals.
 const tiers=[
  {title:'Первый лёд',serve:156,extra:11,cap:282,half:34,ai:128,lag:.16,goals:4},
  {title:'Клубный матч',serve:180,extra:12,cap:315,half:32,ai:152,lag:.15,goals:5},
  {title:'Снежное дерби',serve:205,extra:14,cap:350,half:30,ai:170,lag:.14,goals:6},
  {title:'Кубок варежек',serve:232,extra:16,cap:388,half:28,ai:196,lag:.13,goals:7}
 ];
 const goals=['4 голов','5 голов','6 голов','7 голов'];
 const levels=tiers.map((t,i)=>({title:t.title,goal:'Матч до '+goals[i]+' или 50 секунд: к свистку веди в счёте. '+['Край варежки направляет удар.','Подача быстрее, варежка уже.','Отбивай по углам: Китти стал проворнее.','Самый быстрый снежок и самая узкая варежка.'][i]}));
 const tier=n=>tiers[Math.min(4,Math.max(1,Math.trunc(Number(n))||1))-1];
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const slide=(x,target,speed,dt)=>x+clamp(target-x,-speed*dt,speed*dt);
 function serve(s,dir){
  s.wait=1.05;s.x=W/2;s.y=H/2;
  const angle=(s.rand()-.5)*.8,speed=s.cfg.serve;
  s.dx=Math.sin(angle)*speed;s.dy=dir*Math.cos(angle)*speed;s.rally=0;
  s.botClock=0;s.botGoal=s.pad[0];
 }
 function match(duo,random,level=1){
  const s={duo,cfg:tier(level),rand:random,t:0,pad:[W/2,W/2],aim:[W/2,W/2],vel:[0,0],pts:[0,0],best:0,bounces:0,end:false};
  serve(s,1);return s;
 }
 function tick(s,dt,axes,emit){
  if(s.end)return;
  s.t=Math.min(LIMIT,s.t+dt);
  if(s.t>=LIMIT){s.end=true;return}
  if(!s.duo){
   s.botClock-=dt;
   if(s.botClock<=0){
    // Visible ball only: lag, a slight aim error, and limited travel speed.
    // The bot doesn't know or mirror the player's finger position.
    s.botClock=s.cfg.lag+s.rand()*.13;
    const aiming=s.dy<0?s.x+s.dx*.28:W/2+(s.x-W/2)*.24;
    s.botGoal=clamp(aiming+(s.rand()-.5)*24,s.cfg.half,W-s.cfg.half);
   }
   s.aim[0]=s.botGoal;
  }
  for(let k=0;k<2;k++){
   const ai=!s.duo&&k===0;
   if(axes[k]&&!ai)s.aim[k]=s.pad[k]+axes[k]*Math.max(275,s.cfg.cap*.9)*dt;
   s.aim[k]=clamp(s.aim[k],s.cfg.half,W-s.cfg.half);
   const v=slide(s.pad[k],s.aim[k],ai?s.cfg.ai:560,dt);
   s.vel[k]=(v-s.pad[k])/dt;s.pad[k]=v;
  }
  if(s.wait>0){s.wait=Math.max(0,s.wait-dt);return;}
  // Fixed 120 Hz physics and swept crossing, even if a render frame is delayed.
  // Reflect x at the wall before testing the exact instant it crossed the mitten.
  const oldX=s.x,oldY=s.y,oldDX=s.dx,oldDY=s.dy;
  const wall=x=>x<R?2*R-x:x>W-R?2*(W-R)-x:x;
  s.x=wall(oldX+oldDX*dt);s.y+=oldDY*dt;
  if(oldX+oldDX*dt<R)s.dx=Math.abs(oldDX);
  else if(oldX+oldDX*dt>W-R)s.dx=-Math.abs(oldDX);
  const k=oldDY<0?0:1,edge=k?BOTTOM:TOP,half=s.cfg.half;
  const fraction=(edge-oldY)/(oldDY*dt);
  if(fraction>=0&&fraction<=1){
   const hitX=wall(oldX+oldDX*dt*fraction),padAtHit=s.pad[k]-s.vel[k]*(1-fraction)*dt;
   if(Math.abs(hitX-padAtHit)<=half+R*.64){
    const offset=clamp((hitX-padAtHit)/half,-1,1);
    const a=clamp(offset*.88+s.vel[k]*.00065,-.95,.95);
    const speed=Math.min(s.cfg.cap,Math.hypot(oldDX,oldDY)+s.cfg.extra);
    s.dx=Math.sin(a)*speed;s.dy=(k?-1:1)*Math.cos(a)*speed;
    const rem=dt*(1-fraction),nextX=hitX+s.dx*rem;
    s.x=wall(nextX);if(nextX<R)s.dx=Math.abs(s.dx);else if(nextX>W-R)s.dx=-Math.abs(s.dx);
    s.y=edge+s.dy*rem+(k?-.001:.001);
    s.bounces++;s.best=Math.max(s.best,++s.rally);emit('hit',k);
   }
  }else if(s.y< -R||s.y>H+R){
   const winner=s.y<0?1:0;s.pts[winner]++;emit('point',winner);
   if(s.pts[winner]>=s.cfg.goals){s.end=true;return}
   // Serve to the player who missed. Both players get recovery time before play.
   serve(s,winner===1?-1:1);
  }
 }
 const mitten='<path fill="currentColor" d="M-34-1q0-9 12-10q8-1 16 1l8-6q4-3 7 0q2 3-1 7l13 2 7 1v12l-18 1q-13 3-30 2q-15-1-14-10Z"/><path d="M18-7l15 1 1 12-16 1z" fill="#fff3cd" fill-opacity=".72"/><path d="m22-4 1 8m4-8 1 8m3-8 1 8" stroke-width="1" opacity=".8"/><g stroke="#fff1d2" fill="none" stroke-width="1.35" stroke-linecap="round"><path d="m-20 1 4-4 4 4-4 4zM-7 0l3-3 3 3-3 3zm9-1 2-2 2 2-2 2z"/></g>';

 const court='<svg class="mp-court" role="img" aria-label="Снежный корт. Верхняя половина двигает синюю варежку, нижняя — красную." viewBox="0 0 320 300" tabindex="0">'+
  '<defs><linearGradient id="mp-ice" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#cedee1"/><stop offset=".5" stop-color="#e4edeb"/><stop offset="1" stop-color="#d1dcda"/></linearGradient><pattern id="mp-grain" width="17" height="19" patternUnits="userSpaceOnUse"><path d="m1 3 3-1m6 13 3-1" fill="none" stroke="#819fa3" opacity=".17" stroke-width=".75"/></pattern></defs>'+
  '<rect width="320" height="300" fill="url(#mp-ice)"/><rect width="320" height="300" fill="url(#mp-grain)"/>'+
  '<g fill="none" stroke="#8aa7a7" stroke-width="1" opacity=".8"><rect x="7" y="12" width="306" height="276" rx="14"/><path d="M8 150h304" stroke-dasharray="5 6"/><path d="M30 14v13m-10-12v11m280-12v13m-10-12v11m-260 258v-13m-10 12v-11m280 12v-13m-10 12v-11"/></g>'+
  '<g transform="translate(160 150)" stroke="#94b0aa" stroke-linecap="round" fill="none" opacity=".64"><circle r="32" fill="#e1e9e3" stroke-width="1.3"/><g stroke-width="1.8"><path id="mp-rune" d="M0-22V0m-6-17 6 6 6-6m-10 9 4 4 4-4"/><use href="#mp-rune" transform="rotate(60)"/><use href="#mp-rune" transform="rotate(120)"/><use href="#mp-rune" transform="rotate(180)"/><use href="#mp-rune" transform="rotate(240)"/><use href="#mp-rune" transform="rotate(300)"/></g></g>'+
  '<g class="mp-pad0" stroke="#364f61" color="#5e8a9b" stroke-width="1.7" stroke-linejoin="round"><g transform="scale(-1,-1)">'+mitten+'</g></g><g class="mp-pad1" stroke="#733d3a" color="#b95551" stroke-width="1.7" stroke-linejoin="round">'+mitten+'</g>'+
  '<g class="mp-track" fill="#faf7e6" stroke="#a1b5b4" stroke-width=".8"><circle r="2" opacity=".35"/><circle r="3" opacity=".45"/></g><g class="mp-ball"><circle r="5.6" fill="#fffcf0" stroke="#5b717f" stroke-width="1.35"/><path d="M-2 2q2 2 5-1" fill="none" stroke="#a7bec0" stroke-width="1"/></g></svg>';
 function start(host,api){
  if(api.signal?.aborted)return;
  const cfg=tier(api.level),level=tiers.indexOf(cfg)+1;
  const d=host.ownerDocument||document,board=d.createElement('section');board.className='mp-game';
  board.innerHTML='<div class="mp-guide"><div class="mp-card"><span class="mp-kicker">ЗИМНИЙ КОРТ · '+cfg.title+'</span><h3>Две варежки, один снежок</h3><div class="mp-emblem" aria-hidden="true">❄</div><p>Веди варежку пальцем по своей половине. Край отправляет снежок наискосок, середина бьёт прямо.</p><p class="mp-rules">'+levels[level-1].goal+' На одном iPad положите его между собой. С клавиатуры: внизу ← →, вверху A D.</p><div class="mp-modes"><button class="mp-solo" type="button">Сыграть с Китти</button><button class="mp-duo" type="button">Вдвоём на экране</button></div></div></div>'+
   '<div class="mp-play" hidden><div class="mp-hud"><span class="mp-pts" aria-label="Счёт"></span><b class="mp-time" aria-label="Оставшееся время"></b><button type="button" class="mp-pause" aria-pressed="false">Пауза</button></div><div class="mp-wrap">'+court+'<span class="mp-opening" aria-hidden="true"></span></div><p class="mp-status" role="status" aria-live="polite"></p></div>';
  host.append(board);
  const q=s=>board.querySelector('.mp-'+s),svg=q('court'),pads=[q('pad0'),q('pad1')],trail=Array.from(q('track').querySelectorAll('circle')),ball=q('ball'),banner=q('opening'),hud=q('pts'),timer=q('time'),note=q('status'),pauseBtn=q('pause');
  let done=false,paused=false,raf=0,stamp=0,acc=0,m=null,lastBanner='',lastHud='',lastTime='',flash=[0,0];
  const owners=[null,null],keys=new Set(),drops=[];
  const on=(t,key,fn,opt)=>{t.addEventListener(key,fn,opt);drops.push(()=>t.removeEventListener(key,fn,opt))};
  const text=(node,s)=>{if(node.textContent!==s)node.textContent=s};
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;
  function clearInput(){
   keys.clear();for(const id of owners){if(id!==null)try{svg.releasePointerCapture(id)}catch{}}
   owners.fill(null);
   if(m)m.aim=[...m.pad];
  }
  function stop(){
   if(done)return;done=true;cancelAnimationFrame(raf);raf=0;clearInput();
   while(drops.length)drops.pop()();
  }
  if(api.signal)on(api.signal,'abort',stop);
  function result(){
   const [a,b]=m.pts,draw=a===b,won=m.duo?!draw:b>a;
   const label=draw?'Ничья на катке!':m.duo?(b>a?'Победила красная варежка!':'Победила синяя варежка!'):(b>a?'Победа над Китти!':'Китти выигрывает матч!');
   stop();api.finish({score:m.best,won,label,details:'Синие '+a+' : '+b+' красные. Рекорд считается по длине розыгрыша: '+m.best+' отбиваний.'});
  }
  function event(kind,k){
   if(kind==='hit'){flash[k]=.14;api.sound?.(k?602:474)}
   else {api.sound?.(k?784:540);text(note,k?'Гол! Очко красной варежке.':'Гол! Очко синей варежке.')}
  }
  function draw(){
   const [a,b]=m.pts,score='Синие '+a+' : '+b+' красные',left=Math.ceil(LIMIT-m.t)+' с';
   if(score!==lastHud){text(hud,score);hud.setAttribute('aria-label','Синие '+a+', красные '+b);lastHud=score}
   if(left!==lastTime){text(timer,left);lastTime=left}
   for(let j=0;j<2;j++){pads[j].setAttribute('transform','translate('+m.pad[j].toFixed(2)+' '+(j?BOTTOM+12:TOP-12)+') scale('+(m.cfg.half/HALF).toFixed(3)+' 1)');pads[j].style.filter=flash[j]>0&&!reduce?'brightness(1.13)':''}
   ball.setAttribute('transform','translate('+m.x.toFixed(2)+' '+m.y.toFixed(2)+')');
   for(let j=0;j<trail.length;j++){const f=(2-j)*.024;trail[j].setAttribute('cx',String(clamp(m.x-m.dx*f,1,W-1)));trail[j].setAttribute('cy',String(clamp(m.y-m.dy*f,1,H-1)))}
   q('track').style.display=reduce||m.wait>0?'none':'';
   const hint=paused?'Перерыв':m.wait>0?(m.dy>0?'Подача ↓':'Подача ↑'):'';
   if(hint!==lastBanner){text(banner,hint);banner.hidden=!hint;lastBanner=hint}
  }
  const axes=()=>[(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0),(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0)];
  function frame(now){
   raf=0;if(!m||paused||done)return;
   const delta=clamp((now-stamp)/1000,0,.15);stamp=now;acc+=delta;
   const dir=axes();
   while(acc>=STEP&&!m.end){tick(m,STEP,dir,event);acc-=STEP}
   for(let k=0;k<2;k++)flash[k]=Math.max(0,flash[k]-delta);
   draw();if(m.end)result();else raf=requestAnimationFrame(frame);
  }
  function begin(duo){
   if(m||done)return;m=match(duo,Math.random,level);q('guide').hidden=true;q('play').hidden=false;
   text(note,duo?'Синие сверху, красные снизу. У каждого своя половина.':'Ты играешь красной варежкой снизу. Китти играет наверху.');
   svg.focus({preventScroll:true});draw();stamp=performance.now();raf=requestAnimationFrame(frame);
  }
  function pause(){
   if(!m||done)return;paused=!paused;clearInput();pauseBtn.setAttribute('aria-pressed',String(paused));
   if(paused){cancelAnimationFrame(raf);raf=0;text(pauseBtn,'Продолжить');text(note,'Матч на паузе.')}
   else {text(pauseBtn,'Пауза');text(note,'Продолжаем матч.');stamp=performance.now();acc=0;raf=requestAnimationFrame(frame)}
   draw();
  }
  function at(e,beginning){
   if(!m||done||paused||(beginning&&e.pointerType==='mouse'&&e.button!==0))return;
   const r=svg.getBoundingClientRect();if(!r.width||!r.height)return;
   const posX=clamp((e.clientX-r.left)*W/r.width,m.cfg.half,W-m.cfg.half);
   const k=beginning?(e.clientY-r.top<r.height/2?0:1):owners.indexOf(e.pointerId);
   if(k<0||(!m.duo&&k===0)||(beginning&&owners[k]!==null))return;
   if(beginning){owners[k]=e.pointerId;try{svg.setPointerCapture(e.pointerId)}catch{}}
   m.aim[k]=posX;if(e.cancelable)e.preventDefault();
  }
  function up(e){const k=owners.indexOf(e.pointerId);if(k>=0)owners[k]=null}
  on(svg,'pointerdown',e=>at(e,true));on(svg,'pointermove',e=>at(e,false));
  on(svg,'pointerup',up);on(svg,'pointercancel',up);on(svg,'lostpointercapture',up);
  on(d,'keydown',e=>{
   if(!m||done||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
   if(e.code==='KeyP'&&!e.repeat){e.preventDefault();pause();return}
   if(paused)return;
   if(['ArrowLeft','ArrowRight',...(m.duo?['KeyA','KeyD']:[])].includes(e.code)){e.preventDefault();keys.add(e.code)}
  });
  on(d,'keyup',e=>keys.delete(e.code));
  on(d,'visibilitychange',()=>{if(d.hidden&&m&&!paused&&!done)pause()});
  on(window,'blur',()=>{if(m&&!paused&&!done)pause()});
  on(q('solo'),'click',()=>begin(false));on(q('duo'),'click',()=>begin(true));on(pauseBtn,'click',pause);
  return stop;
 }
 (window.ReleaseArcade??={}).pong={title:'Снежный пинг-понг',icon:'❆',description:'Две варежки на одном экране. Играй с Китти или устройте матч вдвоём.',levels,start};
})();
