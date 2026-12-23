(() => {
 'use strict';
 const items=[
  {id:'star',x:65.3,y:20.3,name:'Звезда на ёлке',clue:'Сияет на самой верхушке ёлочки.'},
  {id:'portrait',x:20.5,y:30.3,name:'Наш портрет',clue:'На нём мы вдвоём, и он висит на стене.'},
  {id:'pillow',x:9.5,y:52.0,name:'Подушка',clue:'На диване лежит подушка со снежинками.'},
  {id:'lantern',x:40.1,y:41.1,name:'Фонарик у окна',clue:'Маленькая звёздочка спряталась внутри фонарика.'},
  {id:'gift',x:72.4,y:87.4,name:'Подарок Димы',clue:'Коробка с красной лентой прямо у Димы.'},
  {id:'ball',x:54.1,y:89.5,name:'Шарик Китти',clue:'Красный ёлочный шарик укатился под лапку.'},
  {id:'cookies',x:44.3,y:60.5,name:'Печенье',clue:'На тарелочке между двумя чашками.'},
  {id:'candle',x:89.4,y:47.5,name:'Свечка на комоде',clue:'Звезда светится справа на комоде.'}
 ];
 const riddles={
  star:'В комнате три огонька похожи на звёзды. Выбери тот, что растёт выше веток.',
  portrait:'Тут есть вторая Маша и второй Дима. А вот второго Китти в рамку не взяли.',
  pillow:'Снег в комнате не растает: он вышит там, куда удобно положить голову.',
  lantern:'На полке у окна звёздочку видно сквозь стенки маленького домика.',
  gift:'Я ещё не знаю, что внутри. Но за красную ленточку уже хочется потянуть.',
  ball:'Меня вешают на ветку, а сегодня я игрушка для кошачьих лап.',
  cookies:'Нас приготовили к чаю. Ищем не чашку, а её хрустящих соседей.',
  candle:'Я согреваю дальний правый угол. Смотри на комод, не на окно.'
 };
 const short={
  star:'корона лесной красавицы',portrait:'мы вдвоём на стене',
  pillow:'снежинки на диване',lantern:'свет в домике у окна',
  gift:'секрет под лентой',ball:'круглая добыча Китти',
  cookies:'угощение между чашками',candle:'огонёк на комоде'
 };
 const levels=[
  {title:'Первый вечер',goal:'Найди 6 вещей за 50 секунд по прямым подсказкам.',count:6,time:50},
  {title:'Записки Китти',goal:'Разгадай 7 загадок о комнате за 48 секунд.',count:7,time:48},
  {title:'Парные следы',goal:'Пройди 4 пары подсказок слева направо за 54 секунды.',count:8,time:54},
  {title:'Клубок наоборот',goal:'Найди 8 вещей за 52 секунды. Читай каждую пару в направлении стрелки.',count:8,time:52}
 ];
 function shuffled(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 function start(host,api){
  if(api.signal?.aborted)return;
  const level=Math.max(1,Math.min(4,Number.parseInt(api.level,10)||1)),cfg=levels[level-1],num=cfg.count;
  const root=document.createElement('section');root.className='hunt-game';
  root.innerHTML='<div class="hunt-header"><output class="hunt-score">0 / 6</output><output class="hunt-clock" aria-label="Оставшееся время">50 с</output></div><p role="status" class="hunt-clue">Китти перепутал любимые вещи! Найди шесть предметов в комнате.</p><div class="hunt-stage"><img src="assets/room26.png" alt="Новогодняя комната с Машей, Димой и Китти"><div class="hunt-targets"></div><div class="hunt-cover"><p>Смотри на подсказку и тапай по предметам. За верный ответ — 10 очков, с подсказкой — 5. Можно играть без таймера.</p><button type="button" class="hunt-start">Начать · 50 секунд</button><button type="button" class="hunt-calm">Без таймера</button></div></div><p class="hunt-message" aria-live="polite"></p><div class="hunt-actions"><button type="button" class="hunt-hint" disabled>Подсказка</button><button type="button" class="hunt-pause" disabled>Пауза</button></div>';
  host.append(root);
  root.querySelector('.hunt-clue').textContent=cfg.title+' · '+cfg.goal;
  root.querySelector('.hunt-cover p').textContent=(level<3?'Нажимай на предмет, подходящий под описание. ':level===3?'На карточке две подсказки: найди левый предмет, затем правый. ':'Стрелка задаёт порядок в паре: → начни слева, ← начни справа. ')+'С подсказкой за предмет начисляется 5 очков вместо 10.';
  root.querySelector('.hunt-start').textContent='Начать · '+cfg.time+' секунд';
  root.querySelector('.hunt-score').textContent='0 / '+num;
  root.querySelector('.hunt-clock').textContent=cfg.time+' с';
  const q=s=>root.querySelector(s),clue=q('.hunt-clue'),message=q('.hunt-message'),clock=q('.hunt-clock'),scoreEl=q('.hunt-score'),cover=q('.hunt-cover'),hint=q('.hunt-hint'),pause=q('.hunt-pause');
  let chosen=shuffled(items).slice(0,num),index=0,score=0,remaining=cfg.time,active=false,timed=true,stopped=false,paused=false,assisted=false,last=0,frame=0;
  let buttons=new Map();
  function say(s){message.textContent=s}
  function clueText(){
   if(index>=num)return 'Все предметы найдены!';
   if(level===1)return chosen[index].clue;
   if(level===2)return riddles[chosen[index].id];
   const pair=index>>1,back=level===4&&pair%2===1,first=chosen[2*pair].id,second=chosen[2*pair+1].id;
   const left=back?second:first,right=back?first:second,step=index%2;
   return 'Пара '+(pair+1)+'/4 · '+(step+1)+'/2 · '+(step===Number(back)?'найди левый. ':'найди правый. ')+short[left]+(back?'  ←  ':'  →  ')+short[right];
  }
  function render(){const values=[[scoreEl,index+' / '+num],[clock,timed?Math.ceil(remaining)+' с':'Без таймера'],[clue,clueText()]];for(const [el,text] of values)if(el.textContent!==text)el.textContent=text}
  function end(won){if(stopped)return;stopped=true;active=false;cancelAnimationFrame(frame);api.finish({score,won,label:won?'Китти нашёл всё!':'Ещё чуть-чуть!',details:'Найдено: '+index+'/'+num+(timed?' · Осталось '+Math.ceil(remaining)+' с':' · Спокойный режим')})}
  function pick(id){
   if(!active||paused||stopped)return;
   const target=buttons.get(id);if(target.disabled)return;
   if(id!==chosen[index].id){
    assisted=true;target.classList.add('hunt-wrong');setTimeout(()=>target.classList.remove('hunt-wrong'),250);api.sound(210);say('Не совсем, попробуй ещё.');return
   }
   score+=assisted?5:10;assisted=false;target.classList.add('hunt-found');target.disabled=true;target.classList.remove('hunt-glowing');index++;api.sound(810);say('Нашлось! ♥');
   if(index===num){render();end(true)}else render()
  }
  q('.hunt-targets').inert=true;
  for(const item of items){
   const b=document.createElement('button');b.type='button';b.className='hunt-target';b.style.left=item.x+'%';b.style.top=item.y+'%';b.setAttribute('aria-label',item.name);b.title=item.name;b.onclick=()=>pick(item.id);buttons.set(item.id,b);q('.hunt-targets').append(b)
  }
  function tick(now){if(stopped||!active||paused||!timed||document.hidden)return;remaining=Math.max(0,remaining-Math.min(.25,(now-last)/1000));last=now;render();if(remaining<=0){end(false);return}frame=requestAnimationFrame(tick)}
  function begin(useTimer){if(active||stopped)return;active=true;timed=useTimer;cover.hidden=true;q('.hunt-targets').inert=false;hint.disabled=false;pause.disabled=false;last=performance.now();render();if(timed)frame=requestAnimationFrame(tick)}
  q('.hunt-start').onclick=()=>begin(true);q('.hunt-calm').onclick=()=>begin(false);
  hint.onclick=()=>{if(!active||paused)return;assisted=true;buttons.get(chosen[index].id).classList.add('hunt-glowing');say('Китти показывает на нужную вещь.')};
  function toggle(){if(!active)return;paused=!paused;pause.textContent=paused?'Продолжить':'Пауза';hint.disabled=paused;q('.hunt-targets').inert=paused;q('.hunt-targets').classList.toggle('hunt-muted',paused);say(paused?'Перерыв · таймер остановлен':'Продолжаем!');cancelAnimationFrame(frame);last=performance.now();if(timed&&!paused&&!document.hidden)frame=requestAnimationFrame(tick)}
  pause.onclick=toggle;
  const visibility=()=>{if(document.hidden&&active&&!paused)toggle();last=performance.now()};
  document.addEventListener('visibilitychange',visibility);
  function cleanup(){stopped=true;active=false;cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',visibility);root.remove()}
  api.signal?.addEventListener('abort',cleanup,{once:true});return cleanup
 }
 (window.ReleaseArcade??={}).hunt={title:'Ёлочные секреты',description:'Ищи вещи в нашей комнате: от первых находок до парных загадок.',icon:'🔎',levels:levels.map(({title,goal})=>({title,goal})),start};
})();
