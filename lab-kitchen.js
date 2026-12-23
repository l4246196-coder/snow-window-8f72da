(() => {
  'use strict';
  const ingredients = {
    milk:['🥛','Молоко'], cocoa:['🍫','Шоколад'], cream:['🥄','Сливки'],
    berry:['🍓','Клубника'], mint:['🌿','Мята'], lemon:['🍋','Лимон'],
    flour:['🌾','Мука'], honey:['🍯','Мёд'], orange:['🍊','Апельсин'],
    cherry:['🍒','Вишня'], ice:['🧊','Лёд'], cinnamon:['🪵','Корица'],
  };
  Object.assign(ingredients,{apple:['🍎','Яблоко'],dark:['🍫','Тёмный шоколад'],cheese:['🧀','Сыр'],tomato:['🍅','Томат'],dough:['🥟','Тесто']});
  const first=['Шоколадки для Маши','🍫',['cocoa','milk']];
  const short=[
    ['Апельсиновый сок','🧃',['orange','ice','mint']],
    ['Чебупицца с сыром','🥟',['dough','tomato','cheese']],
    ['Тортик с клубникой','🍰',['flour','cream','berry']],
    ['Шоколадки с вишней','🍫',['dark','cherry','cocoa']],
    ['Яблочный сок','🍎',['apple','lemon','ice']],
  ];
  const long=[
    ['Шоколадный тортик','🍰',['flour','dark','cream','cherry']],
    ['Чебупицца «Двойной сыр»','🥟',['dough','cheese','tomato','cheese']],
    ['Сок «Два фрукта»','🧃',['apple','orange','lemon','ice']],
    ['Две шоколадки на прогулку','🍫',['cocoa','milk','dark','berry']],
    ['Тортик «Вишня в снегу»','🍒',['flour','cherry','cream','cocoa']],
  ];
  const specials=[
    ['Чебупицца «Четыре сыра»','🥟',['dough','cheese','tomato','cheese','cream']],
    ['Полосатый тортик','🍰',['flour','dark','cream','cocoa','berry']],
    ['Сок «Ягодный лёд»','🧃',['cherry','berry','lemon','ice','mint']],
  ];
  const levels=[
    {title:'Кафе открыто',goal:'6 заказов за 60 секунд.',count:6,rush:0,slots:6,guests:2,pace:1},
    {title:'Обед на двоих',goal:'7 заказов, в том числе 1 срочный, за 60 секунд.',count:7,rush:1,slots:6,guests:2,pace:.95},
    {title:'Очередь у стойки',goal:'8 заказов, из них 2 срочных, за 60 секунд. В очереди до трёх гостей.',count:8,rush:2,slots:7,guests:3,pace:.93},
    {title:'Праздничный банкет',goal:'9 заказов, из них 3 срочных, за 60 секунд. Спецзаказы до 5 шагов.',count:9,rush:3,slots:8,guests:3,pace:.91},
  ];
  const CSS = `
.alk{--cream:var(--lab-cream,#fff9ec);--ink:var(--lab-ink,#38202d);--accent:#a53558;--line:#dfacb5;--pink:#fff1f4;box-sizing:border-box;position:relative;max-width:680px;margin:auto;padding:clamp(12px,3vw,24px);color:var(--ink);background:var(--cream);border:1px solid var(--line);border-radius:24px;overflow:hidden;text-align:left;font-family:inherit}
.alk *{box-sizing:border-box}.alk h3,.alk p{margin:0}.alk h3{line-height:1.12;font-size:clamp(21px,4.7vw,34px)}.alk button{font:inherit;cursor:pointer}
.alk-kicker{display:flex;align-items:center;gap:8px;margin-bottom:8px;color:#8f3751;font-weight:700;font-size:.81rem;letter-spacing:.07em;text-transform:uppercase}
.alk-intro{display:grid;gap:14px;place-items:start}.alk-intro p{line-height:1.4;max-width:50ch}.alk-start{min-height:44px;background:var(--accent);color:white;padding:10px 20px;border:0;border-radius:20px;font-weight:bold!important}
.alk-hud{display:flex;justify-content:space-between;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:6px}.alk-chip{padding:4px 10px;border-radius:16px;background:#ffe8ed;font-size:.88rem;font-weight:700;white-space:nowrap}.alk-timer{color:#812944}.alk progress{display:block;width:100%;height:8px;accent-color:var(--accent);margin-bottom:10px}
.alk-order{display:grid;gap:6px;position:relative;border:1px dashed #c98498;border-radius:15px;padding:12px;background:#fffdf6}.alk-order h3{font-size:clamp(17px,3.8vw,25px)}.alk-step{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0;padding:0;list-style:none}.alk-step li{display:flex;gap:3px;align-items:center;white-space:nowrap;font-size:.81rem;padding:4px 8px;border-radius:10px;background:#f6eeeb;color:#644c54}.alk-step [aria-current=step]{background:#ffe5a7;color:#41220e;font-weight:800;outline:1px solid #b67a23}.alk-step .done{background:#e8f3df;color:#34432b}.alk-msg{min-height:1.4em;font-size:.87rem;font-weight:700;color:#7a2f46;line-height:1.26;margin:7px 0!important}
.alk-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}.alk-pick{background:#fffaf6;color:var(--ink);border:1px solid #dcacb3;border-bottom:3px solid #dda6af;border-radius:12px;min-height:48px;padding:6px 4px;position:relative;display:grid;grid-template-columns:1fr;justify-items:center;align-content:center;line-height:1.05;font-weight:700!important;font-size:clamp(12px,2.7vw,14px)!important;-webkit-tap-highlight-color:transparent}.alk-pick span:first-child{font-size:clamp(17px,4vw,25px);margin-bottom:3px}.alk-pick kbd{position:absolute;top:3px;right:4px;font-size:.68rem;color:#664653;font-family:inherit}.alk-pick:active{transform:translateY(2px);border-bottom-width:1px}.alk button:focus-visible{outline:2px solid #632e55;outline-offset:2px}.alk-grid:focus{outline:none}
.alk-queue{display:flex;gap:6px;flex-wrap:wrap;margin:7px 0}.alk-ticket{min-height:45px;padding:5px 8px;display:grid;align-content:center;flex:1 1 125px;max-width:100%;text-align:left;line-height:1.13;color:#5a3541;background:#fffafa;border:1px solid #d5b6b8;border-radius:12px}.alk-ticket strong{font-size:.87rem}.alk-ticket small{font-size:.78rem;margin-top:3px}.alk-ticket[aria-pressed=true]{border:2px solid #96384e;padding:4px 7px;background:#ffe8e5}.alk-ticket[data-urgent=true] small{color:#8e3915;font-weight:bold}.alk-ticket:focus-visible{outline:2px solid #632e55;outline-offset:1px}
@media (min-width:560px){.alk-grid{grid-template-columns:repeat(6,minmax(0,1fr))}}
@media (orientation:landscape) and (max-height:500px){.alk{padding:10px 14px}.alk-kicker{margin-bottom:4px}.alk-order{padding:7px 10px}.alk progress{margin-bottom:5px}.alk-msg{margin:4px 0!important}.alk-pick{min-height:45px;padding:3px}}
@media(prefers-reduced-motion:reduce){.alk-pick:active{transform:none}}
  `;
  function shuffled(items) {
    const a=items.slice();
    for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
    return a;
  }
  function start(host, api) {
    const level=Math.min(4,Math.max(1,Math.trunc(Number(api.level)||1))), cfg=levels[level-1];
    const wrap=document.createElement('section');
    wrap.className='alk';wrap.setAttribute('aria-label','Кухня на двоих');
    // Keep styles in the mounted host so closing and restarting have no side effects.
    wrap.innerHTML='<style>'+CSS+'</style><div class="alk-kicker">✦ Зимнее кафе · Машин заказ</div><div class="alk-body"></div>';
    host.append(wrap);
    const body=wrap.querySelector('.alk-body');
    let gone=false, active=false, tick=0, stop=0, hiddenAt=null;
    let score=0,orders=0,streak=0,best=0,issued=0,selected=0,queue=[],shortN=0,longN=0,specialN=0,urgentIssued=false,lastRush=0,rushServed=0;
    const qualified=()=>orders>=cfg.count&&rushServed>=cfg.rush;
    const ROUND=60_000, now=()=>performance.now(), ui=sel=>body.querySelector(sel);
    const playSound=name=>api.sound?.(name);
    function makeTicket(t) {
      const n=++issued;
      // Always re-offer a timed-out rush ticket. At most one is pending.
      const urgent=orders>=2 && (level===1?!urgentIssued:!queue.some(q=>q.urgent)&&(lastRush===0||n-lastRush>=(level===4?2:3)));
      if(urgent){urgentIssued=true;lastRush=n;}
      const recipe=n===1?first:
        ((level===4||level===3&&streak>=3)&&n%3===0?specials[specialN++%specials.length]:
          streak>=Math.max(1,4-level)||level>=3&&n>4?long[longN++%long.length]:short[shortN++%short.length]);
      const ids=[...new Set(recipe[2])];
      // Similar-looking items appear only after the café has warmed up; names stay distinct.
      const twins={cocoa:'dark',dark:'cocoa',cherry:'berry',berry:'cherry',orange:'apple',apple:'orange'};
      const extra=orders>=2?ids.map(x=>twins[x]).find(x=>x&&!ids.includes(x)):null;
      const tray=extra?[...ids,extra]:ids.slice(),sz=n===1?4:cfg.slots;
      tray.push(...shuffled(Object.keys(ingredients).filter(x=>!tray.includes(x))).slice(0,sz-tray.length));
      // First ticket is generous. Later each guest has their own deadline, independent of selection.
      const limit=n===1?30000:(urgent?12000:n%2?22000:17500)*cfg.pace;
      return {id:n,recipe,tray:shuffled(tray),step:0,urgent,deadline:t+limit};
    }
    function refill(t){
      const size=orders===0?1:cfg.guests===3&&orders>=3?3:2;
      while(queue.length<size)queue.push(makeTicket(t));
      if(!queue.some(x=>x.id===selected))selected=queue[0].id;
    }
    const current=()=>queue.find(x=>x.id===selected);
    function finish(){
      if(!active||gone)return;active=false;clearInterval(tick);
      api.finish({score,won:qualified(),orders,rushServed,label:qualified()?'Кафе успело ко всем!':orders>0?'Кафе согрело гостей':'Кафе закрывается',details:'Заказов: '+orders+' из '+cfg.count+(cfg.rush?' · Срочных: '+rushServed+' из '+cfg.rush:'')+' · Лучшая серия: '+best});
    }
    function ticketSeconds(ticket,t){return Math.max(0,Math.ceil((ticket.deadline-t)/1000));}
    function updateClock(t=now()){
      if(!active||gone||hiddenAt!==null)return false;
      const left=Math.max(0,stop-t);ui('.alk-timer').textContent='⏱ '+Math.ceil(left/1000)+' с';ui('progress').value=left;
      if(left<=0){finish();return false;}
      const late=queue.filter(x=>x.deadline<=t);
      if(late.length){
        queue=queue.filter(x=>x.deadline>t);streak=0;refill(t);
        refresh('Гость ушёл. Серия сбросилась, но остальные заказы и их шаги на месте.',t);
      }else{
        for(const q of queue){const counter=ui('[data-clock="'+q.id+'"]');if(counter)counter.textContent=ticketSeconds(q,t)+' с';}
      }
      return true;
    }
    function refresh(message,t=now()){
      const q=current();if(!q)return;
      const remaining=q.recipe[2],list=ui('.alk-queue');
      // Keep native button focus and VoiceOver target intact when only a step changed.
      if(list.dataset.ids!==queue.map(x=>x.id).join(',')){
        list.dataset.ids=queue.map(x=>x.id).join(',');
        list.innerHTML=queue.map(item=>'<button type="button" class="alk-ticket" data-ticket="'+item.id+'" data-urgent="'+item.urgent+'" aria-pressed="false"><strong>'+item.recipe[1]+' '+item.recipe[0]+'</strong><small>'+(item.urgent?'⚡ Срочный +40 · ':'')+'<span data-clock="'+item.id+'"></span> · <span data-count="'+item.id+'"></span></small></button>').join('');
      }
      for(const entry of queue){
        ui('[data-ticket="'+entry.id+'"]').setAttribute('aria-pressed',String(q===entry));
        ui('[data-clock="'+entry.id+'"]').textContent=ticketSeconds(entry,t)+' с';
        ui('[data-count="'+entry.id+'"]').textContent=entry.step+'/'+entry.recipe[2].length;
      }
      ui('.alk-title').textContent=q.recipe[1]+' '+q.recipe[0];
      ui('.alk-step').innerHTML=remaining.map((id,i)=>{
        const [emoji,name]=ingredients[id];
        return '<li '+(i===q.step?'aria-current="step"':i<q.step?'class="done"':'')+'>'+(i<q.step?'✓':emoji)+' '+name+'</li>';
      }).join('');
      ui('.alk-score').textContent='✦ '+score+' очков';
      ui('.alk-streak').textContent='Заказы: '+orders+'/'+cfg.count+(cfg.rush?' · ⚡ '+rushServed+'/'+cfg.rush:'')+(streak>1?' · ×'+streak:'');
      if(message!==undefined)ui('.alk-msg').textContent=message;
      const grid=ui('.alk-grid');
      if(grid.dataset.menu!==q.tray.join(',')){
        grid.dataset.menu=q.tray.join(',');
        grid.innerHTML=q.tray.map((id,i)=>{
          const [emoji,name]=ingredients[id];
          return '<button class="alk-pick" type="button" data-ingredient="'+id+'" aria-label="'+name+', клавиша '+(i+1)+'"><span aria-hidden="true">'+emoji+'</span><span>'+name+'</span><kbd aria-hidden="true">'+(i+1)+'</kbd></button>';
        }).join('');
      }
    }
    function choose(id){
      if(!active||gone||hiddenAt!==null)return;
      if(!updateClock()||!queue.some(q=>q.id===id)||id===selected)return;
      selected=id;refresh('Ты готовишь: '+current().recipe[0]+'.');
    }
    function pick(id){
      if(!active||gone||hiddenAt!==null)return;
      const before=selected,t=now();if(!updateClock(t)||selected!==before)return;
      const q=current(),target=q.recipe[2];
      if(!q.tray.includes(id))return;
      if(id!==target[q.step]){
        const hadStep=q.step>0;streak=0;q.step=Math.max(0,q.step-1);playSound('miss');
        refresh((hadStep?'Вернулись на шаг назад. ':'Не тот ингредиент. ')+'Серия сброшена. Нужен '+ingredients[target[q.step]][1]+'.',t);return;
      }
      q.step++;
      if(q.step<target.length){
        playSound('tap');refresh('Есть! Дальше: '+ingredients[target[q.step]][1]+'.',t);return;
      }
      const focusWasGrid=ui('.alk-grid').contains(document.activeElement);
      const wasQualified=qualified();orders++;if(q.urgent)rushServed++;streak++;best=Math.max(best,streak);
      // Pay on delivery, not individual picks: undoing and redoing steps cannot farm points.
      const bonus=target.length*10+20+Math.min(streak-1,4)*10+(q.urgent?40:0);score+=bonus;playSound('good');
      queue=queue.filter(x=>x!==q);refill(t);
      refresh('Подано! +'+bonus+(q.urgent?' (включая +40 за срочность).':'.')+(orders===1?' Теперь можешь выбирать между двумя заказами.':!wasQualified&&qualified()?' Цель уровня выполнена! Доиграй до сигнала.':orders===3&&cfg.guests===3?' Теперь у стойки три гостя.':''),t);
      if(focusWasGrid)ui('.alk-grid').focus({preventScroll:true});
    }
    function begin(){
      if(active||gone)return;active=true;const t=now();stop=t+ROUND;if(document.hidden)hiddenAt=t;
      body.innerHTML='<div class="alk-hud"><span class="alk-chip alk-timer">⏱ 60 с</span><span class="alk-chip alk-score"></span><span class="alk-chip alk-streak"></span></div><progress aria-label="Оставшееся время" max="60000" value="60000"></progress><div role="group" aria-label="Заказы, выбери карточку" class="alk-queue"></div><article class="alk-order"><h3 class="alk-title"></h3><ol class="alk-step" aria-label="Рецепт заказа"></ol></article><p class="alk-msg" role="status"></p><div tabindex="-1" class="alk-grid" role="group" aria-label="Ингредиенты, клавиши от 1 до '+cfg.slots+'"></div>';
      refill(t);refresh('Слева направо: шоколад, затем молоко.',t);ui('.alk-grid').focus({preventScroll:true});tick=setInterval(updateClock,120);
    }
    function onClick(e){
      if(e.target.closest('.alk-start')){begin();return;}
      const ticket=e.target.closest('.alk-ticket');if(ticket){choose(Number(ticket.dataset.ticket));return;}
      const b=e.target.closest('.alk-pick');if(b)pick(b.dataset.ingredient);
    }
    function onKey(e){
      if(!active||gone||hiddenAt!==null||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        if(queue.length>1){e.preventDefault();const i=queue.findIndex(q=>q.id===selected);choose(queue[(i+(e.key==='ArrowRight'?1:-1)+queue.length)%queue.length].id);}
        return;
      }
      if(!/^\d$/.test(e.key))return;const i=Number(e.key)-1,slots=current()?.tray||[];
      if(i>=0&&i<slots.length){e.preventDefault();pick(slots[i]);}
    }
    function visibility(){
      if(!active||gone)return;const t=now();
      if(document.hidden&&hiddenAt===null)hiddenAt=t;
      else if(!document.hidden&&hiddenAt!==null){const pause=t-hiddenAt;stop+=pause;for(const q of queue)q.deadline+=pause;hiddenAt=null;updateClock(t);}
    }
    function cleanup() {
      if(gone)return;gone=true;active=false;clearInterval(tick);
      document.removeEventListener('visibilitychange',visibility);
      wrap.removeEventListener('click',onClick);wrap.removeEventListener('keydown',onKey);
      api.signal?.removeEventListener('abort',cleanup);wrap.remove();
    }
    body.innerHTML='<div class="alk-intro"><h3>'+cfg.title+'</h3><p><strong>'+cfg.goal+'</strong> Собирай ингредиенты слева направо тапом или клавишами <strong>1–'+cfg.slots+'</strong>.</p><p>Начни с одного гостя. Нажми карточку или ← →, чтобы сменить заказ: собранные шаги сохраняются. Срочный отмечен молнией и даёт +40. Ошибка сбрасывает серию и отнимает один шаг.</p><p>Купон «Ты выбираешь, что заказываем» ждёт после четвёртого уровня.</p><button class="alk-start" type="button">Открыть кафе · 60 с</button></div>';
    wrap.addEventListener('click',onClick);wrap.addEventListener('keydown',onKey);
    document.addEventListener('visibilitychange',visibility);
    api.signal?.addEventListener('abort',cleanup,{once:true});
    if(api.signal?.aborted)cleanup();
    return cleanup;
  }
  (window.AdventLabGames??={}).kitchen={
    title:'Кухня на двоих',
    subtitle:'60 секунд · Рецепты и серии',
    description:'Шоколадки, сок, тортики и чебупицца. Выбирай, какой заказ отдать первым.',
    icon:'🍪', levels,
    start,
  };
})();
