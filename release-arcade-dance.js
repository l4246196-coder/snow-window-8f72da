/* A little original two-step suite. The score is a list of note events, not audio assets. */
(() => {
 'use strict';
 const END=45000;
 const COURSES=[
  {title:'Первые шаги',bars:9,ratio:.60,hit:185,calmHit:305,look:2500,phrase:'Сперва шаг через долю, в конце немного быстрее.',duet:[[0,2,4,6],[0,2,3,5,7],[0,1.5,3,4,5.5,7]],quiet:[[0,2,4,6],[0,2,4,6],[0,2,4,6]]},
  {title:'Шаг навстречу',bars:10,ratio:.64,hit:170,calmHit:285,look:2300,phrase:'В ответ на два шага Маши дважды вступает Дима. Слушай паузы между парами.',duet:[[0,2,4,6],[0,1,3,4,6,7],[0,1,2.5,4,5,6.5]],quiet:[[0,2,4,6],[0,2,3.5,6],[0,1.5,3,5,6.5]]},
  {title:'Поворот вальса',bars:11,ratio:.68,hit:148,calmHit:265,look:2150,phrase:'В середине шаг попадает между долями, а в конце ведущий меняется от фразы к фразе.',duet:[[0,1,2.5,4,6],[0,1.5,2.5,4,5.5,7],[0,1,2,3.25,4,5,6.5,7.25]],quiet:[[0,2,4,6],[0,1.5,3,5,6.5],[0,1.5,3.5,5,6.5]]},
  {title:'Полуночный бис',bars:12,ratio:.72,hit:114,calmHit:250,look:1950,phrase:'После вступления слушай короткие двойные шаги. К финалу пары сменяются синкопами.',duet:[[0,1,2,4,5.5,7],[0,1.5,2,3.5,4,5.5,6,7],[0,1,1.5,3,4,4.5,6,7]],quiet:[[0,2,3.5,5,6.5],[0,1.5,3,4.5,6,7],[0,1.5,3,4.5,6,7]]}
 ];
 const clampLevel=n=>Math.max(1,Math.min(4,Math.trunc(Number(n)||1)));
 const chapters=['Качнёмся влево','Шаг навстречу','Последний круг'];
 const motifs=[[0,2,4,2,0,3,2,1],[1,3,4,6,5,3,2,0],[4,2,1,3,5,4,2,0]];
 const scale=[60,62,64,67,69,72,74],roots=[48,53,55,50,53,55,48,53,48];
 const hz=m=>440*Math.pow(2,(m-69)/12);
 function compose(calm=false,level=1){
  const c=COURSES[clampLevel(level)-1],beatMs=END/(8*c.bars);
  const notes=[],song=new Map();
  for(let bar=0;bar<c.bars;bar++){
   const part=Math.floor(3*bar/c.bars),offset=bar*8;
   const rhythm=(calm?c.quiet:c.duet)[part];
   for(let j=0;j<rhythm.length;j++){
    const beat=offset+rhythm[j];if(beat<3)continue;
    const lane=level===1?(j+(bar%3===1?1:0)+(part===2&&j===3?1:0))%2:level===2?(Math.floor(j/2)+bar)%2:level===3?(j+bar+(part===2&&j>3?1:0))%2:(j+(bar%2)+(j>2&&part>0?1:0))%2;
    notes.push({t:beat*beatMs,lane});const degree=motifs[part][(j+bar)%8];song.set(beat,hz(scale[degree]));
   }
   for(let b=0;b<8;b+=2){if(!song.has(offset+b))song.set(offset+b,hz(roots[bar%roots.length]+(b%4===2?7:0)));}
  }
  return{notes,music:[...song.entries()].sort((a,b)=>a[0]-b[0]).map(([b,f])=>({t:b*beatMs,hz:f})),goal:Math.ceil(c.ratio*notes.length),beatMs,bars:c.bars};
 }
 const STAGE='<svg aria-hidden="true" class="dg-art" viewBox="0 0 360 110"><rect width="360" height="110" rx="14" fill="#24354c"/><path d="M0 65q45-30 98-5t90 1 98-3 74-8v60H0Z" fill="#344b5c"/><path d="M0 88q82-20 174-4t186-5v31H0Z" fill="#d2dedc"/><path d="M0 4q100 28 186 5 102 28 174-5" fill="none" stroke="#dac18d" stroke-width="2"/><g fill="#ffe5a2"><ellipse cx="22" cy="12" rx="3" ry="5"/><ellipse cx="74" cy="20" rx="3" ry="5"/><ellipse cx="130" cy="20" rx="3" ry="5"/><ellipse cx="180" cy="14" rx="3" ry="5"/><ellipse cx="236" cy="23" rx="3" ry="5"/><ellipse cx="289" cy="23" rx="3" ry="5"/><ellipse cx="335" cy="15" rx="3" ry="5"/></g><g fill="#f3d9ae"><circle cx="29" cy="40" r=".9"/><circle cx="72" cy="52" r="1.3"/><circle cx="282" cy="41" r="1.1"/><circle cx="317" cy="60" r="1"/></g><g fill="#28514d" stroke="#213e40" stroke-width="1.5"><path d="m38 32-13 22h7L18 76h15l-1 9h11v-9h15L45 54h7Z"/><path d="m315 32-12 21h6l-12 20h15v9h8v-9h13l-12-20h6Z"/></g><g class="dg-person dg-masha" stroke="#47363a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m120 73-3 15-6 7 11 1 7-18m10-4 3 11 8 7-11 2-8-16" fill="#756a75"/><path d="M114 57q4-14 15-11l13 3 6 22-4 6-29-1-3-7Z" fill="#c87e91"/><path d="m117 57-10 10-9-5m43-7 12 7 9-8" fill="none" stroke="#e9b9a2" stroke-width="5"/><path d="M116 44q-3-22 14-22t17 23l-2 9-9-6-10 4-13-2Z" fill="#795340"/><path d="M120 32q0 17 10 18 11 0 12-15l-10-6-5 5Z" fill="#f1c7ae"/><path d="m124 40 2 0m8 0h2" stroke="#365349"/><path d="M129 45q2 2 4-1" fill="none" stroke-width="1.2"/></g><g class="dg-person dg-dima" stroke="#44363b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m219 75-5 14-9 4 11 2 9-13m9-7 3 15 8 4-11 1-8-15" fill="#596772"/><path d="m211 52 11-7 13 1 10 10-4 20-30 1-4-10Z" fill="#e1c49c"/><path d="m212 54-12 6-8-8m47 5 10 8 7-5" fill="none" stroke="#eac0a6" stroke-width="5"/><path d="M214 30q-5 13 6 18 11 5 17-11l-2-9Z" fill="#efc7ac"/><path d="M212 34q-3-16 9-16l-2-3 12 4 4-2 6 8-2 11-5-7-2 5-6-7-11 9Z" fill="#4a3935"/><path d="m219 37 2 0m8 1 2 0"/><path d="M222 43q3 2 5-1" fill="none" stroke-width="1.2"/></g><g stroke="#594d51" stroke-width="1.9" fill="#a3a29d" stroke-linejoin="round"><path d="M168 88q-12-12-10-2 2 8 13 8m-3 0q1-16 10-16t15 16Z"/><path d="m167 80 1-10 7 4q6-2 9 0l6-5v12q-1 9-11 9-10-1-12-10Z"/><path d="m176 74 1 5m5-5-1 5m-8 3h1m8 0h1" fill="none"/><path d="m177 84 2 2 2-2" fill="#c9908d"/></g></svg>';
 function start(host,api){
  if(api.signal?.aborted)return ()=>{};
  const level=clampLevel(api.level),course=COURSES[level-1],LOOK=course.look;
  const root=document.createElement('section');root.className='dg-shell';root.dataset.level=String(level);root.tabIndex=-1;
  root.innerHTML=`<div class="dg-heading"><span>УРОВЕНЬ ${level} ИЗ 4</span><strong>${course.title}</strong></div>${STAGE}
   <div class="dg-intro"><p><b>45 секунд музыки.</b> Когда огонёк доходит до золотой черты, нажми кнопку с таким же значком. Дорожки читаются и без звука. ${course.phrase}</p>
   <div class="dg-choices"><button type="button" data-start="duet">♥ Дуэт · две кнопки</button><button type="button" data-start="calm">✦ Спокойно · одна кнопка</button></div><p class="dg-goals"></p></div>
   <div class="dg-play" hidden><div class="dg-hud"><strong class="dg-chapter"></strong><span class="dg-score"></span><span class="dg-time"></span></div>
   <div class="dg-track" aria-hidden="true"><div class="dg-line"></div><div class="dg-target"></div><div class="dg-flow"></div></div>
   <div class="dg-cue" aria-live="off"></div><div class="dg-pads"><button type="button" data-pad="0">♥ Маша <small>← / A</small></button><button type="button" data-pad="1">✦ Дима <small>→ / D</small></button></div>
   <div class="dg-bottom"><span class="dg-msg" role="status"></span><button type="button" class="dg-pause">Пауза</button></div></div>`;
  host.append(root);
  const q=s=>root.querySelector(s),starts=[...root.querySelectorAll('[data-start]')],pads=[...root.querySelectorAll('[data-pad]')];
  let gentle=false;try{gentle=window.matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.releaseRoomMotion==='still';}catch{}
  const standard=compose(false,level),slow=compose(true,level);
  q('.dg-goals').textContent='Цель: '+standard.goal+' из '+standard.notes.length+' шагов в дуэте или '+slow.goal+' из '+slow.notes.length+' в спокойном режиме. В спокойном режиме лампа подскажет момент без бегущей дорожки.';
  const intro=q('.dg-intro'),play=q('.dg-play'),track=q('.dg-track'),flow=q('.dg-flow'),scoreText=q('.dg-score'),chapter=q('.dg-chapter'),timeText=q('.dg-time'),cue=q('.dg-cue'),msg=q('.dg-msg'),pauseBtn=q('.dg-pause');
  let lobbyPaused=false,alive=true,mode='intro',calm=false,scoreSheet,decisions=[],noteEls=[],noteIdx=0,sndIdx=0,base=0,held=0,frame=0,lastInput=-10000,lastHitAt=-3000;
  let perfect=0,hits=0,combo=0,best=0,points=0,chapterShown=-1,secShown=-1,oldCue='',fxLane=-1,holdReason='';
  const ctl=new AbortController(),opt={signal:ctl.signal};
  function term(){return calm?course.calmHit:course.hit;}
  function tell(s){msg.textContent=s;}
  function stats(){scoreText.textContent=hits+' / '+scoreSheet.goal+' шагов';scoreText.setAttribute('aria-label','Попадания: '+hits+'. Для победы: '+scoreSheet.goal);}
  function sound(f){if(!document.hidden&&alive&&mode==='run'&&(typeof state==='undefined'||state.sound!==false))api.sound?.(f);}
  function elapsed(now){return held+Math.max(0,now-base);}
  function markMiss(i){decisions[i]='miss';combo=0;noteEls[i].hidden=true;}
  function statusText(t){
   const section=Math.min(2,Math.floor(3*Math.floor(t/(8*scoreSheet.beatMs))/scoreSheet.bars));
   if(section!==chapterShown){chapterShown=section;chapter.textContent=(section+1)+' / 3 · '+chapters[section];}
   const sec=Math.max(0,Math.ceil((END-t)/1000));
   if(sec!==secShown){timeText.textContent=sec+' с';secShown=sec;}
  }
  function draw(t){
   const target=scoreSheet.notes[noteIdx];
   const lead=performance.now()<base;
   const until=target?target.t-t:Infinity;
   const now=!lead&&target&&Math.abs(until)<=term(),soon=target&&until<1050;
   const sign=target?.lane?'✦ Дима':'♥ Маша';
   const next=lead?'Приготовься…':now?(calm?'Сейчас · хлопок!':'Сейчас · '+sign):soon?(calm?'Скоро хлопок…':'Скоро · '+sign):target?(t<scoreSheet.notes[0].t?'Слушай вступление…':'Между шагами…'):'Последние огоньки…';
   if(next!==oldCue){cue.textContent=next;oldCue=next;}
   cue.dataset.now=String(!!now);root.dataset.step=t-lastHitAt<240&&!gentle&&!calm?String(fxLane):'';
   pads.forEach((pad,i)=>pad.dataset.lit=String(!!now&&(calm||i===target?.lane)));
   if(!calm&&!gentle){
    for(let i=noteIdx;i<scoreSheet.notes.length;i++){
     const delta=scoreSheet.notes[i].t-t;if(delta>LOOK+250)break;
     const el=noteEls[i];const x=17+(delta/LOOK)*83;el.hidden=decisions[i]!==null||x>105||x<0;
     if(!el.hidden)el.style.left=x.toFixed(2)+'%';
    }
   }
   statusText(t);
  }
  function advance(t){
   const {notes,music}=scoreSheet;
   while(noteIdx<notes.length&&(decisions[noteIdx]!==null||t>notes[noteIdx].t+term())){
    if(decisions[noteIdx]===null){markMiss(noteIdx);tell('Ничего, следующий шаг твой.');}
    noteIdx++;
   }
   let n=null;while(sndIdx<music.length&&music[sndIdx].t<=t){n=music[sndIdx++];}
   if(n&&t-n.t<125)sound(n.hz); // Skip stale cues rather than playing a burst on a slow frame.
   draw(t);
  }
  function clear(){if(!alive)return;alive=false;mode='closed';cancelAnimationFrame(frame);ctl.abort();api.signal?.removeEventListener('abort',clear);if(lobbyPaused){lobbyPaused=false;score.scene('room');}root.remove();}
  function result(){
   if(!alive||mode==='done')return;mode='done';cancelAnimationFrame(frame);
   const won=hits>=scoreSheet.goal;clear();
   api.finish({won,level,score:points,label:won?'Мы попали в ритм!':'Ещё один танец?',details:'Попадания: '+hits+' из '+scoreSheet.notes.length+' (цель '+scoreSheet.goal+'). Точно в такт: '+perfect+'. Лучшая серия: '+best+'.'});
  }
  function tick(){
   if(!alive||mode!=='run')return;if(document.hidden){pause(true);return;}
   const now=performance.now(),t=elapsed(now);if(now>=base)advance(t);else draw(held);
   if(t>=END){result();return;}frame=requestAnimationFrame(tick);
  }
  function begin(isCalm){
   if(!alive||mode!=='intro'||document.hidden)return;
   // The existing 74 BPM lobby score would conflict with the new 96 BPM dance.
   if(typeof score!=='undefined'&&typeof score?.scene==='function'){score.scene('');lobbyPaused=true;}
   calm=isCalm;scoreSheet=calm?slow:standard;mode='run';intro.hidden=true;play.hidden=false;root.dataset.mode=calm?'calm':'duet';
   root.dataset.still=String(calm||gentle);track.hidden=calm||gentle;
   pads[1].hidden=calm;if(calm)pads[0].innerHTML='✦ Хлопок <small>Пробел / любая стрелка</small>';
   decisions=scoreSheet.notes.map(()=>null);
   noteEls=scoreSheet.notes.map(n=>{const el=document.createElement('i');el.className='dg-note dg-lane-'+n.lane;el.textContent=n.lane?'✦':'♥';el.hidden=true;flow.append(el);return el;});
   held=0;base=performance.now();stats();tell('Китти занял место в первом ряду.');root.focus({preventScroll:true});tick();
  }
  function hit(lane){
   if(!alive||mode!=='run'||document.hidden)return;const now=performance.now();if(now<base)return;
   const t=elapsed(now);if(t>=END){advance(t);result();return;}
   if(now-lastInput<90)return;lastInput=now;advance(t);
   const cur=scoreSheet.notes[noteIdx];if(!cur)return;
   const delta=t-cur.t;if(Math.abs(delta)>term()){tell('Рановато. Дождись слова «Сейчас».');return;}
   if(!calm&&lane!==cur.lane){markMiss(noteIdx++);tell('Другой шаг. Смотри на значок следующего огонька.');draw(t);return;}
   const strict=Math.abs(delta)<Math.round(term()*(calm?.46:.49));
   if(strict)perfect++;hits++;combo++;best=Math.max(best,combo);points+=(strict?100:70)+Math.min(10,combo);
   noteEls[noteIdx].hidden=true;decisions[noteIdx++]=strict?'perfect':'good';lastHitAt=t;fxLane=cur.lane;
   tell(combo%5===0?'Китти мурчит: '+combo+' шагов подряд!':strict?'Точно в такт!':'Поймали!');stats();draw(t);
  }
  function pause(hidden){
   if(!alive||mode!=='run')return;
   held=Math.min(END,elapsed(performance.now()));mode='pause';holdReason=hidden?'Ты вернулся. Танец ждёт.':'Музыка на паузе.';
   cancelAnimationFrame(frame);root.dataset.step='';pads.forEach(b=>{b.disabled=true;b.dataset.lit='false';});
   cue.textContent='Пауза';cue.dataset.now='false';tell(holdReason+' Нажми «Продолжить».');pauseBtn.textContent='Продолжить';
  }
  function resume(){
   if(!alive||mode!=='pause'||document.hidden)return;mode='run';base=performance.now()+900;oldCue='';lastInput=-10000;
   pads.forEach(b=>b.disabled=false);pauseBtn.textContent='Пауза';tell('Возвращаемся в тот же такт.');root.focus({preventScroll:true});tick();
  }
  starts.forEach(b=>b.addEventListener('click',()=>begin(b.dataset.start==='calm'),opt));
  pads.forEach((b,i)=>{
   b.addEventListener('pointerdown',e=>{if(e.isPrimary===false||e.button!==0)return;e.preventDefault();hit(i);},opt);
   b.addEventListener('click',e=>{if(e.detail===0)hit(i);},opt); // Native keyboard / assistive-technology activation, not duplicate pointer click.
  });
  pauseBtn.addEventListener('click',()=>mode==='run'?pause(false):resume(),opt);
  root.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
   if(e.code==='KeyP'&&(mode==='run'||mode==='pause')){e.preventDefault();mode==='run'?pause(false):resume();return;}
   if(mode!=='run')return;let lane;
   if(['ArrowLeft','KeyA','Digit1'].includes(e.code))lane=0;
   else if(['ArrowRight','KeyD','Digit2'].includes(e.code))lane=1;
   else if(calm&&e.code==='Space'&&e.target.tagName!=='BUTTON')lane=0;
   else return;e.preventDefault();hit(lane);
  },opt);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true);},opt);
  api.signal?.addEventListener('abort',clear,{once:true});starts[gentle?1:0].focus({preventScroll:true});return clear;
 }
 (window.ReleaseArcade??={}).dance={title:'Танец под гирляндой',description:'Нажимай в такт, чтобы Маша и Дима станцевали под своей ёлкой. Можно одной кнопкой и без звука.',icon:'♫',levels:COURSES.map((c,i)=>{const a=compose(false,i+1),b=compose(true,i+1);return {title:c.title,goal:'Дуэт: '+a.goal+' из '+a.notes.length+' шагов. Одной кнопкой: '+b.goal+' из '+b.notes.length+'.'};}),start};
})();
