'use strict';
let nightAssets;
function loadNight(){
  if(nightAssets)return nightAssets;
  const rooms=new Image(),stills=new Image(),home=new Image();
  rooms.src='morning/art/night.webp';
  stills.src='assets/night-faces.webp';
  home.src='assets/night-home.webp';
  function script(src){
    return new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      tag.src=src;tag.onload=resolve;tag.onerror=reject;document.head.append(tag);
    });
  }
  nightAssets=Promise.all([rooms.decode(),stills.decode(),home.decode(),
    window.MorningActors||script('morning/actors.js'),window.MorningKitty||script('morning/kitty.js')])
    .then(()=>nightCast()).then(()=>({rooms,stills,home}))
    .catch(error=>{nightAssets=null;throw error});
  return nightAssets;
}

const nightPassKey=saveId+'-night-pass-27';
let nightUnlocked=false;
function playNight(){
  if(!preview&&!nightUnlocked){
    try{nightUnlocked=localStorage.getItem(nightPassKey)==='1'}catch{}
    if(!nightUnlocked)return askPrankPass(true);
  }
  const storage=saveId+'-detective-v1';
  const chapters=['Ночной звонок','Кто вошёл в квартиру?','Чужие воспоминания','Он меня слышит','Пропавшие 17 минут','Последняя проверка'];
  const paths={
    book:'M5 3h14v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2m-2 16a2 2 0 0 1 2-2h14M8 8h7M8 12h4',
    cat:'M3 11 4 3l5 4h6l5-4 1 8c3 13-21 13-18 0ZM8 12v1m8-1v1m-5 3 1 1 1-1',
    sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
    off:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
    pause:'M8 5v14M16 5v14', arrow:'M4 12h16m-7-7 7 7-7 7',
    phone:'M5 3h4l2 5-3 2q2 5 6 6l2-3 5 2v4q0 3-5 2C8 19 4 15 3 7q-1-4 2-4Z',
    check:'M4 12l5 5L20 6',back:'M20 12H4m7-7-7 7 7 7',
    lens:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm0 6 5 6',
    replay:'M4 10a8 8 0 1 1 2 8M4 4v6h6',
    pin:'M5 3h14v18l-7-5-7 5z'
  };
  const svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
  show(`<section id="nocturne" data-mode="loading">
    <header><span id="n-chapter">27 декабря</span>
      <button id="n-book" aria-label="Журнал">${svg('book')}<span>Журнал</span></button>
      <button id="n-help" aria-label="Подсказка Китти">${svg('cat')}<span>Китти</span></button>
      <button id="n-sound" aria-label="Звук"></button>
      <button id="n-pause" aria-label="Пауза">${svg('pause')}</button>
    </header>
    <div id="n-stage"><canvas width="1230" height="692" aria-hidden="true"></canvas>
      <div id="n-stamp"></div><div id="n-points"></div></div>
    <div id="n-page"><article aria-live="polite"><div id="n-label"></div>
      <h2 id="heading">Зажигаем фонарик…</h2><div id="n-body"></div><div id="n-actions"></div>
      <div id="n-feedback" role="status"></div></article></div>
    <div id="n-layer" hidden><section role="dialog" aria-modal="true" aria-labelledby="n-sheet"></section></div>
    <div id="n-warning" hidden>Не удалось сохранить игру на устройстве</div>
  </section>`,'night');
  const root=$('#nocturne'), canvas=$('#n-stage canvas'), body=$('#n-body'), actions=$('#n-actions'),
    page=$('#n-page'), stamp=$('#n-stamp'), points=$('#n-points'), layer=$('#n-layer'), sheet=layer.firstElementChild,
    mute=$('#n-sound'), book=$('#n-book'), kitty=$('#n-help'), pause=$('#n-pause');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const audio=nightScore();
  let elapsed=0,age=0,last=0,raf,draw,drawHome,drawPhoto,drawCam,art='intro',closed=false,overlay='',music='intro';
  let started=false,hints=[],seenSound=state.sound,tapeTick,cueName,previousFocus;
  const stage={time:0,age:0,mode:'intro',danger:0,fright:0,entry:.39,target:.4,light:.63,lightY:.45,room:0};
  const fresh=()=>({chapter:1,step:'wake',log:[],seen:{},cam:'landing',minute:17,pins:[],board:[],
    order:[],answers:[],leaks:[],bait:0,finals:[],code:'',room:0});
  let s=fresh();
  try{
    const old=JSON.parse(localStorage.getItem(storage));
    if(old&&Array.isArray(old.log)&&Array.isArray(old.answers)&&old.seen&&typeof old.seen==='object')s={...s,...old};
  }catch{}
  function persist(){
    if(!started)return;
    try{localStorage.setItem(storage,JSON.stringify(s));$('#n-warning').hidden=true}
    catch{$('#n-warning').hidden=false}
  }
  function note(id,head,detail){
    if(s.seen[id])return;
    s.seen[id]=true;s.log.push([head,detail]);book.classList.add('n-new');persist();
  }
  function el(tag,text,cls='',to=body){
    const elem=document.createElement(tag);elem.className=cls;elem.textContent=text;to.append(elem);return elem;
  }
  const txt=(line,style='')=>el('p',line,style);
  function btn(label,fn,cls='n-option',target=actions,glyph){
    const b=action(label,fn,cls,target);
    if(glyph)b.insertAdjacentHTML('afterbegin',svg(glyph));
    return b;
  }
  const main=(label,fn)=>btn(label,fn,'n-main',actions,'arrow');
  const back=(label,fn)=>btn(label,fn,'n-back',actions,'back');
  const row=(cls='n-row',to=actions)=>el('div','',cls,to);
  function feedback(msg){
    const area=$('#n-feedback');area.textContent=msg;
    area.scrollIntoView({block:'nearest'});
  }
  function quote(id){
    const [where,,line]=nightLines[id];
    const block=el('div','','n-quote');el('b',where,'',block);el('span','«'+line+'»','',block);
    note(id,where,'«'+line+'»');
  }
  function hint(a,b){hints=[a,b]}
  function soundIcon(){seenSound=state.sound;mute.innerHTML=svg(state.sound?'sound':'off');mute.setAttribute('aria-pressed',String(state.sound))}
  function effect(k){cueName=k;if(k)audio.cue(k)}
  function scene(image,label,title,description,track){
    if(art!==image)age=0;
    art=image;music=track||image;
    root.dataset.art=image;root.dataset.mode=started?s.step:'title';
    $('#n-chapter').textContent=started?['I','II','III','IV','V','VI'][s.chapter-1]+'  /  VI   ·   '+chapters[s.chapter-1]:'27 декабря';
    $('#n-label').textContent=label;$('#heading').textContent=title;
    if(description)txt(description);
    if(draw)paint(0);
  }
  function paint(dt){
    if(art==='cam')drawCam(s.cam,s.minute,age);
    else if(art==='photo')drawPhoto(s.detail||'wide');
    else{
      Object.assign(stage,{mode:art,age,time:elapsed,room:s.room});
      if(['wake','objects','outside','snow'].includes(art))drawHome(stage,dt);
      else draw(stage,dt);
    }
  }
  function frame(now){
    if(closed||overlay||!draw)return;
    const dt=Math.min(.12,(now-last)/1000);
    if(dt>=.033){
      elapsed+=dt;age+=dt;last=now;
      if(tapeTick)tapeTick(dt);
      if(art!=='photo'&&(!reduced||art==='search'||art==='clue'))paint(dt);
      audio.update(music,s.chapter);
    }
    raf=requestAnimationFrame(frame);
  }
  function resume(){
    if(closed||document.hidden||overlay)return;
    if(started)audio.start();
    cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(frame);
  }
  function stop(){
    silence();cancelAnimationFrame(raf);audio.stop();
  }
  function dismiss(){
    overlay='';layer.hidden=true;page.inert=points.inert=root.firstElementChild.inert=false;
    previousFocus?.focus({preventScroll:true});resume();
  }
  function pop(type,title){
    if(!overlay)previousFocus=document.activeElement;
    stop();overlay=type;layer.hidden=false;sheet.replaceChildren();
    page.inert=points.inert=root.firstElementChild.inert=true;
    el('h3',title,'',sheet).id='n-sheet';
    const close=btn('×',dismiss,'n-x',sheet);close.setAttribute('aria-label','Закрыть панель');close.focus();
    sheet.scrollTop=0;
  }
  function restart(){
    pop('confirm','С начала ночи?');
    el('p','Сбросятся только улики и решения в детективе. Все ключи и письма останутся.','',sheet);
    btn('Вернуться',dismiss,'n-main',sheet);
    btn('Начать заново',()=>{s=fresh();dismiss();begin()},'n-option',sheet);
  }
  function breakGame(){
    pop('pause','Пауза');
    el('p',started?'Ход расследования сохраняется автоматически.':'Это точно Димас?','',sheet);
    btn('Продолжить',dismiss,'n-main',sheet);
    if(started||s.log.length)btn('Начать заново',restart,'n-option',sheet,'replay');
    btn('В комнату',closeModal,'n-back',sheet);
  }
  book.onclick=()=>{
    pop('journal','Журнал Маши');book.classList.remove('n-new');
    if(cueName)btn('Повторить звук сцены',()=>{dismiss();audio.cue(cueName)},'n-option',sheet,'replay');
    if(!s.log.length)el('p','Здесь я запишу всё, что замечу.','',sheet);
    if(s.log.length>=6){
      const filters=row('n-row n-filters',sheet);
      const speakers=new Set(Object.values(nightLines).map(line=>line[0]));
      ['Все','Улики','Реплики'].forEach((label,i)=>{
        const tab=btn(label,()=>{
          for(const b of filters.children){
            b.className=b===tab?'n-selected':'n-option';
            b.setAttribute('aria-pressed',String(b===tab));
          }
          for(const entry of sheet.querySelectorAll('.n-entry')){
            const spoken=speakers.has(entry.firstElementChild.textContent);
            entry.hidden=i===1?spoken:i===2?!spoken:false;
          }
        },i?'n-option':'n-selected',filters);
        tab.setAttribute('aria-pressed',String(i===0));
      });
    }
    for(const [name,info] of [...s.log].reverse()){
      const line=el('div','','n-entry',sheet);el('b',name,'',line);el('p',info,'',line);
    }
    btn('Вернуться',dismiss,'n-main',sheet);
  };
  kitty.onclick=()=>{
    pop('hint','Китти подсказывает');
    el('p',hints[0],'',sheet);
    if(hints[1])btn('Ещё подсказка',e=>{e.currentTarget.replaceWith(Object.assign(document.createElement('p'),{textContent:hints[1]}))},'n-option',sheet,'cat');
    btn('Понятно',dismiss,'n-main',sheet);
  };
  pause.onclick=breakGame;
  mute.onclick=()=>{
    silence();state.sound=!state.sound;save();render();soundIcon();
    if(state.sound&&started)audio.start();else audio.stop();
  };
  function park(){if(!overlay&&!closed)breakGame()}
  function visibility(){if(document.hidden)park()}
  function sharedSound(e){
    if(e.key!==saveId||seenSound===state.sound)return;
    silence();soundIcon();if(state.sound&&!overlay&&started)audio.start();else audio.stop();
  }
  function cancel(e){if(overlay){e.stopImmediatePropagation();e.preventDefault();dismiss()}}
  soundIcon();book.hidden=kitty.hidden=true;
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',park);window.addEventListener('storage',sharedSound);modal.addEventListener('cancel',cancel,true);
  cleanup=()=>{
    closed=true;stop();document.removeEventListener('visibilitychange',visibility);
    window.removeEventListener('pagehide',park);window.removeEventListener('storage',sharedSound);modal.removeEventListener('cancel',cancel,true);
  };
  function begin(){
    started=true;book.hidden=kitty.hidden=false;audio.start();
    if(!Object.hasOwn(scenes,s.step))s=fresh();
    go(s.step);
  }
  function go(step,chapter){
    if(chapter)s.chapter=chapter;
    s.step=step;persist();renderScene();
  }
  function renderScene(){
    silence();audio.stopTape();tapeTick=null;cueName=null;
    body.replaceChildren();actions.replaceChildren();points.replaceChildren();stamp.textContent='';$('#n-feedback').textContent='';
    hint('Торопиться не нужно. Если что-то забылось, загляни в журнал.');
    scenes[s.step]();page.scrollTop=0;
  }
  function question(options,correct,ok,wrong){
    options.forEach((text,i)=>btn(text,()=>i===correct?ok():feedback(wrong[i]||wrong)));
  }
  function title(){
    scene('wake','Психологический детектив','Это точно Димас?','В квартире гаснет свет. В темноте звонит твой телефон.');
    btn(s.log.length?'Продолжить расследование':'Взять телефон',begin,'n-main av-start',actions,'phone');
    if(s.log.length){
      txt('Глава '+s.chapter+'  ·  '+chapters[s.chapter-1],'n-small');
      btn('Начать заново',restart,'n-back',actions,'replay');
    }
  }
  const scenes={
    wake(){
      scene('wake','23:00   /   Гостиная','Пропущенный вызов','Просыпаюсь от вибрации. Рядом на диване ещё тепло. Китти выгнула спину и смотрит в коридор.','wake');
      effect('sms');
      const msg=el('div','','n-message');el('b','Димас ❤️','',msg);
      const text='Машик, я в подъезде, открой мне, пожалуйста. Я ключи забыл.';
      el('span',text,'',msg);note('sms','23:00 · Димас ❤️',text);
      main('Перезвонить Диме',()=>go('call'));
      hint('Звони знакомому контакту. Пока дверь лучше не открывать.');
    },
    call(){
      scene('intro','Вызов   /   Димас ❤️','Кто в ванной?','На том конце слышно, как гудит лифт. А совсем близко, за дверью ванной, кто-то перекрывает воду.','silent');
      quote('bath');effect('hiss');txt('Китти шипит. Прижимаю телефон к уху.');
      main('Слушать молча',()=>go('ear'));
      btn('«Дим, это ты?»',()=>{s.called=true;go('ear')});
    },
    ear(){
      scene('outside','Вызов   /   Димас ❤️','Говори тише',s.called?'В ванной тут же отвечают «Ну а кто ещё?». В трубке долго молчат.':'На лестнице хлопает дверь лифта. Дима на том конце наконец выдыхает.');
      if(!s.called)quote('silence');
      quote('listen');effect('breath');
      main('Проверить камеру подъезда',()=>go('live'));
    },
    live(){
      scene('cam','Домофон   /   Сейчас','Он и правда там','Дима поднимает глаза прямо на камеру. Я вижу его губы. Слова в трубке совпадают.');
      stamp.textContent='●  ПОДЪЕЗД    23:00';quote('cold');
      note('live','23:00 · Подъезд','Дима у двери с телефоном. Из ванной тоже слышен его голос.');
      main('Узнать, когда он вышел',()=>{s.cam='landing';s.minute=17;go('archive',2)});
    },
    archive, sensor, board, deduction, shoulder, rooms, inspect, photo, tape, echo, receipt, safe, chat, memory,
    interview, ask, answer, bait, trick, sequence, voices, compareVoice, route, test, knocks, proof, decision, warm, wrong, snow, secret
  };

  const stamps=['22:43 · Выход','22:46 · Кухня','Датчик двери','23:00 · Сообщение','22:46 · Звонок'];
  const times=m=>m===17?'23:00':'22:'+String(43+m);
  function range(max,value,label,change,step=1){
    const r=el('input','','n-slider');r.type='range';r.min=0;r.max=max;r.step=step;r.value=value;
    r.setAttribute('aria-label',label);r.oninput=()=>change(+r.value);return r;
  }
  function archive(){
    const missing=['exit','in','bell'].filter(k=>!s.seen[k]);
    const goal={exit:'Найди выход из квартиры',in:'Проверь кухню после выхода',bell:'Сверь время двух камер'};
    const pick=(cam,m)=>{
      s.cam=cam;s.minute=m;age=0;persist();renderScene();
    };
    scene('cam','Камеры   /   Архив',goal[missing[0]]||'Три кадра сохранены','','archive');
    const strip=row('n-row',body);
    for(const [k,v] of [['landing','Подъезд'],['kitchen','Кухня']])
      btn(v,()=>pick(k,s.minute),s.cam===k?'n-selected':'n-option',strip);
    const time=el('div','','n-dial');
    btn('−',()=>pick(s.cam,Math.max(0,s.minute-1)),'n-option',time).setAttribute('aria-label','На минуту раньше');
    const clock=el('b','','',time);
    btn('+',()=>pick(s.cam,Math.min(17,s.minute+1)),'n-option',time).setAttribute('aria-label','На минуту позже');
    const r=range(17,s.minute,'Минута записи',m=>{s.minute=m;age=0;update();paint(0);persist()});
    const marks=row('n-row n-marks',body);
    for(const n of [0,3,6,17])btn(times(n),()=>pick(s.cam,n),'n-back',marks);
    const caption=txt('','n-info');
    const pin=btn('',()=>{
      const k=key();
      if(!k)return feedback('Эта минута ничего не добавляет. Проверь начало записи и момент, когда мигнул свет.');
      if(k==='exit')note(k,stamps[0],'Дима с телефоном вышел на площадку. Дверь захлопнулась.');
      if(k==='in')note(k,stamps[1],'Дима нагнулся к Китти. В окне мигнул свет.');
      if(k==='bell'){audio.cue('ding');note(k,stamps[4],'На площадке Дима нажал звонок. Лампочка мигнула.');}
      if(s.seen.in&&s.seen.bell)note('sync','Сверка камер','Один регистратор. Свет мигнул на обоих кадрах в 22:46:03. Расхождение меньше секунды.');
      renderScene();
    },'n-main');
    function key(){return s.cam==='landing'?(s.minute===0?'exit':s.minute===3?'bell':''):s.minute===3?'in':''}
    function update(){
      clock.textContent=times(s.minute);r.setAttribute('aria-valuetext',clock.textContent);
      const hall=s.cam==='landing';
      stamp.textContent=(hall?'ПОДЪЕЗД':'КУХНЯ')+'    '+times(s.minute)+(s.minute===3?':03':'');
      caption.textContent=hall?(s.minute===0?'Дима выходит из квартиры. В руке телефон.':s.minute===3?'Дима жмёт на звонок. На миг гаснет свет.':'Дима всё ещё у двери. В квартиру никто не заходил.'):
        (s.minute===3?'Свет мигает. Дима наклоняется к Китти.':s.minute>3&&s.minute<=6?'Дима рядом с Китти. Когда он появился?':'На кухне никого.');
      pin.disabled=!!s.seen[key()];pin.textContent=pin.disabled?'В журнале':'Сохранить кадр  ·  '+(3-missing.length)+'/3';
      pin.insertAdjacentHTML('afterbegin',svg(pin.disabled?'check':'pin'));$('#n-feedback').textContent='';
    }
    update();
    if(!missing.length){
      pin.remove();
      txt('Обе камеры мигнули в 22:46:03. Время совпадает.','n-small');
      main(s.seen.sensor?'К доске расследования':'Проверить дверь',()=>go(s.seen.sensor?'board':'sensor'));
    }
    hint('Нужны выход и одно заметное событие, снятое с двух сторон. Под шкалой есть быстрые переходы.',
      'Сохрани подъезд в 22:43 и 22:46, затем кухню в 22:46. При смене камеры минута остаётся той же.');
  }
  function sensor(){
    scene('outside','Умный дом   /   Входная дверь','Мог ли он вернуться?','На двери мигает зелёная точка. Пробую ручку. Заперто.');
    const table=el('div','','n-slip');
    for(const str of ['22:43:09    Открыто','22:43:12    Закрыто','22:46:03    Звонок  × 1','23:00:00    Закрыто'])el('div',str,'',table);
    if(!s.seen.sensor){
      txt('А если при скачке напряжения датчик просто отключился?');
      main('Проверить питание и пропуски',()=>{note('sensor',stamps[2],'Единственная входная дверь закрыта с 22:43:12. Датчик на батарейке. Все 18 отметок на месте, сбоев нет.');renderScene()});
    }else{
      txt('Батарея 84%   ·   Связь 18/18 минут\nНи одного пропуска. Второго входа нет.','n-info');
      main('К доске расследования',()=>go('board'));
    }
    back('Посмотреть камеры',()=>go('archive'));
  }
  function board(){
    scene('intro','Доска расследования','Кто вошёл в квартиру?','Соедини три улики, которые покажут, мог ли вышедший вернуться на кухню. Касайся карточек по очереди.');
    const details=['Дима вышел на площадку','Дима рядом с Китти','После выхода не открывалась','«Я ключи забыл»','Одно нажатие снаружи'];
    const stack=row('n-stack');
    for(const n of [3,0,4,2,1]){
      const chosen=s.board.includes(n);
      const b=btn('',()=>{
        if(chosen)s.board=s.board.filter(i=>i!==n);
        else if(s.board.length<3)s.board.push(n);
        else return feedback('Коснись выбранной карточки ещё раз, чтобы снять её.');
        persist();renderScene();
      },chosen?'n-selected':'n-option',stack);
      el('i',chosen?String(s.board.indexOf(n)+1):'','',b);
      const t=el('span','','',b);el('b',stamps[n],'',t);el('span',details[n],'',t);b.setAttribute('aria-pressed',String(chosen));
    }
    main('Сопоставить  ·  '+s.board.length+'/3',()=>{
      if(s.board.some(i=>i>2))return feedback(s.board.includes(3)?'Сообщение мог отправить кто угодно. Есть ли запись, которую не надо принимать на веру?':'Звонок помогает сверить часы. Но он не показывает, открывалась ли дверь и кто был внутри.');
      go('deduction');
    }).disabled=s.board.length!==3;
    back('Перепроверить записи',()=>go('archive'));
    hint('Нужны два места и то, что их разделяет. Важнее путь, чем слова.','Отметь выход, датчик и кухню. Порядок не важен.');
  }
  function deduction(){
    scene('outside','Мой первый вывод','Что я знаю наверняка?','22:43 — он вышел. До 23:00 дверь больше не открывалась. В 22:46 на кухне был Дима.');
    question(['Снаружи подмена. Она забрала телефон.','Когда дверь захлопнулась, один уже оставался внутри.','Тот, кто вышел, успел вернуться до звонка.'],1,()=>{
      note('first','Первый вывод','Двое были в квартире ещё до того, как захлопнулась дверь. У кого телефон, знаю. Кто настоящий — пока нет.');
      go('shoulder',3);
    },['Телефон доказывает только то, у кого он сейчас.','', 'Чтобы вернуться, пришлось бы открыть дверь. Датчик работал без пропусков.']);
    back('К карточкам',()=>go('board'));
    hint('Отдели то, что видно, от того, чему хочется верить.','Установить, кто настоящий, по камерам пока нельзя. Один остался в квартире.');
  }
  function shoulder(){
    scene('whisper','Гостиная   /   За спиной','Дверь ванной открыта','На стекле телефона проступает второе лицо. Я чувствую его дыхание раньше, чем слышу голос.','silent');
    quote('closer');effect('breath');
    txt('«Я Китти ищу». Дима кивает и садится на диван. Кошка вцепилась мне в рукав.');
    main('Включить фонарик',()=>go('rooms'));
  }
  const places=['Гостиная','Спальня','Кухня','Комната Димы'];
  const spots=[
    [[70,47,'Телевизор','photo'],[89,76,'Подарок','box']],
    [[12,64,'Тумбочка','tape'],[85,43,'Шкаф','mirror']],
    [[17,42,'Холодильник','receipt'],[65,59,'Сахарница','key']],
    [[52,43,'Монитор','safe'],[27,57,'Наушники','ears']]
  ];
  const done={photo:'picture',tape:'echo',receipt:'bill',safe:'memory'};
  function rooms(){
    const count=Object.values(done).filter(id=>s.seen[id]).length;
    scene('search','Квартира   /   '+places[s.room],count===4?'Время поговорить':'Восстанови вечер  ·  '+count+'/4',
      count===4?'Китти застыла у двери. С той стороны скребутся в ответ.':'Коснись лупы на картинке или выбери предмет в списке. В каждой комнате есть важная улика.');
    stage.target=.41;stage.light=.6;stage.lightY=.48;
    const nav=row('n-grid',body);
    places.forEach((v,i)=>btn(v,()=>{s.room=i;persist();renderScene()},s.room===i?'n-selected':'n-option',nav,
      s.seen[done[spots[i][0][3]]]?'check':null));
    for(const [x,y,label,k] of spots[s.room]){
      const seen=s.seen[done[k]||k];
      const visit=()=>{
        s.item=k;
        if(k==='photo')s.detail='wide';
        go(done[k]?k:'inspect');
      };
      const dot=btn('',visit,'n-dot'+(seen?' n-read':''),points,seen?'check':'lens');
      dot.setAttribute('aria-label','Осмотреть · '+label);dot.style.left=x+'%';dot.style.top=y+'%';
      btn(label,visit,'n-option',actions,seen?'check':'lens');
    }
    if(count===4)main('Подойти к двери',()=>go('interview',4));
    hint('Галочки у комнат показывают, где найдена главная улика.',
      'Проверь телевизор, тумбочку, холодильник, затем монитор. Другие предметы дают дополнительные зацепки.');
  }
  function aim(e){
    if(art!=='search'||overlay)return;
    const b=canvas.getBoundingClientRect();
    stage.light=(e.clientX-b.left)/b.width;stage.lightY=(e.clientY-b.top)/b.height;if(reduced)paint(0);
  }
  canvas.onpointermove=canvas.onpointerdown=aim;
  function inspect(){
    const [head,text,x,y,cue]={
      box:['Разорванный бант','В коробке пусто. На дне следы кошачьих зубов и клочок красного пледа. Китти, ты как сюда залезла?',.89,.76,'turn'],
      mirror:['Зеркало на шнурке','Вожу пальцем по стеклу. С той стороны остаётся отпечаток. Он медленно ползёт вверх, хотя я уже убрала руку.',.85,.43,'glass'],
      key:['Запасной ключ','Ключ на синей бирке по-прежнему в сахарнице. Поворачиваю его два раза в кулаке. Два тихих щелчка раздаются в коридоре.',.65,.59,'key'],
      ears:['Наушники','Кто-то дышит в такт со мной. Задерживаю дыхание. Он тоже. А потом тихо, моим голосом — «Ну и кто дольше?»',.27,.57,'breath']
    }[s.item];
    stage.light=x;stage.lightY=y;stage.target=x>.6?.55:.31;
    scene('clue',places[s.room],head,text,'silent');effect(cue);note(s.item,head,text);
    main('Осмотреть комнату',()=>go('rooms'));
  }
  function photo(){
    const d=s.detail;
    const caption={
      wide:'Китти наступила на пульт. На телевизоре застыл последний снимок из гостиной. Приблизь детали.',
      clock:'22:42. За минуту до того, как хлопнула дверь.',
      screen:'Дима опустил руки. В стекле за его отражением кто-то с его лицом поднял ладонь.',
      window:'За окном девушка. На груди звёздочка. Провожу пальцем по такой же на своём свитере. Мы же не на первом этаже.'
    };
    scene('photo','Фото   /   Гостиная','Проверь отражение',caption[d]);
    if(d!=='wide')note('pic'+d,'Фото · '+({clock:'Часы',window:'Окно',screen:'Экран'})[d],caption[d]);
    if(s.seen.picclock&&s.seen.picscreen)note('picture','22:42 · Гостиная','Два лица в чёрном стекле за минуту до выхода.');
    const nav=row('n-grid');
    for(const [id,title] of [['wide','Весь кадр'],['clock','Часы'],['screen','Экран'],['window','Окно']]){
      btn(title,()=>{s.detail=id;persist();renderScene()},id===d?'n-selected':'n-option',nav,s.seen['pic'+id]?'check':'lens');
    }
    if(s.seen.picture)main('Снимок в журнале · В комнату',()=>go('rooms'));
    else back('В комнату',()=>go('rooms'));
    hint('Кто стоит у телевизора и сколько лиц в стекле?','Увеличь экран, потом часы. В окне есть кое-что ещё.');
  }

  function tape(){
    scene('objects','Диктофон   /   22:46','Что слышала Китти?','Я оставила диктофон у лестницы. Хотела записать, как Китти храпит. Вместо этого — двенадцать секунд у двери.','tape');
    let t=0,speed=1,clean=false,playing=false;
    const wave=el('div','','n-wave');
    const height=[3,1,2,1,2,1,1,2, 9,6,4,8,6,4,3,2, 1,6,9,3,1,8,5,1, 2,7,9,4,3,8,5,1];
    height.forEach(n=>{el('i','','',wave).style.height=n*10+'%'});
    const slider=range(12,t,'Перемотка',v=>{t=v;audio.stopTape();sync()},.05);
    const subtitle=txt('','n-info');
    const controls=row('n-row');
    const play=btn('Слушать',()=>{if(t>=12)t=0;playing=!playing;sync()},'n-selected',controls);
    const slow=btn('1×',()=>{speed=speed===1?.5:1;slow.textContent=speed===1?'1×':'0,5×';sync()},'n-option',controls);
    const filter=btn('Убрать шум',()=>{clean=!clean;filter.classList.toggle('n-selected',clean);filter.textContent=clean?'Без шума':'Убрать шум';sync()},'n-option',controls);
    const sub=['Гудит холодильник.','Гул обрывается. Один звонок в дверь.','Китти мяукает дважды. Второй раз короче.','То же двойное «мяу». На фоне что-то звенит.'];
    function sync(){
      if(t>=12)playing=false;
      if(playing)audio.tape(t,speed,clean);else audio.stopTape();
      slider.value=t;play.textContent=playing?'Пауза':t>=12?'Сначала':'Слушать';
      const index=Math.min(3,Math.floor(t/3));
      const line=clean&&index===3?'За двумя «мяу» слышен тот же звонок, тише первого.':sub[index];
      subtitle.textContent='0:'+String(Math.floor(t)).padStart(2,'0')+'   ·   '+line;
      [...wave.children].forEach((el,i)=>el.classList.toggle('heard',i<32*t/12));
    }
    tapeTick=dt=>{if(playing){t=Math.min(12,t+dt*speed);sync()}};
    sync();
    btn('Расшифровка',()=>{
      pop('tape','Запись с лестницы');
      sub.forEach((v,i)=>el('p','00:0'+i*3+'   '+(i===3&&clean?'Двойное мяуканье вместе со знакомым звонком.':v),'',sheet));
      el('p','Датчик двери зарегистрировал одно нажатие.','n-small',sheet);
      btn('Назад к записи',dismiss,'n-main',sheet);
    },'n-back');
    main('Сверить со звонком',()=>go('echo'));
    back('В комнату',()=>go('rooms'));
    hint('Сравни две последние тройки секунд. Шум можно убрать.','Передвинь ползунок на 0:09 и нажми «Убрать шум». По журналу кнопку звонка нажали один раз.');
  }
  function echo(){
    scene('objects','Диктофон   /   Вывод','Откуда второй звонок?','В журнале двери одно нажатие. На записи звонок слышен дважды. Во второй раз он тише, за мяуканьем.');
    question(['Китти задела кнопку снаружи.','Дима дважды нажал на звонок.','Кто-то повторил звук вместе с фоном.'],2,()=>{
      note('echo','22:46 · Диктофон','Нажатие одно. Двойное мяуканье повторилось вместе со звоном. Кто-то копирует даже случайные звуки.');
      go('rooms');
    },['Китти в эту минуту на кухне.','Исправный датчик записал бы второе нажатие.','']);
    back('Переслушать',()=>go('tape'));
    hint('Китти на кухне, кнопка снаружи.','Подумай, можно ли скопировать мяуканье вместе со звоном.');
  }
  function receipt(){
    stage.light=.16;stage.lightY=.41;
    scene('clue','Под магнитом   /   Кухня','Чек из магазина','На обороте Дима нарисовал усатую мандаринку. Узнаю этот почерк.');
    const bill=el('div','','n-slip');
    for(const text of ['27.12      21:38      № 057','Мандарины     1 кг     189 ₽','Лента         2 м       68 ₽','ИТОГО                  257 ₽'])el('div',text,'',bill);
    el('em','Минус один, я проверил :)','',bill);
    txt('Рядом нацарапано «Архив — минуты у кассы, следом — номер без первого знака».');
    main('Сфотографировать чек',()=>{
      note('bill','Кухня · Чек № 057','21:38. Мандарины 1 кг, лента 2 м. «Архив — минуты у кассы, следом — номер без первого знака».');
      go('rooms');
    });
  }
  function safe(){
    stage.light=.52;stage.lightY=.43;
    scene('clue','Монитор   /   Комната Димы','Семейный архив','На экране открыта резервная копия нашего чата. Четыре цифры. Подсказка — «под магнитом».');
    if(s.seen.memory)return main('Прочитать переписку',()=>go('memory'));
    if(!s.seen.bill){
      txt('Где мы оставляем друг другу записки?','n-info');
      hint('Вспомни, к чему липнут магниты.','На кухне осмотри холодильник.');
    }else{
      const digits=txt('','n-code');
      const display=()=>{digits.textContent=s.code.padEnd(4,'·').split('').join('   ');persist()};
      display();
      const pad=row('n-keypad');
      for(const k of '123456789⌫0✓')btn(k,()=>{
        if(k==='✓'){
          if(s.code==='3857'){s.order=[];go('chat');return}
          feedback('Архив закрыт. Проверь, с каких цифр начинать. Загляни в журнал.');s.code='';
        }else if(k==='⌫')s.code=s.code.slice(0,-1);
        else if(s.code.length<4)s.code+=k;
        display();audio.cue('key');
      },k==='✓'?'n-selected':'n-option',pad);
      hint('Чек снят на телефон. Загляни в журнал вверху.','Время 21:38 даёт 38. От № 057 остаётся 57. Введи 3857 и нажми галочку.');
    }
    back('В комнату',()=>go('rooms'));
  }
  function sortPieces(items,order,complete,label,fail){
    const stack=row('n-stack');
    for(const i of [...s.order,...items.map((_,i)=>i).filter(i=>!s.order.includes(i))]){
      const selected=s.order.includes(i);
      const b=btn('',()=>{
        if(selected)s.order=s.order.slice(0,s.order.indexOf(i));else s.order.push(i);
        persist();renderScene();
      },selected?'n-selected':'n-option',stack);
      el('i',selected?String(s.order.indexOf(i)+1):'','',b);el('span',items[i],'',b);
    }
    main(label,()=>{
      if(s.order.join('')===order){s.order=[];complete()}
      else{
        const n=s.order.findIndex((v,i)=>v!==+order[i]);s.order=s.order.slice(0,n);persist();renderScene();
        feedback(fail[n]);
      }
    }).disabled=s.order.length!==items.length;
    if(s.order.length)btn('Снять выбор',()=>{s.order=[];persist();renderScene()},'n-back');
  }
  function chat(){
    scene('objects','Резервная копия   /   22:15','Собери переписку','После сбоя остались четыре сообщения без времени. Коснись их по порядку, начиная с моего вопроса.');
    sortPieces(['Дима  ·  В синей. Она до верхней полки не допрыгнет.','Я  ·  Опять под пледом спрятал?','Я  ·  А в какой из двух?','Дима  ·  Уже нет. Переложил в варежку.'], '1320',()=>go('memory'),'Восстановить чат',
    ['Сначала я спрашивала про плед.','Что пришлось переложить?','Откуда взялось «в какой»?','Проверь, кто кому отвечает.']);
    hint('Это разговор про подарок. Дима отвечал на каждый мой вопрос.','Начни с пледа. Потом варежка, выбор из двух и цвет.');
  }
  function memory(){
    scene('objects','22:15   /   Димас ❤️','Только между нами','Китти любит распаковывать подарки раньше времени. Вечером мы решали, как спасти от неё мой.');
    ['Опять под пледом спрятал?','Уже нет. Переложил в варежку.','А в какой из двух?','В синей. Она до верхней полки не допрыгнет.'].forEach((str,i)=>txt(str,'n-bubble'+(i%2?'':' n-mine')));
    note('memory','22:15 · Личная переписка','Дима убрал подарок из-под пледа в синюю варежку на верхней полке. Про цвет мы вслух не говорили.');
    main('Запомнить и вернуться',()=>go('rooms'));
  }
  function interview(){
    scene('ask','У двери   /   Два голоса','Поговори с обоими','Дверь заперта. Дима у дивана слышит меня, но не слышит, что мне говорят в наушник. Я могу включить громкую связь.');
    if(!s.answers.length){quote('kitty');effect('knock')}
    nightTopics.forEach(([q],i)=>{
      const answered=s.answers.some(a=>a.i===i);
      btn(q,()=>{s.topic=i;go(answered?'answer':'ask')},'n-option',actions,answered?'check':null);
    });
    if(s.answers.length===3)main('Устроить свою проверку',()=>go('bait'));
    hint('Задай все три вопроса. Любой ответ можно перечитать, коснувшись вопроса с галочкой.',
      'Сравни ответы до и после громкой связи. Даже если все ответы прозвучат вслух, останется другая проверка.');
  }
  function ask(){
    scene('intro','Вопрос   /   '+(s.answers.length+1)+' из 3',nightTopics[s.topic][0],'Первым ответит тот, кто за дверью. Как я буду слушать?');
    function record(loud){
      s.answers.push({i:s.topic,loud});
      if(loud)s.leaks.push(s.topic);
      go('answer');
    }
    btn('Только в наушнике',()=>record(false));
    btn('На громкой связи',()=>record(true));
    back('Другой вопрос',()=>go('interview'));
    hint('Если включить громкую связь, тот, кто внутри, получит подсказку.','Попробуй сначала ответ в наушнике. Потом дай обоим услышать запись и сравни.');
  }
  function answer(){
    const a=s.answers.find(a=>a.i===s.topic);
    const [q,inside,outside,copy]=nightTopics[a.i];
    scene('compare',a.loud?'Громкая связь':'Ответ в наушнике',q,'','silent');
    quote(outside);quote(a.loud?copy:inside);
    if(!a.loud&&s.leaks.includes(a.i)){
      txt('После громкой связи','n-small');quote(copy);
      if(a.i===0)quote('repeat');
    }else if(!a.loud)btn('Дать послушать и переспросить',()=>{
      s.leaks.push(a.i);note('leak'+a.i,'Повторный вопрос',q+' Ответ у дивана изменился после громкой связи.');persist();renderScene();
    });
    else txt('Даже паузы совпали.','n-info');
    main('К вопросам',()=>go('interview'));
    hint('Первые слова обоих уже в журнале. Повторный ответ их не заменит.');
  }
  const lies=['В красном носке','В белой кружке','В зелёной шапке'];
  function bait(){
    scene('intro','Моя ловушка','Подбрось ложную деталь','Пишу Диме за дверью, что помню, куда он убрал подарок. Второму скажу то же самое вслух. Что я придумаю?');
    lies.forEach((v,i)=>btn(v,()=>{s.bait=i+1;go('trick')}));
    back('Перечитать ответы',()=>go('interview'));
    hint('В чате была синяя варежка. Выбери любую выдумку и проверь, кто с ней согласится.');
  }
  function trick(){
    const lie=lies[s.bait-1];
    scene('compare','Моя ловушка   /   Ответы','«'+lie+', да?»',s.leaks.includes(2)?'Только что они оба сказали «в синей варежке». Я называю другое место.':'Китти скребёт обивку. Я стараюсь говорить как обычно.');
    note('bait','Ложная подсказка',lie+'. Настоящее место — синяя варежка.');
    quote('object');quote('bait'+s.bait);
    txt('А если он просто поддакивает, чтобы я успокоилась?');
    main('Сверить события по минутам',()=>{s.order=[];go('sequence',5)});
  }

  const events=['Китти дважды мяукает','На телефон приходит просьба открыть','В чёрном стекле видны двое','Дима выходит без ключей','Второй раз слышен звонок вместе с «мяу»','На площадке нажимают кнопку'];
  function sequence(){
    scene('objects','С 22:42 до 23:00','Расставь события по порядку','Начни за минуту до выхода. Сверяйся с журналом. Коснись выбранного события, чтобы отменить его и следующие.');
    sortPieces(events,'235041',()=>{note('timeline','Хронология','Два лица → выход → звонок → Китти → повтор со звоном → сообщение.');go('voices')},
      'Проверить хронологию',['Что было на снимке в 22:42?','Человек на площадке сначала должен выйти.','Сверь нажатие с записью диктофона.','Китти испугалась звонка.','Мяуканье повторилось ещё до моего пробуждения.','Когда завибрировал телефон?']);
    hint('Снимок сделан раньше выхода. Звонок на записи слышен до Китти, а его копия — после.',
      'Два лица, выход, кнопка, мяуканье, повтор со звоном, сообщение.');
  }

  // Archived day-26 clips, also included in the offline bundle.
  const clipText={call:'Дииим! Срочно помоги, пожалуйста!',help:'Маш? Я из замеса вышел! Ты где?!'};
  let voice,voiceButton;
  function silence(){
    if(voice){voice.pause();voice=null}
    if(voiceButton){voiceButton.classList.remove('n-playing');voiceButton=null}
  }
  function clip(id,name,to=body,fn){
    const button=btn('',()=>{
      const again=voiceButton===button;
      silence();fn?.();
      if(again)return;
      if(!state.sound){feedback('Звук выключен. Текст записи виден под временем.');return}
      const source=new Audio('morning/voice26/2-'+id+'.wav');
      voice=source;voiceButton=button;button.classList.add('n-playing');
      source.volume=.75;
      source.onended=()=>{if(voice===source)silence()};
      source.play().catch(()=>{if(voice===source){silence();feedback('Осталась только расшифровка.')}})
    },'n-option n-clip',to,'replay');
    const line=el('span','','',button);
    el('b',name,'',line);el('span','«'+clipText[id]+'»','',line);
    return button;
  }
  function voices(){
    scene('intro','22:51   /   Домофон','Я его не звала','В архиве осталось два звука у двери. В это время я спала. Первый голос мой. Узнаю, как вчера выманивала Диму из игры.','silent');
    note('audio','22:51 · У двери','Мой вчерашний зов из квартиры. Через шесть секунд с площадки ответил Дима.');
    clip('call','22:51:08  ·  Из квартиры');
    clip('help','22:51:14  ·  С площадки');
    txt('Но он уже восемь минут стоял в подъезде. Из какого ещё замеса он вышел?','n-info');
    main('Сравнить со вчерашним видео',()=>go('compareVoice'));
    hint('У обоих голосов есть прошлое. Записи можно послушать по отдельности.');
  }
  function compareVoice(){
    scene('objects','Видео   /   26 декабря','Вчера было вот так','Вчера я спрятала телефон за монитором и записала наш розыгрыш. Даже вдохи совпадают.','silent');
    clip('call','19:12:04  ·  Маша');
    clip('help','19:12:10  ·  Дима');
    txt('Сегодня прозвучали обе реплики, с такой же паузой. Значит, за дверью тоже подмена?');
    question(['Да. Он повторил точный ответ из игры.','Нет. Снаружи могли проиграть тот же файл. Надо узнать, откуда взялся звук.','Они оба настоящие. Мы просто опять сказали одно и то же.'],1,
      ()=>go('route'),['Мы слышали два голоса. А сколько было источников звука?','','В 22:51 я спала. И на площадке не было компьютера.']);
    back('К записи домофона',()=>go('voices'));
    hint('Знакомый голос сам по себе ничего не доказывает.','Узнай, могло ли вчерашнее видео прозвучать через два разных устройства.');
  }
  function route(){
    scene('outside','История устройств   /   Домофон','Кто ответил за него?','Открываю историю умного дома. Вчерашний ролик проиграли целиком, один раз. В логе осталось три события.','silent');
    const block=el('div','','n-slip');
    for(const line of ['22:51:04   Старт видео','22:51:11   Смена выхода','22:51:18   Стоп'])el('div',line,'',block);
    txt('В ролике мой голос на 4-й секунде, Димин на 10-й. Куда передали звук при переключении?');
    question(['С площадки в квартиру','Из квартиры на площадку','Обе реплики шли из квартиры'],1,()=>{
      note('switch','22:51 · Выход звука','Колонка в квартире → динамик домофона снаружи. Два голоса были одним видео. Нужна проверка, которой нет в старых записях.');
      go('test');
    },['В 22:51:08 мой голос доносился из квартиры. Смена случилась позже.','','Ответ в 22:51:14 записан на площадке уже после переключения.']);
    back('Сверить время голосов',()=>go('voices'));
    hint('Сравни времена из журнала с моментом переключения.','В 22:51:08 мой голос звучал внутри, а после переключения ответ слышали снаружи. Звук передали на площадку.');
  }
  function test(){
    scene('outside','Вызов   /   Без громкой связи','Сколько раз ты звонил?','Вчерашний ролик звучал сначала дома, потом через динамик домофона. Кто-то хочет, чтобы я перестала верить даже своим ушам. Я спрашиваю про звонок в дверь.');
    quote('count');quote('deny');
    question(['Снова спросить, где подарок','Попросить повторить ритм, подмешав лишний звук','Проверить, у кого телефон'],1,
      ()=>{s.beats=[];go('knocks')},['Я уже подсказала ответ.','', 'Телефон можно забрать. Мне нужен опыт, который нельзя подготовить заранее.']);
    hint('Если на записи повторился даже фон, можно устроить это ещё раз.','Попробуй стук и посторонний звук.');
  }
  function knocks(){
    scene('objects','Проверка   /   В тишине','Придумай свой ритм','Прошу повторить только стук. Выбираю три удара. Между ними незаметно звякну ключами.','silent');
    quote('please');
    txt(s.beats.map(v=>v?'Тук':'Тик').concat(Array(3-s.beats.length).fill('…')).join('   ·   '),'n-code');
    const buttons=row();
    ['Тихий','Громкий'].forEach((v,i)=>btn(v,()=>{
      s.beats.push(i);audio.cue(i?'tap':'key');persist();renderScene();
    },'n-option',buttons).disabled=s.beats.length===3);
    if(s.beats.length===3)main('Постучать у двери',()=>go('proof'));
    if(s.beats.length)btn('Другой ритм',()=>{s.beats=[];persist();renderScene()},'n-back');
    hint('Подойдёт любой ритм. Важно, кто повторит лишний звук.');
  }
  function proof(){
    scene('intro','Три удара   /   Две попытки','Что выдало подмену?','У двери я стучу и звякаю ключами. Потом прошу каждого ответить по очереди.','silent');
    const beats=s.beats.map(v=>v?'тук':'тик');
    const rhythm=beats.join(' · ');beats.splice(1,0,'дзынь');
    const full=beats.join(' · ');
    const rows=[['Мой образец',full],['За дверью',rhythm],['У дивана',full]];
    for(const [i,[name,text]] of rows.entries()){
      btn(name+' — '+text,()=>audio.pattern(s.beats,i!==1),'n-option',body,'replay');
    }
    quote('tap');
    note('test','Проверка стуком',rows.map(r=>r.join(' — ')).join('\n'));
    question(['Сходство голосов','Три удара снаружи','Звон ключей из комнаты'],2,
      ()=>{s.proven=true;go('decision',6)},['Их голоса с самого начала одинаковые.','Я сама попросила повторить три удара. Что не просила повторять?','']);
    hint('Ключи по-прежнему у меня. Нажми на любую строку, чтобы повторить звук.','Из комнаты вернулись не только удары, но и «дзынь», как у Китти на записи.');
  }
  function decision(){
    scene('choice','Последняя проверка   /   Прихожая','Кому я открою?','Накидываю цепочку. Дверь приоткрывается на ширину ладони. Два одинаковых лица. Китти стоит между моих ног и дрожит.','choice');
    quote('left');quote('chain');
    function end(id){
      if(!s.finals.includes(id))s.finals.push(id);
      go(id);
    }
    btn('Снять цепочку и впустить Диму с площадки',()=>end('warm'));
    btn('Захлопнуть дверь и остаться с тем, кто внутри',()=>end('wrong'));
    btn('Взять Китти и уйти от обоих',()=>end('snow'));
    back('Ещё раз сверить стук',()=>go('proof',5));
    hint('Кто поддался на выдумку про подарок и повторил звон ключей?','Подмена осталась у дивана. Сними цепочку, чтобы впустить настоящего Диму.');
  }
  function endings(){
    btn('Вернуться к выбору',()=>go('decision',6),'n-back',actions,'replay');
    btn('В комнату',closeModal,'n-back');
  }
  function warm(){
    scene('warm','Финал   /   Свои','Я узнала тебя','Снимаю цепочку. Дима с площадки переступает порог. За спиной дрогнул знакомый голос.');
    quote('lastWhisper');
    txt('Оборачиваюсь. На диване осталась только вмятина. Дима молча обнимает меня. У него ледяные руки.');
    grantDay(27);quote('warm');
    txt('Свет возвращается. Китти запрыгивает к нам и тут же начинает грызть шнурок на его толстовке. На этот раз я слышу одно довольное «мр-р».');
    main(state.opened.includes(27)?'К письму':'Забрать ключик',()=>choose(27));
    if(s.seen.picwindow)btn('Посмотреть старый снимок',()=>go('secret'),'n-option',actions,'lens');
    endings();
  }
  function wrong(){
    scene('phone','Финал   /   Эхо','Я заперла дверь','Тот, кто у дивана, укрывает меня пледом. Его рука остаётся у меня на плече. Телефон под подушкой вибрирует.','lost');
    quote('bed');effect('sms');
    const msg=el('div','','n-message');el('b','Димас ❤️   ·   сейчас','',msg);
    el('span','Машик, пожалуйста, не оборачивайся.','',msg);
    txt('Из-под кровати моим голосом читают сообщение вслух. Последнее слово шепчет тот, кто лежит рядом.');
    endings();
  }
  function snow(){
    scene('snow','Финал   /   Недоверие','Никому','Подхватываю Китти и выскальзываю мимо них на лестницу. Только во дворе решаюсь поднять голову. У нашего окна стоят оба. Из открытой форточки доносится знакомое…','silent');
    quote('snow');effect('turn');endings();
  }
  function secret(){
    s.detail='window';
    scene('photo','После титров   /   Год назад','На год раньше','Открываю прошлогодний снимок с той же камеры. В окне снова я. А за кадром Дима просит меня подвинуться.');
    quote('secret');txt('Я помню, как делала этот снимок. В тот вечер мы с Димой ещё не купили камеру.');
    main('К окошку',()=>choose(27));endings();
  }
  loadNight().then(({rooms,stills,home})=>{
    if(closed)return;
    draw=nightStage(canvas,rooms,stills,reduced);
    drawHome=nightStage(canvas,rooms,home,reduced);
    drawCam=nightCameras(canvas,rooms,reduced);
    drawPhoto=nightPhoto(canvas,rooms);
    title();if(document.hidden)park();else resume();
  }).catch(err=>{
    if(closed)return;
    console.error(err);root.dataset.mode='error';$('#heading').textContent='Не удалось загрузить квартиру';
    btn('Повторить',playNight,'n-main');
  });
}
