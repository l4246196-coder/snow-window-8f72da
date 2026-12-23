'use strict';
let nightAssets;
function loadNight(){
  if(nightAssets)return nightAssets;
  const rooms=new Image(),stills=new Image();
  rooms.src='morning/art/night.webp';
  stills.src='assets/night-scenes.png';
  function load(file){
    return new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      tag.src=file;tag.onload=resolve;tag.onerror=reject;
      document.head.append(tag);
    });
  }
  nightAssets=Promise.all([rooms.decode(),stills.decode(),load('morning/actors.js'),load('morning/kitty.js')])
    .then(()=>MorningActors.ready).then(()=>({rooms,stills}))
    .catch(error=>{nightAssets=null;throw error});
  return nightAssets;
}

function playNight(introDone=false){
 if(introDone!==true&&window.AdventGameIntro?.open('night',{kicker:'27 декабря · приключение'},()=>playNight(true),closeModal))return;
  show(`<section id="nocturne" data-mode="loading">
    <div id="view"><canvas width="1230" height="692" aria-hidden="true"></canvas><div id="points"></div></div>
    <div class="night-top">
      <span id="night-time">27 декабря</span>
      <button id="night-sound" aria-label="Звук"></button>
      <button id="night-pause" aria-label="Пауза">Ⅱ</button>
    </div>
    <div id="story">
      <div id="night-caption"></div>
      <h2 id="heading">Зажигаем фонарик…</h2>
      <div id="night-text" aria-live="polite"></div>
      <div id="choices"></div>
    </div>
    <div id="night-break" hidden><h3>Пауза</h3></div>
  </section>`,'night');
  const root=$('#nocturne'),canvas=$('#view canvas'),points=$('#points');
  const choices=$('#choices'),clock=$('#night-time'),caption=$('#night-caption');
  const heading=$('#heading'),message=$('#night-text'),story=$('#story');
  const pause=$('#night-pause'),mute=$('#night-sound'),curtain=$('#night-break');
  const audio=nightScore();
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rooms=['Гостиная','Спальня','Кухня','Комната Димы'];
  const spots=[
    [[70,47,'Телевизор'],[90,75,'Подарок']],
    [[12,66,'Тумбочка'],[86,44,'Шкаф']],
    [[17,42,'Холодильник'],[66,61,'Стол']],
    [[51,46,'Монитор'],[28,56,'Наушники']]
  ];
  const evidence=[
    'В чёрном экране за моим плечом стоит Дима. Поднимаю руку. Он тоже.\nЯ опускаю. Он держит свою у моего затылка.',
    'В коробке пусто. На дне бумажка со следами кошачьих зубов.\n«Маш, Китти вскрыла упаковку. Перепрятал под плед. Д.»',
    'Диктофон всё ещё пишет. Мой кашель. Дима говорит «будь здорова».\nТри секунды спустя кто-то за дверью повторяет и кашель, и его голос.',
    'За дверцей — маленькое зеркало на шнурке. Провожу пальцем по стеклу.\nОтпечаток появляется с той стороны. Забираю зеркало.',
    'Под магнитом свежий чек. Мандарины, один килограмм.\nСнизу его каракулями дописано «минус один, я проверил».',
    'В сахарнице наш запасной ключ. На синей бирке знакомый почерк.\n«Машик, два оборота. Если заест — на себя».',
    'На записи из прихожей двое снимают ботинки. Ставлю на паузу.\nВ зеркале напротив обувницы наклонился только один.',
    'В наушниках кто-то дышит в такт со мной. Задерживаю дыхание.\nОн тоже. А потом тихо, моим голосом — «Ну и кто дольше?»'
  ];
  const questions=[
    ['Где мой подарок?','Китти уже разодрала угол. Пришлось сунуть под плед.','На верхней полке. Только не лезь, ладно?','Ты же под плед его положил?'],
    ['Что ты купил?','Кило мандаринов. Ну, сейчас чуть меньше.','Яблоки. Ты же сама просила зелёные.','Мандарины принёс?'],
    ['Как открыть замок?','Два раза крути. Я с этой стороны потяну.','На один оборот. Дальше ключ сломаешь.','Там два оборота, да?']
  ];
  const s={room:0,mode:'loading',time:0,age:0,speaker:null,real:Math.random()<.5?0:1,
    entry:.16,target:.38,light:.7,lightY:.5,danger:0,fright:0};
  let forgot=Math.floor(Math.random()*3);
  const found=new Set(),answers=new Map();
  let draw,frame,closed=false,paused=false,last=0,remaining=180,caught=0;
  let heardKitty=false;
  let reveal=0,words=[],finishAt=0,previousClock='',lastDanger=0;
  const button=(label,fn)=>action(label,fn,'night-btn',choices);
  const secondary=(label,fn)=>action(label,fn,'night-link',choices);
  function revealAll(){
    reveal=words.length;
    message.classList.add('complete');
  }
  function narrate(text,instant){
    message.classList.remove('complete');
    message.replaceChildren();
    words=[];reveal=0;finishAt=0;
    for(const line of text.split('\n')){
      if(!line)continue;
      const p=document.createElement('p');
      message.append(p);
      if(instant||calm){p.textContent=line;continue}
      for(const token of line.match(/\S+\s*/g)||[]){
        const span=document.createElement('span');
        span.textContent=token;
        p.append(span);
        words.push(span);
      }
    }
  }
  function scene(mode,title,text,label='',speaker=null){
    s.mode=mode;s.age=0;s.speaker=speaker;
    root.dataset.mode=mode;
    heading.textContent=title;caption.textContent=label;
    heading.hidden=!title;caption.hidden=!label;
    choices.replaceChildren();points.replaceChildren();
    const instant=['intro','notes','search','hide','door','ask','choice'].includes(mode);
    narrate(text,instant);
    story.scrollTop=0;modal.scrollTop=0;
    clock.textContent=mode==='warm'?'00:01':mode==='intro'?'27 декабря':
      ['phone','whisper','lost'].includes(mode)?'23:47':mode==='blackout'?'23:48':
      ['door','ask','talk','compare','mirror','choice'].includes(mode)?'23:59':'27 декабря';
    previousClock='';
    root.classList.remove('danger');
    if(!calm)story.animate([{opacity:.3,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:260});
  }
  function intro(){
    scene('intro','Это точно Димас?','Он знает моё имя.\nНе говори ему, как я тебя называю.','Глава IV   /   23:47');
    button('Начать расследование',phone);
    secondary('Спокойный финал',()=>end('skip'));
  }
  function phone(){
    audio.start();
    scene('phone','Дима ♥','Малыш, открой. Я на лестнице.\nЯ уже минуту слушаю под дверью, как я с тобой разговариваю.','Сообщение   ·   сейчас');
    audio.cue('sms');
    button('Обернуться',()=>{
      scene('whisper','Совсем рядом','Дима заглядывает мне через плечо. На экран приходит ещё одна строчка.\n«Сейчас он спросит, кто там».\n— Маш, кто там?','Гостиная   /   23:47');
      audio.cue('breath');
      button('Спрятать телефон',()=>blackout(false));
      button('Прочитать вслух',()=>blackout(true));
    });
  }
  function blackout(spoke){
    s.danger=spoke?5:0;
    scene('blackout','Свет погас',spoke?'Самое последнее слово мы произносим вдвоём. В темноте что-то тяжёлое сползает с дивана.':'Китти выпускает когти. В темноте слышно, как Дима идёт к двери. А рядом со мной диван всё ещё прогибается.','23:48');
    audio.cue('knock');
    button('Включить фонарик',()=>search('Веди луч пальцем. Нажимай на лупы, чтобы найти четыре улики. Заслышишь шаги рядом — прячься. Время идёт только при поиске и в укрытии. Улики можно читать спокойно.'));
  }
  function search(text){
    const whispers=['Телевизор выключен. Но я слышу, как переключаются каналы.','Под одеялом ещё тепло. Я здесь сегодня не спала.','Из двух кружек поднимается пар. Я достала только одну.','В темноте щёлкает мышка. Кресло пустое.'];
    scene('search',rooms[s.room],text||whispers[s.room],'Улики   '+found.size+' / 8   ·   Замечена   '+caught+' / 3');
    spots[s.room].forEach(([left,top,name],i)=>{
      const id=s.room*2+i;
      const marker=action(found.has(id)?'✓':'',()=>inspect(id,left,top,name),'trace',points);
      marker.classList.toggle('checked',found.has(id));
      marker.style.left=left+'%';marker.style.top=top+'%';
      marker.setAttribute('aria-label',name);marker.title=name;
    });
    button('‹ '+rooms[(s.room+3)%4],()=>move(-1));
    button(rooms[(s.room+1)%4]+' ›',()=>move(1));
    button('Спрятаться',hide).id='hide-now';
    button('Записи · '+found.size,()=>notes(()=>search()));
    if(found.size>=4)button('К двери',door).classList.add('wide');
  }
  function inspect(id,left,top,name){
    s.light=left/100;s.lightY=top/100;
    s.target=s.light+(s.light>.5?-.23:.23);
    if(!found.has(id)){found.add(id);s.danger=Math.min(12,s.danger+1)}
    scene('clue',name,evidence[id],rooms[s.room]+'   /   Улика '+found.size+' из 8');
    audio.cue(['glass','turn','breath','glass','turn','key','sms','breath'][id]);
    if([0,2,7].includes(id))s.fright=1.6;
    button('Продолжить поиск',()=>{
      if(found.size===2&&!heardKitty){
        heardKitty=true;
        s.danger=10;
        scene('lure','Кис-кис…','За спиной жалобно мяукает Китти. Потом ещё раз.\nЯ смотрю вниз. Китти стоит у моей ноги. Шерсть дыбом.','Голос за спиной');
        audio.cue('call');
        button('Спрятаться',hide);
        button('Позвать Китти',spotted);
        return;
      }
      if(found.size===4)audio.cue('knock');
      search(found.size>=4?'В дверь стучат. Можно идти к двери или проверить оставшиеся комнаты.':'Осмотри ещё '+(4-found.size)+' '+(found.size===3?'предмет.':'предмета.'));
    });
  }
  function spotted(){
    s.danger=0;caught++;
    if(caught>=3){end('caught');return}
    scene('caught','Он меня видел',caught===1?'В темноте кто-то поправил мне волосы. Я даже не слышала, как он подошёл.':'«В прошлый раз ты дышала тише». Ещё одна встреча, и он меня найдёт.','Замечена   '+caught+' / 3');
    audio.cue('caught');
    button('Бежать',()=>move(1));
  }
  function hide(){
    scene('hide','Тише…','Китти замирает у меня на коленях. Сквозь щель видно, как кто-то наклоняется.','Дождись тишины');
    audio.cue('breath');
    secondary('Выйти раньше',()=>search('Я выхожу. Он всё ещё где-то здесь.'));
  }
  function move(delta){
    s.room=(s.room+delta+4)%4;s.entry=delta>0?.13:.87;
    s.target=.42;s.light=.65;s.lightY=.52;s.danger+=.55;
    audio.cue('turn');search();
  }
  function notes(back){
    scene('notes','Записи Маши','',found.size+' / 8');
    if(!found.size)message.textContent='Пока пусто. Осмотри светящиеся метки в комнатах.';
    for(const id of found){
      const item=document.createElement('details');
      const name=document.createElement('summary');
      name.textContent=spots[Math.floor(id/2)][id%2][2];
      const p=document.createElement('p');p.textContent=evidence[id];
      item.append(name,p);message.append(item);
    }
    button('Вернуться',back);
  }
  function door(retry=false){
    s.room=0;
    scene('door','Два голоса',retry===true?'Снова два голоса. Теперь непонятно, кто где стоит. Мои записи остались при мне. На этот раз я спрошу иначе.':answers.size?'Китти смотрит то на одного, то на другого. Оба ждут моего решения.':'Оба босиком. На обоих одно и то же худи.\n— Малыш, отойди от него.\nВторой голос отстаёт на полслова.','Прихожая   /   Задай два вопроса');
    if(!answers.size)audio.cue('knock');
    questions.forEach(([question],i)=>button((answers.has(i)?'✓ ':'')+question,()=>ask(i)));
    if(answers.size>=2)button('Сделать выбор',chooseDima);
    secondary('Записи',()=>notes(door));
    secondary('Ещё поискать',()=>search());
  }
  function ask(i){
    const [question,correct,wrong,hint]=questions[i];
    function hear(leak){
      if(!answers.has(i)){
        const pair=[0,1].map(side=>side===s.real?(forgot===i?'Маш, прости. Я сейчас даже не помню, как поднялся по лестнице.':correct):leak?correct:wrong);
        answers.set(i,pair);
      }
      const pair=answers.get(i);
      scene('talk','У дивана','«'+pair[0]+'»',question,0);
      button('Послушать второго',()=>{
        scene('talk','У двери','«'+pair[1]+'»',question,1);
        if(pair[0]===pair[1])audio.cue('breath');
        button('Сравнить ответы',()=>{
          scene('compare',question,'У дивана — «'+pair[0]+'»\nУ двери — «'+pair[1]+'»',pair[0]===pair[1]?'Даже паузы совпали':'Показания');
          button('Другой вопрос',door);
          secondary('Свериться с записями',()=>notes(door));
        });
      });
    }
    if(answers.has(i)){hear(false);return}
    scene('ask',question,'Они слушают каждое слово. Если подскажу, один из них сможет просто повторить ответ.','Маша');
    button('Спросить и молчать',()=>hear(false));
    button(hint,()=>hear(true));
  }
  function chooseDima(){
    scene('choice','Кому поверить?','Я прячу руку за спину и дважды сжимаю кулак. Наш знак.\nОба сжимают кулак в ответ.','Прихожая');
    if(found.has(6)&&found.has(3))button('Повернуть зеркало',()=>{
      scene('mirror','В отражении','На стекле проступает моё лицо. За мной только один Дима.\n'+(s.real===0?'Он у дивана.':'Он у двери.'),'Китти смотрит в стекло');
      audio.cue('glass');decision();
    });
    decision();
  }
  function decision(){
    button('Диме у дивана',()=>end(s.real===0?'win':'wrong'));
    button('Диме у двери',()=>end(s.real===1?'win':'wrong'));
    secondary('Ещё подумать',door);
  }
  function end(result){
    const won=result==='win'||result==='skip';
    audio.stop();audio.start();
    if(won){
      grantDay(27);
      scene('warm',result==='skip'?'Снова дома':'Я узнала тебя','Китти роняет зеркало. На миг в каждом осколке — чужая улыбка. Потом загорается ёлка.\nДима обнимает меня. «Маш, давай сегодня со светом спать?»','После полуночи');
      if(result!=='skip')audio.cue('glass');
      button('К окошку',()=>choose(27));
    }else{
      scene('lost',result==='wrong'?'Эхо':result==='time'?'Пробило полночь':'Он нашёл меня',result==='wrong'?'Я беру его за руку. Из зеркала настоящий Дима колотит по стеклу.\nМой телефон вибрирует. «Малыш, открой. Я на лестнице».':result==='time'?'Ровно в полночь фонарик гаснет. Я не успела добраться до двери. Из темноты отзываются сразу два голоса: «Маш, ты где?»':'Китти перестаёт дышать мне в ладонь. Я всё ещё чувствую тёплое дыхание. Теперь оно у самого уха.',result==='time'?'00:00   /   время вышло':'23:47   /   снова');
      if(result==='time')clock.textContent='00:00';
      audio.cue('caught');
      if(result==='wrong'){
        button('Вернуться к двери',()=>{
          // Retake the interview with the same evidence, not the same known answer button.
          s.real=Math.random()<.5?0:1;forgot=Math.floor(Math.random()*3);
          answers.clear();audio.stop();audio.start();door(true);
        });
        secondary('Пройти главу сначала',playNight);
      }else button('Попробовать снова',playNight);
      secondary('Спокойный финал',()=>end('skip'));
    }
    secondary('В комнату',closeModal);
  }
  function tick(dt){
    if(s.mode!=='search'&&s.mode!=='hide')return;
    remaining-=dt;
    if(remaining<=0){end('time');return}
    if(s.mode==='hide'){
      if(s.age>=3.5){s.danger=0;lastDanger=0;search('Шаги затихли. Китти осторожно выбирается первой.');return}
    }else{
      s.danger+=dt;
      if(s.danger>=14){spotted();return}
      root.classList.toggle('danger',s.danger>=9);
      if(lastDanger<9&&s.danger>=9)audio.cue('breath');
      lastDanger=s.danger;
    }
    const seconds=Math.ceil(remaining);
    const value=Math.floor(seconds/60)+'∶'+String(seconds%60).padStart(2,'0')+'  ·  '+(s.mode==='hide'?'В укрытии':s.danger>=9?'Шаги рядом!':s.danger>=5?'Шаги ближе':'Тихо');
    if(previousClock!==value){clock.textContent=value;previousClock=value}
  }
  function animate(now){
    if(closed||paused)return;
    const dt=Math.min(.1,(now-last)/1000);
    if(dt>=.03){
      last=now;s.time+=dt;s.age+=dt;s.fright=Math.max(0,s.fright-dt);
      tick(dt);
      if(reveal<words.length&&s.age>=finishAt){
        const word=words[reveal++];
        word.classList.add('said');
        finishAt=s.age+(/[.?!…»]$/.test(word.textContent.trim())?.31:.083);
        if(s.mode==='phone'&&reveal%3===0)audio.cue('key');
      }
      audio.update(s.mode,s.danger);
      draw(s,dt);
    }
    frame=requestAnimationFrame(animate);
  }
  function setPaused(value){
    if(closed||!value&&document.hidden)return;
    paused=value;
    pause.textContent=paused?'▶':'Ⅱ';
    pause.setAttribute('aria-label',paused?'Продолжить':'Пауза');
    curtain.hidden=!paused;
    story.inert=points.inert=paused;
    cancelAnimationFrame(frame);
    if(paused)audio.stop();
    else{
      audio.start();last=performance.now();
      if(draw)frame=requestAnimationFrame(animate);
    }
  }
  function visibility(){if(document.hidden)setPaused(true)}
  function key(event){
    if(event.code==='Space'&&!event.defaultPrevented&&!event.target.closest?.('button,summary,input,textarea,select,a')){
      event.preventDefault();
      if(!paused)revealAll();
    }
  }
  pause.onclick=()=>setPaused(!paused);
  action('Продолжить',()=>setPaused(false),'night-btn',curtain);
  action('В комнату',closeModal,'night-link',curtain);
  let displayedSound;
  function showSound(){
    displayedSound=state.sound;
    mute.textContent=state.sound?'♫':'×♪';
    mute.setAttribute('aria-pressed',String(state.sound));
  }
  mute.onclick=()=>{
    state.sound=!state.sound;save();render();showSound();
    if(state.sound&&!paused)audio.start();else audio.stop();
  };
  showSound();
  const sharedSound=e=>{
    if(e.key!==saveId||!e.newValue||closed||displayedSound===state.sound)return;
    showSound();
    if(state.sound&&!paused&&!document.hidden)audio.start();else audio.stop();
  };
  const park=()=>{if(!paused&&!closed)setPaused(true)};
  window.addEventListener('storage',sharedSound);window.addEventListener('pagehide',park);
  message.onclick=revealAll;
  canvas.onclick=revealAll;
  function aim(event){
    if(paused||s.mode!=='search')return;
    const rect=canvas.getBoundingClientRect();
    s.light=Math.min(.99,Math.max(.01,(event.clientX-rect.left)/rect.width));
    s.lightY=Math.min(.99,Math.max(.01,(event.clientY-rect.top)/rect.height));
  }
  canvas.onpointerdown=aim;
  canvas.onpointermove=aim;
  document.addEventListener('visibilitychange',visibility);
  document.addEventListener('keydown',key);
  if(document.hidden)setPaused(true);else audio.start();
  cleanup=()=>{
    closed=true;cancelAnimationFrame(frame);audio.stop();
    document.removeEventListener('visibilitychange',visibility);
    window.removeEventListener('storage',sharedSound);window.removeEventListener('pagehide',park);
    document.removeEventListener('keydown',key);
  };
  loadNight().then(({rooms,stills})=>{
    if(closed)return;
    draw=nightStage(canvas,rooms,stills,calm);
    intro();
    if(document.hidden)setPaused(true);
    else if(!paused){last=performance.now();frame=requestAnimationFrame(animate)}
  }).catch(()=>{
    if(closed)return;
    scene('error','Не удалось загрузить квартиру','Проверь подключение и попробуй снова.');
    button('Повторить',playNight);
  });
}
