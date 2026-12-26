'use strict';
const $ = id => document.getElementById(id);
const canvas = $('field');
const ctx = canvas.getContext('2d');
const stages = [
  {name:'Разминка', label:'Фрукты', goal:32, seconds:60, interval:1.94, flight:2.08, task:'Разрежь 32 фрукта', hint:'Обходи Китти. Она светится зелёным.'},
  {name:'С одного взмаха', label:'Пары', goal:20, seconds:75, interval:2.05, flight:1.96, task:'Собери 20 пар', hint:'Режь два фрукта одним движением. Затем отпускай палец.'},
  {name:'Осторожно, Китти!', label:'Фрукты', goal:68, seconds:90, interval:1.65, flight:1.68, task:'Разрежь 68 фруктов', hint:'Обводи Китти по дуге. Можно резать двумя пальцами.'},
  {
    name:'Хрустальный лёд', lesson:'ice', label:'Фрукты', goal:40, seconds:105, interval:2.25, flight:2.28, task:'Разрежь 40 фруктов', cue:'Два взмаха по одному фрукту',
    hint:'Первым взмахом разбей лёд. Проведи по фрукту ещё раз, пока он висит в воздухе.'
  },
  {
    name:'Цепная реакция', lesson:'spark', label:'Взрывом', goal:68, seconds:120, interval:2.35, flight:2.28, task:'Взорви 68 фруктов', cue:'Взорви хотя бы два за раз',
    hint:'Разрежь звезду, когда подсветятся хотя бы два фрукта. Одиночные попадания не считаются.'
  },
  {
    name:'Горит фитиль', lesson:'bomb', label:'Фрукты', goal:63, bombs:24, seconds:135, interval:1.98, flight:2.05, task:'63 фрукта и 24 бомбы', cue:'Режь фрукты. Бомбы гаси касанием',
    hint:'Коснись красной бомбы, чтобы погасить фитиль. Разрезанная или пропущенная бомба забирает жизнь.'
  },
  {
    name:'Новогодний переполох', label:'Фрукты', goal:108, bombs:28, seconds:150, interval:1.78, flight:1.83, task:'108 фруктов и 28 бомб', cue:'Лёд, звёзды и бомбы вместе!',
    hint:'Лёд режь дважды. Звезда взрывает фрукты даже во льду. Красную бомбу гаси касанием.'
  }
];
const colors = {
  misha:'#ff5339', amir:'#ffab16', citrus:'#ffb629', eggplant:'#ba52ec', apple:'#ff3343',
  cherry:'#db2144', lemon:'#f4cc32', blueberry:'#7961b9', pear:'#edb640', grape:'#b94285',
  dragonfruit:'#f95c92', peach:'#ff915a', pomegranate:'#c83047', strawberry:'#f64846'
};
const fruits = Object.keys(colors);
let remainingFruits = [];
let recentFruits = [];
const images = {};
const loading = [...fruits,'spark','bomb','ice','kitty','heart','hat','bare','key'].map(name=>{
  const img = images[name] = new Image();
  img.src = name+'.webp';
  return img.decode();
});
const test = new URLSearchParams(location.search).get('test')==='1';
const query=new URLSearchParams(location.search);
const embedded=parent!==window&&query.get('advent')==='28';
const saveKey=embedded?'malysh-26-slice28'+(test?'-test':''):'malysh-26-slice-prototype';
function toAdvent(type){
  if(embedded)parent.postMessage({type,day:28,stage:stage+1},location.protocol==='file:'?'*':location.origin);
}
function read(key) {
  try {return localStorage.getItem(key)} catch {return null}
}
function save(key,value) {
  try {localStorage.setItem(key,String(value))} catch {}
}
function savedStage(key) {
  const value = Number(read(key));
  return stages[value] ? value : 0;
}
function resumeStage(){
  const current=savedStage(saveKey);
  // In the four-stage prototype, winning the final reset the cursor to zero.
  return current===0 && savedStage(saveKey+'-unlocked')===3 ? 3 : current;
}
let stage=resumeStage();
let unlocked = Math.max(stage,savedStage(saveKey+'-unlocked'));
let mode='loading', rule, width, height, portrait, radius;
let hits, lives, points, bestCombo, elapsed, nextWave, wave, immune, slow, bonusWave;
let objects=[], pieces=[], trails=[], labels=[], sprays=[], stars=[];
let now=0, last=performance.now(), transition=0, messageEnd=0, shake=0;
let demo=[], swiped=false, snapTime=0;
let targetReached=false;
let defused=0, bursts=[], lessonDone=false, lastMistake='';
const learned=new Set();
const finalIndex=stages.length-1;
function stageNumber(){return 'Этап '+(stage+1)+' из '+stages.length}
const fingers = new Map();
const rand=(a,b)=>a+Math.random()*(b-a);
const pick=items=>items[Math.floor(rand(0,items.length))];
const bound=(v,a,b)=>Math.max(a,Math.min(v,b));
const icons={
  audio:'<path d="M3 9h4l5-4v14l-5-4H3Z" fill="currentColor"/><path d="M16 8q4 4 0 8M19 5q7 7 0 14"/>',
  mute:'<path d="M3 9h4l5-4v14l-5-4H3Z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  pause:'<path stroke-width="5" d="M8 5v14M16 5v14"/>'
};
function icon(id,name,label){
  $(id).innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
  $(id).setAttribute('aria-label',label);
}
let sound, noise, muted=embedded&&query.has('sound')?query.get('sound')==='0':read(saveKey+'-muted')==='1';
let track, music, musicOffset=0;
async function loadMusic(){
  // Embedded MP3 also works when the game is opened directly from disk.
  if(!window.sliceTrack)return;
  try{
    const bytes=Uint8Array.from(atob(window.sliceTrack),c=>c.charCodeAt(0));
    track=await sound.decodeAudioData(bytes.buffer);
    syncMusic();
  }catch(error){console.warn('Музыка недоступна',error)}
}
function syncMusic(){
  if(!track)return;
  const active=!muted&&!document.hidden&&['lesson','ready','play'].includes(mode);
  const t=sound.currentTime;
  if(active&&!music){
    const source=sound.createBufferSource(), gain=sound.createGain();
    source.buffer=track;
    source.loop=true;
    source.connect(gain).connect(sound.destination);
    gain.gain.value=0;
    gain.gain.setTargetAtTime(.26,t,.055);
    source.start(t,musicOffset);
    music={source,gain,start:t};
  }else if(!active&&music){
    const {source,gain,start}=music;
    musicOffset=(musicOffset+t-start)%track.duration;
    gain.gain.setTargetAtTime(0,t,.012);
    source.stop(t+.075);
    music=null;
  }
}
function soundIcon(){icon('audio',muted?'mute':'audio',muted?'Включить звук':'Выключить звук')}
function unlockAudio(){
  if(muted || !window.AudioContext) return;
  if(!sound){
    sound = new AudioContext();
    noise = sound.createBuffer(1,Math.floor(sound.sampleRate*.25),sound.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++) data[i]=rand(-1,1);
    loadMusic();
  }
  if(sound.state==='suspended'||sound.state==='interrupted') sound.resume().catch(()=>{});
}
function effect(kind){
  if(!sound||muted)return;
  const t=sound.currentTime;
  const params={cut:[780,100,.12],fail:[225,59,.37],pair:[510,1400,.15],heal:[300,900,.31],tick:[700,510,.09],win:[390,1250,.46],ice:[1750,410,.17],blast:[182,37,.44],fuse:[940,110,.25]};
  const [a,b,d]=params[kind];
  const osc=sound.createOscillator(),gain=sound.createGain();
  osc.frequency.setValueAtTime(a,t);
  osc.frequency.exponentialRampToValueAtTime(b,t+d);
  gain.gain.setValueAtTime(.001,t);
  gain.gain.linearRampToValueAtTime(.068,t+.007);
  gain.gain.exponentialRampToValueAtTime(.001,t+d);
  osc.connect(gain).connect(sound.destination);
  osc.start(); osc.stop(t+d);
  if(!['cut','pair','ice','blast'].includes(kind))return;
  const src=sound.createBufferSource(),filter=sound.createBiquadFilter(),env=sound.createGain();
  src.buffer=noise;
  filter.type='bandpass';
  filter.frequency.setValueAtTime(kind==='blast'?1600:kind==='ice'?7500:4200,t);
  filter.frequency.exponentialRampToValueAtTime(kind==='blast'?65:330,t+.18);
  env.gain.setValueAtTime(kind==='blast'?.5:.22,t);
  env.gain.exponentialRampToValueAtTime(.002,t+.2);
  src.connect(filter).connect(env).connect(sound.destination);
  src.start();src.stop(t+.21);
}
soundIcon();
$('audio').onclick=()=>{
  muted=!muted;
  save(saveKey+'-muted',muted?'1':'0');
  soundIcon(); unlockAudio(); syncMusic(); effect('tick');
};
function layout(){
  width=innerWidth; height=innerHeight; portrait=width/height<=.8;
  const ratio=Math.min(2,devicePixelRatio||1);
  canvas.width=Math.round(width*ratio);
  canvas.height=Math.round(height*ratio);
  ctx.setTransform(ratio,0,0,ratio,0,0);
  radius=Math.min(width/(portrait?8.7:11.2),height/9.3,112);
  const mid=height*(portrait?.484:.534);
  const dist=Math.min(height*.30,width*.285);
  demo=['amir','misha','eggplant'].map((name,i)=>({
    name,drift:0,x:width/2+(i-1)*dist,y:mid+(1-i)*dist*.118,
    r:dist*(i===1?.49:.38),angle:(i-1)*.18
  }));
  fingers.clear();trails=[];
  stars=Array.from({length:42},()=>({x:rand(0,width),y:rand(0,height),speed:rand(4,17),size:rand(.8,2.1)}));
  if(mode==='lesson'&&!lessonDone)placeLesson();
  else for(const o of objects) locate(o);
}
window.addEventListener('resize',layout);
function resetScene(){
  objects=[];pieces=[];labels=[];fingers.clear();trails=[];sprays=[];
  bursts=[];shake=0;messageEnd=0;$('notice').textContent='';
}
function screen(name){
  mode=name;
  syncMusic();
  $('intro').hidden=name!=='intro';
  $('hud').hidden=!['play','pause','ready','resolve'].includes(name);
  $('shade').hidden=!['pause','menu','result'].includes(name);
  $('audio').hidden=name!=='intro';
  $('controls').hidden=!['intro','play','lesson'].includes(name);
  if(name==='lesson')icon('menu','menu','Выбрать этап');
  $('panel').scrollTop=0;
  if(name==='intro')icon('menu','menu','Выбрать этап');
  if(name==='play') icon('menu','pause','Пауза');
}
function home(){
  resetScene();swiped=false;demo.forEach(o=>o.dead=false);
  $('invite').innerHTML=stage?'Этап '+(stage+1)+' · Проведи по <em>фруктам</em>':'Проведи по <em>фруктам</em>';
  screen('intro');
}
function panel(kicker,title,text,actions,key=false){
  $('kicker').textContent=kicker;
  $('heading').textContent=title;
  $('reason').textContent=text;
  $('prize').hidden=!key;
  $('actions').replaceChildren();
  for(const [label,fn,style] of actions){
    const button=document.createElement('button');
    button.className=style||'';
    button.textContent=label;
    button.disabled=!fn;
    button.onclick=()=>{unlockAudio();fn()};
    $('actions').append(button);
  }
}
function selectStage(){
  resetScene();
  screen('menu');
  draw();
  const buttons=stages.map((s,i)=>[i+1+'. '+s.name,test||i<=unlocked?()=>prepare(i):null,'choice']);
  buttons.push(['Назад',home]);
  if(embedded)buttons.push(['В адвент',()=>toAdvent('slice-close')]);
  panel(test?'Проверка всех этапов':'Машик, режь!','Выбери этап','',buttons);
  const icons=['apple','citrus','kitty','ice','spark','bomb','key'];
  $('actions').querySelectorAll('.choice').forEach((button,index)=>{
    const picture=new Image();
    picture.src=icons[index]+'.webp';
    picture.alt='';
    button.prepend(picture);
  });
}
function pause(){
  if(mode!=='play')return;
  fingers.clear();trails=[];screen('pause');
  showPausePanel();
}
function showPausePanel(){
  panel(stageNumber(),'Пауза',rule.task+'. '+rule.hint,[
    ['Продолжить',()=>{last=performance.now();screen('play')},'primary'],
    [muted?'Включить звук':'Выключить звук',()=>{$('audio').click();showPausePanel()}],
    ['Начать этап заново',()=>prepare(stage)],['Выбрать этап',selectStage],['На главную',home]
  ]);
}
$('menu').onclick=()=>mode==='play'?pause():selectStage();
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();syncMusic()});
window.addEventListener('keydown',e=>{if(e.key==='Escape')pause()});
function hud(){
  $('what').textContent=targetReached?'Очки ×2':rule.label;
  $('count').textContent=targetReached?points:Math.min(hits,rule.goal)+' / '+rule.goal;
  $('extra').hidden=!rule.bombs||targetReached;
  $('bombCount').textContent=rule.bombs?Math.min(defused,rule.bombs)+' / '+rule.bombs:'';
  $('mission').classList.toggle('dual',!!rule.bombs&&!targetReached);
  $('extra').classList.toggle('done',defused>=rule.bombs);
  $('count').classList.toggle('done',hits>=rule.goal);
  $('bar').style.width=100*progressFraction()+'%';
  [...$('lives').children].forEach((img,i)=>img.classList.toggle('lost',i>=lives));
  showClock();
}
function progressFraction(){
  const fruitProgress=Math.min(1,hits/rule.goal);
  if(!rule.bombs)return fruitProgress;
  return (fruitProgress+Math.min(1,defused/rule.bombs))/2;
}
function clockText(seconds){
  return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}
function showClock(){
  const left=Math.max(0,Math.ceil(rule.seconds-elapsed));
  if($('timer').textContent!==clockText(left)){
    $('timer').textContent=clockText(left);
    $('timer').classList.toggle('warn',left<=5);
    if(left<=5&&left>0)effect('tick');
  }
}
function prepare(index){
  resetScene();
  remainingFruits = [...fruits];
  recentFruits = [];
  stage=index;rule=stages[stage];hits=points=elapsed=nextWave=wave=immune=slow=bestCombo=0;
  lives=3;bonusWave=0;
  defused=0;lastMistake='';lessonDone=false;targetReached=false;
  hud();
  if(rule.lesson&&!learned.has(rule.lesson)){
    screen('lesson');
    placeLesson();
  }else countdown();
}
function countdown(){
  resetScene();
  screen('ready');
  transition=now+2.55;
}
function placeLesson(){
  const cracked=objects.some(o=>o.cracked);
  const x=width/2,y=height*.5;
  const r=Math.min(width*.12,height*.131);
  const target=(name,offset=0)=>({
    name,x:x+r*offset,y,r,angle:0,drift:0,age:0,friend:false,scale:1
  });
  const special=rule.lesson;
  if(special==='ice'){
    objects=[{...target('apple'),ice:!cracked,cracked}];
  }else if(special==='spark'){
    objects=[target('lemon',-2.25),target('spark'),target('cherry',2.25)];
  }else objects=[target('bomb')];
}
function passLesson(){
  learned.add(rule.lesson);
  lessonDone=true;
  fingers.clear();
  transition=now+.78;
}
function checkGoal(){
  hud();
  if(mode!=='play')return;
  if(lives<=0)resolve(false);
  else if(!targetReached && progressFraction()===1){
    targetReached=true;
    notice('Цель взята! Доживи до конца · Очки ×2',2.4);
    hud();
  }
}
function resolve(won){
  if(mode!=='play')return;
  screen('resolve');fingers.clear();
  $('notice').textContent='';
  transition=now+.65;
  if(won){
    effect('win');
    if(stage===finalIndex)toAdvent('slice-finished');
    unlocked=Math.max(unlocked,Math.min(finalIndex,stage+1));
    if(!test){
      unlocked=Math.max(unlocked,savedStage(saveKey+'-unlocked'));
      save(saveKey+'-unlocked',unlocked);
      save(saveKey,stage===finalIndex?0:Math.max(savedStage(saveKey),stage+1));
    }
  }else effect('fail');
}
function result(){
  screen('result');
  const win=lives>0&&targetReached,final=win&&stage===finalIndex;
  const back=['На главную',()=>{stage=resumeStage();home()}];
  if(!win){
    const why=lives===0?'Закончились жизни':'Время вышло';
    const tally=rule.label+' · '+hits+'/'+rule.goal+(rule.bombs?'    Бомбы · '+defused+'/'+rule.bombs:'');
    panel(stageNumber()+' · '+rule.name,why,tally+'\n'+(lives===0?lastMistake:rule.hint),
      [['Попробовать снова',()=>prepare(stage),'primary'],back]);
  }else{
    const recap=points+' очков   ·   Лучшее комбо ×'+bestCombo;
    panel(final?'Все этапы пройдены':stageNumber(),final?'Ключик твой!':'Есть, Машик!',recap,
      [final?(embedded?['Забрать ключ',()=>toAdvent('slice-key'),'primary']:['Сыграть заново',()=>prepare(0),'primary']):['Дальше · '+stages[stage+1].name,()=>prepare(stage+1),'primary'],back],final);
  }
}
function notice(text,seconds=1.2){
  $('notice').textContent=text;
  messageEnd=now+seconds;
}
function locate(o){
  const u=bound(o.age/o.flight,0,1);
  o.r=radius*o.scale;
  o.angle=o.tilt+o.spin*(u-.5);
  let midX=o.slot+o.drift*(u-.5);
  if(o.orbit){
    // The pair is inside the star's reach near the top of the throw.
    const spacing=Math.max(o.r*2.15,blastRadius(o)*.70);
    midX+=o.orbit*(spacing/width+.45*Math.abs(u-.5));
  }
  o.x=bound(midX*width,o.r,width-o.r);
  const start=height+o.r*1.1;
  if(o.rain){
    o.y=height*(.085+u*(.65+.43*u));
  }else if(o.name==='bomb'){
    o.y=height*o.apex+(start-height*o.apex)*Math.pow(Math.max(0,1-u*4),2);
  }else{
    o.y=start-(start-height*o.apex)*4*u*(1-u);
  }
  if(o.formation){
    const group=o.formation;
    const delta=u-group.peak;
    const shift=Math.sin(delta*5.2)*group.sweep;
    const span=blastRadius(o);
    const spread=span*(.71+Math.abs(delta)*group.speed);
    const base=height*group.top+(height+radius-height*group.top)*Math.pow(delta/(delta<0?group.peak:1-group.peak),2);
    const center=width*(group.slot+shift);
    o.x=center+o.lane*width*.215+o.offsetX*spread;
    o.y=base+o.offsetY*spread;
  }
  if(o.anchor){
    o.x=width*o.anchor.x;
    o.y=height*o.anchor.y;
  }
}
function blastRadius(o){
  if(o.formation)return Math.min(width*.285,height*.43);
  return mode==='lesson'?o.r*3.1:Math.max(radius*3.2,Math.min(width*.32,height*.59));
}
function nextFruit(){
  if (!remainingFruits.length) remainingFruits = [...fruits];
  const choices = remainingFruits.filter(name => !recentFruits.includes(name));
  const name = pick(choices);
  remainingFruits.splice(remainingFruits.indexOf(name),1);
  recentFruits.push(name);
  if (recentFruits.length > 5) recentFruits.shift();
  return name;
}
function launchReaction(launch,progress,flight){
  // The convergence point moves independently of the beat of each throw.
  const linked=wave%3===0;
  const direction=wave%2===0?1:-1;
  const formation={
    slot:linked?.50:rand(.38,.62),
    peak:rand(.40,.60),
    top:rand(.30,.46),
    sweep:direction*(linked?.13:.18)*(.6+progress*.4),
    speed:1.55+progress*1.6
  };
  const toss=(name,lane,offsetX,offsetY)=>{
    launch(name,{formation,lane,offsetX,offsetY,flight,scale:.76,spin:rand(-.4,.4),
      link:name==='spark'&&linked?wave:0});
  };
  if(linked){
    for(const lane of [-1,1]){
      toss('spark',lane,0,0);
      toss(nextFruit(),lane,0,1);
    }
    toss(nextFruit(),0,0,.12);
    if(wave===3)notice('Один взмах взорвёт обе звезды!',1.45);
  }else{
    const angle=rand(-.5,.5);
    toss('spark',0,0,0);
    for(const sign of [-1,1]){
      toss(nextFruit(),0,sign*Math.cos(angle),sign*Math.sin(angle));
    }
  }
}
function spawn(){
  wave++;
  const progress=elapsed/rule.seconds;
  const flight=rule.flight*(1.07-progress*.15);
  nextWave=elapsed+rule.interval*(1.08-progress*.16);
  const finale=stage===finalIndex;
  const sparkWave=rule.lesson==='spark'||(finale&&wave%4===2);
  const bombWave=Boolean(rule.bombs)&&wave%2===1&&rule.seconds-elapsed>flight*.86;
  const frozen=rule.lesson==='ice'||(finale&&wave%3===0);
  const launch=(name,options)=>{
    const friend=name==='kitty';
    const bonus=name==='kitty'&&lives<3&&wave>=bonusWave;
    if(bonus){
      bonusWave=wave+5;
      notice('Коснись ♥ для +1 жизни',1.45);
    }
    const o={name,friend,bonus,age:0,flight,slot:.5,apex:rand(.30,.52),drift:0,
      tilt:rand(-.22,.22),spin:rand(-1.3,1.3),scale:.95,...options};
    locate(o);
    objects.push(o);
  };
  if(rule.lesson==='spark'){
    launchReaction(launch,progress,flight);
    return;
  }
  if(sparkWave && wave%3===0){
    const apex=rand(.29,.37);
    const shift=rand(-.08,.08);
    for(const slot of [.24,.76]){
      launch('spark',{slot,apex,drift:shift,link:wave,spin:.2,scale:.8});
      launch(nextFruit(),{slot,apex:apex+(portrait ? .14 : .29),age:-.18,drift:shift,scale:.82,ice:frozen});
    }
    launch(nextFruit(),{slot:.5,apex:apex+.08,drift:shift,scale:.82});
    notice('Разрежь звезду — взорвутся обе!',1.45);
    return;
  }
  if(sparkWave){
    const shared={slot:rand(.475,.525),apex:rand(.32,.44),drift:rand(-.12,.12)};
    launch('spark',{...shared,scale:.82,spin:.27});
    for(const orbit of [-1,1]){
      launch(nextFruit(),{...shared,apex:shared.apex+rand(.025,.11),orbit,ice:frozen,scale:.84});
    }

    return;
  }
  const alternate = stage===0 || rule.lesson==='ice' || rule.lesson==='bomb';
  const amount = alternate && wave%2===1 ? 1 : 2;
  const bundle=stage===1;
  let guarded=stage===0?wave>=3&&wave%3!==1:wave>=2||stage===2;
  if(bombWave || objects.some(o=>o.friend && !o.dead))guarded=false;
  const count=amount+Number(guarded||bombWave);
  let guard=guarded||bombWave?Math.floor(rand(0,count)):-1;
  if(bundle&&amount===2&&guarded)guard=wave%2===0?0:count-1;
  const apex=rand(.29,.50),shift=rand(-.16,.16);
  for(let i=0;i<count;i++){
    const slot=(i+.5)/count;
    if(bombWave&&i===guard){
      launch('bomb',{slot,apex:rand(.32,.56),scale:.89,spin:.24,tilt:0,flight:flight*.86});
      continue;
    }
    const friend=i===guard;
    const name=friend?'kitty':nextFruit();
    const driftLimit=(bombWave||frozen) ? .10 : stage<2 ? .17 : .31;
    launch(name,{
      slot,age:-(bundle?0:i*.07),flight:flight*(bundle?1:rand(.94,1.05)),
      apex:bundle?apex:rand(.28,.53),drift:bundle?shift:rand(-driftLimit,driftLimit),
      rain:finale&&wave%4===0,ice:!friend&&frozen,
      scale:(stage===0?1.1:bundle?1.05:frozen?.83:.95)*(friend?.96:1)
    });
  }
}
function pop(o,text,color='#ffda47'){
  labels.push({x:o.x,y:o.y-o.r*.5,text,color,born:now});
}
function slice(o,angle){
  o.dead=true;
  const normal={x:-Math.sin(angle),y:Math.cos(angle)};
  for(const side of [-1,1]){
    pieces.push({...o,side,cut:angle,life:.65,rot:0,
      vx:normal.x*side*o.r*2.9+o.drift*width*.4,
      vy:normal.y*side*o.r*2.9-o.r*2.4,spin:side*2.1});
  }
  for(let i=0;i<16;i++){
    sprays.push({x:o.x,y:o.y,vx:rand(-5,5)*o.r,vy:rand(-5,3)*o.r,
      color:colors[o.name],r:rand(.025,.10)*o.r,life:rand(.22,.49)});
  }
}
function burst(o,kind,color,size,delay=0){
  bursts.push({x:o.x,y:o.y,born:now+delay,kind,color,size});
  for(let i=0;i<24;i++){
    const angle=i*Math.PI/12;
    const speed=rand(.8,2.4)*size;
    sprays.push({x:o.x,y:o.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
      r:rand(.02,.07)*o.r,color:i%3===0?'#fff':color,life:rand(.28,.61)});
  }
}
function damage(o,why){
  o.dead=true;
  if(immune>0)return;
  lastMistake=why;
  immune=1.05;slow=.42;lives--;shake=.23;
  pop(o,'−1 ♥','#ff9e90');
  notice(why,1.3);
  effect('fail');
  checkGoal();
}
function explodeBomb(o){
  if(mode==='lesson'){
    notice('Просто коснись и отпусти',1.25);
    return;
  }
  burst(o,'bomb','#ff6640',o.r*2.7);
  effect('blast');
  damage(o,'Коснись бомбы до взрыва!');
}
function defuse(o){
  o.dead=true;
  burst(o,'defuse','#83ecff',o.r*1.6);
  effect('fuse');
  if(mode==='lesson')return passLesson();
  defused++;
  points+=targetReached?60:30;
  pop(o,defused===rule.bombs?'Бомбы ✓':'Погашено!','#aaffc4');
  if(defused===rule.bombs&&hits<rule.goal)notice('Продолжай гасить бомбы и резать фрукты',1.8);
  checkGoal();
}
function insideBlast(star,o){
  return shown(o)&&(!star.formation||star.formation===o.formation)&&!o.friend&&colors[o.name]&&Math.hypot(star.x-o.x,star.y-o.y)<=blastRadius(star);
}
function blastTargets(star){
  const chain=[star];
  if(star.link){
    const partner=objects.find(o=>o!==star&&o.link===star.link&&shown(o));
    if(partner)chain.push(partner);
  }
  // A fruit in two overlapping circles counts once.
  const victims=objects.filter(o=>chain.some(s=>insideBlast(s,o)));
  return {chain,victims};
}
function detonate(star){
  const {chain,victims}=blastTargets(star);
  chain.forEach((s,i)=>{
    s.dead=true;
    burst(s,'spark','#ffc41e',blastRadius(s),i*.105);
  });
  shake=.13;
  effect('blast');
  for(const o of victims){
    const origin=chain.find(s=>insideBlast(s,o));
    slice(o,Math.atan2(o.y-origin.y,o.x-origin.x)+Math.PI/2);
  }
  if(mode==='lesson')return passLesson();
  if(rule.lesson==='spark'&&victims.length<2){
    notice('Нужно задеть хотя бы два!');
    return;
  }
  hits+=victims.length;
  bestCombo=Math.max(bestCombo,victims.length);
  points+=victims.length*(targetReached?60:30);
  if(victims.length)pop(star,(chain.length>1?'Цепь! +':'Бум! +')+victims.length);
  else notice('Дождись фруктов в круге');
  checkGoal();
}
function crack(o,f){
  f.cracked.add(o);
  o.ice=false;o.cracked=true;
  o.hold=.50;
  o.anchor={x:o.x/width,y:o.y/height};
  burst(o,'ice','#62dfff',o.r*1.33);
  effect('ice');
  if(mode==='play')pop(o,'Ещё раз!','#bcf4ff');
}

function contact(o,f,angle,hat){
  if(o.dead)return;
  if(mode==='intro'){
    swiped=true;snapTime=now+.52;
    slice(o,angle);effect('cut');
    return;
  }
  if(o.name==='bomb')return explodeBomb(o);
  if(o.name==='spark')return detonate(o);
  if(o.friend){
    f.combo=0;
    damage(o,'Мяу! Китти не режь!');
    return;
  }
  if(o.ice)return crack(o,f);
  if(f.cracked.has(o))return;
  if(mode==='lesson'){
    if(rule.lesson==='spark'){
      notice('Проведи по звезде в центре');
      return;
    }
    slice(o,angle);effect('cut');
    return passLesson();
  }
  if(hat){
    o.bare=true;
    pieces.push({...o,name:'hat',bare:false,life:.67,vy:-height*.63,vx:140,spin:4,rot:0});
    points+=targetReached?10:5;pop(o,'Шляпа!');effect('pair');
  }else{
    slice(o,angle);
    if(stage!==1&&now-f.when>.58)f.combo=0;
    f.combo++;f.when=now;
    bestCombo=Math.max(bestCombo,f.combo);
    const pair=f.combo===2&&!f.paired;
    if(pair)f.paired=true;
    if(rule.lesson==='spark'){
      notice('Считаются только взрывы');
    }else if(stage!==1||pair)hits++;
    points+=Math.min(f.combo,4)*(targetReached?20:10);
    if(stage===1){
      if(pair)pop(o,'Пара +1','#aaffc4');
      else if(f.combo===1)pop(o,'1 из 2','#fff');
      if(f.paired)notice('Отпусти палец для новой пары',.68);
    }else if(rule.lesson!=='spark'){
      pop(o,f.combo===1?'+1':'Комбо ×'+f.combo);
    }
    effect(f.combo>1?'pair':'cut');
  }
  checkGoal();
}
function bonusPoint(o){
  return {x:o.x,y:o.y-o.r*.97,r:Math.max(23,o.r*.4)};
}
function shown(o){
  return !o.dead && o.age>=0 && (!o.rain||o.y>Math.max(74,height*.12));
}
function canSwipe(){
  return mode==='intro'||mode==='play'||(mode==='lesson'&&!lessonDone);
}
canvas.onpointerdown=e=>{
  if(!canSwipe())return;
  unlockAudio();
  const x=e.clientX,y=e.clientY;
  if(mode==='play'){
    for(const o of objects){
      if(!o.bonus||!shown(o))continue;
      const b=bonusPoint(o);
      if(Math.hypot(x-b.x,y-b.y)<b.r+9){
        lives=Math.min(3,lives+1);o.bonus=false;
        effect('heal');hud();notice('Ещё одна жизнь!',.8);
        return;
      }
    }
  }
  const bomb=objects.find(o=>o.name==='bomb'&&shown(o)&&Math.hypot(o.x-x,o.y-y)<o.r*1.12);
  canvas.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,{x,y,combo:0,when:-1,paired:false,bomb,cracked:new Set()});
};
function move(e){
  const f=fingers.get(e.pointerId);
  if(!f||!canSwipe())return;
  const x=e.clientX,y=e.clientY,dx=x-f.x,dy=y-f.y;
  const length=Math.hypot(dx,dy);
  if(f.bomb){
    if(length<Math.max(14,f.bomb.r*.42))return;
    if(!f.bomb.dead)explodeBomb(f.bomb);
    fingers.delete(e.pointerId);
    return;
  }
  if(length<2)return;
  trails.push({ax:f.x,ay:f.y,bx:x,by:y,born:now});
  const contacts=[];
  for(const o of mode==='intro'?demo:objects){
    if(o.dead || (mode!=='intro'&&!shown(o)))continue;
    const t=bound(((o.x-f.x)*dx+(o.y-f.y)*dy)/(length*length),0,1);
    const px=f.x+t*dx-o.x,py=f.y+t*dy-o.y;
    const localY=py*Math.cos(o.angle)-px*Math.sin(o.angle);
    const hat=mode==='play'&&o.name==='misha'&&!o.bare&&!o.cracked&&localY<-.55*o.r&&localY>-.82*o.r&&Math.abs(px)<o.r;
    const hitRadius=o.r*((o.friend||o.name==='bomb') ? .81 : o.name==='misha' ? .88 : 1);
    if(hat||Math.hypot(px,py)<hitRadius)contacts.push({o,t,hat});
    else if(f.cracked.has(o))f.cracked.delete(o);
  }
  contacts.sort((a,b)=>a.t-b.t);
  for(const {o,hat} of contacts){
    contact(o,f,Math.atan2(dy,dx),hat);
    if(!canSwipe())break;
  }
  f.x=x;f.y=y;
}
canvas.onpointermove=move;
canvas.onpointerup=e=>{
  move(e);
  const f=fingers.get(e.pointerId);
  if(f?.bomb&&!f.bomb.dead&&canSwipe()){
    defuse(f.bomb);
  }else if(f&&mode==='intro'&&!swiped){
    $('invite').innerHTML='Веди <em>через фрукт</em> →';
  }else if(f&&mode==='play'&&stage===1&&!f.paired&&f.combo===1){
    notice('Нужно задеть два за один взмах');
  }
  fingers.delete(e.pointerId);
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>fingers.delete(e.pointerId);
function update(dt){
  now+=dt;
  if(now>messageEnd&&$('notice').textContent)$('notice').textContent='';
  if(mode==='intro'&&swiped&&now>=snapTime)prepare(stage);
  if(mode==='lesson'&&lessonDone&&now>=transition)countdown();
  if(mode==='ready'&&now>=transition){
    screen('play');
    if(stage===0)notice('Набери цель и продержись до конца!',2.5);
    if(rule.lesson==='spark')notice('Минимум два фрукта за взрыв!',2.5);
    if(stage===1)notice('Два фрукта одним взмахом',2.4);
  }
  if(mode==='resolve'&&now>=transition)result();
  if(mode==='play'){
    slow=Math.max(0,slow-dt);
    immune=Math.max(0,immune-dt);
    const step=slow>0?dt*.35:dt;
    elapsed=Math.min(rule.seconds,elapsed+dt);
    showClock();
    if(elapsed>=rule.seconds)resolve(targetReached);
    else if(elapsed>=nextWave&&rule.seconds-elapsed>.68)spawn();
    for(const o of objects){
      if(mode!=='play')break;
      if(o.hold>0){
        o.hold-=step;
        continue;
      }
      o.anchor=null;
      o.age+=step;
      locate(o);
      if(!o.dead&&o.name==='bomb'&&o.age>=o.flight)explodeBomb(o);
    }
    objects=objects.filter(o=>!o.dead&&o.age<o.flight);
  }
  bursts=bursts.filter(b=>now-b.born<.52);
  shake=Math.max(0,shake-dt);
  for(const item of [...pieces,...sprays]){
    item.life-=dt;
    item.x+=item.vx*dt;item.y+=item.vy*dt;
    item.vy+=height*2.05*dt;
    if(item.name)item.rot+=item.spin*dt;
  }
  pieces=pieces.filter(p=>p.life>0);
  sprays=sprays.filter(p=>p.life>0);
  trails=trails.filter(t=>now-t.born<.17);
  labels=labels.filter(l=>now-l.born<.7);
}
function image(name,r){
  const img=images[name];
  const scale=2.22*r/Math.max(img.width,img.height);
  const w=img.width*scale,h=img.height*scale;
  ctx.drawImage(img,-w/2,-h/2,w,h);
}
function sprite(o){
  ctx.save();
  ctx.translate(o.x,o.y);
  if(o.life)ctx.globalAlpha=Math.min(1,o.life*3);
  if(o.friend){
    ctx.shadowColor='#44ffa8';ctx.shadowBlur=14;
    ctx.strokeStyle='#92ffcc';ctx.lineWidth=3.5;
    ctx.beginPath();ctx.arc(0,0,o.r*1.04,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle='#56ff9c24';ctx.fill();
    if(immune>0)ctx.globalAlpha=.6;
  }else if(o.name==='spark'){
    ctx.shadowColor='#ffbe28';ctx.shadowBlur=24;
  }else if(!o.side){
    ctx.shadowColor='#001424aa';ctx.shadowBlur=9;ctx.shadowOffsetY=o.r*.1;
  }
  ctx.rotate(o.rot||0);
  if(o.side){
    ctx.rotate(o.cut);
    ctx.save();
    ctx.beginPath();ctx.rect(-o.r*2,0,o.r*4,o.r*2*o.side);ctx.clip();
    ctx.rotate(o.angle-o.cut);image(o.bare?'bare':o.name,o.r);ctx.restore();
    const length=o.r*(o.name==='misha'?.75:.85);
    ctx.beginPath();ctx.ellipse(0,0,length,o.r*.13,0,0,Math.PI*2);
    ctx.fillStyle=colors[o.name];ctx.fill();
    ctx.strokeStyle='#ffe0a2';ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle='#fff4c4';
    for(let i=-2;i<=2;i++){
      ctx.beginPath();ctx.ellipse(i*length*.32,0,o.r*.05,o.r*.025,.32,0,Math.PI*2);ctx.fill();
    }
  }else{
    ctx.rotate(o.angle);
    image(o.bare?'bare':o.name,o.ice?o.r*.83:o.r);
    if(o.ice){
      ctx.shadowBlur=0;ctx.shadowOffsetY=0;
      image('ice',o.r*1.22);
    }
  }
  ctx.restore();
  if(o.name==='bomb'&&mode!=='lesson'){
    const left=bound(1-o.age/o.flight,0,1);
    ctx.save();ctx.lineCap='round';
    ctx.beginPath();ctx.arc(o.x,o.y,o.r*1.07,0,Math.PI*2);
    ctx.lineWidth=8;ctx.strokeStyle='#3b101bc4';ctx.stroke();
    ctx.beginPath();ctx.arc(o.x,o.y,o.r*1.07,-Math.PI/2,Math.PI*2*left-Math.PI/2);
    ctx.lineWidth=5;ctx.strokeStyle=left<.34?'#ff5949':'#ffe6a1';ctx.stroke();
    ctx.restore();
  }
  if(o.bonus){
    const b=bonusPoint(o);ctx.save();ctx.translate(b.x,b.y);
    image('heart',b.r);ctx.restore();
  }
}
function caption(text,x,y,size,color,limit=width*.93){
  ctx.save();
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='bold '+size+'px Pangolin, sans-serif';
  ctx.lineWidth=Math.max(3,size*.145);
  ctx.lineJoin='round';ctx.strokeStyle='#042132';ctx.fillStyle=color;
  ctx.strokeText(text,x,y,limit);ctx.fillText(text,x,y,limit);
  ctx.restore();
}
function guide(){
  const m=demo[1],s=demo[1].x-demo[0].x;
  const phase=now%2.25;
  ctx.save();
  ctx.translate(m.x,m.y);
  ctx.rotate(-.119);
  const glow=ctx.createRadialGradient(0,0,0,0,0,s*1.55);
  glow.addColorStop(0,'#fffaae35');glow.addColorStop(1,'#ffb00400');
  ctx.fillStyle=glow;ctx.fillRect(-2*s,-s,s*4,s*2);
  ctx.restore();
  for(const [i,o] of demo.entries()){
    if(o.dead)continue;
    sprite({...o,y:o.y+Math.sin(now*2.7+i)*s*.026,angle:o.angle+Math.sin(now*1.8+i)*.05});
  }
  if(swiped||fingers.size)return;
  ctx.save();ctx.translate(m.x,m.y);ctx.rotate(-.119);
  const from=-s*1.42,to=s*1.42;
  const amount=bound((phase-.25)/1.28,0,1);
  const x=from+(to-from)*amount;
  ctx.globalAlpha=phase>1.7?Math.max(0,1-(phase-1.7)*3):.93;
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.setLineDash([s*.034,s*.056]);ctx.lineWidth=Math.max(2.6,s*.015);
  ctx.strokeStyle='#fff4c0db';ctx.beginPath();ctx.moveTo(from,0);ctx.lineTo(to,0);ctx.stroke();
  ctx.setLineDash([]);ctx.shadowBlur=13;ctx.shadowColor='#ff9217';ctx.strokeStyle='#fffbd2';
  ctx.lineWidth=Math.max(4,s*.029);
  ctx.beginPath();ctx.moveTo(Math.max(from,x-s),0);ctx.lineTo(x,0);ctx.stroke();
  ctx.beginPath();ctx.moveTo(to-s*.09,-s*.081);ctx.lineTo(to,0);ctx.lineTo(to-s*.09,s*.081);ctx.stroke();
  ctx.translate(x,0);ctx.scale(Math.max(.86,s/145),Math.max(.86,s/145));
  ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*2);ctx.fillStyle='#ffae35';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
  ctx.rotate(-.36);ctx.shadowBlur=4;ctx.shadowColor='#06181b';
  ctx.beginPath();ctx.moveTo(-4,19);ctx.lineTo(-4,4);
  ctx.bezierCurveTo(-4,-2,4,-2,4,4);ctx.lineTo(4,14);
  ctx.quadraticCurveTo(8,10,11,15);ctx.quadraticCurveTo(15,13,18,18);
  ctx.quadraticCurveTo(26,16,23,29);ctx.lineTo(18,39);ctx.lineTo(0,39);ctx.lineTo(-14,24);
  ctx.quadraticCurveTo(-18,17,-12,17);ctx.lineTo(-4,23);ctx.closePath();
  ctx.fillStyle='#fff9de';ctx.fill();ctx.strokeStyle='#673621';ctx.lineWidth=1.6;ctx.stroke();
  ctx.restore();
}
function drawReach(star){
  const reach=blastRadius(star);
  const count=blastTargets(star).victims.length;
  const ready=count>=(star.formation?2:1);
  ctx.save();
  ctx.translate(star.x,star.y);
  const light=ctx.createRadialGradient(0,0,0,0,0,reach);
  light.addColorStop(0,'#ffb20812');
  light.addColorStop(.8,'#ffb2080a');
  light.addColorStop(1,ready?'#ffcf3257':'#ffc03328');
  ctx.beginPath();ctx.arc(0,0,reach,0,Math.PI*2);
  ctx.fillStyle=light;ctx.fill();
  ctx.strokeStyle=ready?'#ffdf67':'#e6c57f99';
  ctx.lineWidth=ready?3:2;
  ctx.setLineDash([12,7]);ctx.lineDashOffset=-now*26;
  ctx.stroke();
  ctx.restore();
  if(ready&&star.formation){
    caption('Режь!',star.x,star.y-star.r*1.35,bound(star.r*.46,18,32),'#ffe071');
  }
}
function drawEffects(){
  for(const b of bursts){
    if(b.born>now)continue;
    const t=(now-b.born)/.52;
    const r=b.size*(1-Math.pow(1-t,4));
    ctx.save();ctx.translate(b.x,b.y);
    ctx.globalAlpha=(1-t)*.94;
    const glow=ctx.createRadialGradient(0,0,0,0,0,r+1);
    glow.addColorStop(0,b.color+'08');glow.addColorStop(1,b.color+'69');
    ctx.fillStyle=glow;
    ctx.strokeStyle=b.color;ctx.lineWidth=7*(1-t);
    ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#fff9de';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(0,0,r*.91,0,Math.PI*2);ctx.stroke();
    const shards=b.kind==='ice';
    for(let i=0;i<16;i++){
      ctx.rotate(Math.PI/8);
      const length=r*(i%2?.82:1);
      const w=(shards?11:5)*(1-t);
      ctx.fillStyle=i%3===0?'#fff':b.color;
      ctx.beginPath();
      ctx.moveTo(length*.67,-w);
      ctx.lineTo(length*1.14,0);
      ctx.lineTo(length*(shards?.80:.50),w);
      ctx.closePath();ctx.fill();
    }
    ctx.restore();
  }
}
function drawLesson(){
  const size=Math.min(height*.068,width*.072);
  const titleY=height*.24;
  if(lessonDone){
    caption('Есть!',width/2,titleY,size*1.18,'#b3ffcb');
    return;
  }
  const ice=rule.lesson==='ice', bomb=rule.lesson==='bomb';
  const cracked=objects[0].cracked;
  let task='Разрежь звезду';
  let tip='Нужно взорвать хотя бы два сразу';
  if(ice){
    task=cracked?'Теперь разрежь фрукт':'Разбей лёд взмахом';
    tip=cracked?'Отпусти и проведи ещё раз':'Подо льдом спрятан фрукт';
  }else if(bomb){
    task='Коснись красной бомбы';
    tip='Убери палец сразу, без взмаха';
  }
  caption('Проба без таймера',width/2,titleY-size*1.12,size*.57,'#adffcf');
  caption(task,width/2,titleY,size,'#ffe276');
  caption(tip,width/2,height*.78,size*.68,'#fff2ca');
  const o=objects[bomb||ice?0:1];
  const phase=now%1.6;
  ctx.save();
  ctx.translate(o.x,o.y);
  ctx.globalAlpha=Math.min(1,phase*5,Math.max(0,1.52-phase)*3);
  ctx.shadowBlur=6;ctx.shadowColor='#853900';
  ctx.strokeStyle='#fff9df';ctx.lineWidth=4;
  if(bomb){
    ctx.beginPath();ctx.arc(0,o.r*.12,o.r*(.22+phase*.18),0,Math.PI*2);ctx.stroke();
  }else{
    ctx.rotate(cracked?.28:-.24);
    const x=o.r*(2.5*Math.min(1,phase/1.1)-1.25);
    ctx.beginPath();ctx.moveTo(-o.r*1.25,0);ctx.lineTo(x,0);ctx.stroke();
    ctx.beginPath();ctx.arc(x,0,10,0,Math.PI*2);ctx.fillStyle='#ffae1b';ctx.fill();ctx.stroke();
  }
  ctx.restore();
}
function ready(){
  const size=Math.min(height*.085,width*.083);
  const y=height*.43;
  caption(stageNumber()+'  ·  '+clockText(rule.seconds),width/2,y-size*1.13,size*.6,'#a9ffda');
  caption(rule.task,width/2,y,size,'#ffe071');
  const hint=rule.cue||['Китти не задевай','Два фрукта одним взмахом','Обходи Китти'][stage];
  caption(hint,width/2,y+size*1.18,size*.59,'#fff4d8');
  const count=Math.ceil(transition-now);
  caption(String(count),width/2,height*.72,size*1.5,'white');
}
function draw(){
  ctx.clearRect(0,0,width,height);
  ctx.save();
  if(shake>0){
    ctx.fillStyle='rgba(255,66,33,'+shake+')';ctx.fillRect(0,0,width,height);
    ctx.translate(rand(-18,18)*shake,rand(-18,18)*shake);
  }
  for(const s of stars){
    ctx.fillStyle='rgba(255,237,182,'+(.35+.26*Math.sin(now*2+s.x))+')';
    ctx.beginPath();ctx.arc(s.x,(s.y+s.speed*now)%height,s.size,0,Math.PI*2);ctx.fill();
  }
  if(mode==='intro')guide();
  if(mode==='ready')ready();
  for(const s of sprays){
    ctx.globalAlpha=Math.min(1,s.life*6);
    ctx.fillStyle=s.color;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fffee19c';ctx.beginPath();ctx.arc(s.x-s.r*.28,s.y-s.r*.3,s.r*.3,0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=1;
  const sparks=objects.filter(o=>o.name==='spark'&&shown(o));
  for(const star of sparks){
    drawReach(star);
    const partner=star.link&&sparks.find(s=>s.link===star.link&&s.x>star.x);
    if(partner){
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(star.x,star.y);
      ctx.quadraticCurveTo((star.x+partner.x)/2,star.y-radius*.72,partner.x,partner.y);
      ctx.strokeStyle='#ffbb22';ctx.shadowColor='#ff9217';ctx.shadowBlur=12;
      ctx.lineWidth=5;ctx.stroke();
      ctx.setLineDash([6,12]);ctx.lineDashOffset=-now*55;
      ctx.lineWidth=3;ctx.strokeStyle='#fff9d1';ctx.stroke();
      ctx.restore();
    }
  }
  drawEffects();
  for(const p of pieces)sprite(p);
  for(const o of objects){
    if(!shown(o)||o.friend||o.name==='bomb')continue;
    if(sparks.some(star=>insideBlast(star,o))){
      ctx.beginPath();ctx.arc(o.x,o.y,o.r*1.08,0,Math.PI*2);
      ctx.lineWidth=3;ctx.strokeStyle='#ffdc49';ctx.stroke();
    }
    sprite(o);
  }
  for(const o of objects)if(shown(o)&&(o.friend||o.name==='bomb'))sprite(o);
  if(mode==='lesson')drawLesson();
  ctx.lineCap='round';ctx.shadowColor='#ffaf23';ctx.shadowBlur=15;
  for(const t of trails){
    ctx.lineWidth= Math.max(.1,10*(1-(now-t.born)/.17));
    ctx.beginPath();ctx.moveTo(t.ax,t.ay);ctx.lineTo(t.bx,t.by);
    ctx.strokeStyle='#fffdd8';ctx.stroke();
  }
  ctx.shadowBlur=0;
  for(const l of labels){
    const age=now-l.born;
    ctx.globalAlpha=Math.min(1,(.7-age)*4);
    caption(l.text,bound(l.x,68,width-68),Math.max(height*.15,l.y-age*110),bound(radius*.55,23,45),l.color);
  }
  ctx.restore();
}
function frame(stamp){
  const dt=Math.max(0,Math.min(.1,(stamp-last)/1000));
  last=stamp;
  if(['intro','lesson','ready','play','resolve'].includes(mode)){
    update(dt);draw();
  }
  requestAnimationFrame(frame);
}
layout();
Promise.all([...loading,document.fonts.load('bold 26px Pangolin')]).then(()=>{
  home();
  if(test)selectStage();
  requestAnimationFrame(frame);
}).catch(()=>{
  screen('menu');
  panel('Машик, режь!','Не загрузились картинки','Открой игру из распакованной папки.',[['Повторить',()=>location.reload(),'primary']]);
});



