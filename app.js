'use strict';
const $=s=>document.querySelector(s);
const preview=(location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname)) && new URLSearchParams(location.search).get('preview')==='1';
const saveId='malysh-26-'+(preview?'test':'play');
function cleanProgress(value){
 const v=value&&typeof value==='object'&&!Array.isArray(value)?value:{};
 const list=(name,test)=>[...new Set((Array.isArray(v[name])?v[name]:[]).filter(test))];
 const day=n=>Number.isInteger(n)&&n>=24&&n<=31;
 const opened=list('opened',day);
 const clean={...v,opened,keys:list('keys',day).filter(n=>!opened.includes(n)),
  level:Number.isInteger(v.level)?Math.max(0,Math.min(3,v.level)):0,sound:typeof v.sound==='boolean'?v.sound:true,
  badges:list('badges',v=>typeof v==='string'),prankEpisodes:list('prankEpisodes',n=>n===1||n===2||n===3),
  chaseBest:Number.isSafeInteger(v.chaseBest)&&v.chaseBest>=0?v.chaseBest:0};
 if(v.defenseBossVictoryPending!==true||v.level!==3)delete clean.defenseBossVictoryPending;
 return clean;
}
function readProgress(){try{return cleanProgress(JSON.parse(localStorage.getItem(saveId)||'{}'))}catch{return null}}
let state=readProgress()||cleanProgress();
let lastSound=state.sound,lastReset=state.reset24||'';
const dates=Array.from({length:8},(_,i)=>24+i);
const playableDates=[24,25,26,27,28,29,30];
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const modal=$('#modal'), box=$('#content');
let cleanup,toastTimer,speechTimer,ctx;
// A stale tab must not roll back a letter, badge or record earned in another tab.
// Only the explicit preview reset starts a new day-24 generation.
function syncProgress(){
 const local=cleanProgress(state), other=readProgress();
 if(other?.scheduleVersion===2 && local.scheduleVersion===2){
  const localReset=local.reset24||'', remoteReset=other.reset24||'';
  const recent=localReset===remoteReset?null:(localReset===lastReset?other:local);
  const merge=(a,b)=>[...new Set([...a,...b])];
  for(const key of ['opened','keys','badges','prankEpisodes']){
   const merged=merge(local[key],other[key]);
   local[key]=recent&&(key==='opened'||key==='keys')?merged.filter(n=>n!==24||recent[key].includes(24)):merged;
  }
  local.keys=local.keys.filter(n=>!local.opened.includes(n));
  local.level=recent?recent.level:Math.max(local.level,other.level);
  if(recent)local.reset24=recent.reset24;
  local.chaseBest=Math.max(local.chaseBest,other.chaseBest);
  if(local.sound===lastSound)local.sound=other.sound;
  if((recent?recent.defenseBossVictoryPending:local.defenseBossVictoryPending||other.defenseBossVictoryPending)&&
    !local.opened.includes(24)&&!local.keys.includes(24))local.defenseBossVictoryPending=true;
  else delete local.defenseBossVictoryPending;
 }
 state=local;
 lastSound=state.sound;lastReset=state.reset24||'';
 // If two documents wrote before hearing one another, persist missing progress
 // once on the storage event. Compare membership, not array order, to avoid echoes.
 return !!(other?.scheduleVersion===2 && local.scheduleVersion===2 && (
  ['opened','keys','badges','prankEpisodes'].some(k=>local[k].length!==other[k].length||local[k].some(x=>!other[k].includes(x)))||
  local.level!==other.level||local.chaseBest!==other.chaseBest||
  !!local.defenseBossVictoryPending!==!!other.defenseBossVictoryPending||
  (local.reset24||'')!==(other.reset24||'')));
}
function save(){
 syncProgress();
 try{localStorage.setItem(saveId,JSON.stringify(state))}
 catch{toast('Не удалось сохранить игру. Проверь доступ к памяти браузера.')}
}
window.addEventListener('storage',e=>{if(e.key===saveId&&e.newValue){if(syncProgress()){try{localStorage.setItem(saveId,JSON.stringify(state))}catch{}}render()}});
function resetDefensePreview(){
 if(!preview)return;
 state.reset24=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
 state.level=0;state.keys=state.keys.filter(d=>d!==24);state.opened=state.opened.filter(d=>d!==24);
 delete state.defenseBossVictoryPending;save();
}
function migrateCalendar(){
 if(state.scheduleVersion===2)return;
 const progress=new Set([...state.opened,...state.keys]);
 state.prankEpisodes=[1,2,3].filter((episode,index)=>progress.has([26,28,30][index]));
 state.opened=state.opened.filter(day=>day<26||day===26&&state.prankEpisodes.includes(1)&&state.prankEpisodes.includes(2));
 state.keys=state.keys.filter(day=>day<26);
 if(state.prankEpisodes.includes(1)&&state.prankEpisodes.includes(2)&&!state.opened.includes(26))state.keys.push(26);
 state.scheduleVersion=2;
 save();
}
migrateCalendar();
function toast(msg){
 const el=$('#notice');el.textContent=msg;el.hidden=false;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,3200);
}
function finishDefenseBossReward(){
 if(!state.defenseBossVictoryPending)return false;
 delete state.defenseBossVictoryPending;
 if(!state.opened.includes(24)&&!state.keys.includes(24))state.keys.push(24);
 save();return true;
}
finishDefenseBossReward();
function sound(hz=560,duration=.12,delay=0){
 if(!state.sound)return;
 try{
 ctx??=new (window.AudioContext||window.webkitAudioContext)();
 if(ctx.state==='suspended')ctx.resume();
 const t=ctx.currentTime+delay, osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.frequency.value=hz;gain.gain.setValueAtTime(.052,t);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
 osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+duration);
 }catch{}
}
function chime(){[523,659,784,1047].forEach((f,i)=>sound(f,.65,i*.12))}
function available(d){return preview||Date.now()>=+new Date(2026,11,d)}
function status(d){return state.opened.includes(d)?'open':state.keys.includes(d)?'earned':available(d)&&playableDates.includes(d)?'ready':'locked'}
function calendar(){
 return dates.map(d=>{
 const s=status(d);
 return '<button class="day '+s+'" data-day="'+d+'" aria-label="'+d+' декабря, '+({open:'письмо',earned:'есть ключик',ready:'играть',locked:'закрыто'})[s]+'">'+d+
 (s==='ready'?'':icon({open:'mail',earned:'key',locked:'lock'}[s]))+'</button>'
 }).join('')
}
function activeDay(){return preview?24:([...playableDates].reverse().find(d=>available(d))||24)}
function render(){
 $('#preview').hidden=!preview;
 $('#date').textContent=preview?'24 декабря':new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long'});
 $('#collection span').textContent=state.opened.length+'/8';
 $('#sound').innerHTML='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path fill="#ffb059" d="M4 12h5l8-7v22l-8-7H4Z"/><path d="'+(state.sound?'M21 11q5 5 0 10M24 7q9 9 0 18':'M21 12l8 8m0-8-8 8')+'"/></svg>';
 $('#sound').setAttribute('aria-pressed',String(state.sound));
 $('#days').innerHTML=calendar();
 $('#wall').innerHTML=calendar().replaceAll('button','span');
 $('#wall').setAttribute('aria-hidden','true');
 const day=activeDay(),s=status(day);
 $('#play').innerHTML=icon({open:'mail',earned:'key',ready:'gift',locked:'lock'}[s])+({open:'Письмо от Димы',earned:'Открыть окошко',ready:'Испытание дня',locked:'Начало 24 декабря'}[s]);
 $('#status').textContent=({open:'Письмо открыто',earned:'Ключик получен',ready:day+' декабря',locked:'Ждём первый ключик'}[s]);
}
function clearScreen(){cleanup?.();cleanup=null;modal.className=''}
function closeModal(){const wasOpen=modal.open;clearScreen();finishDefenseBossReward();modal.close();render();if(wasOpen)window.AdventMotion?.room()}
function show(content,cls=''){
 const wasOpen=modal.open;
 dialogue.forEach(clearTimeout);alternating=pets=0;
 stopDuet();
 stopLobbyVoice();
 clearScreen();modal.className=cls;box.innerHTML=content;
 if(!modal.open)modal.showModal();modal.scrollTop=0;window.AdventMotion?.enter(modal,box,cls,wasOpen);
}
function action(label,fn,cls='primary',parent=box){
 const b=document.createElement('button');b.className=cls;b.textContent=label;b.onclick=fn;parent.append(b);return b
}
function page(pic,title,msg){
 show('<div class="big">'+icon(pic)+'</div><h2 id="heading">'+title+'</h2><p>'+msg+'</p>')
}
function choose(day){
 sound();
 if(!available(day)){
 page('lock',day+' декабря','Маша, это окошко откроется '+day+' декабря 2026 года в полночь. А пока попробуй погладить Китти!');
 action('В комнату',closeModal);return
 }
 if(!playableDates.includes(day)){
 page('gift',day+' декабря','Сюрприз для этого дня ещё готовится.');
 action('В комнату',closeModal);return
 }
 if(state.opened.includes(day)){
 page('mail',day+' декабря','');const p=box.querySelector('p');p.className='note';p.textContent=letters[day];
 action('В комнату',closeModal);
 action('Сыграть ещё',()=>startDay(day),'soft');return
 }
 if(state.keys.includes(day)){
 page('key','Ключик от '+day+' декабря','За этим окошком тебя ждёт записка от Димы.');
 action('Повернуть ключик',()=>{
 if(!state.opened.includes(day))state.opened.push(day);state.keys=state.keys.filter(x=>x!==day);save();render();chime();choose(day)
 });return
 }
 startDay(day);
}
function levels(){
 show('<h2 id="heading"><b>Машик</b><em>против</em><b>долбаебов</b></h2><p>24 декабря · '+Math.min(state.level,3)+' из 3</p><div id="levels"></div>','titleScreen');
 ['Знакомство','Посложнее','Последний рубеж'].forEach((name,i)=>{
 const b=action((i<state.level?'✓ ':!preview&&i>state.level?'🔒 ':'')+(i+1)+'. '+name,()=>startLevel(i),i===state.level?'primary':'soft',$('#levels'));
 b.disabled=!preview&&i>state.level
 });
 if(preview)action('Диалог с Димой',()=>startLevel(2,{quickBoss:true}),'soft');
 if(preview&&state.level)action('Сбросить проверку',()=>{
 page('key','Начать проверку заново?','Сбросятся только результаты проверки 24 декабря.');
 action('Сбросить',()=>{resetDefensePreview();render();levels()});action('Отмена',levels,'soft')
 },'soft');
}
function startLevel(i,options={},introDone=false){
 if(introDone!==true&&window.AdventGameIntro?.open(i===2?'boss':'defense',{kicker:'24 декабря · уровень '+(i+1)+'/3',title:i===2?'Последний рубеж':'Машик против долбаебов'},()=>startLevel(i,options,true),levels))return;
 sound(420);
 show('<div id="field"></div>','playing');
 cleanup=playDefense($('#field'),i,(won,retrySnapshot)=>{
 if(!won){
 page('gift','Ещё попытка?','Уровень '+(i+1)+' можно повторить. Все прошлые победы на месте.');
  modal.classList.add('defense-loss');celebration(false);
  if(retrySnapshot)action('Повторить бой с Димой',()=>startLevel(2,{retryBoss:retrySnapshot}));
  else action('Попробовать ещё',()=>startLevel(i));action('К уровням',levels,'soft');return
 }
 state.level=Math.max(i+1,state.level);
 if(i===2){
  if(!finishDefenseBossReward()&&!state.opened.includes(24)&&!state.keys.includes(24))state.keys.push(24);
 }
 save();render();chime();
 if(i<2){
 page('gift','Уровень пройден!',i===0?'Первый шаг к ключику сделан. Дальше будет чуть сложнее.':'Остался последний уровень. Китти за тебя болеет!');
  modal.classList.add('defense-win');
 action('Уровень '+(i+2),()=>startLevel(i+1));action('В комнату',closeModal,'soft')
 }else{
 page('key',state.opened.includes(24)?'Снова победа!':'Ключик твой!',state.opened.includes(24)?'Ты прошла все три уровня.':'Теперь можно открыть окошко 24 декабря.');
  modal.classList.add('defense-win');
 action('К окошку',()=>choose(24));action('В комнату',closeModal,'soft')
 }
 celebration(true);
 },{...options,onBossVictory:()=>{
  state.level=Math.max(3,state.level);
  state.defenseBossVictoryPending=true;save();
 }})
}
const portrait=$('#duet-portrait'),duetNotes=$('#duet-notes');
let duet=null,nextDuet=1,duetTimer;
let lobbyVoice=null;
function stopLobbyVoice(){
 lobbyVoice?.pause();
 lobbyVoice=null;
 clearTimeout(speechTimer);
 $('#speech').hidden=true;
}
function playLobbyVoice(file){
 stopDuet();
 stopLobbyVoice();
 const bubble=$('#speech');
 bubble.textContent='♪';
 bubble.hidden=false;
 if(!state.sound){speechTimer=setTimeout(stopLobbyVoice,900);return}
 const recording=new Audio('assets/'+file+'.wav');
 lobbyVoice=recording;
 const done=()=>{if(lobbyVoice===recording)stopLobbyVoice()};
 recording.onended=recording.onerror=done;
 recording.play().catch(done);
}
function stopDuet(){
 clearTimeout(duetTimer);
 const previous=duet;
 duet=null;
 previous?.pause();
 duetNotes.hidden=true;
 portrait.setAttribute('aria-pressed','false');
}
portrait.onclick=()=>{
 dialogue.forEach(clearTimeout);award('duet');
 if(portrait.getAttribute('aria-pressed')==='true'){stopDuet();return}
 stopLobbyVoice();
 portrait.setAttribute('aria-pressed','true');
 duetNotes.hidden=false;
 if(!state.sound){duetTimer=setTimeout(stopDuet,6000);return}
 const recording=new Audio('assets/duet-'+nextDuet+'.wav');
 duet=recording;
 recording.onended=recording.onerror=()=>{if(duet===recording)stopDuet()};
 recording.play().then(()=>{
  if(duet===recording)nextDuet=3-nextDuet;
 }).catch(()=>{if(duet===recording){stopDuet();toast('Не удалось включить дуэт')}});
};
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopDuet();stopLobbyVoice()}});
$('#sound').onclick=()=>{state.sound=!state.sound;if(!state.sound){stopDuet();stopLobbyVoice()}save();render();sound()};
$('#close').onclick=closeModal;modal.oncancel=e=>{e.preventDefault();closeModal()};
$('#play').onclick=()=>choose(activeDay());
$('#collection').onclick=()=>{
 show('<h2 id="heading">Твои окошки</h2><p>За каждое испытание ты получишь ключик от письма Димы.</p><div id="album">'+calendar()+'</div>');
 action('★ Малышковские достижения',trophies,'soft');
 action('Игры для купонов',()=>AdventLabUI.open(),'soft');
 if(state.level)action('Уровни 24 декабря',levels,'soft')
};
document.addEventListener('click',e=>{const b=e.target.closest('button[data-day]');if(b)choose(+b.dataset.day)});
for(const [id,count] of [['masha',5],['dima',2]]){
 let next=0;
 $('#'+id).onclick=()=>{const index=next++%count;playLobbyVoice(id+'-click-'+(index+1));react(id,index)};
}
const kittyLines=['Мур-р-р…',"Китти подставляет ушко.",'Ещё за щёчкой, пожалуйста!'];
let kittyLine=0;
$('#kitty').onclick=()=>{
 stopDuet();stopLobbyVoice();sound(880);
 const bubble=$('#speech');
 bubble.textContent=kittyLines[kittyLine++%kittyLines.length];bubble.hidden=false;
 speechTimer=setTimeout(stopLobbyVoice,2600);react('kitty');
};
for(let i=0;i<32;i++)$('#snow').insertAdjacentHTML('beforeend','<i style="left:'+Math.random()*100+'%;width:'+(1+Math.random()*2)+'px;aspect-ratio:1;animation-delay:-'+Math.random()*7+'s;animation-duration:'+(3+Math.random()*4)+'s"></i>');
[[24,7.6],[30,10.6],[40.6,9],[48,11],[59,10],[66,15],[63,28],[69,32],[60,47],[56,52],[88,47],[40,40]].forEach(([x,y],i)=>$('#glow').insertAdjacentHTML('beforeend','<i style="left:'+x+'%;top:'+y+'%;animation-delay:-'+i*.39+'s"></i>'));
let calendarTick;
function refreshClock(){
 clearTimeout(calendarTick);
 if(document.hidden||preview)return;
 render();
 const album=$('#album');if(album)album.innerHTML=calendar();
 const now=new Date(),midnight=new Date(now);midnight.setHours(24,0,0,0);
 calendarTick=setTimeout(refreshClock,Math.max(100,midnight-now+75));
}
document.addEventListener('visibilitychange',refreshClock);
render();refreshClock();
setInterval(()=>{if(!modal.open)render()},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!modal.open)render()});
if('serviceWorker' in navigator&&location.protocol!=='file:'&&!new URLSearchParams(location.search).has('editor'))navigator.serviceWorker.register('./sw.js').catch(()=>toast('Офлайн-режим недоступен'));




// Layers: start/end Hz, seconds, gain, delay, noise bandwidth (0 = pitched).
const cues={
 bounce:[[1550,180,.16,.28,0,1],[190,930,.23,.09,.04]],
 unravel:[[1640,820,.35,.052],[2200,400,.23,.23,.06,1],[1175,1175,.6,.046,.16]],
 restore:[[330,660,.28,.05],[440,880,.4,.06,.12]],
 swap:[[170,3100,.41,.25,0,1],[2700,190,.34,.32,.25,1]],
 episode:[[530,530,.17,.055],[796,796,.29,.06,.17]],
 friends:[[330,330,.52,.06],[494,494,.56,.05,.1],[660,660,.61,.05,.2]],
 filler:[[1700,220,.2,.17,0,1],[2100,180,.2,.18,.13,1],[160,73,.21,.08,.28]],
 purple:[[70,230,.86,.088],[75,245,.87,.065],[310,3800,.85,.27,.15,1]],
 wave:[[110,45,.4,.13],[2100,150,.25,.24,0,1],[150,44,.34,.12,.32]],
 shoot:[[640,2900,.16,.29,0,1],[310,840,.13,.033,.016]],
 toss:[[1900,380,.27,.25,0,1]],
 impact:[[255,68,.13,.12],[2600,620,.095,.35,0,1]],
 land:[[720,140,.18,.38,0,1],[265,74,.15,.1]],
 place:[[165,400,.14,.08],[1100,430,.1,.2,0,1]],
 remove:[[410,130,.14,.08]],
 bump:[[220,60,.19,.15],[1300,520,.08,.23,0,1]],
 windup:[[135,560,.55,.055]],
 slam:[[148,28,.39,.24],[970,65,.21,.33,0,1],[94,32,.31,.14,.08]],
 punch:[[164,42,.28,.18],[1800,230,.16,.44,0,1]],
 blast:[[138,36,.52,.19],[1900,96,.59,.56,0,1]],
 freeze:[[490,3900,.36,.25,0,1],[1245,1245,.41,.035,.04],[1865,1865,.42,.032,.12],[2489,2489,.43,.024,.17]],
 claw:[[4100,690,.12,.32,0,1],[3650,620,.14,.29,.055,1]],
 earn:[[490,1040,.11,.041],[1175,1175,.36,.026,.07],[1760,1760,.34,.02,.14]],
 rescue:[[280,1900,.37,.31,0,1],[587,587,.24,.064],[880,880,.33,.06,.12],[1175,1175,.44,.047,.22]],
 pop:[[360,810,.12,.065],[1100,310,.09,.16,0,1]],
 lost:[[330,155,.32,.07]],
 jump:[[270,770,.27,.065],[500,2600,.24,.26,0,1]],
 slide:[[2650,380,.43,.36,0,1]],
 star:[[1175,1175,.26,.055],[1760,1760,.21,.03,.046]],
 combo:[[880,880,.24,.055],[1175,1175,.3,.05,.075],[1480,1480,.43,.04,.15]]
};
const snackHits=[
 [[3900,1600,.065,.37,0,1],[3100,1200,.08,.25,.04,1]],
 [[450,970,.07,.07],[590,1130,.09,.06,.055],[840,1750,.12,.043,.09]],
 [[1500,330,.18,.41,0,1],[2300,420,.1,.26,.05,1]],
 [[430,110,.15,.41,0,1],[395,93,.12,.084,.035]],
 [[450,220,.13,.088],[320,520,.16,.056,.055]]
];
const cueTimes=new Map();
let noise;
function sfx(key,variant=0){
 if(!state.sound||!Object.hasOwn(cues,key)||!(window.AudioContext||window.webkitAudioContext))return;
 ctx??=new (window.AudioContext||window.webkitAudioContext)();
 if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 const now=ctx.currentTime;
 if(now<(cueTimes.get(key)||0))return;
 cueTimes.set(key,now+(key==='earn'?.42:.085));
 if(!noise){
  noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
  const a=noise.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=2*Math.random()-1;
 }
 const pitch=key==='star'?[1,1.26,1.5][variant%3]:['shoot','impact','claw','pop'].includes(key)?.94+Math.random()*.12:1;
 const layers=key==='impact'?[...cues.impact,...snackHits[variant]]:cues[key];
 for(const [from,to,len,level,delay=0,hiss] of layers){
  const t=now+delay,g=ctx.createGain(),src=hiss?ctx.createBufferSource():ctx.createOscillator();
  let node=src;
  if(hiss){
   src.buffer=noise;node=ctx.createBiquadFilter();node.type='bandpass';node.Q.value=.85;src.connect(node)
  }
  node.frequency.setValueAtTime(from*pitch,t);node.frequency.exponentialRampToValueAtTime(to*pitch,t+len);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+(key==='shoot'?len*.32:.005));
  g.gain.exponentialRampToValueAtTime(.0001,t+len);
  node.connect(g);g.connect(ctx.destination);src.start(t);src.stop(t+len)
 }
}
