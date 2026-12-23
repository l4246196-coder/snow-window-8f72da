/* Release lab: a self-contained, turn-based ice puzzle. No requests, timers or saves. */
(() => {
  'use strict';
  const stages = [
    {name:'Тихий двор',routes:[['.X.X','..S.','..X.','..GX'],['.X..','X.X.','.SXG','....']]},
    {name:'Почтовый штемпель',routes:[['.S.X.','G....','..XXX','.....','X*..X'],['X.G..','...S.','.XX..','..*.X','.X.X.']]},
    {name:'Фонарный переулок',routes:[['.G.X.','...X.','SX.X.','.*...','..X.X'],['...X.','.XX..','X..*.','S..X.','G...X']]}
  ];
  const routesByLevel=[stages,...[[{"name":"У арки","routes":[[".XG..",".....",".XX..","....*","S..X."],["....X","....S","....X",".X.G.",".*..."]]},{"name":"Сад с двумя печатями","routes":[["..XX2","..*XG",".X..S","..X.X","..X.."],[".....","GS.X.","....*","...X.","2..XX"]]},{"name":"За мостиком","routes":[["X.....",".X.XX2","......",".G....","X...SX",".*X..."],["...X..","..2XX.","..X...","*.X...","...GSX","X.X..."]]}],[{"name":"Часовня в снегу","routes":[["GXXXXX","..X2..","..X*X.","......",".X....","....S."],["X....*","..S.XX",".X..XX","X....X","......",".G..2X"]]},{"name":"Тихая набережная","routes":[[".X.*..","...X..","....X.","X...X.","G..XXX",".2...S"],["...S..","2XG...",".....X","X....X","X.X..*","...XXX"]]},{"name":"Кошкин тупик","routes":[["3.XX..","..2...","X..X.G",".SX...","...XX.",".*...X"],["...*XG","....XS","....3.","..X..X","X2...X","..XX.X"]]}],[{"name":"Ночной почтамт","routes":[[".X.*..","..XXX.","....3.","...X.G","....SX","..XX2."],[".....2","....X3","..G.S.","X..X..",".X.XX.","*....."]]},{"name":"Узоры на канале","routes":[["..*.X..","S....G.","..X..X.","X......","X3X.X..","X....2.","X.XXX.."],[".X..2..",".......","S....X.","XX.X.X.","....GX.","X.*....","..X3..X"]]},{"name":"Северный вокзал","routes":[["XG.....","......X","3.X.X..",".......","*.X.X.X","..2XXX.",".X....S"],[".X..2XX",".X.....","..SX...",".....*.",".XG.X..","...3...","X......"]]}]]];
  const levels=[
    {title:'Соседние дворы',goal:'Три письма, не больше одной марки; запас четыре хода.'},
    {title:'Через мостик',goal:'Три маршрута до 6×6. Получай две марки по порядку; запас три хода.'},
    {title:'Вечерняя смена',goal:'Три двора 6×6 и до трёх марок по порядку; запас два хода.'},
    {title:'Северный экспресс',goal:'Три дальних адреса до 7×7, по три марки; запас один ход.'}
  ];
  const delta={left:[-1,0],up:[0,-1],right:[1,0],down:[0,1]};
  const arrows={left:'←',up:'↑',right:'→',down:'↓'};
  const names={left:'влево',right:'вправо',up:'вверх',down:'вниз'};
  const compile=rows=>({rows,w:rows[0].length,h:rows.length,start:rows.join('').indexOf('S'),goal:rows.join('').indexOf('G'),stamp:rows.join('').indexOf('*'),seals:['*','2','3'].map(c=>rows.join('').indexOf(c)).filter(i=>i>=0)});
  const initial=b=>({pos:b.start,count:0,stamped:b.seals.length===0});
  function slide(b,state,dir){
    let pos=state.pos,count=state.count??(state.stamped?b.seals.length:0),stamped=count===b.seals.length;
    const visited=[],[dx,dy]=delta[dir];
    while(true){
      const x=pos%b.w+dx,y=Math.floor(pos/b.w)+dy;
      if(x<0||x>=b.w||y<0||y>=b.h||b.rows[y][x]==='X')break;
      pos=y*b.w+x;visited.push(pos);
      if(pos===b.seals[count])count++;stamped=count===b.seals.length;
      if(pos===b.goal&&stamped)break;
    }
    return {pos,count,stamped,visited};
  }
  function solve(b,from){
    const queue=[[from,[]]],seen=new Set();
    for(let i=0;i<queue.length;i++){
      const [s,path]=queue[i],key=s.pos+':'+s.count;
      if(seen.has(key))continue;seen.add(key);
      if(s.pos===b.goal&&s.stamped)return path;
      for(const d of Object.keys(delta)){
        const n=slide(b,s,d);
        if(n.pos!==s.pos)queue.push([n,[...path,d]]);
      }
    }
    return null;
  }
  if(typeof module!=='undefined'&&module.exports&&typeof window==='undefined'){
    module.exports={stages,levels,routesByLevel,compile,initial,slide,solve};return;
  }
  const styles=`
.sp-post{--sp-ink:#163849;--sp-deep:#173c4f;--sp-line:#b8d4d7;--sp-aqua:#c8e8df;color:var(--sp-ink);text-align:left;line-height:1.35;max-width:760px;margin:auto;font-family:inherit}
.sp-post *{box-sizing:border-box}.sp-post .sp-intro,.sp-post .sp-surface{padding:clamp(10px,2.4vw,20px);border:1px solid #accacc;border-radius:20px;background:#fffaf0;color:var(--sp-ink)}
.sp-post .sp-tag{font-size:.77rem;letter-spacing:.11em;text-transform:uppercase;font-weight:800;color:#346773}.sp-post h3{margin:.32em 0;color:#163849;font-size:clamp(1.18rem,3.8vw,1.6rem)}
.sp-post p{margin:.45em 0}.sp-post .sp-rules{display:grid;gap:8px;padding:8px 0}.sp-post .sp-rule{display:flex;align-items:center;gap:10px;font-size:.95rem}.sp-post .sp-sticker{display:inline-grid;flex:none;place-content:center;width:34px;height:34px;border-radius:10px;border:1px solid #a1c9bd;font-size:19px;color:#23483f;background:#e4f2dc;font-weight:800}
.sp-post button{font:inherit;cursor:pointer;min-height:44px;border-radius:12px;border:1px solid #a4bbba;padding:6px 12px;color:#183d4e;background:white;box-shadow:none}.sp-post button:focus-visible{outline:3px solid #b64752;outline-offset:2px}.sp-post button:disabled{opacity:.52;cursor:default}.sp-post .sp-primary{background:var(--sp-deep);color:#fff8e6;font-weight:800;border-color:var(--sp-deep)}
.sp-post .sp-head{display:flex;align-items:center;justify-content:space-between;gap:7px;flex-wrap:wrap}.sp-post .sp-badge{font-weight:750;border:1px solid #a9cbca;border-radius:999px;background:#ecf5f0;padding:4px 10px;font-size:.85rem}
.sp-post .sp-stage{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;align-items:center}.sp-post .sp-map{display:block;width:100%;max-width:340px;margin:0 auto;border-radius:18px;background:#244b59;touch-action:none;user-select:none;overflow:hidden}.sp-post .sp-key{display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:center}.sp-post .sp-key button{min-width:45px;padding:4px 10px;min-height:45px;font-size:21px;background:#fdfefa;font-weight:900}.sp-post .sp-key button:nth-child(odd){background:#fce5d2}.sp-post .sp-key button:nth-child(even){background:#dff0ec}
.sp-post .sp-tools{display:flex;gap:5px;flex-wrap:wrap;justify-content:center;margin-top:8px}.sp-post .sp-tools button{font-size:.82rem;min-height:44px;padding:4px 9px}.sp-post .sp-note{min-height:2.4em;font-size:.93rem;text-align:center;margin:6px auto 4px;max-width:35ch;color:#203e4a}
.sp-post .sp-turn{font-size:.82rem;text-align:center;color:#476572}.sp-post .sp-end-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:9px;justify-content:center}
.sp-post .sp-board-ball{transition:transform .19s cubic-bezier(.27,.75,.22,1)}.sp-post .sp-trace{fill:none;stroke:#377e88;stroke-width:1.35;stroke-dasharray:1.2 2.8;stroke-linecap:round;opacity:.72}
@media(min-width:650px){.sp-post .sp-stage{grid-template-columns:minmax(220px,1.1fr) minmax(205px,.9fr)}}@media(prefers-reduced-motion:reduce){.sp-post .sp-board-ball{transition:none}}
`;
  const icon={
    drift:'<path d="M2 14c.5-2.7 2-4.1 4.2-4.1 0-3.1 2.7-5.3 5.2-4.5 2-2.1 5.3-.2 5.2 2.1 2.1-.1 3.8 1.1 4.1 3.4 1.5.3 2.1 1.5 2.2 3.1l-1.6 1.6H3.5Z" fill="#709ea9" stroke="#477884" stroke-width=".8"/><path d="M2.4 13c1.1-3.1 2.4-3.5 4.2-3.5.4-3.6 2.8-4.6 5-4 3.4-2.4 5.7.8 5.2 2.3 3.1.1 3.9 1.8 4 3.7l-4.3-1.1-3 .8-4.2-.5-2 2.1-2.3-.5Z" fill="#fffdf3"/>',
    box:'<path d="M11 13v7h2v-7" fill="#85563d"/><path d="M4.6 8.3 12 4.5l7.6 3.8-1 7.3-12.5.2Z" fill="#d56858" stroke="#713e3a" stroke-width=".8"/><path d="m3.3 8.3 8.7-5.1 8.8 5.1-1 1-7.8-4-7.7 4Z" fill="#fffaf0"/><path d="M8.2 10h7.6" stroke="#6b3837" stroke-width="1.5" stroke-linecap="round"/><path d="M12 14c-2-1.2-2.6-1.8-2.1-2.4.7-.7 1.5-.3 2.1.3.6-.6 1.4-1 2.1-.3.5.6-.1 1.2-2.1 2.4Z" fill="#ffdfb6"/>',
    stamp:'<path d="m12 1.9 1.9 2.2 2.9-.5.8 2.8 2.7 1-.7 2.8 1.8 2.3-2.2 1.9.2 2.9-2.9.4-1.4 2.4-2.6-1.1-2.6 1.1-1.4-2.4-2.9-.4.2-2.9-2.2-1.9 1.9-2.3-.7-2.8 2.7-1 .8-2.8 2.8.5Z" fill="#f3be58" stroke="#96661f" stroke-width=".9"/><path d="m12 7 1.2 2.8 3 .3-2.3 2 .7 3-2.6-1.5-2.6 1.5.7-3-2.3-2 3-.3Z" fill="#8d5221"/>',
    ball:'<ellipse cx="12" cy="18.8" rx="8" ry="1.75" fill="#749fa7" opacity=".65"/><circle cx="12" cy="11.6" r="8" fill="#fcfffa" stroke="#377987" stroke-width="1.1"/><path d="M5.2 14.3a7.2 7.2 0 0 0 13.7-2.2" fill="none" stroke="#bce2e0" stroke-width="1.7"/><g transform="rotate(-12 12 12)"><rect x="7.5" y="8.5" width="9" height="6.4" rx=".8" fill="#fbe8c6" stroke="#775746" stroke-width=".7"/><path d="m7.7 9 4.3 3.2L16.3 9" fill="none" stroke="#b47263" stroke-width=".8"/><circle cx="12" cy="12" r="1" fill="#bb4d52"/></g>'
  };
  function artwork(b,st,path=[]){
    const step=24,pad=5,W=b.w*step+pad*2,H=b.h*step+pad*2;
    const at=i=>[(i%b.w)*step+pad,Math.floor(i/b.w)*step+pad];
    const g=(i,inside,klass='')=>{const [x,y]=at(i);return '<g class="'+klass+'" transform="translate('+x+' '+y+')">'+inside+'</g>';};
    const cells=[];
    for(let i=0;i<b.h*b.w;i++){
      const x=i%b.w,y=Math.floor(i/b.w),type=b.rows[y][x];
      const ice=(x+y)%2?'#c5e1e2':'#d6ece6';
      const j=b.seals.indexOf(i),number=b.seals.length>1&&j>=0;
      const seal=j>=st.count&&j>=0?'<g opacity="'+(j===st.count?'1':'.7')+'">'+icon.stamp+(number?'<circle cx="12" cy="12" r="6.4" fill="'+(j===st.count?'#57381e':'#614f43')+'"/><text x="12" y="15.3" text-anchor="middle" fill="#fffdf2" font-family="system-ui,sans-serif" font-weight="800" font-size="9.3">'+(j+1)+'</text>':'')+'</g>':'';
      cells.push(g(i,'<rect x=".65" y=".65" width="22.7" height="22.7" rx="3.1" fill="'+ice+'"/>'+((i+2)%5===0?'<path d="m3 7 4-2.6m-2.5 4 2.8-1.8" fill="none" stroke="#fff" opacity=".8" stroke-linecap="round"/>':'')+(type==='X'?icon.drift:type==='G'?icon.box:seal)));
    }
    const coords=path.map(i=>at(i).map(n=>n+12).join(',')).join(' ');
    const [x,y]=at(st.pos);
    return '<svg class="sp-map" data-board viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Ледяное поле, '+b.w+' на '+b.h+'. Домик с сердцем принимает почту."><rect width="'+W+'" height="'+H+'" rx="6" fill="#315966"/>'+cells.join('')+'<polyline class="sp-trace" points="'+coords+'"/><g class="sp-board-ball" style="transform:translate('+x+'px,'+y+'px)">'+icon.ball+'</g></svg>';
  }
  function start(host,api){
    const el=document.createElement('section');el.className='sp-post';el.tabIndex=-1;
    const level=Math.max(1,Math.min(4,Math.trunc(Number(api.level)||1))),trip=routesByLevel[level-1];
    const chosen=trip.map(s=>compile(s.routes[Math.random()<.5?0:1]));
    let phase=-1,mode='intro',b,st,history=[],budget=0,score=0,spent=0,hinted=false,live=true,down=null;
    const locals=new AbortController(),sig=locals.signal;
    function cleanup(){if(!live)return;live=false;locals.abort();api.signal?.removeEventListener('abort',cleanup);el.remove();}
    if(api.signal?.aborted)return cleanup;
    api.signal?.addEventListener('abort',cleanup,{once:true});host.append(el);
    const $=s=>el.querySelector(s);
    function ui(inner){el.innerHTML='<style>'+styles+'</style>'+inner;}
    function setNote(s){const n=$('[data-note]');if(n)n.textContent=s;}
    const sound=hz=>{if(live)api.sound?.(hz);};
    function result(won){
      if(mode==='ended'||!live)return;mode='ended';
      api.finish({won,score,label:won?'Три письма для Китти':'Почта вернётся завтра',details:won?'Письма дошли! Китти устроился у окошка и слушает, как Маша с Димой читают их вслух.':'Доставлено писем: '+phase+' из 3. Можно заново открыть маршрут.'});
    }
    function newBoard(){
      b=chosen[phase];st=initial(b);history=[];hinted=false;spent=0;down=null;mode='play';budget=solve(b,st).length+5-level;
      ui('<div class="sp-surface"><header class="sp-head"><div><div class="sp-tag">Ледяная почта · '+(phase+1)+' / 3 · '+levels[level-1].title+'</div><h3>'+trip[phase].name+'</h3></div><span class="sp-badge" data-budget></span></header><div class="sp-stage"><div data-map></div><div><div class="sp-turn">Маша: ← → &nbsp;·&nbsp; Дима: ↑ ↓</div><p class="sp-note" data-note role="status" aria-live="polite"></p><div class="sp-key">'+['left','up','right','down'].map(d=>'<button type="button" aria-label="Толкнуть '+names[d]+'" data-dir="'+d+'">'+arrows[d]+'</button>').join('')+'</div><div class="sp-tools"><button type="button" data-do="undo">↶ Назад</button><button type="button" data-do="hint">Подсказка</button><button type="button" data-do="retry">Сначала</button></div><div class="sp-end-actions" data-actions></div></div></div></div>');
      paint();setNote(b.seals.length>1?'Собери марки по порядку: '+b.seals.map((_,i)=>i+1).join(' → ')+'. Затем в красный домик.':b.seals.length?'Прокати письмо через золотую марку, затем в красный домик.':'Первое письмо уже с маркой. Доставь его в красный домик.');el.focus({preventScroll:true});
    }
    function paint(path=[]){
      $('[data-map]').innerHTML=artwork(b,st,path);
      $('[data-budget]').textContent='Ходов: '+(budget-spent)+(b.seals.length>1?' · Марки: '+st.count+'/'+b.seals.length:'');
      $('[data-do="undo"]').disabled=!history.length||mode==='arrived';
      $('[data-do="hint"]').disabled=mode!=='play';
      $('[data-do="retry"]').disabled=mode==='arrived';
      el.querySelectorAll('[data-dir]').forEach(x=>{x.disabled=mode!=='play';});
    }
    function move(d){
      if(mode!=='play'||!live)return;
      const prev=st,n=slide(b,prev,d);
      if(!n.visited.length){setNote('В этом направлении сугроб или край двора. Попробуй другую сторону.');return;}
      history.push(prev);spent++;st={pos:n.pos,count:n.count,stamped:n.stamped};
      if(st.pos===b.goal&&st.stamped){
        mode='arrived';score+=100+10*(budget-spent)+(hinted?0:10);sound(844);
        setNote(['«Спасибо за тёплые варежки!» Первое письмо доставлено.','«Оставили тебе место у окна». Второе письмо дома.','Все три письма у Китти!'][phase]);
        $('[data-actions]').innerHTML='<button type="button" class="sp-primary" data-do="next">'+(phase===2?'Забрать результат':'К следующему письму →')+'</button>';
      }else if(spent>=budget){
        mode='exhausted';sound(207);setNote('Фонарики погасли. Можно отменить ход или заново пройти только этот двор.');
        $('[data-actions]').innerHTML='<button type="button" data-do="quit">Закончить раунд</button>';
      }else{
        sound(prev.count<st.count?695:380);
        setNote(!prev.stamped&&st.stamped?'Все марки на письме! Теперь в домик с сердцем.':prev.count<st.count?'Марка получена. Дальше нужна марка '+(st.count+1)+'.':n.visited.includes(b.goal)&&!st.stamped?'Сперва нужна марка '+(st.count+1)+'.':(delta[d][0]?'Маша':'Дима')+' '+(delta[d][0]?'толкнула':'толкнул')+' письмо '+names[d]+'.');
      }
      paint([prev.pos,...n.visited]);
      if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
        const ball=$('.sp-board-ball'),x=(prev.pos%b.w)*24+5,y=Math.floor(prev.pos/b.w)*24+5;
        ball.animate?.([{transform:'translate('+x+'px,'+y+'px)'},{transform:ball.style.transform}],{duration:Math.min(230,85+n.visited.length*32),easing:'ease-out'});
      }
      if(mode==='arrived')$('[data-do="next"]').focus({preventScroll:true});
    }
    ui('<div class="sp-intro"><div class="sp-tag">Зимняя почта · '+levels[level-1].title+' · Без секундомера</div><h3>Пора доставлять письма</h3><p>Китти ждёт три конверта в красном домике. Маша и Дима спрятали их в снежки: по двору они скользят до самого сугроба или края.</p><div class="sp-rules"><div class="sp-rule"><span class="sp-sticker">↔</span>Маша катит влево и вправо, Дима вверх и вниз. Управляй обоими.</div><div class="sp-rule"><span class="sp-sticker">✉</span>'+levels[level-1].goal+'</div><div class="sp-rule"><span class="sp-sticker">↶</span>Каждый толчок стоит ход. Ошибся? Верни ход или попроси подсказку.</div></div><button type="button" class="sp-primary" data-do="start">Отправить первое письмо →</button></div>');
    el.addEventListener('click',e=>{
      const btn=e.target.closest('button');if(!btn||btn.disabled||!el.contains(btn))return;
      if(btn.dataset.dir){move(btn.dataset.dir);return;}
      switch(btn.dataset.do){
        case 'start':if(mode==='intro'){phase=0;newBoard();}break;
        case 'next':if(mode==='arrived'){if(phase===2)result(true);else{phase++;newBoard();}}break;
        case 'quit':if(mode==='exhausted')result(false);break;
        case 'retry':if(mode==='play'||mode==='exhausted')newBoard();break;
        case 'undo':if((mode==='exhausted'||mode==='play')&&history.length){st=history.pop();spent--;mode='play';$('[data-actions]').innerHTML='';paint();setNote('Последний ход отменён. Письмо снова на льду.');}break;
        case 'hint':if(mode==='play'){hinted=true;const solution=solve(b,st);setNote(solution?.length?'Следующий ход: '+arrows[solution[0]]+' '+names[solution[0]]+'.': 'Здесь письмо застряло. Отмени ход или начни двор сначала.');}break;
      }
    },{signal:sig});
    el.addEventListener('keydown',e=>{
      const d={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down'}[e.code];
      if(d&&mode==='play'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();if(!e.repeat)move(d);}
    },{signal:sig});
    el.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0||mode!=='play'||!e.target.closest('[data-board]'))return;down={id:e.pointerId,x:e.clientX,y:e.clientY};el.setPointerCapture?.(e.pointerId);},{signal:sig});
    el.addEventListener('pointerup',e=>{if(!down||e.pointerId!==down.id)return;const x=e.clientX-down.x,y=e.clientY-down.y;down=null;if(Math.max(Math.abs(x),Math.abs(y))<14)return;move(Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down'));},{signal:sig});
    el.addEventListener('pointercancel',()=>{down=null;},{signal:sig});
    return cleanup;
  }
  (window.ReleaseArcade??={}).snowpost={title:'Ледяная почта',description:'Маша и Дима катят письма через заснеженный двор к Китти. Три короткие головоломки без таймера.',icon:'✉',levels,start};
})();
