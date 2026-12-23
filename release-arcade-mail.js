/* A self-contained, optional game. No reads/writes to Advent's calendar, keys or saves. */
(() => {
  'use strict';
  const levels=[
    {title:'Соседская почта',goal:'Доставь 8 из 12 писем; в последней смене читай новый адрес.',total:12,goalN:8,tempo:1,band:1},
    {title:'Экспресс на ёлку',goal:'Доставь 10 из 14. Следи за экспресс-почтой и переадресацией.',total:14,goalN:10,tempo:.98,band:.99},
    {title:'Обратный адрес',goal:'Доставь 12 из 16. Письма с пометкой «Возврат» отправляй тому, кто их написал.',total:16,goalN:12,tempo:.96,band:.96},
    {title:'Круговой маршрут',goal:'Доставь 15 из 18. Транзит идёт на следующую станцию, возврат к отправителю.',total:18,goalN:15,tempo:.94,band:.94}
  ];
  const destinations=['Кухня','Ёлка','Домик'];
  const paths=[
    '<path d="M4 10h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 11h2a3 3 0 0 1 0 6h-2M7 6q-2-2 0-4m5 5q-2-2 0-4"/>',
    '<path d="m12 2-6 7h3l-5 6h4l-4 4h16l-4-4h4l-5-6h3zM12 19v3"/>',
    '<path d="m2 12 10-9 10 9M5 10v11h14V10M9 21v-4a3 3 0 0 1 6 0v4"/>'
  ];
  const svg=(content,box='0 0 24 24')=>'<svg aria-hidden="true" viewBox="'+box+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+content+'</svg>';
  const cat=svg('<g stroke="#534244" stroke-width="2.6"><path fill="#aaa0a0" d="M15 46Q8 38 12 27L8 9Q8 5 12 7l17 11q11-4 22 0L68 6q4-2 4 3l-2 19q5 14-4 22q-9 10-25 9q-18 2-26-13Z"/><path fill="#e4b7ac" d="m13 13 3 13 8-6Zm51 8 4 4 1-13Z" stroke="none"/><g stroke="#6b6063" stroke-width="3"><path d="m32 18 2 7m7-8v8m9-7-2 7M14 31l7 3m46-3-7 3M35 54l2 4m9-4-1 4"/></g><path fill="#faf0db" d="M20 37q4-10 13-4q-3 10-13 4Zm28-4q10-6 14 4q-10 6-14-4Z"/><path d="m27 33-1 4m28-4 1 4" stroke-width="3.5"/><path fill="#ce8988" d="m36 40 4 4 4-4Z"/><path d="M40 43q-2 5-7 3m7-3q3 5 7 3M24 42 8 39m16 7L7 47m49-5 17-3M56 46l17 1"/><path fill="#ba594c" d="m26 17-9-5 12-6 13 5 8-5 7 8-8 3-10-2-11 5Z"/><path fill="#ffe4a8" d="m36 8 6 1-1 7-6-2Z"/></g>', '0 0 82 62');
  const envelope=svg('<rect x="2" y="5" width="20" height="14" rx="2" fill="#fff3cd"/><path d="m3 7 9 7 9-7M3 18l6-6m12 6-6-6"/>');
  function plan(i,prev,level,cfg,random=Math.random){
    const shift=Math.min(2,Math.floor(i*3/cfg.total)), n=shift===0?2:3;
    let to=Math.floor(random()*n);
    if(i===1)to=1-prev;
    if(i===Math.ceil(cfg.total/3))to=2;
    const second=Math.ceil(cfg.total/3),third=Math.ceil(2*cfg.total/3);
    const transit=level===4&&shift===2&&(i-third)%3===0;
    const returned=level>=3&&!transit&&shift>0&&(i-second)%4===1;
    const reroute=!returned&&!transit&&(shift===2&&(i-third)%4!==2||level>=2&&shift===1&&(i-second)%2===0);
    const express=level>=2&&!returned&&!transit&&i>1&&i%4===2;
    const other=()=> (to+1+Math.floor(random()*(n-1)))%n;
    const kind=transit?'transit':returned?'return':reroute?'reroute':'plain';
    const old=reroute?other():returned?to:null,address=transit?(to+n-1)%n:returned?other():to;
    return {shift,n,to,old,address,kind,express,center:[.48,.55,.49,.52][i%4],half:[.195,.155,.135][shift]*cfg.band,duration:[4700,3990,3400][shift]*cfg.tempo*(express?.88:1)};
  }
  function judge(address,t,p){
    if(address===p.to && Math.abs(t-p.center)<=p.half+1e-8){
      return Math.abs(t-p.center)<p.half*.44?'perfect':'ok';
    }
    return address===null?'expired':address!==p.to?'address':t<p.center?'early':'late';
  }
  function start(host,api){
    if(api.signal?.aborted)return;
    const level=Math.max(1,Math.min(4,Number.parseInt(api.level,10)||1)),cfg=levels[level-1],TOTAL=cfg.total,GOAL=cfg.goalN;
    const root=document.createElement('section');
    root.className='km-mail';
    root.setAttribute('aria-label','Почта Китти');
    host.appendChild(root);
    let ended=false,started=false,paused=false,raf=0,elapsed=0,last=0,phase='guide',statusRegion='';
    let i=0,delivered=0,perfect=0,score=0,display=0,prev=-1,p=null, lastStage=-1, cameBack=false;
    const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;
    let gentle=motion, suspended=0;
    const removers=[];
    const on=(el,type,fn)=>{el.addEventListener(type,fn);removers.push(()=>el.removeEventListener(type,fn));};
    const q=s=>root.querySelector(s);
    function stopLoop(){if(raf)cancelAnimationFrame(raf);raf=0;}
    function cleanup(){if(ended)return;ended=true;stopLoop();while(removers.length)removers.pop()();}
    if(api.signal)on(api.signal,'abort',cleanup);
    const trayButtons=destinations.map((d,k)=>'<button class="km-bin" data-bin="'+k+'" type="button" aria-label="'+d+', клавиша '+(k+1)+'">'+svg(paths[k])+'<span>'+d+'</span><kbd>'+(k+1)+'</kbd></button>').join('');
    root.innerHTML='<div class="km-mast"><div class="km-headcat">'+cat+'</div><div><span class="km-eyebrow">Зимняя почта · № 24</span><h3>'+cfg.title+'</h3></div><div class="km-postmark" aria-hidden="true">МЯУ<br>ПОЧТА</div></div>'+
      '<div class="km-intro"><p>Китти перепутал лотки. Когда письмо доедет до полосы <strong>«Печать»</strong>, нажми на его адрес. Доставь <strong>'+GOAL+' из '+TOTAL+' писем</strong>.</p>'+
      '<p class="km-demo">'+envelope+' <span>→</span> ▧ <span>→</span> '+svg(paths[0])+' Кухня</p><p class="km-tip">Сначала два лотка, затем три. При переадресации нужен новый адрес.'+(level>=2?' Экспресс едет быстрее.':'')+(level>=3?' Возврат отправь тому, от кого письмо.':'')+(level>=4?' Для транзита выбери следующую станцию по схеме на письме.':'')+' Клавиши: 1, 2, 3.</p>'+
      '<label class="km-option"><input type="checkbox" class="km-gentle"> Без спешки: письмо ждёт на печати</label><button class="km-start" type="button">Открыть почту</button></div>'+
      '<div class="km-game" hidden><div class="km-meta"><span class="km-num"></span><span class="km-count"></span><button type="button" class="km-break">Пауза</button></div>'+
      '<div class="km-stage"></div><div class="km-letter" role="status" aria-live="polite" aria-atomic="true"><span class="km-zip">✦ АДВЕНТ · ЛИЧНО В ЛАПЫ</span><div class="km-envelope-label"><span class="km-old"></span><b class="km-target"></b></div><div class="km-rule"></div></div>'+
      '<div class="km-belt" aria-hidden="true"><div class="km-zone"><span>Печать</span></div><div class="km-cursor">'+envelope+'</div></div>'+
      '<p class="km-msg" role="status" aria-live="polite" aria-atomic="true"></p><div class="km-bins">'+trayButtons+'</div></div>';
    const bins=Array.from(root.querySelectorAll('.km-bin'));
    const cursor=q('.km-cursor'),zone=q('.km-zone'), msg=q('.km-msg'),pauseButton=q('.km-break');
    q('.km-gentle').checked=gentle;
    function schedule(){if(!ended&&!paused&&!raf){last=performance.now();raf=requestAnimationFrame(tick);}}
    function draw(t){
      display=t;
      const area=t<p.center-p.half?'before':t>p.center+p.half?'after':'in';
      if(!gentle || area==='in')cursor.style.left=(t*100)+'%';
      if(area!==statusRegion){
        statusRegion=area;root.dataset.timing=area;
        if(area==='in')msg.textContent='Печать! Жми на адрес.';
        else if(area==='after')msg.textContent='Мимо печати… Следом придёт другое письмо.';
        else msg.textContent='Письмо в пути…';
      }
    }
    function finish(){
      cleanup();const won=delivered>=GOAL;
      api.finish({score,won,label:won?'Смена закрыта!':'Почта закроется чуть позже',details:'Доставлено '+delivered+' из '+TOTAL+' · точно в центр: '+perfect+'.'});
    }
    function next(){
      if(i>=TOTAL){finish();return;}
      p=plan(i,prev,level,cfg);prev=p.to;phase='move';elapsed=0;statusRegion='';root.dataset.result='';
      q('.km-num').textContent='Письмо '+(i+1)+' / '+TOTAL;
      q('.km-count').textContent='Доставлено: '+delivered+' · цель '+GOAL;
      q('.km-stage').textContent=['I · Письма соседям','II · Открыт домик Китти','III · Читай новый адрес'][p.shift];
      const old=q('.km-old');old.hidden=p.old===null;
      root.dataset.route=p.kind;
      old.textContent=p.old===null?'':(p.kind==='return'?'От кого: ':'Было: ')+destinations[p.old];
      q('.km-target').innerHTML=svg(paths[p.address])+' '+(p.kind==='reroute'?'Теперь: ':p.kind==='return'?'Кому: ':p.kind==='transit'?'Метка: ':'')+destinations[p.address];
      const rule=q('.km-rule');rule.hidden=p.kind!=='return'&&p.kind!=='transit'&&!p.express;
      rule.textContent=p.kind==='return'?'↩ Возврат: поставь печать отправителя.':p.kind==='transit'?'↻ Транзит: следующая после метки! Кухня → Ёлка → Домик → Кухня.':p.express?'⚡ Экспресс: печать придёт быстрее.':'';
      bins.forEach((b,k)=>{b.hidden=k>=p.n;b.disabled=k>=p.n;});
      zone.style.left=(100*(p.center-p.half))+'%';zone.style.width=(200*p.half)+'%';
      cursor.style.left='0%';
      draw(0);if(lastStage!==p.shift){msg.textContent=['Два адреса. Жди печати.','Новый лоток: домик Китти.','Сверяйся с новым адресом!'][p.shift];lastStage=p.shift;}
    }
    function resolve(k){
      if(ended||paused||phase!=='move'||(k!==null&&(k<0||k>=p.n)))return;
      const r=judge(k,display,p);const good=r==='ok'||r==='perfect';
      if(good){delivered++;score+=r==='perfect'?120:90;if(r==='perfect')perfect++;}
      root.dataset.result=good?'good':'oops';
      msg.textContent=({perfect:'Ровно по центру! Китти одобряет.',ok:'Печать на месте. Доставлено!',expired:'Письмо уехало без печати.',address:(p.kind==='return'?'Возврат идёт отправителю: '+destinations[p.to]+'.':p.kind==='transit'?'Следующая станция: '+destinations[p.to]+'.':'Не тот лоток. Смотри адрес на письме.'),early:'Рановато. Подожди, пока письмо въедет в полосу.',late:'Поздновато. Лови письмо на полосе.'})[r];
      q('.km-count').textContent='Доставлено: '+delivered+' · цель '+GOAL;
      if(typeof api.sound==='function')api.sound(good?(r==='perfect'?784:659):262);
      phase='feedback';elapsed=0;i++;
    }
    function tick(now){
      raf=0;if(ended||paused)return;
      const delta=Math.max(0,Math.min(200,now-last));last=now;
      elapsed+=delta;
      if(phase==='move'){
        if(gentle && elapsed>=p.duration*p.center)elapsed=p.duration*p.center;
        let t=Math.min(1,elapsed/p.duration);
        // In the calm mode replace continuous lateral travel with an arrival cue.
        if(gentle)t=elapsed>=p.duration*p.center?p.center:0;
        draw(t);if(!gentle&&t>=1)resolve(null);
      }else if(phase==='feedback'&&elapsed>=900){next();}
      if(!ended&&!paused)raf=requestAnimationFrame(tick);
    }
    function pause(){
      if(!started||ended)return;
      paused=!paused;root.classList.toggle('km-paused',paused);
      if(paused){stopLoop();suspended=display;pauseButton.textContent='Продолжить';pauseButton.setAttribute('aria-pressed','true');msg.textContent='Почта на паузе.';}
      else {pauseButton.textContent='Пауза';pauseButton.setAttribute('aria-pressed','false');statusRegion='';if(phase==='move')draw(suspended);else msg.textContent='Продолжаем смену.';schedule();}
    }
    on(q('.km-start'),'click',()=>{
      if(started||ended)return;
      started=true;gentle=q('.km-gentle').checked;q('.km-intro').hidden=true;q('.km-game').hidden=false;
      root.classList.toggle('km-gentle-mode',gentle);next();bins[0].focus();schedule();
    });
    on(pauseButton,'click',pause);
    bins.forEach((b,k)=>on(b,'click',()=>resolve(k)));
    on(document,'keydown',e=>{
      if(!started||ended||e.defaultPrevented||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
      const k=e.key==='1'?0:e.key==='2'?1:e.key==='3'?2:-1;
      if(k>=0){e.preventDefault();resolve(k);}
      else if(e.code==='KeyP'){e.preventDefault();pause();}
    });
    on(document,'visibilitychange',()=>{
      if(document.hidden&&started&&!paused&&!ended){cameBack=true;pause();}
      else if(!document.hidden&&cameBack){cameBack=false;msg.textContent='Смена на паузе. Нажми «Продолжить».';}
    });
    return cleanup;
  }
  (window.ReleaseArcade??={}).mail={title:'Почта Китти',description:'Поставь лапку-печать и отправь письмо по адресу.',icon:'✉',levels:levels.map(({title,goal})=>({title,goal})),start};
})();
