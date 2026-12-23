/* Day 24. Local voice slots, relative to game/index.html.
   Set shout: 'assets/boss-shout.m4a', key: 'assets/masha-key.m4a' when ready.
   Empty paths are silent (no 404s). No speech synthesis or network assets. */
globalThis.BossFinaleMedia ??= {shout:'assets/boss-shout.wav', key:'assets/masha-key.wav'};

globalThis.DimaSound = (() => {
 'use strict';
 let ac, bus, noise, paused=false, talking=false, combatTalking=false;
 const volume=new Map(), cooldown=new Map(), voices=new Set();
 const level=()=>paused ? 0 : (talking||combatTalking) ? .22 : 1;
 const enabled=()=>typeof state==='undefined'||state.sound!==false;
 // Detached players may subscribe without replacing the existing music.
 // Example: const off = DimaSound.watchMix(k => music.volume = baseVolume * k);
 const listeners=new Set();
 function watchMix(onGain){
  onGain(level());listeners.add(onGain);
  return ()=>listeners.delete(onGain)
 }
 function mix(){
  const target=level();
  if(bus&&ac.state!=='closed') bus.gain.setTargetAtTime(target,ac.currentTime,target===1 ? .06 : .009);
  // Respect the original music mix and never duck a recorded line itself.
  if(target!==1){
   for(const audio of document.querySelectorAll('audio:not([data-voice]),video[data-music]'))
    if(!volume.has(audio))volume.set(audio,audio.volume)
  }
  for(const [audio,normal] of volume)try{audio.volume=normal*target}catch{}
  if(target===1)volume.clear();
  for(const onGain of listeners)try{onGain(target)}catch{listeners.delete(onGain)}
 }
 function unlock(){
  if(!enabled())return;
  try{
   if(!ac||ac.state==='closed'){
    ac=(typeof ctx!=='undefined'&&ctx&&ctx.state!=='closed')?ctx:new (window.AudioContext||window.webkitAudioContext)();
    bus=ac.createGain();bus.gain.value=level();bus.connect(ac.destination);
    noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
    const data=noise.getChannelData(0);
    // Keep combat's random stream independent of the audio toggle.
    for(let i=0,seed=247;i<data.length;i++){
     seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;data[i]=seed/2147483648
    }
   }
   if(ac.state==='suspended'||ac.state==='interrupted') ac.resume().catch(()=>{});
  }catch{} // A denied audio context must never stop the battle.
 }
 function stopVoices(){
  for(const node of voices)try{node.stop()}catch{}
  voices.clear();cooldown.clear()
 }
 function quiet(value){paused=!!value;if(paused)stopVoices();mix()}
 function duck(value){talking=!!value;mix()}
 function combatVoice(value){if(combatTalking!==!!value){combatTalking=!!value;mix()}}
 function reset(){stopVoices();paused=talking=combatTalking=false;mix()}
 // Oscillator glissandi and narrow noise sweeps. Quiet envelopes headroom
 // for the heavy spell chords, quick repeated hits and mobile speakers.
 function note(start,end,length,peak,wave='sine',offset=0,attack=.012){
  const t=ac.currentTime+offset, gain=ac.createGain();
  let src,pitch;
  if(wave==='air'){
   src=ac.createBufferSource();src.buffer=noise;
   const band=ac.createBiquadFilter();band.type='bandpass';band.Q.value=1.6;
   pitch=band.frequency;src.connect(band);band.connect(gain)
  }else{
   src=ac.createOscillator();src.type=wave;pitch=src.frequency;src.connect(gain)
  }
  pitch.setValueAtTime(start,t);pitch.exponentialRampToValueAtTime(end,t+length);
  gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(peak,t+attack);
  gain.gain.exponentialRampToValueAtTime(.0001,t+length);
  gain.connect(bus);voices.add(src);src.onended=()=>{voices.delete(src);gain.disconnect()};
  src.start(t);src.stop(t+length+.01)
 }
 const tunes={
  fire:[220,330,440], fan:[520,780,1040,780], purple:[247,370,494,741],
  meaning:[622,466,415,311], vortex:[294,220,165,110], barrier:[392,588,784],
  opening:[147,220,294,440,588], fall:[880,660,440,220], summon:[196,294,262,392],
  clone:[340,680], army:[165,247,165],wave:[196,262,330,392]
 };
 function fx(event,kind=''){
  if(paused||!enabled())return;
  if(!ac||ac.state==='closed')unlock();
  if(!ac||ac.state!=='running')return;
  const key=event+':'+kind, time=ac.currentTime;
  if(time-(cooldown.get(key)??-1)<(event==='hit' ? .07 : .042))return;
  cooldown.set(key,time);
  const k=({sparks:'fan',spark:'fan',shield:'barrier',meteor:'fall',column:'fall'})[kind]||kind;
  const melody=tunes[k]||tunes.army;
  const pop=(n=0)=>{note(590,112,.118,.077,'sine',n,.003);note(2480,820,.09,.08,'air',n,.002)};
  const ring=(freq,delay=0)=>{note(freq,freq*1.005,.48,.034,'sine',delay);note(freq*2,freq*2.03,.22,.012,'triangle',delay)};
  const slam=()=>{note(162,42,.53,.145,'sine',0,.007);note(235,64,.35,.064,'triangle');note(1950,90,.5,.122,'air')};
  switch(event){
   case 'warn':
    melody.forEach((f,i)=>note(f,f*1.028,.24,.051,'triangle',i*.102));
    if(k==='vortex'){
     note(3100,160,.92,.176,'air',.08,.72);note(492,75,.86,.074,'sine',.09,.73)
    }else{
     note(410,1780,.74,.08,'air',0,.46);
     note(melody[0]/2,melody[melody.length-1],.72,.035,'sine',0,.48)
    }
    break;
   case 'cast':
    if(k==='opening'||k==='fall'||k==='summon')slam();
    else if(k==='vortex'){note(105,59,.38,.12);note(910,130,.26,.12,'air')}
    else if(k==='barrier'||k==='meaning'){melody.forEach((f,i)=>ring(f,.053*i))}
    else if(k==='clone'){pop();pop(.105)}
    else{
     note(1900,165,.32,.115,'air');note(melody[1],80,.31,.053,'triangle');
     if(k==='fan')for(let i=1;i<=3;i++)note(2150,380,.16,.081,'air',i*.084)
    }
    break;
   case 'hit':
    note(k==='purple'?360:185,72,.19,.068,'triangle',0,.004);note(2800,320,.135,.099,'air',0,.003);
    break;
   case 'break':case 'interrupt':
    [1245,932,740,465].forEach((f,i)=>ring(f,.046*i));note(4510,255,.32,.13,'air');break;
   case 'clone':pop();break;
   case 'open':ring(587);ring(880,.092);break;
   case 'change':[196,294,392,588,784].forEach((f,i)=>ring(f,i*.089));break;
   case 'down':note(264,86,.49,.068,'triangle');note(350,114,.41,.035,'sine',.07);break;
   case 'shout':slam();note(118,920,.68,.054,'triangle',.11,.185);note(204,2440,.74,.15,'air',.12,.235);break;
   case 'horde':
    for(let i=0;i<10;i++){note(133+i%3*20,71,.153,.045,'triangle',i*.165);note(440,160,.14,.044,'air',i*.165)}
    break;
   case 'collapse':
    [0,.061,.17,.262].forEach(pop);note(790,80,.64,.039,'triangle',.095);note(2360,340,.69,.085,'air',.176);break;
   case 'key':ring(659);ring(988,.11);break
  }
 }
 return {unlock,fx,duck,level,reset,quiet,watchMix,combatVoice};
})();

/* This is a cutscene, not a second encounter. It receives only artwork and
   positions; the result has already been saved by the caller. */
globalThis.DimaFinale = (() => {
 'use strict';
 const {min,max,sin,cos,PI}=Math, unit=x=>min(1,max(0,x)), smooth=x=>unit(x)**2*(3-2*unit(x));
 const width=958, roles=['mage','tank','sword','clone','fast','heavy'];
 const create=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};

 // A strip of six poses per character, rendered just once. The crowd always
 // costs at most 100 scaled blits; no Garden enemies, collisions or AI.
 function makeStrip(still){
  const frames=still?1:6, tile=108;
  const strip=create(tile*frames,tile*roles.length), c=strip.getContext('2d');
  roles.forEach((kind,row)=>{
   for(let f=0;f<frames;f++){
    const phase=2*PI*f/frames;
    DimaArt.minion(c,(f+.5)*tile,(row+.5)*tile,87,{kind,phase,time:phase/8,walk:1,still})
   }
  });
  return {strip,frames,tile}
 }

 function spark(c,x,y,r,t,color){
  c.save();c.translate(x,y);c.rotate(t);c.fillStyle=color;c.beginPath();
  for(let i=0;i<8;i++){
   const k=i%2 ? .28 : 1, a=i*PI/4;
   c.lineTo(k*r*cos(a),k*r*sin(a))
  }
  c.fill();c.restore()
 }
 function crowd(c,t,h,atlas,still){
  const {strip,tile,frames}=atlas;
  // Four staggered pairs (13 + 12), so the front ranks don't hide half
  // of the crowd behind them on a phone.
  for(let row=0;row<8;row++){
   const odd=row%2, y=(row+.53)*h/8, size=min(h*.155,86)*(1+row*.026);
   for(let j=0;j<13-odd;j++){
    const i=25*Math.floor(row/2)+13*odd+j,seed=(i*17%29)/29;
    const advance=smooth((t-1.42-.2*seed-.03*row)/1.9);
    const x=(still?1:advance)*(28+odd*30+j*61+seed*12)+(still?0:1-advance)*(990+j*43);
    if(x>width+size)continue;
    const scatter=smooth((t-3.8-.39*seed-.17*(1-j/13))/.77);
    if(scatter===1)continue;
    const bob=still?0:sin(t*16+i)*4;
    const dy=(seed-.5)*size*.21+bob;
    const frame=still?0:Math.floor(t*13+i)%frames, role=((i*43+row*17)%101)%roles.length;
    const scale=still?size:size*(1-scatter*.91);
    const dx=still?x:x+scatter*(160*(seed-.5));
    const top=still?y+dy:y+dy-scatter*176;
    c.globalAlpha=1-scatter;
    c.drawImage(strip,tile*frame,tile*role,tile,tile,dx-scale*.5,top-scale*.5,scale,scale);
    if(scatter>0&&!still)spark(c,dx,top+scatter*64,18*sin(PI*scatter),scatter*3,i%3?'#fff5b0':'#eea1ff')
   }
  }
  c.globalAlpha=1
 }
 function play(field,{sound=()=>true,onDone,background,team=[]}={}){
  const board=field.querySelector('#board'), s=globalThis.DimaSound;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scene=document.createElement('div');
  scene.className='dima-finale';scene.setAttribute('role','group');scene.setAttribute('aria-label','Финальная сцена');
  scene.innerHTML='<canvas aria-hidden="true" class="df-stage"></canvas>'+
   '<div class="df-line" role="status" aria-live="polite"></div>'+
   '<button type="button" class="df-skip">Пропустить <span aria-hidden="true">››</span></button>';
  const stage=scene.querySelector('canvas'), c=stage.getContext('2d');
  const line=scene.querySelector('.df-line'), skip=scene.querySelector('button');
  const modal=field.closest('dialog');
  const previous=[...field.children].filter(el=>!el.inert);
  previous.forEach(el=>{el.inert=true});field.append(scene);
  let live=true,last=null,lastPaint=-1,elapsed=0,frame=0,h=528,atlas,voice=null,hush=false,parked=false;
  const enabled=()=>typeof sound==='function'?sound():sound!==false;
  function releaseVoice(){
   if(!voice)return;
   voice.onerror=voice.onended=null;voice.pause();voice.removeAttribute('src');voice.load();voice=null;
   s.duck(false)
  }
  function speak(slot){
   releaseVoice();
   const path=globalThis.BossFinaleMedia?.[slot];
   if(!enabled()||typeof path!=='string'||path.includes('..')||
    !/^assets\/(?:[\w \u0400-\u04ff-]+\/)*[\w .\u0400-\u04ff-]+\.(m4a|mp3|wav|ogg)$/i.test(path))return;
   const a=voice=new Audio();
   a.dataset.voice=slot;a.src=path;a.onended=a.onerror=releaseVoice;
   s.duck(true);a.play().catch(()=>{if(voice===a)releaseVoice()})
  }
  function resize(){
   const w=max(1,scene.clientWidth),height=max(1,scene.clientHeight);
   h=min(1100,max(428,Math.round(width*height/w)));
   const scale=min(1.7,max(.8,w*(window.devicePixelRatio||1)/width));
   stage.width=Math.round(width*scale);stage.height=Math.round(h*scale);
   c.setTransform(stage.width/width,0,0,stage.height/h,0,0);
   lastPaint=-1;
   stage.style.width=min(w,height*width/h)+'px';stage.style.height=min(height,w*h/width)+'px'
  }
  function dispose(){
   if(!live)return;
   live=false;cancelAnimationFrame(frame);
   window.removeEventListener('keydown',escape,true);
   modal?.removeEventListener('cancel',escape,true);
   window.removeEventListener('resize',resize);
   document.removeEventListener('visibilitychange',visibility);
   window.removeEventListener('pagehide',park);window.removeEventListener('pageshow',wake);
   skip.onclick=null;releaseVoice();s.reset();scene.remove();
   previous.forEach(el=>{el.inert=false})
  }
  function done(){
   if(!live)return;dispose();onDone?.()
  }
  function escape(e){
   if(e.type==='cancel'||e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();done()}
  }
  const fire=event=>{if(enabled())s.fx(event)};
  function visibility(){
   last=null;s.quiet(parked||document.hidden||hush);
   if(!voice)return;
   if(parked||document.hidden)voice.pause();
   else if(enabled()){const a=voice;a.play().catch(()=>{if(voice===a)releaseVoice()})}
  }

  function park(){parked=true;visibility()}
  function wake(){parked=false;visibility()}

  function cue(t){
   const beat=t<1.04?'down':t<2.04?'shout':t<3.86?'horde':t<5.27?'collapse':'key';
   const silence=t>.51&&t<1.04;
   if(silence!==hush){hush=silence;s.quiet(hush)}
   if(scene.dataset.beat===beat)return;
   scene.dataset.beat=beat;
   line.textContent={down:'…',shout:'АНИМЕ-СИЛА!',horde:'',collapse:'Продолжение следует…',key:'Нет. Можно уже ключик?'}[beat];
   if(beat==='key'||beat==='shout')speak(beat);
   if(beat==='collapse')releaseVoice();
   fire(beat)
  }

  function drawStage(t){
   const wind=still?0:t, cast=smooth((t-1.04)/.28)*(1-smooth((t-3.85)/.64));
   const drop=smooth(t/.46)*(1-smooth((t-1.04)/.2)), lose=smooth((t-3.88)/.56);
   const cx=852,cy=h*.49;
   const glow=c.createRadialGradient(cx,cy,32,cx,cy,890);
   glow.addColorStop(0,cast>.45?'#9e49df':'#444283');
   glow.addColorStop(.46,'#312b61');glow.addColorStop(1,'#141735');
   c.fillStyle=glow;c.fillRect(0,0,width,h);
   for(let i=0;i<41;i++){
    const x=(i*173)%width,y=((i*107)+wind*9)%h;
    spark(c,x,y,2+i%4,i+wind*.4,'#e1ccff93')
   }
   const fieldHeight=min(h,535),top=(h-fieldHeight)/2;
   c.save();c.translate(0,top);c.scale(1,fieldHeight/528);
   const sweep=still?+(t>=1.43):smooth((t-1.16)/.78);
   const edge=800*(1-sweep);
   // A snapshot is safe to read: the caller has stopped the game loop.
   if(background){
    c.globalAlpha=.48;c.drawImage(background,0,0,800,528);c.globalAlpha=1
   }
   if(board&&edge>0){
    c.save();c.beginPath();c.rect(0,0,edge,528);c.clip();
    c.drawImage(board,0,0,width,528);c.restore()
   }
   const wash=c.createLinearGradient(0,0,800,0);
   wash.addColorStop(0,'#1c1c3938');wash.addColorStop(.9,'#29224c47');wash.addColorStop(1,'#332c62');
   c.fillStyle=wash;c.fillRect(0,0,800,528);
   if(!still&&board&&t>1.16&&t<2.53){
    for(const {row,col} of team){
     const x=104+100*col,y=64+100*row;
     const p=unit((t-1.16-.78*Math.acos(2*x/800-1)/PI)/.54);
     if(!p||p===1)continue;
     c.save();c.globalAlpha=1-p;
     c.translate(x-p*250,y-sin(PI*p)*135);c.rotate(-p*2.9);c.scale(1-.65*p,1-.65*p);
     c.beginPath();c.arc(0,0,47,0,2*PI);c.clip();
     c.drawImage(board,2*x-96,2*y-96,192,192,-48,-48,96,96);c.restore()
    }
   }
   if(sweep>0&&sweep<1){
    const rush=c.createLinearGradient(edge-30,0,edge+260,0);
    rush.addColorStop(0,'#ffb8ff00');rush.addColorStop(.12,'#fff6f0');rush.addColorStop(.3,'#d789ff');rush.addColorStop(1,'#8839ec00');
    c.fillStyle=rush;c.fillRect(edge-30,0,290,528)
   }
   c.restore();

   if(cast){
    c.save();c.translate(cx,cy);c.rotate(wind*.09);c.globalAlpha=.22*cast;
    for(let i=0;i<44;i++){
     c.rotate(PI/22);c.fillStyle=i%3?'#bd72ff':'#ffe1a3';
     c.beginPath();c.moveTo(92,0);c.lineTo(1200,-40);c.lineTo(1200,12);c.fill()
    }
    c.restore()
   }
   if(t>1.6&&t<5.2){
    const packed=min(628,h);c.save();c.translate(0,(h-packed)/2);crowd(c,t,packed,atlas,still);c.restore()
   }
   // Hold Dima on his own dais even when the apparent counterattack fails.
   c.save();c.translate(cx,cy);
   c.strokeStyle='#dfb3ff';c.lineWidth=3;c.fillStyle='#231c45';
   c.beginPath();c.ellipse(0,87,93,19,0,0,PI*2);c.fill();c.stroke();
   c.save();c.translate(0,87);c.scale(1,.21);c.rotate(-wind*.72);
   c.lineWidth=5;c.strokeStyle='#a575ed';c.setLineDash([26,12]);
   c.beginPath();c.arc(0,0,75,0,PI*2);c.stroke();c.restore();
   for(let i=0;i<6;i++){
    const a=wind*.65+PI*i/3;
    spark(c,93*cos(a),87+19*sin(a),6+cast*2,0,'#ffecad')
   }
   if(cast){
    for(let k=0;k<2;k++){
     c.save();c.rotate(wind*(k?1:-1)*.84);
     c.strokeStyle=k?'#ffe9a8':'#e994ff';c.setLineDash(k?[32,12,5,12]:[46,23]);c.lineWidth=k?3:6;
     c.beginPath();c.arc(0,0,(104+k*19)*cast,0,PI*2);c.stroke();c.restore()
    }
   }
   const tilt=still?0:sin(t*57)*.075*lose*(1-smooth((t-4.9)/.45));
   c.translate(0,drop*28+lose*26-14*cast);
   c.rotate(-.27*drop+.24*lose+tilt);c.scale(1,1-drop*.24-lose*.19);
   DimaArt.boss(c,0,0,154+cast*32,{stage:3,time:wind,still,portrait:true,hit:drop,open:true,casting:cast});
   c.restore();
   if(lose>0){
    for(let i=0;i<4;i++){
     const a=wind*4+i*PI*.5;
     spark(c,cx+cos(a)*69,cy-66+sin(a)*13,lose*14,a,'#ffe7a4')
    }
   }
   if(t>=5.27){
    const enter=still?1:smooth((t-5.27)/.32),size=min(h*.88,h>800?566:410);
    c.fillStyle='rgba(25,14,50,'+.34*enter+')';c.fillRect(0,0,width,h);
    c.save();c.translate((enter-1)*size+(h>800?8:21),h-size);c.scale(size/600,size/600);
    if(!globalThis.drawDialogPortrait?.(c,'masha',1))globalThis.sprite?.(c,1,285,320,480);
    c.restore()
   }
  }

  function tick(now){
   if(!live)return;
   if(!scene.isConnected){dispose();return}
   if(!document.hidden&&!parked){
    if(voice&&!enabled())releaseVoice();
    if(last!==null)elapsed+=max(0,min(.14,(now-last)/1000));
    last=now;
    if(elapsed>=7.85&&(!voice||elapsed>=11)){done();return}
    try{
     const beat=scene.dataset.beat;
     cue(elapsed);
     if(beat!==scene.dataset.beat||elapsed-lastPaint>=(still ? .115 : .03)){
      drawStage(elapsed);lastPaint=elapsed
     }
    }catch(error){
     console.warn('Dima finale:',error);done();return
    }
   }
   frame=requestAnimationFrame(tick)
  }
  skip.onclick=done;skip.focus({preventScroll:true});
  window.addEventListener('keydown',escape,true);
  modal?.addEventListener('cancel',escape,true);
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',park);window.addEventListener('pageshow',wake);
  try{resize();atlas=makeStrip(still);tick(performance.now())}
  catch(error){console.warn('Dima finale:',error);queueMicrotask(done)}
  return dispose
 }
 return {play}
})();
