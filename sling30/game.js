'use strict';
(()=>{
const $=id=>document.getElementById(id),stage=$('stage'),canvas=$('world'),ui=$('ui'),popup=$('popup');
const {levels,crew,chapters,pigs}=WinterTour,tiles=Object.keys(crew),scene=SnowScene(canvas);
const params=new URLSearchParams(location.search),advent=params.get('advent')==='30'&&parent!==window;
const origin=location.protocol==='file:'?'*':location.origin;
const key='malysh-26-sling30-'+(advent?(params.has('test')?'test':'play'):'demo');
const {min,max,abs,round}=Math;
const music=new Audio('bells.mp3');music.loop=true;music.volume=.36;
let ac,enabled=params.get('sound')!=='0',lastClack=0;
function enable(){
  if(!enabled||document.hidden)return;
  try{
    ac??=new (window.AudioContext||window.webkitAudioContext)();
    if(ac.state==='suspended')ac.resume().catch(()=>{});
    if(music.paused)music.play().catch(()=>{});
  }catch{}
}
function tone(a,b,sec=.15,vol=.09,type='sine',delay=0){
  if(!enabled||!ac)return;
  const t=ac.currentTime+delay,osc=ac.createOscillator(),gain=ac.createGain();
  osc.type=type;osc.frequency.setValueAtTime(a,t);osc.frequency.exponentialRampToValueAtTime(b,t+sec);
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.009);
  gain.gain.exponentialRampToValueAtTime(.0001,t+sec);
  osc.connect(gain);gain.connect(ac.destination);osc.start(t);osc.stop(t+sec+.01);
}
function fx(type,x,y,data){
  scene.emit(type,x,y,data);
  if(type==='shoot'){tone(190,860,.29,.12,'triangle');tone(102,61,.19)}
  if(type==='power')tone(520,1370,.26,.12,'triangle');
  if(type==='clang'){tone(192,354,.28,.044,'sawtooth');tone(384,505,.13,.04,'triangle',.07)}
  if(type==='attract'&&Math.random()<.19)tone(238,194,.25,.046,'triangle');
  if(type==='shield')tone(1210,258,.15,.14);
  if(type==='hop')tone(160,830,.26,.135,'triangle');
  if(type==='pillow')tone(195,68,.26,.1);
  if(type==='spark')tone(643,53,.33,.19,'triangle');
  if(type==='frost'||type==='unlock')tone(725,1980,.4,.11);
  if(type==='pop'&&data.tag==='pig'){tone(310,920,.13,.18);tone(740,196,.21,.085,'triangle',.095)}
  if(type==='thump'&&performance.now()-lastClack>55){
    lastClack=performance.now();tone(170,38,.22,.21,'triangle');tone(673,85,.09,.07,'square');
  }
  if(['gift','jam','pizza','roar'].includes(type)){tone(260,34,.35,.21,'triangle');tone(120,25,.45,.12)}
  if(['heart','bolt','ice','warp','spring'].includes(type))tone(1110,345,.45,.14);
}
function read(){
  try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}
}
const saved=read(),scores=Array(60).fill(0);
let resume=Number.isInteger(saved.last)&&levels[saved.last]?saved.last:0;
if(saved.mute===true)enabled=false;
function merge(s){
  for(let i=0;i<60;i++){
    const n=s?.scores?.[i];
    if(Number.isInteger(n)&&n>scores[i]&&n<=3)scores[i]=n;
  }
}
merge(saved);
function save(){
  merge(read());
  try{localStorage.setItem(key,JSON.stringify({scores,last:resume,mute:!enabled}))}
  catch{$('warn').textContent='Браузер не даёт сохранить уровни. Не закрывай игру.';$('warn').hidden=false}
}
const counts=()=>chapters.map((_,ch)=>scores.slice(ch*10,ch*10+10).filter(Boolean).length);
const progress=()=>counts().reduce((s,n)=>s+min(3,n),0);
const ready=()=>progress()===18,total=()=>scores.reduce((a,b)=>a+b,0);
function message(type){if(advent)parent.postMessage({type:'sling-'+type,day:30,counts:counts()},origin)}
function claim(){if(ready()&&advent)message('key');else map(chapter)}
function next(i){
  const c=Math.floor(i/10),n=counts();
  if(ready()||n[c]<3)for(let k=1;k<=10;k++){const j=c*10+(i+k)%10;if(!scores[j])return j}
  for(let k=1;k<=6;k++){
    const ch=(c+k)%6;
    if(ready()||n[ch]<3)for(let j=ch*10;j<ch*10+10;j++)if(!scores[j])return j;
  }
  return 0;
}
const glyphs={
 play:'M5 4Q5 1 8 3L21 11Q23 12 21 14L8 22Q5 23 5 20Z',
 map:'M2 2H11V11H2ZM13 2H22V11H13ZM2 13H11V22H2ZM13 13H22V22H13Z',
 back:'M10 2L1 12L10 22L13 19L8 14H23V10H8L13 5Z',
 x:'M3 6L6 3L12 9L18 3L21 6L15 12L21 18L18 21L12 15L6 21L3 18L9 12Z',
 retry:'M5 5A10 10 0 1 1 2 14H6A6 6 0 1 0 8 8L12 11H2V1Z',
 prev:'M16 1L5 12L16 23L20 19L13 12L20 5Z',
 next:'M8 1L19 12L8 23L4 19L11 12L4 5Z',
 audio:'M2 8H7L13 3V21L7 16H2ZM15 9L17 7Q22 12 17 17L15 15Q18 12 15 9ZM18 5L20 3Q28 12 20 21L18 19Q25 12 18 5Z',
 mute:'M2 8H7L13 3V21L7 16H2ZM14 10L16 8L19 11L22 8L24 10L21 13L24 16L22 18L19 15L16 18L14 16L17 13Z',
 key:'M13 13A7 7 0 1 0 11 10L1 20V23H6V20H9V17H11ZM19 5A2 2 0 1 1 15 5A2 2 0 1 1 19 5',
 turn:'M2 3H10L7 6A9 9 0 0 0 4 14H1Q0 8 5 4ZM22 21H14L17 18A9 9 0 0 0 20 10H23Q24 16 19 20ZM12 3L21 12L12 21L3 12ZM12 6L6 12L12 18L18 12Z'
};
const svg=n=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path fill-rule="evenodd" d="'+glyphs[n]+'"/></svg>';
const btn=(a,html,style='',label='')=>'<button data-do="'+a+'" class="'+style+'" '+(label?'aria-label="'+label+'"':'')+'>'+html+'</button>';
const icon=(a,g,label)=>btn(a,svg(g),'round',label);
const face=n=>'<span aria-hidden="true" class="face" style="background-position:'+((n%5)*25)+'% '+(Math.floor(n/5)*100/3)+'%"></span>';
const star=n=>'<span class="stars">'+[1,2,3].map(i=>i<=n?'<b>★</b>':'<i>★</i>').join('')+'</span>';
const spacer='<div class="spacer"></div>';
const sound=()=>icon('sound',enabled?'audio':'mute',enabled?'Выключить звук':'Включить звук');
const meter=()=>btn('key',svg('key')+(ready()?(advent?'Ключик':'Ключ твой!'):progress()+' / 18'),'key'+(ready()?' done':''));
const hint=()=>ready()?'Пройдено '+scores.filter(Boolean).length+' из 60. '+(total()===180?'Все звёзды твои, Машик!':'Можно собрать все 180 звёзд!'):'Для ключика пройди по 3 любых уровня в каждой главе';
let mode='home',chapter=0,id=0,level,sim,drag=null,finger=null,last=0,acc=0,endDelay=0,tipTimer=0,manualTurn=false;
function stopDrag(){drag=finger=null}
function screen(name,ch){
  stopDrag();popup.hidden=true;popup.innerHTML='';mode=name;chapter=ch;
  ui.className=name;ui.innerHTML='';scene.clear();acc=endDelay=0;
  canvas.style.cursor=name==='game'?'grab':'default';
}
function home(){
  screen('home',0);
  ui.innerHTML='<div class="top">'+(advent?icon('exit','back','В адвент'):'')+'<span class="chip"><b class="gold">★</b>'+total()+' / 180</span>'+spacer+meter()+sound()+'</div>'+
    '<img class="logo" alt="Разъеби хуесосов" src="title.webp" draggable="false">'+
    '<div class="actions">'+btn('play',svg('play')+(total()===0?'Играть':scores.every(Boolean)?'Ещё раз':'Продолжить'),'start red')+
    '<div class="row">'+btn('levels',svg('map')+'Уровни')+btn('help','Команда','teal')+'</div></div>'+
    '<div class="subtitle">'+hint()+'</div>';
}
function map(ch){
  screen('map',(ch+6)%6);
  const completed=counts();
  ui.innerHTML='<div class="top">'+icon('home','back','На главную')+'<span class="chip"><b class="gold">★</b>'+total()+'</span>'+spacer+meter()+sound()+'</div>'+
    '<div class="book"><h1>'+chapters[chapter]+'</h1><div class="nav">'+icon('prev','prev','Предыдущая глава')+
    '<div class="grid">'+levels.slice(chapter*10,chapter*10+10).map((l,k)=>{
      const i=chapter*10+k;
      const mark=l.debut!=null?face(10+l.debut):k===9?'<span class="bossMark">♛</span>':'';
      return btn('go'+i,(i+1)+star(scores[i])+mark,'level '+(scores[i]?'won':i===resume?'hot':''),'Уровень '+(i+1)+' · '+l.name+' · '+scores[i]+' из 3');
    }).join('')+'</div>'+icon('next','next','Следующая глава')+'</div><div class="row mapTools">'+
    chapters.map((name,i)=>btn('ch'+i,(i+1)+(completed[i]>=3?'✓':''),i===chapter?'red':completed[i]>=3?'teal':'',name+' · '+completed[i]+' из 10')).join('')+'</div></div>'+
    '<div class="subtitle">'+(ready()?hint():'Глава '+(chapter+1)+' из 6   ·   '+(completed[chapter]>=3?'Зачтена! Выбери другую главу':'Для ключика — '+completed[chapter]+' из 3 побед'))+'</div>';
}
function start(i){
  screen('game',Math.floor(i/10));id=i;level=levels[i];sim=SnowFort.create(level,fx);
  if(!scores[i]){resume=i;save()}
  ui.innerHTML='<div class="top">'+icon('levels','map','Уровни')+icon('retry','retry','Заново')+
    '<button class="chip" id="counter" data-do="pigs" title="Свиньи на уровне"></button>'+spacer+'<div class="infoTitle">'+(i+1)+'. '+level.name+'<small>★★★ за '+level.par+' '+(level.par===1?'выстрел':'выстрела')+'</small></div>'+spacer+
    btn('help','?','round','Как играть')+icon('turn','turn','Повернуть поле')+sound()+'</div>'+
    '<div class="foot"></div><div class="tip" hidden></div>';
  showTurn();hud();counter();
  if(scores[i])return;
  const boss=sim.cast.find(p=>p.king);
  const who=level.debut??boss?.face;
  if(who!=null){
    const text=({0:'Тяни влево и вниз. Отпусти и нажми в полёте, чтобы разогнаться!',
      1:'Слева пчела! Жми, когда Китти будет над Булатом.',
      20:'Взорви подарок, чтобы снять защиту Светы.',
      40:'Ранис прыгает один раз. Тебя подбросит батут.',
      50:'Лера переводит урон по нити. Обойди стену через синий портал.'})[i]||pigs[who].tip;
    showTip(text,12,who,boss,boss?pigs[who].miss:pigs[who].line);
  }else if(i===2)showTip('Жми в полёте, чтобы выпустить сразу три поцелуя!',8);
  else if(i===4)showTip('Нажми на счётчик свинок, чтобы узнать их хитрости.',8);
  else if(i===22)showTip('Красные подарки взрываются. Попробуй устроить цепную реакцию!',8);
  else if(i===31)showTip('Прицелься на уровне свинок и нажми в полёте, чтобы сдуть весь ряд.',8);
}
function showTip(text,seconds,who,boss,quote){
  const tip=ui.querySelector('.tip');
  tip.classList.toggle('introPig',who!=null);
  if(who==null)tip.textContent=text;
  else tip.innerHTML=face(10+who)+'<span><strong>'+(boss?'Босс · ':'')+(text?pigs[who].name:pigs[who].short)+'</strong>'+
    (quote?'<em>«'+quote+'»</em>':'')+text+'</span>';
  tip.hidden=false;tipTimer=seconds;
}
function counter(){
  const remaining=sim.cast.filter(p=>!p.gone);
  const focus=remaining.find(p=>p.king||p.face===level.debut)||remaining[0]||sim.cast[0];
  $('counter').innerHTML=face(10+focus.face)+remaining.length+' / '+sim.total;
  $('counter').setAttribute('aria-label','Свиньи на уровне. Осталось '+remaining.length+' из '+sim.total);
}
function hud(){
  const moving=sim.active,kind=level.team[sim.shot-(moving?1:0)],data=crew[kind];
  const rest=level.team.slice(sim.shot+(moving?0:1));
  const live=sim.canUse();
  ui.querySelector('.foot').innerHTML='<div class="ability '+(live?'live':'')+'">'+face(tiles.indexOf(kind))+
    '<span><strong>'+(live?'Жми сейчас!':data[0])+' · '+data[1]+'</strong>'+data[2]+'</span></div>'+
    '<div class="supply">'+(rest?'<small>Дальше</small>'+[...rest].map(t=>face(tiles.indexOf(t))).join(''):'Последний выстрел')+'</div>';
}
const roster=()=>mode==='game'?[...new Set(level.cast)]:pigs.map((_,i)=>i);
function profile(f){
  const all=roster(),i=all.indexOf(f),pig=pigs[f];
  if(i<0)return;
  const change=d=>'who'+all[(i+d+all.length)%all.length];
  popup.innerHTML='<section class="panel manual profile">'+
    '<div class="pager">'+btn('pigs',svg('map')+'Свинки','compact')+'<span>Досье '+(i+1)+' из '+all.length+'</span>'+icon('dismiss','x','Закрыть')+'</div>'+
    '<div class="profileBody"><div class="medallion">'+face(10+f)+'</div><div class="bio">'+
    '<h2>'+pig.name+'</h2><p class="says">«'+pig.line+'»</p>'+
    '<strong>'+pig.power+'</strong><p>'+pig.tip+'</p></div></div>'+
    '<div class="flip">'+icon(change(-1),'prev','Предыдущая свинка')+
    btn('quote','Ещё реплика','teal')+icon(change(1),'next','Следующая свинка')+'</div></section>';
  const quote=popup.querySelector('.says');
  popup.querySelector('[data-do="quote"]').onclick=()=>{
    quote.textContent=quote.textContent==='«'+pig.line+'»'?'«'+pig.miss+'»':'«'+pig.line+'»';
  };
}
function help(rivals=false){
  stopDrag();popup.hidden=false;
  const tabs='<div class="rosterTabs">'+btn('help','Команда Маши',rivals?'':'teal')+btn('pigs','Свинки',rivals?'red':'')+'</div>';
  const header='<section class="panel manual">'+icon('dismiss','x','Закрыть')+tabs;
  if(rivals){
    const field=mode==='game',all=roster();
    popup.innerHTML=header+'<p class="hint">'+(field?'Уровень '+(id+1)+' · ':'')+'Нажми на свинку, чтобы открыть досье</p>'+
      '<div class="list pigList '+(all.length<=4?'short':'')+'">'+all.map(f=>{
        const alive=field?sim.cast.filter(p=>p.face===f&&!p.gone):null;
        const name=pigs[f].name+(field?(alive.length?' ×'+alive.length:' ✓'):'');
        return btn('who'+f,face(10+f)+'<span><strong>'+(alive?.some(p=>p.king)?'♛ ':'')+name+'</strong>'+
          (field?pigs[f].tip:pigs[f].power)+'</span>'+svg('next'),'profileRow'+(field&&!alive.length?' cleared':''));
      }).join('')+'</div><p class="hint">'+(field?'Корона делает свинку крупнее и крепче.':'На карте портрет отмечает первое появление свинки, корона — босса.')+'</p></section>';
    return;
  }
  popup.innerHTML=header+
    '<p>Сбей всех свинок. Потяни влево и вниз из любой точки поля, затем отпусти. Коснись экрана в полёте, чтобы применить силу один раз.</p>'+
    '<div class="list">'+tiles.map((n,i)=>'<div>'+face(i)+'<span><strong>'+crew[n][0]+'</strong> · '+crew[n][2]+'</span></div>').join('')+'</div>'+
    '<p class="hint">Подарок взрывается, батут подкидывает, а голубой портал ведёт в розовый. Тёмные стены не сломать.</p></section>';
}
let wonKey=false,earnedStars=0,justFinished=false,beforeShot=0;
function finishShot(){
  if(!sim.left()){
    ui.querySelector('.foot').innerHTML='';
    counter();
    earnedStars=max(1,min(3,3+level.par-sim.shot));
    const was=ready(),done=scores.every(Boolean);
    scores[id]=max(scores[id],earnedStars);
    resume=next(id);save();wonKey=!was&&ready();justFinished=!done&&scores.every(Boolean);
    if(ready())message('finished');
    if(wonKey||justFinished)for(let k=0;k<6;k++)scene.emit(k%2?'heart':'gift',150+k*160,140+(k%2)*120,155);
    endDelay=.7;
  }else if(sim.shot===level.team.length)endDelay=.55;
  else{
    hud();canvas.style.cursor='grab';
    if(sim.left()===sim.total&&id<3)showTip('Попробуй изменить наклон. Жёлтые точки показывают путь до удара.',4);
    else if(sim.left()===beforeShot){
      const survivors=sim.cast.filter(p=>!p.gone);
      const speaker=survivors.find(p=>p.king)||survivors[(id+sim.shot)%survivors.length];
      showTip('',5,speaker.face,speaker.king,pigs[speaker.face].miss);
    }
  }
}
function result(){
  const win=!sim.left(),n=sim.shot;
  popup.hidden=false;
  const headline=win?(wonKey?'Ключик твой!':justFinished?'Все 60, Машик!':earnedStars===3?['Разнесла!','Машик, ты огонь!','Минус крепость!','Вот это выстрел!'][id%4]:'Получилось!'):'Они ещё хрюкают!';
  const lastPig=sim.cast.find(p=>!p.gone&&p.king)||sim.cast.find(p=>!p.gone);
  const note=wonKey?'По три победы во всех главах! Остальные уровни останутся открыты.':justFinished?'Ни одной целой крепости. Дима и Китти в восторге!':win?'Выстрелов — '+n+'. Лучший результат — '+scores[id]+' из 3 ★.':pigs[lastPig.face].short+' — «'+pigs[lastPig.face].miss+'»';
  const onward=wonKey&&advent?btn('key',svg('key')+'Забрать ключ','red'):win&&!scores.every(Boolean)?btn('play','Дальше '+svg('play'),'red'):btn('retry','Ещё раз','red');
  popup.innerHTML='<section class="panel">'+(win?star(earnedStars):face(10+lastPig.face))+
    '<h2 class="large">'+headline+'</h2><p>'+note+'</p>'+
    (win?'<p class="hint">'+chapters[chapter]+' · '+counts()[chapter]+' из 10</p>':'')+
    '<div class="row winBtns">'+icon('levels','map','Уровни')+(win&&!scores.every(Boolean)?icon('retry','retry','Заново'):'')+onward+'</div></section>';
  if(win){[523,660,784,1046].forEach((a,i)=>tone(a,a*1.01,.31,.11,'sine',i*.102))}
  else tone(334,104,.45,.15,'triangle');
}
function showTurn(){
  const b=ui.querySelector('[data-do="turn"]');
  if(b)b.hidden=window.innerWidth>=window.innerHeight;
}
function resize(){
  if(window.innerWidth>=window.innerHeight)manualTurn=false;
  stage.classList.toggle('turn',manualTurn);showTurn();stopDrag();scene.resize();
}
window.addEventListener('resize',resize);
new ResizeObserver(()=>scene.resize()).observe(canvas);
stage.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||(!popup.hidden&&!popup.contains(b)))return;
  const a=b.dataset.do;
  if(a==='sound'){
    enabled=!enabled;save();
    if(!enabled){music.pause();ac?.suspend().catch(()=>{})}else enable();
    b.outerHTML=sound();return;
  }
  enable();tone(430,670,.102,.06);
  if(a==='help'||a==='pigs')help(a==='pigs');
  if(a.startsWith('who'))profile(+a.slice(3));
  if(a==='dismiss')popup.hidden=true;
  if(a==='key')ready()?claim():map(counts().findIndex(n=>n<3));
  if(a==='home')home();
  if(a==='exit')message('close');
  if(a==='turn'){manualTurn=!manualTurn;resize()}
  if(a==='play')start(resume);
  if(a==='levels')map(mode==='game'?chapter:Math.floor(resume/10));
  if(a==='next')map(chapter+1);
  if(a==='prev')map(chapter-1);
  if(a==='retry')start(id);
  if(a.startsWith('ch'))map(+a.slice(2));
  if(a.startsWith('go'))start(+a.slice(2));
});
function coords(e){return manualTurn?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY]}
function power(){if(sim.ability()){hud();counter()}}
canvas.addEventListener('pointerdown',e=>{
  if(mode!=='game'||endDelay||!popup.hidden||finger||e.button!==0)return;
  enable();
  if(sim.active){power();return}
  const [x,y]=coords(e);
  finger={x,y,pointer:e.pointerId};
  canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';
  ui.querySelector('.tip').hidden=true;
});
function pull(e){
  if(!finger||finger.pointer!==e.pointerId)return;
  const [x,y]=coords(e),len=min(190,max(79,min(canvas.clientWidth/5,canvas.clientHeight*.31)));
  drag=SnowFort.aim(finger.x-x,y-finger.y,len);
  if(finger.x-x<4)drag=null;
}
canvas.addEventListener('pointermove',pull);
canvas.addEventListener('pointercancel',stopDrag);
canvas.addEventListener('lostpointercapture',e=>{if(finger?.pointer===e.pointerId)stopDrag()});
canvas.addEventListener('pointerup',e=>{
  if(!finger||finger.pointer!==e.pointerId)return;
  pull(e);canvas.style.cursor='grab';
  if(drag&&drag.power>=.16){
    beforeShot=sim.left();
    sim.launch(drag.vx,drag.vy);hud();canvas.style.cursor='pointer';acc=0;
  }else showTip('Потяни палец влево и немного вниз, затем отпусти.',4);
  stopDrag();
});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('keydown',e=>{
  if(e.code==='Escape'&&!popup.hidden){e.preventDefault();if(popup.querySelector('.manual'))popup.hidden=true;else map(chapter)}
  if(mode!=='game'||!popup.hidden)return;
  if(e.code==='Space'){e.preventDefault();power()}
  if(e.code==='KeyR')start(id);
});
document.addEventListener('visibilitychange',()=>{
  last=0;stopDrag();
  if(document.hidden){music.pause();ac?.suspend().catch(()=>{})}else if(ac)enable();
});
window.addEventListener('storage',e=>{if(e.key===key){merge(read());if(mode==='map')map(chapter);if(mode==='home')home()}});
function frame(now){
  const dt=last?min(.06,(now-last)/1000):0;last=now;
  if(popup.hidden&&mode==='game'&&!document.hidden){
    if(tipTimer>0&&(tipTimer-=dt)<=0)ui.querySelector('.tip').hidden=true;
    if(endDelay>0){endDelay-=dt;if(endDelay<=0){endDelay=0;result()}}
    else if(sim.active){
      const live=sim.canUse(),count=sim.left();
      // Slow the flight briefly while a power can still be aimed.
      acc+=dt*(live?82:120);
      while(acc>=1&&sim.active){sim.tick();acc--}
      if(count!==sim.left())counter();
      if(!sim.active)finishShot();else if(live!==sim.canUse())hud();
    }
  }
  scene.draw(mode,chapter,sim,level,drag,popup.hidden?dt:0);
  requestAnimationFrame(frame);
}
home();requestAnimationFrame(frame);
})();



