'use strict';
// Distances stay continuous when the tempo rises; each 10-second change ramps over two seconds.
function chaseMeters(t){
 t=Math.max(0,t);
 const initialSpeed=8;
 const speedIncrease=initialSpeed*4/12;
 let distance=initialSpeed*t;
 for(let mark=10;mark<=120;mark+=10){
  const elapsed=Math.max(0,t-mark);
  distance+=speedIncrease*(elapsed<2?elapsed*elapsed/4:elapsed-1);
 }
 return distance;
}
function chaseCourse(){
 const items=[],checks=[],patterns=['.j.','ddd','c..','.cc','jjj','d.d','c.c','jcd','cc.','ddc','cjj','cdc','.cd','djc','cjc','jdd'];
 const kind={j:'jump',c:'car',d:'duck',v:'van'};
 let wave=0;
 for(let phase=0;phase<13;phase++){
  const count=3+Math.floor(phase/2);
  const spacing=10/count;
  for(let slot=0;slot<count;slot++,wave++){
   const t=phase*10+(slot+.5)*spacing+(phase===0?1:0);
   const at=chaseMeters(t);
   const snow=phase>0&&(slot===1||(phase>=6&&slot===count-2));
   const van=!snow&&phase>0&&slot===count-1;
   let pattern=patterns[wave%patterns.length];
   if(snow)pattern='...';
   else if(van){
    const lane=wave%3,letters=['.','.','.'];
    letters[lane]='v';
    if(phase>=2)letters[(lane+1)%3]=wave%2?'j':'d';
    if(phase>=7)letters[(lane+2)%3]='c';
    pattern=letters.join('');
   }else if(phase>=3){
    const obstacle=wave%2?'j':'d';
    pattern=pattern.replaceAll('.',obstacle);
   }
   const carLane=pattern.indexOf('c');
   let skid=null;
   if(phase>=1&&carLane>=0&&wave%3===0){
    const from=carLane===1?(phase%2?0:2):1;
    const lanes=[...pattern];
    lanes[from]='.';
    pattern=lanes.join('');
    skid={from:from-1,to:carLane-1};
   }
   checks.push({t,at,pattern,snow,skid,attacker:wave%2?1:3,done:false});
   [...pattern].forEach((a,k)=>{
    if(kind[a])items.push({type:kind[a],lane:k-1,at,when:t,skid:skid?.to===k-1?skid:null});
   });
   const safe=pattern.indexOf('.');
   const best=snow?wave%3-1:safe>=0?safe-1:pattern.search(/[jd]/)-1;
   for(let n=0;n<3;n++)items.push({type:'star',lane:best,at:at-4-2*n});
  }
 }
 return {items,checks};
}
function chasePassword(){
 show(`<section class="chase-lock">
 <div aria-hidden="true" class="lock-beacon">⚠</div>
 <h2 id="heading">Ошибка! Введите пароль!</h2>
 <p>Машик, найди 6 букв на теле Димаса и собери из них слово.</p>
 <form><input aria-label="Пароль" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="24" placeholder="••••••">
 <p role="status"></p><button class="primary">Проверить</button></form></section>`,'chase-lock-dialog');
 const form=box.querySelector('form'),input=form.querySelector('input'),status=form.querySelector('[role=status]');
 let alarm;
 function siren(){
  if(!state.sound||!ctx)return;
  const oscillator=ctx.createOscillator(),gain=ctx.createGain(),start=ctx.currentTime;
  oscillator.type='triangle';
  for(let i=0;i<=6;i++)oscillator.frequency.linearRampToValueAtTime(i%2?880:430,start+i*.23);
  gain.gain.setValueAtTime(.055,start);
  gain.gain.linearRampToValueAtTime(0,start+1.38);
  oscillator.connect(gain);gain.connect(ctx.destination);
  oscillator.start(start);oscillator.stop(start+1.4);
  alarm=oscillator;
 }
 cleanup=()=>{alarm?.stop();clearTimeout(timer)};
 let timer;
 siren();
 form.onsubmit=event=>{
  event.preventDefault();
  if(input.value.toLowerCase().replace(/\s/g,'')!=='любовь'){
   status.textContent='Пароль не подошёл. Проверь порядок букв ♥';
   input.select();
   return;
  }
  try{localStorage.setItem(saveId+'-chase-unlocked','1')}catch{}
  input.disabled=true;form.querySelector('button').disabled=true;
  status.textContent='Доступ открыт! ♥';
  box.querySelector('.chase-lock').classList.add('unlocked');
  alarm?.stop();
  timer=setTimeout(showChaseMenu,700);
 };
}
function chaseMenu(){
 try{if(localStorage.getItem(saveId+'-chase-unlocked')==='1')return showChaseMenu()}catch{}
 chasePassword();
}
function showChaseMenu(){
 show('<div class="big">'+icon('paw')+"</div><h2 id=\"heading\">Машик, беги!</h2><p>25 декабря · Погоня по зимнему городу</p><p>Продержись 2 минуты 10 секунд. У тебя три сердца. Собирай звёзды и уворачивайся от препятствий.</p><div class=\"moves\">← → &nbsp; Сменить полосу<br>↑ &nbsp; Прыжок &nbsp; · &nbsp; ↓ &nbsp; Подкат</div><p>Каждые 10 секунд бег ускоряется. На финише скорость в пять раз выше! Препятствий и снежков становится больше. Машины заносит на соседнюю полосу. Следи за стрелкой и объезжай фургоны. Видишь мишень от снежка? Смени полосу или сделай подкат. На телефоне работают свайпы и кнопки.</p>");
 action('Начать с заставкой',()=>startChase(false));
 action('Сразу к погоне',()=>startChase(true),'soft');
}
function startChase(skip,introDone=false){
 if(introDone!==true&&window.AdventGameIntro?.open('chase',{kicker:'25 декабря · приключение'},()=>startChase(skip,true),chaseMenu))return;
 show('<div id="dash"><canvas aria-label="Зимняя погоня"></canvas><div class="dashboard"><span id="lives"></span><span id="stars"></span><span id="remaining"></span><button aria-label="Звук" id="volume"></button><button id="hold" aria-label="Пауза">Ⅱ</button></div><div class="timeline"><i></i></div><div id="speechBubble"></div><button id="jumpIntro">Пропустить ›</button><div id="guide"></div><div id="chasePad" role="group" aria-label="Управление погоней" hidden><button type="button" data-dir="Left" aria-label="Левая полоса">←</button><button type="button" data-dir="Up" aria-label="Прыжок">↑</button><button type="button" data-dir="Down" aria-label="Подкат">↓</button><button type="button" data-dir="Right" aria-label="Правая полоса">→</button></div><div id="stopped" hidden><div class="sheet"><h2 id="heading">Пауза</h2><div class="row"></div></div></div></div>','chasing');
 let town;
 try{town=makeTown($('#dash canvas'))}
 catch(error){console.error(error);page('paw','Не удалось открыть 3D','Для погони нужен браузер с WebGL. Попробуй включить аппаратное ускорение или открыть игру в Safari или Chrome.');action('В комнату',closeModal);return}
 const music=new Audio('assets/chase.m4a'),voice=new Audio('assets/chase-intro.wav');
 const START=21.33,LENGTH=130,END=START+LENGTH;
 const canvas=$('#dash canvas'),hud=$('.dashboard'),banner=$('#speechBubble'),guide=$('#guide'),pauseSheet=$('#stopped');
 const r={x:0,y:0,duck:0,distance:0,start:START,danger:0,shake:0};
 const dist=chaseMeters;
 let caught=0,crash='',finalTime=0;
 let resumeLine=false,nextLine=0;
 const replies=[
  [3.15,'comrade','Чего-чего, товарищ?',2],
  [6.28,'what','Чего?!',1],
  [7.7,'saying','Чего вы такое говорите?',3]
 ];
 let replyClock=skip?10:0,replyIndex=0,replyText='';
 const schedule=[[3,'stop'],[9,'escape'],[17,'pharaoh'],[24,'fast'],[30,'lenin'],[36,'communism'],[43,'ussr'],[47.5,'agree'],[57,'laugh'],[72,'escape'],[86,'fell'],[96,'fast'],[113,'communism']];
 function chaseLine(id){
  if(!state.sound||disposed)return;
  voice.src='assets/chase-'+id+'.wav';voice.muted=false;voice.play().catch(()=>{})
 }
 function caughtScene(now){
  caught+=Math.min(.1,(now-prevNow)/1000);prevNow=now;
  r.caught=caught;r.shake=Math.max(0,1-caught*2);r.hurt=Math.max(0,1-caught);
  r.y*=.8;r.duck*=.8;
  banner.hidden=false;$('#chasePad').hidden=true;r.snow=null;banner.className='line';
  banner.textContent=voice.src.endsWith('gotcha.wav')?'Добегалась?':'Ой, поймали!';
  guide.hidden=true;$('#dash').classList.toggle('ouch',caught<.4);
  town.draw(finalTime+caught,r,[],dist(LENGTH));
  if(caught>=3.95){result(false);return}
  frame=requestAnimationFrame(loop)
 }
 const {items,checks}=chaseCourse();
 let reaction="",reactionUntil=0,streak=0;
 let paused=false,disposed=false,frame=0,last=0,life=3,stars=0,lane=0,jump=-5,slide=-5,
     hit=-5,said=skip,pointer,goSilent=false,manual=skip?START-2.6:0,prevNow=performance.now(),skipPending=false;
 function say(){
  if(!state.sound)return;
  voice.muted=false;voice.play().catch(()=>{});
 }
 function volume(){
  music.muted=!state.sound;voice.muted=!state.sound;
  $('#volume').textContent=state.sound?'♫':'×♫';
  $('#volume').setAttribute('aria-pressed',String(state.sound))
 }
 volume();
 $('#volume').onclick=()=>{state.sound=!state.sound;save();volume()};
 function seekIntro(){
  if(disposed||music.currentTime>=START)return;
  voice.pause();said=true;replyClock=10;replyText='';r.speaker=0;manual=START-2.6;skipPending=true;
  if(music.readyState>=1){music.currentTime=manual;skipPending=false}
  if(!paused&&music.paused)play();
 }
 $('#jumpIntro').onclick=seekIntro;
 music.onloadedmetadata=()=>{if(skipPending)seekIntro()};
 if(skip)seekIntro();
 function silent(){
  if(disposed||goSilent)return;
  manual=Math.max(manual,music.currentTime||0);goSilent=true;
  $('#volume').hidden=true
 }
 function play(){
  prevNow=performance.now();
  if(!goSilent&&!(replyClock>0&&replyClock<10))music.play().catch(e=>{if(!paused&&!disposed&&e.name!=='AbortError')silent()})
 }
 music.onerror=silent;
 if(!skip){voice.muted=true;voice.play().then(()=>{if(!said){voice.pause();voice.currentTime=0;voice.muted=!state.sound}}).catch(()=>{})}
 function toggle(){
  if(disposed)return;
  paused=!paused;pauseSheet.hidden=!paused;
  if(paused){cancelAnimationFrame(frame);music.pause();resumeLine=!voice.paused;voice.pause();pointer=null}
  else{
   if(resumeLine&&!voice.ended)voice.play().catch(()=>{});
   if(!finalTime)play();else prevNow=performance.now();frame=requestAnimationFrame(loop)
  }
 }
 $('#hold').onclick=toggle;
 action('Продолжить',toggle,'primary',$('#stopped .row'));
 action('В комнату',closeModal,'soft',$('#stopped .row'));
 const park=()=>{if(!paused&&!disposed)toggle()};
 const hide=()=>{if(document.hidden)park()};
 const sharedSound=e=>{if(e.key===saveId&&e.newValue&&!disposed)volume()};
 window.addEventListener('storage',sharedSound);window.addEventListener('pagehide',park);
 let motionAt=-1;
 function moveSound(id){
  if(last<motionAt||!voice.paused&&!voice.ended||schedule[nextLine]?.[0]-(last-START)<2.5)return;
  motionAt=last+3.1;chaseLine(id)
 }
 function steer(dir){
  if(paused||last<START||disposed||finalTime)return;
  if(dir==='Left'||dir==='Right'){const old=lane;lane=Math.min(1,Math.max(-1,lane+(dir==='Left'?-1:1)));if(old!==lane)moveSound('turn')}
  else if(dir==='Up'&&last-jump>.84){moveSound('jump');sfx('jump');jump=last;slide=-5}
  else if(dir==='Down'&&last-slide>.85){moveSound('slide');sfx('slide');slide=last;jump=-5}
 }
 function keys(e){
  if(e.code==='Escape'||(e.code==='Space'&&!(e.target?.closest?.('button')))){e.preventDefault();if(!e.repeat)toggle();return}
  const move={KeyW:'Up',KeyS:'Down',KeyA:'Left',KeyD:'Right'}[e.code]||(e.key.startsWith('Arrow')?e.key.slice(5):'');
  if(move){e.preventDefault();if(!e.repeat)steer(move)}
 }
 document.addEventListener('keydown',keys);
 document.addEventListener('visibilitychange',hide);
 const pad=$('#chasePad'),coarse=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
 pad.onclick=e=>{const b=e.target.closest('button[data-dir]');if(b)steer(b.dataset.dir)};
 canvas.onpointerdown=e=>{
  if(paused||pointer||e.isPrimary===false||e.button>0)return;
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY};try{canvas.setPointerCapture(e.pointerId)}catch{}
 };
 canvas.onpointermove=canvas.onpointerup=e=>{
  if(!pointer||pointer.id!==e.pointerId)return;
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
  if(Math.max(Math.abs(dx),Math.abs(dy))>=20){
   steer(Math.abs(dx)>Math.abs(dy)?dx>0?'Right':'Left':dy>0?'Down':'Up');pointer=null
  }
  if(e.type==='pointerup')pointer=null
 };
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(pointer?.id===e.pointerId)pointer=null};
 function result(won){
  if(won){
   award('win');
   if(!state.opened.includes(25)&&!state.keys.includes(25))state.keys.push(25);
   state.chaseBest=Math.max(state.chaseBest||0,stars);save();render();chime();
   page('key','Оторвалась!','Ты добралась до финиша! Звёзд собрано — '+stars+'. Лучший результат — '+state.chaseBest+'.');
   action('К окошку 25 декабря',()=>choose(25))
  }else{
   page('paw','Догнали!','До финиша осталось '+Math.ceil(END-last)+' сек. Звёзд собрано — '+stars+'.')
  }
  action('Повторить погоню',()=>startChase(true),won?'soft':'primary');action('В комнату',closeModal,'soft')
 }
 function loop(now){
  if(paused||disposed)return;
  if(finalTime){caughtScene(now);return}
  const delta=Math.min(.2,Math.max(0,(now-prevNow)/1000));
  const soundtrackTime=goSilent?manual:music.currentTime;
  if(soundtrackTime>=14.66&&replyClock<10){
   if(!replyClock)music.pause();
   replyClock+=delta;
   if(!replyIndex&&voice.ended)replyClock=Math.max(replyClock,replies[0][0]);
   r.replyTime=replyClock;
   const reply=replies[replyIndex];
   if(reply&&replyClock>=reply[0]){
    replyIndex++;
    replyText=reply[2];
    r.speaker=reply[3];
    chaseLine(reply[1]);
   }
   if(replyClock>=10){
    replyText='';r.speaker=0;
    play();
   }
  }else if(goSilent)manual+=delta;
  prevNow=now;
  const t=goSilent?manual:music.currentTime;
  const stalled=last>=START&&t-last>.8;
  const dt=Math.max(0,Math.min(.3,t-last));last=t;
  if(!said&&t>=13){said=true;if(t<14.6)say()}
  const gain=(t>12.7&&t<13||!voice.paused&&!voice.ended)?.22:Math.max(0,Math.min(1,(END-t)/1.8));if(Math.abs(music.volume-gain)>.005)music.volume=gain;
  const run=t>=START,elapsed=Math.max(0,t-START);
  const previousDistance=r.distance;
  r.distance=dist(elapsed);
  r.x+=Math.sign(lane*2.56-r.x)*Math.min(Math.abs(lane*2.56-r.x),dt*13);
  const u=Math.min(1,(t-jump)/.9);
  r.y=1.49*4*u*(1-u);r.duck=Math.min(1,(t-slide)*8,Math.max(0,(1-(t-slide))*8));
  r.snow=null;pad.hidden=!coarse||!run||paused;
  let tip='';
  if(run){
   while(nextLine<schedule.length&&elapsed>=schedule[nextLine][0]){
    const [at,id]=schedule[nextLine++];
    if(elapsed-at<1&&(voice.paused||voice.ended||id==='agree'))chaseLine(id)
   }
   for(const a of items){
    if(a.type==="star"&&!a.taken&&a.at<previousDistance-1.55){a.taken=true;streak=0}
    if(a.type==='star'&&!a.taken&&a.at<=r.distance+1.55&&a.at>=previousDistance-1.55&&Math.abs(a.lane*2.56-r.x)<1.18){
     a.taken=true;stars++;sfx("star",streak++);if(streak%6===0){award("run");reaction="★ "+streak+" подряд!";reactionUntil=t+.75}
    }
   }
   for(const c of checks){
    if(c.done)continue;
    const diff=c.t-elapsed,playerLane=Math.round(r.x/2.56);
    if(c.snow&&diff>0&&diff<=1.1&&c.aim===undefined){c.aim=playerLane;c.warnedAt=elapsed}
    const obstacle=c.snow?(c.aim===playerLane?'s':'.'):c.pattern[playerLane+1];
    if(diff<=0){
     c.done=true;
     const hits=obstacle==='c'||obstacle==='v'||obstacle==='d'&&r.duck<.4||obstacle==='j'&&r.y<.55||
      obstacle==='s'&&r.duck<.4&&c.t-c.warnedAt>=.9;
     if(hits&&!stalled&&t-hit>.95){
      life--;if(life&&(!voice.src.includes('chase-')||voice.paused||voice.ended||/turn|jump|slide/.test(voice.src)))chaseLine('ouch');hit=t;crash=obstacle;sfx("punch");streak=0;reaction=life===1?"Последнее сердце!":"Ой!";reactionUntil=t+.84;
      if(!life){
       music.pause();chaseLine(Math.random()<.5?'gotcha':'caught');finalTime=t;r.crash=crash;
       $('#lives').textContent='♡';caughtScene(now);return
      }
     }
    }else{
     if(c.snow&&c.aim!==undefined){
      r.snow={lane:c.aim,left:diff,attacker:c.attacker};
      tip=obstacle==='s'?'Снежок! В сторону или ↓':'Снежок мимо!';
     }else if(c.skid&&diff<1.85&&diff>1.05)tip='Занос! Машина '+(c.skid.to>c.skid.from?'вправо →':'← влево');
     else if(diff<1.65&&obstacle!=='.')tip=obstacle==='v'?'↔ Объедь фургон':obstacle==='c'?'← Обойди машину →':obstacle==='d'?'↓ Подкат':'↑ Прыжок';
     break
    }
   }
   if(t>=END){result(true);return}
  }
  r.crash=crash;r.hurt=Math.max(0,1-(t-hit)/.92);
  r.danger=Math.max(0,1-(t-hit)/3);r.shake=Math.max(0,1-(t-hit)*2);
  $('#dash').classList.toggle('ouch',r.shake>0);
  $('#jumpIntro').hidden=t>=START-2.7;
  const bubble=replyText|| (t>=12.92&&t<14.66||replyClock>0&&replyClock<3.15?'КОММУНИСТЫ ЧУШПАНЫ!':t>=START-3&&t<START?Math.ceil(START-t):run&&elapsed<.75?'БЕГИ!':t<reactionUntil?reaction:'');
  banner.hidden=!bubble;banner.textContent=bubble;
  banner.className=t<17?'line':'countdown';
  $('#lives').textContent='♥'.repeat(life);$('#stars').textContent='★ '+stars;
  const seconds=Math.ceil(END-t);
  $('#remaining').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  hud.classList.toggle('intro',!run);$('.timeline').hidden=!run;
  $('.timeline i').style.width=(100*elapsed/LENGTH)+'%';
  if(run&&!tip&&elapsed>=10&&elapsed%10<1.4)tip='Темп '+(1+Math.floor(elapsed/10))+' · Быстрее!';
  guide.textContent=goSilent&&t<START?'Аудио недоступно · играем без музыки':t<3.8?'25 декабря  •  Машик, беги!':tip;
  guide.hidden=!guide.textContent;
  town.draw(t,r,items,dist(LENGTH));frame=requestAnimationFrame(loop)
 }
 cleanup=()=>{
  disposed=true;cancelAnimationFrame(frame);
  document.removeEventListener('visibilitychange',hide);document.removeEventListener('keydown',keys);
  window.removeEventListener('storage',sharedSound);window.removeEventListener('pagehide',park);
  for(const a of [music,voice]){a.pause();a.removeAttribute('src');a.load()}
  town.dispose()
 };
 play();frame=requestAnimationFrame(loop)
}

