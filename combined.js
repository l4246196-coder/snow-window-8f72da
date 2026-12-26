'use strict';
const dayGames={
  24:{title:'Машик против долбаебов',play:levels},
  25:{title:'Машик, беги!',play:chaseMenu},
  26:{title:'Как достать Димаса',play:pranksMenu},
  27:{title:'Это точно Димас?',play:playNight}
};
function startDay(day){dayGames[day]?.play()}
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
}


