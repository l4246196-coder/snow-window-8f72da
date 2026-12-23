(() => {
  'use strict';
  const ns = 'lab-garland';
  const shapes = [
    { name: 'Ёлочка', glyph: '▲', fill: '#2a8168', light: '#b7f3cc' },
    { name: 'Звезда', glyph: '★', fill: '#a85c20', light: '#ffdd83' },
    { name: 'Снежинка', glyph: '❄', fill: '#3978a8', light: '#c4eaff' },
    { name: 'Сердце', glyph: '♥', fill: '#ad4663', light: '#ffd0e1' },
  ];
  const css = `
  .lab-garland{--garland-forest:#142b36;--garland-night:#131c31;display:grid;gap:clamp(.65rem,2vw,1.1rem);max-width:680px;margin:auto;padding:clamp(.65rem,2vw,1.25rem);color:#fff3dc;background:radial-gradient(ellipse at 38% 3%,#244b49 0%,transparent 64%),linear-gradient(145deg,var(--garland-forest),var(--garland-night));border:1px solid #879c9c;border-radius:26px;box-shadow:0 12px 32px #1013275c;text-align:center;isolation:isolate;}
  .lab-garland h3,.lab-garland p{margin:0;color:inherit}
  .lab-garland-head{display:flex;justify-content:center;flex-wrap:wrap;column-gap:1rem;row-gap:.2rem;font-size:.95rem;letter-spacing:.02em}
  .lab-garland-head strong{font-weight:750;color:#ffe399}
  .lab-garland-status{line-height:1.3;min-height:2.6em;display:grid;place-items:center}
  .lab-garland-status span{color:#f4d4a0}
  .lab-garland-rail{position:relative;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(4px,1vw,12px);padding-top:12px}
  .lab-garland-rail::before{content:'';position:absolute;inset:0 5% auto;height:24px;border:2px solid #d5bd8775;border-top:none;border-radius:0 0 52% 52%;pointer-events:none}
  .lab-garland-lamp{position:relative;display:grid;justify-items:center;place-content:center;min-height:98px;gap:2px;box-sizing:border-box;cursor:pointer;touch-action:manipulation;color:#fff4dc;background:#21304b;border:2px solid #e8dfb062;border-radius:16px;font:inherit;transition:background .08s,color .08s,box-shadow .08s;box-shadow:inset 0 -3px 0 #11192d}
  .lab-garland-lamp[aria-disabled=true]{cursor:default}
  .lab-garland-lamp:focus-visible,.lab-garland-action:focus-visible{outline:3px solid #fff3bd;outline-offset:3px}
  .lab-garland-lamp .lab-garland-glyph{display:grid;place-items:center;width:clamp(30px,8vw,50px);height:clamp(30px,8vw,50px);line-height:1;font-family:system-ui,sans-serif;font-size:clamp(23px,6.3vw,37px);background:var(--bulb);border:1px solid var(--glow);border-radius:55% 55% 48% 48%;color:#fff;box-shadow:inset 0 -2px 3px #01092455}
  .lab-garland-lamp .lab-garland-name{font-size:clamp(.58rem,2.4vw,.9rem);line-height:1.2}
  .lab-garland-lamp kbd{font-family:inherit;font-size:.74rem;color:#ffe6ad;line-height:1.15}
  .lab-garland-lamp[data-active=true]{background:var(--glow);color:#172130;border-color:#fff;box-shadow:0 0 0 2px var(--bulb),0 0 20px var(--bulb);}
  .lab-garland-lamp[data-active=true] kbd{color:#172130}
  .lab-garland-lamp[data-active=true] .lab-garland-glyph{background:#fff;color:var(--bulb)}
  .lab-garland-beats{min-height:21px;display:flex;flex-wrap:wrap;gap:4px;justify-content:center;color:#ffdca5;font-size:1.08rem;line-height:1.1}
  .lab-garland-beats .lit{color:#fff8cc;text-shadow:0 0 8px #fbc454}
  .lab-garland-foot{display:flex;gap:.45rem;justify-content:center;align-items:center;flex-wrap:wrap}
  .lab-garland-action{cursor:pointer;min-height:44px;padding:.3rem .85rem;color:#fff4dc;border:1px solid #e5c68894;background:#26344b;border-radius:12px;font:inherit;touch-action:manipulation}
  .lab-garland-action[aria-disabled=true]{opacity:.64;cursor:default}
  .lab-garland-action[hidden]{display:none}
  .lab-garland-action[data-next]{background:#e8bc83;color:#2c2930;border-color:#ffe8b7;font-weight:700}
  .lab-garland-rule{display:grid;gap:3px;padding:.55rem .75rem;margin-inline:auto;border:1px dashed #b69b6b85;border-radius:12px;max-width:49ch;background:#101b2c77;line-height:1.28}
  .lab-garland-rule strong{color:#ffe09f}.lab-garland-rule span{font-size:.91em;color:#e3e7df}
  .lab-garland [data-shift=true]{animation:garland-shift .55s ease-out}
  @keyframes garland-shift{0%{transform:translateX(var(--garland-from));opacity:.58}100%{transform:translateX(0);opacity:1}}
  @media(prefers-reduced-motion:reduce){.lab-garland [data-shift=true]{animation:none}}
  @media(max-width:385px){.lab-garland-rail{gap:4px}.lab-garland-lamp{min-height:80px;padding:2px}.lab-garland-foot{font-size:.85rem}}
  @media(max-height:500px) and (orientation:landscape){.lab-garland{gap:.4rem;padding:.45rem .65rem}.lab-garland-lamp{min-height:77px}.lab-garland-status{min-height:2.1em}.lab-garland-rail{padding-top:6px}}
  @media(prefers-reduced-motion:reduce){.lab-garland-lamp{transition:none}}
  `;
  const COURSES=[
    {title:'Первые огоньки',goal:'Пять узоров по 3–7 огней: прямо, с конца, по форме.',lengths:[3,4,5,6,7],rules:['plain','plain','plain','reverse','swap'],pace:1},
    {title:'Зеркальное окно',goal:'Пять узоров по 4–8 огней: чаще меняй направление и следи за перестановками.',lengths:[4,5,6,7,8],rules:['plain','reverse','swap','reverse','swap'],pace:.92},
    {title:'Двойное отражение',goal:'Пять узоров по 4–9 огней. После перестановки прочитай финал с конца.',lengths:[4,5,7,8,9],rules:['plain','reverse','swap','reverseSwap','reverseSwap'],pace:.85},
    {title:'Полуночная гирлянда',goal:'Пять узоров по 5–10 огней. В финале вся гирлянда сдвигается, а ответ начинается с конца.',lengths:[5,6,7,9,10],rules:['plain','reverse','swap','reverseSwap','wheel'],pace:.8}
  ];
  const TONES = [440, 554.37, 659.25, 830.61];
  const RULES = {
    plain:{title:'Как показано',line:'Повторяй огни в том же порядке.'},
    reverse:{title:'С конца',line:'Первой нажми последнюю вспыхнувшую лампочку, дальше двигайся назад.'},
    swap:{title:'По форме, не по месту',line:'Две лампочки поменяются местами. Повтори исходный порядок фигур на их новых местах.'},
    reverseSwap:{title:'Зеркало после обмена',line:'Две лампочки поменяются местами. Ищи фигуры на новых местах и отвечай с последней к первой.'},
    wheel:{title:'Полуночный поворот',line:'Все четыре огня сдвинутся на одно место вправо, а крайний вернётся влево. Нажми формы в обратном порядке.'}
  };
  (window.AdventLabGames ??= {}).lights = {
    title: 'Гирлянда на память',
    subtitle:'Четыре гирлянды по пять узоров',
    levels:COURSES.map(({title,goal})=>({title,goal})),
    description: 'На каждом уровне пять узоров. Пройди четвёртый уровень, чтобы получить купон «Ты выбираешь, что смотрим вечером».',
    icon: '✦',
    start(host, api) {
      const level=Math.max(1,Math.min(4,Math.trunc(Number(api.level)||1))),course=COURSES[level-1],MAX=course.rules.length;
      const seen=new Set(),length=()=>course.lengths[round-1];
      const root=document.createElement('section');root.dataset.level=String(level);
      root.className=ns;root.tabIndex=-1;root.setAttribute('aria-label','Гирлянда на память');
      root.innerHTML=`<style>${css}</style>
        <div class="${ns}-head"><span>Узор <strong data-round>1 / 5</strong></span><span>Ошибок в запасе <strong data-lives>2</strong></span><span>Очки <strong data-score>0</strong></span></div>
        <div class="${ns}-rule"><strong data-rule></strong><span data-rule-note></span></div>
        <p class="${ns}-status" aria-live="polite" aria-atomic="true"></p>
        <div class="${ns}-rail" role="group" aria-label="Лампочки. Клавиши от одного до четырёх выбирают место слева направо.">
         ${shapes.map((s,i)=>`<button type="button" class="${ns}-lamp" data-lamp="${i}" aria-keyshortcuts="${i+1}" aria-disabled="true"><span class="${ns}-glyph" aria-hidden="true"></span><span class="${ns}-name"></span><kbd>${i+1}</kbd></button>`).join('')}
        </div>
        <div class="${ns}-beats" aria-hidden="true"></div>
        <div class="${ns}-foot"><button class="${ns}-action" data-next type="button">Посмотреть пример</button><button class="${ns}-action" data-repeat type="button" hidden>Повторить показ · 1</button></div>`;
      host.append(root);
      const q=sel=>root.querySelector(sel),buttons=[...root.querySelectorAll('[data-lamp]')],status=q('.lab-garland-status'),beats=q('.lab-garland-beats');
      const repeat=q('[data-repeat]'),next=q('[data-next]'),sRound=q('[data-round]'),sLives=q('[data-lives]'),sScore=q('[data-score]'),sRule=q('[data-rule]'),sRuleNote=q('[data-rule-note]');
      const control=new AbortController(),opt={signal:control.signal},normal=[0,1,2,3];
      let round=1,errorsLeft=2,score=0,cleared=0,sequence=[],answer=[],mapping=normal.slice(),pair=[0,1],entered=0,replayed=false;
      let practice=false,phase='ready',stopped=false,pulse,active=-1,timer,deadline=0,pending=null,left=0,nextAction=null;
      const rule=()=>course.rules[round-1];
      const backwards=()=>['reverse','reverseSwap','wheel'].includes(rule());
      const exchanged=()=>['swap','reverseSwap'].includes(rule());
      const words=t=>{status.textContent=t;};
      const sound=v=>{if(!document.hidden&&!stopped)api.sound?.(v);};
      const clearStep=()=>{clearTimeout(timer);pending=null;};
      function arm(ms){
        if(!pending||document.hidden||stopped)return;
        deadline=performance.now()+ms;timer=setTimeout(()=>{if(stopped)return;const fn=pending;pending=null;fn?.();},ms);
      }
      function defer(fn,ms){clearStep();left=ms;pending=fn;arm(ms);}
      function setMode(v){
        phase=v;root.dataset.phase=v;
        buttons.forEach(b=>b.setAttribute('aria-disabled',String(v!=='input')));
        repeat.hidden=practice||v!=='input';repeat.disabled=!!replayed;
        repeat.setAttribute('aria-disabled',String(replayed||v!=='input'||practice));repeat.textContent=replayed?'Показ использован':'Повторить показ · 1';
        next.hidden=v!=='ready';next.disabled=v!=='ready';
      }
      function updateStats(){sRound.textContent=round+' / '+MAX;sLives.textContent=String(errorsLeft);sScore.textContent=String(score);}
      function hint(){
        const r=RULES[rule()];sRule.textContent=(practice?'Пример · ':'Узор '+round+' · ')+r.title;sRuleNote.textContent=r.line;
      }
      function lamps(order, animate=false){
        const previous=mapping;mapping=order.slice();
        buttons.forEach((b,slot)=>{
          const n=mapping[slot],s=shapes[n];b.dataset.shape=n;
          b.querySelector('.'+ns+'-glyph').textContent=s.glyph;b.querySelector('.'+ns+'-name').textContent=s.name;
          b.style.setProperty('--bulb',s.fill);b.style.setProperty('--glow',s.light);
          b.setAttribute('aria-label',(slot+1)+'. '+s.name);
          const old=previous.indexOf(n);b.style.setProperty('--garland-from',((old-slot)*100)+'%');
          b.dataset.shift=String(animate&&old!==slot);
        });
      }
      function flash(n){
        active=n;buttons.forEach((b,i)=>b.dataset.active=String(n!==-1&&mapping[i]===n&&!document.hidden));
      }
      function bar(count){beats.innerHTML=sequence.map((_,i)=>i<count?'<span class="lit">◆</span>':'<span>◇</span>').join('');}
      function resetBoard(){clearTimeout(pulse);flash(-1);lamps(normal);flash(-1);}
      function ready(message,label,action){
        const takeFocus=document.activeElement===document.body||root.contains?.(document.activeElement);
        setMode('ready');next.textContent=label;nextAction=action;words(message);if(takeFocus)next.focus({preventScroll:true});
      }
      function exampleIntro(){
        seen.add(rule());practice=true;sequence=[];replayed=false;entered=0;updateStats();hint();resetBoard();bar(0);
        const initial=round===1?'Уровень '+level+' · '+course.title+'. Собери пять узоров. Можно ошибиться дважды. Один повтор показа на узор. ':'';
        ready(initial+'Сначала пример из двух огней. Здесь ошибки не считаются.','Посмотреть пример',()=>begin(true));
      }
      function actualIntro(){
        practice=false;sequence=[];entered=0;updateStats();hint();resetBoard();bar(0);
        ready('Пример готов. Зачётный узор будет новым: '+length()+' огней.','Начать узор '+round,()=>begin(false));
      }
      function makeSeq(length){
        const arr=[];
        for(let i=0;i<length;i++){
          let n=Math.floor(Math.random()*4);
          if(n===arr[i-1])n=(n+1+Math.floor(Math.random()*3))%4;
          arr.push(n);
        }
        return arr;
      }
      function begin(isExample){
        practice=isExample;entered=0;replayed=false;
        sequence=practice?(backwards()?[2,0]:exchanged()?[1,3]:[0,1]):makeSeq(length());
        // Both shuffled shapes occur in the actual preview; retries preserve this exact swap.
        if(exchanged()){const unique=[...new Set(sequence)];const a=Math.floor(Math.random()*unique.length),others=unique.filter((_,i)=>i!==a);pair=[unique[a],others[Math.floor(Math.random()*others.length)]];}
        answer=backwards()?sequence.slice().reverse():sequence.slice();
        updateStats();hint();showSequence();
      }
      function prompt(){
        if(practice)return 'Твоя очередь в примере: '+answer.slice(entered).map(n=>shapes[n].name).join(' → ')+'. Ошибки не считаются.';
        if(backwards())return rule()==='reverse'?'Твоя очередь: повтори узор с конца.':'Твоя очередь: найди фигуры на новых местах, начиная с последней.';
        return rule()==='swap'?'Твоя очередь: найди те же фигуры на новых местах.':'Твоя очередь: повтори узор по порядку.';
      }
      function showSequence(){
        const takeFocus=document.activeElement===document.body||root.contains?.(document.activeElement);
        entered=0;nextAction=null;resetBoard();bar(0);setMode('show');if(takeFocus)root.focus({preventScroll:true});
        words(practice?'Пример без зачёта. Смотри на огни.':'Запомни формы: '+sequence.length+' огней.');
        const on=practice?560:Math.round(Math.max(545,740-round*23)*course.pace),off=practice?240:Math.round(240*course.pace);
        function cycle(i){
          if(i===sequence.length){
            flash(-1);
            if(rule()==='wheel'){
              setMode('swap');lamps([3,0,1,2],true);bar(0);words('Все огни сдвинулись вправо. Повтори узор по формам с конца.');defer(startInput,1100);
            }else if(exchanged()){
              const order=normal.slice(),[a,b]=pair;[order[a],order[b]]=[order[b],order[a]];
              setMode('swap');lamps(order,true);bar(0);words(shapes[a].name+' и '+shapes[b].name+' меняются местами. Ориентируйся на форму!');
              defer(startInput,900);
            }else startInput();
            return;
          }
          const n=sequence[i];flash(n);bar(i);sound(TONES[n]);words((practice?'Пример: ':'Смотри: ')+shapes[n].name+'. '+(i+1)+' из '+sequence.length+'.');
          defer(()=>{flash(-1);bar(i+1);defer(()=>cycle(i+1),off);},on);
        }
        function startInput(){bar(0);setMode('input');words(prompt());}
        defer(()=>cycle(0),450);
      }
      function finish(){
        if(stopped)return;const won=cleared===MAX;setMode('done');cleanup();
        api.finish({score,won,level,label:won?'Гирлянда сияет!':'Гирлянда погасла',details:cleared+' из '+MAX+' узоров'});
      }
      function input(slot){
        if(phase!=='input'||stopped||document.hidden)return;
        const n=mapping[slot];clearTimeout(pulse);flash(n);
        pulse=setTimeout(()=>{if(!stopped)flash(-1);},145);
        if(n!==answer[entered]){
          sound('wrong');
          if(practice){words('Попробуй ещё. Ищи фигуру «'+shapes[answer[entered]].name+'». Это только пример.');return;}
          if(errorsLeft>0){errorsLeft--;updateStats();words('Не та форма. Продолжи с шага '+(entered+1)+'. '+(errorsLeft?'Ещё можно ошибиться один раз.':'Следующая ошибка завершит игру.'));return;}
          setMode('between');words('Узор рассыпался. Можно попробовать ещё раз.');defer(finish,850);return;
        }
        sound(TONES[n]);bar(++entered);
        if(entered<answer.length){words(practice?prompt():'Верно. Осталось огней: '+(answer.length-entered)+'.');return;}
        setMode('between');
        if(practice){words('Верно! Тренировка не тратит попытки.');defer(actualIntro,650);return;}
        cleared++;score+=15+sequence.length*10;updateStats();words(round===MAX?'Последний узор готов. Гирлянда сияет!':'Узор собран!');sound('clear');
        defer(()=>{if(round===MAX)finish();else{round++;if(!seen.has(rule()))exampleIntro();else begin(false);}},850);
      }
      function visibility(){
        if(stopped)return;
        if(document.hidden){
          if(pending){clearTimeout(timer);left=Math.max(0,deadline-performance.now());}
          buttons.forEach(b=>b.dataset.active='false');
        }else{if(pending){clearTimeout(timer);arm(left);}flash(active);}
      }
      next.addEventListener('click',()=>{if(phase==='ready'&&!document.hidden){const fn=nextAction;nextAction=null;fn?.();}},opt);
      buttons.forEach((b,i)=>b.addEventListener('click',()=>input(i),opt));
      repeat.addEventListener('click',()=>{if(phase!=='input'||practice||replayed||stopped||document.hidden)return;replayed=true;showSequence();},opt);
      root.addEventListener('keydown',e=>{if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&/^[1-4]$/.test(e.key)&&phase==='input'){e.preventDefault();input(+e.key-1);}},opt);
      document.addEventListener('visibilitychange',visibility,opt);
      function cleanup(){if(stopped)return;stopped=true;clearStep();clearTimeout(pulse);nextAction=null;control.abort();api.signal?.removeEventListener('abort',cleanup);root.remove();}
      if(api.signal?.aborted){cleanup();return cleanup;}
      api.signal?.addEventListener('abort',cleanup,{once:true});root.focus({preventScroll:true});exampleIntro();return cleanup;
    }
  };
})();
