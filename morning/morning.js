(() => {
  'use strict';
  const $ = id=>document.getElementById(id);
  const audio=MorningAudio, hud=MorningHUD;
  const night=window.Evening;
  const total=Object.keys(hud.pranks).length;
  const needed=total-2;
  const episode=night?.live?3:night?2:1;
  const embedded=window.parent!==window;
  if(embedded)document.querySelector('.episodes').hidden=true;
  document.querySelectorAll('.episodes a')[episode-1].setAttribute('aria-current','page');
  if(night){
    document.body.classList.add('night');
    night.title ||= 'Димас, хватит играть!';
    document.querySelector('.title p').textContent=night.title;
    document.title='Как достать Димаса · '+night.title;
    if(night.live)document.body.classList.add('live');
  }
  const spots={}, points={}, dirs={};
  // Position of the object, reach area, walking destination and facing direction.
  const layout=night?.layout || {
    bed:['Кровать',320,304,285,180,317,-1],
    wardrobe:['Шкаф',733,234,165,326,655,1],
    alarm:['Будильник',132,277,125,155,85,1],
    phone:['Телефон',594,281,103,145,550,1],
    shoes:['Тапки',475,386,121,84,482,-1],
    tap:['Кран',1060,248,200,245,1002,1],
    tub:['Ванна',1440,282,312,225,1390,1],
    fridge:['Холодильник',143,665,173,342,2015,-1],
    sink:['Кухонная мойка',293,695,128,199,2047,1],
    cupboard:['Кухонный шкафчик',410,678,112,249,2282,-1],
    den:['Домик Китти',833,801,155,160,2718,-1],
    sofa:['Диван',1139,734,330,190,2910,-1],
    toy:['Пищалка',1355,841,115,113,3100,1],
    tree:['Ёлка',1555,620,198,350,3252,1]
  };
  let sim,film,ending,paused=false,sound=true,t=0,last=0,noticeUntil=0,hover='',closeAction;
  let nextStep=0,nextSnore=0;
  const hidden=(id,value)=>$(id).hidden=value;
  const playing=()=>sim&&!paused&&!film&&!ending;
  const show=(id,text)=>{$(id).textContent=text;hidden(id,!text)};
  const say=text=>{show('speech',text);noticeUntil=t+3.1};
  const action=(id,fn)=>$(id).onclick=fn;
  for(const [id,[label,x,y,w,h,s,dir]] of Object.entries(layout)){
    points[id]=s;dirs[id]=dir;spots[id]={x,y};
    const b=document.createElement('button');
    b.dataset.spot=id;
    b.setAttribute('aria-label',label);
    Object.assign(b.style,{left:(x-w/2)/16.72+'%',top:(y-h/2)/9.41+'%',width:w/16.72+'%',height:h/9.41+'%'});
    b.onclick=()=>{if(playing()){noticeUntil=0;sim.interact(id);show('location','')}};
    b.onpointerenter=b.onfocus=()=>{hover=label};
    b.onblur=b.onpointerleave=()=>{hover=''};
    $('targets').append(b);
  }
  $('world').onpointerdown=e=>{
    if(!playing())return;
    const rect=$('world').getBoundingClientRect();
    const x=(e.clientX-rect.left)*1672/rect.width,y=(e.clientY-rect.top)*941/rect.height;
    sim.walk(x+(y>462?1800:0));
    hover=''; noticeUntil=0;
  };
  function close(){
    paused=false; hidden('overlay',true);
    audio.pause(false); closeAction=null;
    $('stage').inert=false;$('cover').inert=false;
  }
  function dialog(title,content,options,canClose=true){
    paused=true;audio.pause(true);
    $('stage').inert=true;$('cover').inert=true;
    $('heading').textContent=title;
    $('body').replaceChildren();$('actions').replaceChildren();
    if(typeof content==='string')$('body').innerHTML=content;
    else $('body').append(content);
    closeAction=canClose?close:null;
    hidden('close',!canClose);hidden('overlay',false);
    for(const [label,fn] of options){
      const b=document.createElement('button');
      b.textContent=label;b.className=$('actions').children.length?'soft':'primary';
      b.onclick=()=>{close();fn?.()};
      $('actions').append(b);
    }
    $('paper').scrollTop=0;
    $('actions').firstChild?.focus({preventScroll:true});
  }
  action('close',close);
  const manual=()=>night?.live ? dialog('Срываем стрим',
    '<div class="manual"><p>Собери 13 клипов из 15. За все 15 увидишь секретный финал.</p><p>Бери вещи у искорок, выбирай их в кармане и нажимай на цель. Часть шуток работает с пустыми руками. Димас сам пойдёт проверять ловушки.</p><p>К креслу подходи на цыпочках, пока он смотрит в монитор. После шутки сразу прячься. Чередуй шкаф, кровать и диван.</p><p>После 5 и 10 клипов Димас ускоряется. В конце он слышит даже шаги рядом. При поимке теряешь сердце и последнюю ловушку, предмет возвращается. Три поимки завершают эфир.</p></div>',[['В эфир!']]) : night ? dialog('План на вечер',
    '<div class="manual"><p>Устрой 10 пакостей из 12. За все 12 откроется секретный финал.</p><p>Касайся искорок, собирай предметы и применяй их из карманов. Лампочка подскажет следующий шаг.</p><p>Пока Дима в наушниках, подкрадись на цыпочках к креслу. Для подмены на компьютере дождись, пока он уйдёт.</p><p>Если Дима заметит подготовку, придётся начать её заново. Прячься в шкафу, под кроватью или за диваном. Дима запоминает укрытия. Три поимки — проигрыш.</p></div>',
    [['Понятно']]) : dialog('План на утро',
    '<div class="manual"><p>Устрой Диме 6 из 8 пакостей. За хитрые сочетания получишь бонус.</p><p>Касайся пола, чтобы идти. Ищи искорки на предметах. Выбери находку в кармане и коснись места, где её применить.</p><p>Ходи на цыпочках, пока Дима спит. Если он заметит пакость, беги в другую комнату или прячься в шкафу, за диваном или под кроватью.</p><p>Три поимки — и Дима тебя защекочет. После обхода он снова ляжет спать.</p></div><p class="note">На компьютере — стрелки, Tab и Enter, цифры 1–8 для карманов, C для цыпочек, H для подсказки, Esc для отмены.</p>',
    [['Понятно']]);
  action('rules',manual);
  function menu(){
    audio.stop();sim=film=null;ending=false;
    hidden('stage',true);hidden('cover',false);
  }
  function pause(){
    if(!sim||paused)return;
    const opts=[['Продолжить']];
    if(sim.done.length>=needed&&!film&&!ending&&!sim.chasing)opts.push(['Финал',finish]);
    opts.push(['Как играть',manual],['Начать заново',start],['В меню',menu]);
    dialog('Пауза','',opts);
  }
  action('stop',pause);
  action('help',()=>{if(playing())dialog('Подсказка',sim.hint(),[['Поняла']])});
  action('quiet',()=>{if(playing()){sim.toggleSneak();audio.play('tiptoe')}});
  action('cancel',()=>{if(playing()){sim.cancel();noticeUntil=0}});
  action('journal',()=>{
    if(!playing())return;
    const opts=[['Продолжить']];
    if(sim.done.length>=needed&&!sim.chasing)opts.push(['Финал',finish]);
    dialog('Пакости · '+sim.done.length+'/'+total,hud.list(sim),opts);
    $('body').insertAdjacentHTML('beforeend','<p>Для победы нужно '+needed+'. Золотым отмечены подготовленные пакости.</p>');
  });
  action('bag',e=>{
    const item=e.target.closest('button')?.dataset.item;
    if(item&&playing()){sim.select(item);audio.play('click');say(sim.selected?hud.items[item].join(' · '):'')}
  });
  for(const b of document.querySelectorAll('.volume'))b.onclick=()=>{
    sound=!sound;audio.setEnabled(sound);
    document.querySelectorAll('.volume').forEach(el=>{
      el.querySelector('use').setAttribute('href',sound?'#sound':'#mute');
      el.setAttribute('aria-pressed',String(sound));
    });
    if(sound){audio.unlock();audio.play('click')}
  };
  if(embedded&&new URLSearchParams(location.search).get('sound')==='0')document.querySelector('.volume').click();
  const cues=night?.cues || {
    intro:[6.5,'snore',2.2],blanket:[3.5,'creak',1.25,4],rise:[2.8,'creak',.75],
    alarm:[3.6,'alarm',1.15,5],tinsel:[3.5,'rustle',.95],water:[4.1,'splash',1.25],
    wake:[6.1,'splash',1.3,0],slippers:[3.6,'surprise',1.25,3],can:[4.1,'fridge',1.8,1],
    toy:[3.9,'squeak',1.32,6],phone:[4.6,'phone',1.3,2],caught:[3.8,'caught',.4],
    morning:[3.6,'combo',.7],kitty:[3.4,'meow',.7],finale:[7.4,'chime',.7,7]
  };
  function scene(id){
    const [length,fx,when,panel]=cues[id];
    film={id,length,age:0,fx,when,panel};
    $('stage').classList.add('scene');
    hover='';noticeUntil=0;
    for(const el of ['speech','reaction','flash','location'])hidden(el,true);
    hidden('skip',false);
  }
  function line(id){
    const [name,words]=MorningLines[id];
    const loud=id==='water'||id==='slap';
    $('speech').className=loud?'loud':'';
    $('speech').innerHTML=loud?words:'<b>'+name+'</b>'+words;
    hidden('speech',false);
    audio.voice(id);
  }
  function cut(dt){
    const f=film, id=f.id;
    const at=n=>f.age<=n&&f.age+dt>n;
    const hitTime={toy:1.05,water:.72,wake:.72,slap:.72,spray:.94,blackout:.6};
    if(at(hitTime[id]??.15)){
      if(id!=='sound'||!audio.voice('replacement'))audio.play(f.fx);
    }
    if(at(f.when))line(id==='wake'?'water':id);
    if(id==='intro'){
      if(at(.4))show('flash',night?night.title:'Доброе утро, любэмчик!');
      if(night&&at(2.85))line('plan');
      if(at(4.9))audio.play('meow');
    }
    if(id==='wake'&&at(3.1))line('wake');
    if(id==='eyes'&&at(2.75))line('guessed');
    if(id==='perfect'&&at(3.6))line('together');
    if(id==='caught'&&at(1.95)){line('laugh');audio.play('laugh')}
    if(id==='phone'&&at(1.05))audio.play('meow');
    if(id==='can'&&at(2.1))audio.play('fridge');
    if(id==='finale'&&at(3.6)){audio.play('meow');line('ending')}
    if(at(f.length*.49)){
      const text=hud.pranks[id]||hud.combos[id];
      if(text){show('flash',text);audio.play(hud.combos[id]?'combo':'success',.62)}
      if(f.panel!=null){
        const r=$('reaction'),n=f.panel;
        const sheet=night&&n<4?'pranks':n>3?'reactions2':'reactions';
        r.style.backgroundImage='url(art/'+sheet+'.webp)';
        r.style.backgroundPosition=(n%2*100)+'% '+(Math.floor(n/2)%2*100)+'%';
        r.classList.toggle('left',sim.dima.s%1800>836);r.hidden=false;
      }
    }
    f.age+=dt;
    if(f.age>=f.length)endScene();
  }
  function endScene(){
    if(!film||paused)return;
    const id=film.id;
    film=null;audio.stopVoice();
    $('stage').classList.remove('scene');
    $('speech').className='';
    for(const el of ['skip','reaction','flash','speech'])hidden(el,true);
    if(id==='intro')say(night?.live?'Собери 13 клипов! Спрячь колонку в кровати.':night?'Цель — 10 пакостей. Попробуй позвать Диму у кровати!':'Устрой 6 пакостей. Начни с кровати, пока Дима спит!');
    else if(id==='finale'||id==='perfect')result(true);
    else sim.resume();
  }
  action('skip',endScene);
  function finish(){
    sim.cancel();sim.sleeping=false;sim.dima.action='run';sim.dima.emotion='happy';
    sim.kitty.action='run';sim.masha.action='run';
    const where=sim.dima.stair!=null?2810:sim.dima.s;
    const base=where>=1800?1800:0;
    ending={goal:base+Math.min(1490,Math.max(170,where-base+(where-base>810?-250:250)))};
    $('stage').classList.add('scene');
  }
  function approach(dt){
    const {dima,masha,kitty}=sim;
    const goal=ending.goal;
    const a=sim.path(dima,goal,dt,310);
    const b=sim.path(masha,goal+70,dt,350);
    const k=sim.path(kitty,goal-84,dt,390);
    if(a)dima.action='idle';
    if(b)masha.action='idle';
    if(k)kitty.action='idle';
    if(a&&b&&k){ending=false;scene(night&&sim.done.length===total?'perfect':'finale')}
  }
  function result(win){
    const n=sim.done.length;
    const report={won:win,pranks:[...sim.done],combos:[...sim.combos],score:sim.score};
    if(win&&embedded)parent.postMessage({type:'advent-complete',episode,report},location.protocol==='file:'?'*':location.origin);
    if(win)window.dispatchEvent(new CustomEvent(night?.live?'live:complete':night?'evening:complete':'morning:complete',{detail:report}));
    const perfectTitle=night?.live?'Китти, ты в топе!':night?'Теперь играем вдвоём!':'Идеальное утро!';
    const title=win?n===total?perfectTitle:'Удалось, вредина!':'Защекотал!';
    const stars=win?'<div class="stars">'+('<svg><use href="#star"/></svg>').repeat(n-needed+1)+'</div>':'';
    const options=[['Ещё раз',start],['В меню',menu]];
    if(embedded)options.push(['К эпизодам',()=>parent.postMessage({type:'advent-episode-menu',episode},location.protocol==='file:'?'*':location.origin)]);
    dialog(title,stars+'<p>Пакости '+n+'/'+total+' · Комбинации '+sim.combos.length+'/'+Object.keys(hud.combos).length+' · '+sim.score+' очков</p>'+
      sim.combos.map(key=>'<p>'+hud.combos[key]+'</p>').join(''),
      options,false);
    audio.pause(false);audio.play(win?'win':'lose');
  }
  function emit(type,data){
    switch(type){
      case 'sfx':audio.play(data);break;
      case 'voice':audio.voice(data);break;
      case 'say':say(data);break;
      case 'pickup':audio.play('pickup');say(hud.items[data].join(' · '));break;
      case 'scene':scene(data);break;
      case 'choice':dialog(layout[data.id][0],'',data.options.map(o=>[o.label,()=>sim.interact(data.id,o.value)]));break;
      case 'timer':dialog('Когда звоним?','', [15,45,90].map(n=>[n+' сек',()=>sim.setAlarm(n)]));break;
      case 'lose':result(false);break;
      case 'finish':
        if(data>=total)finish();
        else dialog('Уже '+sim.done.length+' из '+total+'!', 'Победа за тобой. Попробуем собрать все пакости? Финал доступен в блокноте. У тебя ещё '+sim.lives+' из 3 попыток.',[['Продолжить'],['К финалу',finish]],false);
        break;
    }
  }
  function resize(){
    const w=Math.min(2508,Math.max(1000,$('flat').clientWidth*(window.devicePixelRatio||1)));
    $('world').width=w;$('world').height=Math.round(w*941/1672);
    if(sim)draw();
  }
  function draw(){
    MorningScene.draw(sim,t,film,spots);
    hud.draw(sim,t);
  }
  function start(){
    audio.unlock();audio.pause(false);
    t=0;nextSnore=7;nextStep=0;ending=false;
    const Simulation=night?.Sim || MorningSim;
    sim=new Simulation(points,dirs,emit);
    hidden('cover',true);hidden('stage',false);
    scene('intro');resize();
  }
  function frame(ms){
    const dt=Math.max(0,Math.min(.1,(ms-last)/1000));
    last=ms;
    if(sim&&!paused){
      t+=dt;
      if(film)cut(dt);
      else if(ending)approach(dt);
      else {
        sim.update(dt);
        if(!film&&!ending){
          if(t>noticeUntil)hidden('speech',true);
          show('location',noticeUntil>t?'':sim.hidden?'В укрытии · Коснись пола, чтобы выйти':hover);
          const moving=[sim.masha,sim.dima].find(a=>['walk','run','tiptoe'].includes(a.action));
          if(moving&&t>nextStep){
            audio.play(moving.action==='walk'?'step':moving.action,.45);
            nextStep=t+(moving.action==='run'?.2:.37);
          }
          if(sim.sleeping&&t>nextSnore){audio.play('snore',.45);nextSnore=t+6}
        }
      }
      draw();
    }
    requestAnimationFrame(frame);
  }
  document.addEventListener('keydown',e=>{
    if(paused){if(e.key==='Escape')closeAction?.();return}
    if(!sim)return;
    if(e.code==='KeyP'){pause();return}
    if(film&&['Space','Escape'].includes(e.code)){e.preventDefault();endScene();return}
    if(!playing())return;
    const keys={KeyH:'help',KeyC:'quiet',Escape:'cancel',KeyJ:'journal'};
    if(keys[e.code])$(keys[e.code]).click();
    if(/^[1-8]$/.test(e.key))$('bag').children[Number(e.key)-1]?.click();
    if(e.key.startsWith('Arrow')){
      e.preventDefault();
      const x=sim.masha.s;
      const goal={ArrowLeft:Math.max(x>=1800?1854:54,x-110),ArrowRight:Math.min(x>=1800?3418:1618,x+110),ArrowUp:634,ArrowDown:2810};
      sim.walk(goal[e.key]);
    }
  });
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&sim&&!paused)pause()});
  Promise.all([MorningActors.ready,MorningScene.ready,document.fonts.ready]).then(()=>{
    $('begin').disabled=false;
    $('begin').querySelector('span').textContent='Начать';
    action('begin',start);
    requestAnimationFrame(frame);
  }).catch(()=>show('begin','Проверь файлы игры'));
})();

