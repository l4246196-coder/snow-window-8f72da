'use strict';
const dayGames={
  24:{title:'Машик против долбаебов',play:levels},
  25:{title:'Машик, беги!',play:chaseMenu},
  26:{title:'Как достать Димаса',play:pranksMenu},
  27:{title:'Это точно Димас?',play:playNight},
  28:{title:'Машик, режь!',play:playSlice28},
  29:{title:'Рыбка для Китти',play:playKittyFish},
  30:{title:'Разъеби хуесосов',play:playSling30}
};
const prankPassKey=saveId+'-prank-pass-20261226';
let prankPassed=false;
function needsPrankPass(){
  const now=Date.now();
  if(preview||prankPassed||now<new Date(2026,11,26)||now>=new Date(2026,11,27))return false;
  try{return localStorage.getItem(prankPassKey)!=='1'}catch{return true}
}
function startDay(day){
  if(Number(day)===26&&needsPrankPass())return askPrankPass();
  dayGames[day]?.play();
}
const slicePassKey=saveId+'-slice-pass-28';
let sliceUnlocked=false;
function askPrankPass(night=false,slice=false){
  show(`<form class="prank-pass">
    <div aria-hidden="true">🔐</div>
    <h2 id="heading">Задание от Димы</h2>
    <p>Машик, спроси у Димы, что нужно сделать, чтобы получить пароль ♥</p>
    <label for="prank-code">Пароль</label>
    <input id="prank-code" type="${night||slice?'password':'text'}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="64" required>
    <p role="status"></p>
    <button class="primary" type="submit">Открыть испытание</button>
  </form>`,'prank-lock');
  const form=box.querySelector('form');
  const input=form.querySelector('input');
  const feedback=form.querySelector('[role=status]');
  input.oninput=()=>{feedback.textContent='';input.removeAttribute('aria-invalid')};
  form.onsubmit=event=>{
    event.preventDefault();
    const word=input.value.trim().toLowerCase();
    if(slice?word!=='овощ':night?word!=='джунгур':needsPrankPass()&&word!=='пенис'){
      feedback.textContent='Пароль не подошёл. Попробуй ещё раз ♥';
      input.setAttribute('aria-invalid','true');
      input.select();
      return;
    }
    if(slice){
      sliceUnlocked=true;
      try{localStorage.setItem(slicePassKey,'1')}catch{}
      return playSlice28();
    }
    if(night){
      nightUnlocked=true;
      try{localStorage.setItem(nightPassKey,'1')}catch{}
      return playNight();
    }
    prankPassed=true;
    try{localStorage.setItem(prankPassKey,'1')}catch{}
    pranksMenu();
  };
  if(night||slice){input.focus();return}
  const timer=setTimeout(pranksMenu,Math.max(0,new Date(2026,11,27)-Date.now()));
  cleanup=()=>clearTimeout(timer);
  input.focus();
}
function grantDay(day){
  if(!state.opened.includes(day)&&!state.keys.includes(day)){
    state.keys.push(day);save();render();chime();
  }
}
function pranksMenu(){
  show('<h2 id="heading" class="prank-name">Как достать <span>Димаса</span></h2><p>26 декабря · Пройди оба эпизода, чтобы получить ключик.</p><div id="prank-episodes"></div>','titleScreen');
  const completed=state.prankEpisodes??=[];
  if(completed.includes(1)&&completed.includes(2))grantDay(26);
  const names=['Доброе утро, любэмчик!','Димас, хватит играть!'];
  names.forEach((name,index)=>{
    const episode=index+1;
    const unlocked=preview||episode===1||completed.includes(episode-1)||completed.includes(episode);
    const button=action((completed.includes(episode)?'✓ ':unlocked?'':'🔒 ')+episode+'. '+name,()=>playEpisode(episode),'soft',$('#prank-episodes'));
    button.disabled=!unlocked;
  });
  if(completed.includes(1)&&completed.includes(2))action('К окошку',()=>choose(26),'primary');
}
function playEpisode(episode,introDone=false){
 if(episode!==1&&episode!==2)return pranksMenu();
 if(introDone!==true&&window.AdventGameIntro?.open(['morning','evening'][episode-1],{kicker:'26 декабря · эпизод '+episode+'/2'},()=>playEpisode(episode,true),pranksMenu))return;
  show('<h2 id="heading" class="episode-heading">Как достать Димаса</h2><iframe title="Как достать Димаса" id="episode-frame" allow="autoplay"></iframe>','episode');
  const frame=$('#episode-frame');
  const receive=event=>{
    const data=event.data;
    const origin=location.protocol==='file:'?'null':location.origin;
    if(event.source!==frame.contentWindow||event.origin!==origin||data?.episode!==episode)return;
    if(data.type==='advent-episode-menu'){pranksMenu();return;}
    if(data.type!=='advent-complete'||data.report?.won!==true)return;
    const completed=state.prankEpisodes??=[];
    if(!completed.includes(episode)){completed.push(episode);save();}
    if(completed.includes(1)&&completed.includes(2)){grantDay(26);$('#close').title='Ключик получен! К эпизодам';}
  };
  window.addEventListener('message',receive);
  cleanup=()=>{
    window.removeEventListener('message',receive);
    frame.remove();
    $('#close').onclick=closeModal;
    $('#close').removeAttribute('title');
    $('#close').setAttribute('aria-label','В комнату');
  };
  $('#close').onclick=pranksMenu;
  $('#close').title='К эпизодам';
  $('#close').setAttribute('aria-label','К эпизодам');
  frame.src='morning/index.html?v=treats&episode='+episode+'&sound='+(state.sound?'1':'0');
}
function playSlice28(){
  if(!available(28))return choose(28);
  if(!preview&&!sliceUnlocked){
    try{sliceUnlocked=localStorage.getItem(slicePassKey)==='1'}catch{}
    if(!sliceUnlocked)return askPrankPass(false,true);
  }
  show('<h2 id="heading" class="episode-heading">Машик, режь!</h2><iframe title="Машик, режь!" id="episode-frame" allow="autoplay"></iframe>','episode');
  const frame=$('#episode-frame');
  const origin=location.protocol==='file:'?'null':location.origin;
  const receive=event=>{
    if(event.source!==frame.contentWindow||event.origin!==origin)return;
    const data=event.data;
    if(data?.type==='slice-close')return closeModal();
    if(data?.day!==28||data.stage!==7||!available(28))return;
    if(data.type==='slice-finished')grantDay(28);
    if(data.type==='slice-key'&&status(28)!=='ready')choose(28);
  };
  window.addEventListener('message',receive);
  cleanup=()=>{window.removeEventListener('message',receive);frame.remove()};
  frame.src='slice28/index.html?advent=28'+(preview?'&test=1':'')+'&sound='+(state.sound?'1':'0');
}
function playKittyFish(){
  if(!available(29))return choose(29);
  show('<h2 id="heading" class="episode-heading">Рыбка для Китти</h2><iframe title="Рыбка для Китти" id="episode-frame" allow="autoplay"></iframe>','episode');
  const frame=$('#episode-frame');
  const origin=location.protocol==='file:'?'null':location.origin;
  const receive=event=>{
    if(event.source!==frame.contentWindow||event.origin!==origin)return;
    const data=event.data;
    if(data?.type==='kittyfish-close')return closeModal();
    if(data?.type!=='kittyfish-key'||data.day!==29||!available(29))return;
    if(!Array.isArray(data.counts)||data.counts.length!==6||!data.counts.every(n=>Number.isInteger(n)&&n>=3&&n<=10))return;
    grantDay(29);
    choose(29);
  };
  window.addEventListener('message',receive);
  cleanup=()=>{
    window.removeEventListener('message',receive);
    frame.remove();
  };
  frame.src='kittyfish/index.html?advent=29'+(preview?'&test=1':'')+'&sound='+(state.sound?'1':'0');
}
function playSling30(){
  if(!available(30))return choose(30);
  show('<h2 id="heading" class="episode-heading">Разъеби хуесосов</h2><iframe title="Разъеби хуесосов" id="episode-frame" allow="autoplay"></iframe>','episode sling30');
  const frame=$('#episode-frame');
  const origin=location.protocol==='file:'?'null':location.origin;
  const receive=event=>{
    if(event.source!==frame.contentWindow||event.origin!==origin)return;
    const data=event.data;
    if(data?.day!==30)return;
    if(data.type==='sling-close')return closeModal();
    if(!['sling-key','sling-finished'].includes(data.type)||!available(30))return;
    if(!Array.isArray(data.counts)||data.counts.length!==6||!data.counts.every(n=>Number.isInteger(n)&&n>=3&&n<=10))return;
    grantDay(30);
    if(data.type==='sling-key')choose(30);
  };
  window.addEventListener('message',receive);
  cleanup=()=>{
    window.removeEventListener('message',receive);
    frame.remove();
  };
  frame.src='sling30/index.html?advent=30'+(preview?'&test=1':'')+'&sound='+(state.sound?'1':'0');
}
function allGames(){
  show('<h2 id="heading">Все испытания</h2><div id="all-games"></div>','lab-dialog');
  for(const [day,game] of Object.entries(dayGames)){
    action(day+' декабря · '+game.title,game.play,'soft',$('#all-games'));
  }
  action('Игры для купонов',()=>AdventLabUI.open(),'soft',$('#all-games'));
  action('Быстрый тест босса',()=>startLevel(2,{quickBoss:true}),'primary');
}
if(preview){
  const button=document.createElement('button');
  button.id='all-games-open';
  button.className='soft';
  button.textContent='Все игры';
  button.onclick=allGames;
  document.body.append(button);
  const editor=document.createElement('a');
  editor.id='text-editor-open';
  editor.className='soft';
  editor.textContent='Редактор текстов';
  editor.href='http://127.0.0.1:48726/editor/';
  editor.target='_blank';
  editor.rel='noopener';
  document.body.append(editor);
  if(new URLSearchParams(location.search).get('day')==='night')playNight();
  if(new URLSearchParams(location.search).get('day')==='slice28')playSlice28();
  if(new URLSearchParams(location.search).get('day')==='kittyfish')playKittyFish();
  if(new URLSearchParams(location.search).get('day')==='sling30')playSling30();
}


