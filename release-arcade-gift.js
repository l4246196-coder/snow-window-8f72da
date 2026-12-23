(() => {
  'use strict';
  // This game is deliberately save-agnostic: only the arcade owner receives the final result.
  const LEVELS = [
    { rows: ['AAB','CCB'], name:'Варежки у камина', note:'Три маленьких свёртка. У каждого есть место.' },
    { rows: ['AAAB','ACCB','DDCB'], name:'Посылка под ёлку', note:'Уголки теперь разные. Попробуй повернуть свёрток.' },
    { rows: ['AAABB','ADDCB','EDCCB','EEFFF'], name:'Коробка для двоих', note:'Шесть свёртков. Узкие концы удобно убирать в углы.' }
  ];
  const PACKS=[LEVELS,...[[{"rows":["ABBB","AAAB","CCDD","CCDD"],"tags":{},"name":"Шкатулка с варежками","note":"Поверни свёртки и заполни коробку без щелей."},{"rows":["ABBCC","AABBC","ADBEC","DDEEC"],"tags":{},"name":"Сюрприз в дорогу","note":"Поверни свёртки и заполни коробку без щелей."},{"rows":["AABBB","AACBB","ACCCB","DEEEF","DDEFF"],"tags":{},"name":"Подарочная корзинка","note":"Поверни свёртки и заполни коробку без щелей."}],[{"rows":["AABBB","CBBBD","CEEDD","CCEDD"],"tags":{"B":2},"name":"Бирка для Китти","note":"Именная бирка на дне должна оказаться под свёртком с таким же значком."},{"rows":["AABCC","BBBCC","DDDDC","EEEFF","EFFFF"],"tags":{"E":17},"name":"Почта Снегурочки","note":"Именная бирка на дне должна оказаться под свёртком с таким же значком."},{"rows":["ABBCCC","ABBCDD","ABCCDD","AEEFDD","GGGFFF"],"tags":{"G":24,"F":27},"name":"Два именных свёртка","note":"Именная бирка на дне должна оказаться под свёртком с таким же значком."}],[{"rows":["AAABB","#ABBB","CAAD#","CDDDE","CCFFE"],"tags":{"B":7},"name":"Место для веточек","note":"Полосатые ячейки с веточкой уже заняты. Закрой каждую бирку подходящим свёртком."},{"rows":["AABBBC","DAAABC","D#EE#C","DEEFFC","GGGGFF"],"tags":{"B":4,"A":8},"name":"Огни в посылке","note":"Полосатые ячейки с веточкой уже заняты. Закрой каждую бирку подходящим свёртком."},{"rows":["AAABCD","A#ABCD","EEFFCD","EGFG#H","EGGGHH"],"tags":{"A":6,"E":18},"name":"Чемодан на двоих","note":"Полосатые ячейки с веточкой уже заняты. Закрой каждую бирку подходящим свёртком."}]]];
  const levels=[
    {title:'У камина',goal:'Упакуй три коробки, от трёх до шести свёртков. Можно брать подсказки.'},
    {title:'Дальняя посылка',goal:'Уложи три набора на поле от 4×4 до 5×5; сложные силуэты придётся поворачивать.'},
    {title:'Именная почта',goal:'Три коробки до 6×5. Свёрток с биркой должен накрыть свой значок на дне.'},
    {title:'Праздничный чемодан',goal:'Три коробки с бирками и занятыми ячейками. В последней восемь свёртков.'}
  ];
  const INKS = [
    ['Вишня','#b95968','#fce0d4','berry'],
    ['Хвоя','#417467','#e6efe0','pine'],
    ['Какао','#aa7046','#ffe9bb','star'],
    ['Иней','#60809c','#e7f3ff','flake'],
    ['Слива','#79628e','#f7e4f2','heart'],
    ['Мёд','#aa7c35','#fff2c4','bell'],
    ['Полночь','#485675','#f4e4ae','moon'],
    ['Мандарин','#b86942','#fff2d6','orange']
  ];
  const GLYPHS = {
    moon:'<path d="M17 3A9 9 0 1 0 21 17 10 10 0 0 1 17 3Z"/>',
    orange:'<path d="M11 7q-2-5 5-6 1 4-5 6Zm1 1c10-4 14 12 3 14S1 10 7 8q2-1 5 0Z"/>',
    berry:'<path d="M10 15q1-7 6-7-2 5-6 7Zm1-3q-5 0-5-4 5 0 5 4Z"/><circle cx="7" cy="17" r="3"/><circle cx="14" cy="17" r="3"/>',
    pine:'<path d="m12 2-6 8h3l-5 6h5l-4 4h14l-4-4h5l-5-6h3Z"/>',
    star:'<path d="m12 2 2.8 6.6 7.2.9-5.3 5.2 1.4 7-6.1-3.4-6.2 3.4 1.3-7L2 9.5l7.2-.9Z"/>',
    flake:'<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M8.8 4.5 12 7l3.2-2.5m-6.4 15L12 17l3.2 2.5M4.6 10.4l2.8-1.1-.4-3M17 17.7l-.4-3 2.8-1.1M7 17.7l.4-3-2.8-1.1M19.4 10.5l-2.8-1.1.4-3"/></g>',
    heart:'<path d="M12 20S2 14 2 8.6C2 4.1 8 2.2 12 7c4-4.8 10-2.9 10 1.6C22 14 12 20 12 20Z"/>',
    bell:'<path d="M3 17c4-2 1-10 7-11V4c0-2 4-2 4 0v2c6 1 3 9 7 11 1 1 1 2-1 2H4c-2 0-2-1-1-2Zm6 4h6c-1 2.5-5 2.5-6 0Z"/>'
  };
  const id = (x,y,w) => y*w+x;
  function normalize(cells) {
    const minX=Math.min(...cells.map(p=>p[0])),minY=Math.min(...cells.map(p=>p[1]));
    return cells.map(([x,y])=>[x-minX,y-minY]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
  }
  function turns(cells){
    const unique=[], seen=new Set();let shape=normalize(cells);
    for(let i=0;i<4;i++){const key=JSON.stringify(shape);if(!seen.has(key)){unique.push(shape);seen.add(key);} shape=normalize(shape.map(([x,y])=>[-y,x]));}
    return unique;
  }
  function model(level) {
    const rows=level.rows, w=rows[0].length,h=rows.length,pieces=[];
    const tags=level.tags||{}, blocked=Array.from(rows.join(''),(v,i)=>v==='#'?1<<i:0).reduce((a,b)=>a|b,0);
    for(const letter of Array.from(new Set(rows.join(''))).filter(ch=>ch!=='#').sort()){
      const cells=[]; rows.forEach((s,y)=>Array.from(s).forEach((v,x)=>{if(v===letter)cells.push([x,y]);}));
      const shapes=turns(cells),opts=[];
      for(let r=0;r<shapes.length;r++)for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const cells=shapes[r].map(([a,b])=>[a+x,b+y]);
        if(cells.every(([a,b])=>a<w&&b<h)){const mask=cells.reduce((m,[a,b])=>m|(1<<id(a,b,w)),0);if(!(mask&blocked)&&Object.entries(tags).every(([ch,j])=>ch===letter?Boolean(mask&(1<<j)):!(mask&(1<<j))))opts.push({r,x,y,mask});}
      }
      pieces.push({label:letter,shapes,opts});
    }
    return {w,h,pieces,tags,blocked};
  }
  function solution(m,placed) {
    const first=placed.slice(),cache=new Set();
    function seek(mask, remaining) {
      if(!remaining)return first.slice();
      const k=mask+':'+remaining;if(cache.has(k))return null;
      let target=-1, opts=null;
      for(let i=0;i<m.pieces.length;i++) if(remaining & (1<<i)){
        const valid=m.pieces[i].opts.filter(o=>!(o.mask&mask));if(!valid.length)return null;
        if(!opts||valid.length<opts.length){target=i;opts=valid;}
      }
      for(const opt of opts){first[target]=opt;const result=seek(mask|opt.mask,remaining ^ (1<<target));if(result)return result;}
      first[target]=null;cache.add(k);return null;
    }
    return seek(placed.reduce((v,p)=>v|(p?p.mask:0),0),placed.reduce((v,p,i)=>v|(p?0:1<<i),0));
  }
  const COVER = '<svg aria-hidden="true" viewBox="0 0 104 80" fill="none"><path d="M4 66q46 12 94-2" stroke="#eacfb7" stroke-width="3" stroke-linecap="round"/><g stroke="#78443e" stroke-width="2.1" stroke-linejoin="round"><path d="m15 34 36-9 38 11-2 27-36 11-34-12Z" fill="#e1a98a"/><path d="m51 44 38-9-2 28-36 11Z" fill="#c68570"/><path d="m12 30 39-10 41 11v9L51 52 12 40Z" fill="#f3c8a9"/><path d="m12 30 39 13 41-12m-41 12v9"/><path d="m30 25 37 12v10l6-2V35L39 23Zm40-1-36 14v10l-6-2V36l34-14Z" fill="#ac5263"/><path d="M52 24C15 26 24-5 41 8c8 5 11 16 11 16Zm0 0C60 1 79 4 77 13c-2 9-25 11-25 11Z" fill="#bf6576"/><path d="M48 22q4-6 9 1l-2 5-7-1Z" fill="#eda68d"/></g></svg>';
  function pieceSVG(index, shape, instance){
    const [,base,light,glyph]=INKS[index],w=1+Math.max(...shape.map(p=>p[0])),h=1+Math.max(...shape.map(p=>p[1]));
    const cells=new Set(shape.map(([x,y])=>x+','+y)), has=(x,y)=>cells.has(x+','+y);
    const outer=shape.map(([x,y])=>{
      const a=x*24,b=y*24;return (!has(x,y-1)?'M'+a+' '+b+'h24':'')+(!has(x+1,y)?'M'+(a+24)+' '+b+'v24':'')+(!has(x,y+1)?'M'+a+' '+(b+24)+'h24':'')+(!has(x-1,y)?'M'+a+' '+b+'v24':'');
    }).join('');
    const pat='wrap-'+instance+'-'+index;
    const rects=fill=>shape.map(([x,y])=>'<rect x="'+(x*24)+'" y="'+(y*24)+'" width="24.08" height="24.08" fill="'+fill+'"/>').join('');
    const mark=shape[0];
    return '<svg aria-hidden="true" viewBox="-1 -1 '+(w*24+2)+' '+(h*24+2)+'" preserveAspectRatio="none"><defs><pattern id="'+pat+'" width="11" height="11" patternUnits="userSpaceOnUse"><path d="M-2 2l4-4M2 9l8-8M9 13l4-4" stroke="'+light+'" stroke-opacity=".22" stroke-width="1.2"/><circle cx="3" cy="4" r=".65" fill="'+light+'"/></pattern></defs>'+rects(base)+rects('url(#'+pat+')')+'<path d="'+outer+'" stroke="#513e40" stroke-width="1.65" fill="none" stroke-linecap="round"/><svg x="'+(mark[0]*24+3)+'" y="'+(mark[1]*24+3)+'" width="18" height="18" viewBox="0 0 24 24" fill="'+light+'" style="color:'+light+'">'+GLYPHS[glyph]+'</svg></svg>';
  }
  let serial=0;
  function start(host,api){
    if(api.signal?.aborted)return ()=>{};
    const level=Math.max(1,Math.min(4,Math.trunc(Number(api.level)||1))),pack=PACKS[level-1];
    const uid=++serial, listeners=new AbortController(), mks=(cls,tag='div')=>{const el=document.createElement(tag);el.className=cls;return el;};
    const root=mks('rg-wrap'), scene=mks('rg-scene'),header=mks('rg-header'),work=mks('rg-work'),workcol=mks('rg-workcol'),side=mks('rg-side'),foot=mks('rg-foot');
    root.setAttribute('aria-label','Упакуй подарок');
    header.innerHTML='<div class="rg-emblem">'+COVER+'</div><div><div class="rg-kicker">УПАКОВОЧНАЯ МАСТЕРСКАЯ</div><h3 class="rg-title"></h3><div class="rg-tag"></div></div>';
    const help=mks('rg-how','p'),board=mks('rg-board'),grid=mks('rg-grid'),overlay=mks('rg-overlay'),tray=mks('rg-tray'),traylabel=mks('rg-tray-title'),status=mks('rg-status','p'),ctrl=mks('rg-controls');
    traylabel.textContent='Бумага и свёртки';status.setAttribute('aria-live','polite');status.setAttribute('aria-atomic','true');
    board.append(grid,overlay);board.setAttribute('aria-label','Подарочная коробка');board.setAttribute('role','group');
    const btn=(title,act)=>{const a=mks('rg-tool','button');a.type='button';a.textContent=title;a.dataset.action=act;return a;};
    const rotate=btn('↻ Повернуть','rotate'),undo=btn('↶ Отменить','undo'),hint=btn('✧ Подсказка','hint'),next=btn('Завязать ленту →','next');
    next.className='rg-next';const pause=btn('Отложить','pause'),quit=btn('Завершить раунд','giveup'),resume=btn('Продолжить','resume'),confirm=mks('rg-confirm');
    confirm.hidden=true;confirm.setAttribute('role','group');confirm.setAttribute('aria-label','Завершить без победы?');
    confirm.append(quit,resume);ctrl.append(rotate,undo,hint,pause);foot.append(status,next,confirm);
    const keyboard=mks('rg-keys','small');keyboard.textContent=(level===4?'1–8':level===3?'1–7':'1–6')+': выбрать · R: повернуть · стрелки и Enter: положить · Z: отменить';
    workcol.append(board);side.append(traylabel,tray,ctrl,keyboard);work.append(workcol,side);scene.append(header,help,work,foot);root.append(scene);host.append(root);
    let stopped=false,ended=false,round=0,m,placed,angles,chosen,cursor,history,hintView=null,sticky=null,pointing=false,hints=0,undos=0,complete=false,confirming=false;
    const listen=(el,name,fn,opts={})=>el.addEventListener(name,fn,{...opts,signal:listeners.signal});
    const note=(s)=>{status.textContent=s;};
    const beep=(hz)=>{try {api.sound?.(hz);}catch(_){}};
    function initialize() {
      m=model(pack[round]);placed=m.pieces.map(()=>null);angles=m.pieces.map((p,i)=>(i+round)%p.shapes.length);chosen=0;cursor=0;history=[];hintView=null;sticky=null;pointing=false;complete=false;
      header.querySelector('.rg-title').textContent=pack[round].name;
      header.querySelector('.rg-tag').textContent='КОРОБКА '+(round+1)+' ИЗ 3 · '+levels[level-1].title;
      help.textContent=pack[round].note;
      board.style.setProperty('--cols',m.w);board.style.setProperty('--rows',m.h);
      grid.replaceChildren();
      for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){
        const cell=btn('','cell');cell.className='rg-cell';cell.dataset.cell=id(x,y,m.w);cell.tabIndex=Number(cell.dataset.cell)===0?0:-1;
        const j=id(x,y,m.w),tag=m.pieces.findIndex(p=>m.tags[p.label]===j);
        if(m.blocked&(1<<j)){cell.className+=' rg-reserved';cell.textContent='❧';}
        if(tag>=0){const [,base,,glyph]=INKS[tag];cell.className+=' rg-tagged';cell.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+base+'" style="color:'+base+'">'+GLYPHS[glyph]+'</svg>';}
        grid.append(cell);
      }
      note(round===0?'Выбери свёрток, затем клетку для его значка. Времени сколько угодно.':'Коснись клетки, куда поставить значок выбранного свёртка.');
      render();
    }
    function optionAt(slot){
      if(chosen==null||slot==null)return null;
      const shape=m.pieces[chosen].shapes[angles[chosen]],x=slot%m.w-shape[0][0],y=Math.floor(slot/m.w)-shape[0][1];
      return m.pieces[chosen].opts.find(p=>p.r===angles[chosen]&&p.x===x&&p.y===y)||null;
    }
    const occupied=()=>placed.reduce((v,p)=>v|(p?.mask||0),0);
    function draw(index,shape,opt,kind){
      const o=mks('rg-paper '+kind),w=1+Math.max(...shape.map(p=>p[0])),h=1+Math.max(...shape.map(p=>p[1]));
      o.style.left=(100*opt.x/m.w)+'%';o.style.top=(100*opt.y/m.h)+'%';o.style.width=(100*w/m.w)+'%';o.style.height=(100*h/m.h)+'%';o.innerHTML=pieceSVG(index,shape,uid+'-'+kind);overlay.append(o);
    }
    function renderOverlay(){
      overlay.replaceChildren();
      placed.forEach((p,i)=>{if(p)draw(i,m.pieces[i].shapes[p.r],p,sticky===i?'rg-lift':'rg-set');});
      if(hintView){draw(hintView.i,m.pieces[hintView.i].shapes[hintView.o.r],hintView.o,'rg-outline');}
      else if(pointing&&!complete&&chosen!=null){const o=optionAt(cursor);if(o)draw(chosen,m.pieces[chosen].shapes[o.r],o,(occupied()&o.mask)?'rg-no':'rg-ghost');}
    }
    function render(){
      const count=placed.filter(Boolean).length;complete=count===m.pieces.length;
      board.classList.toggle('rg-full',complete);next.hidden=!complete;
      next.textContent=round===2?'Запечатать подарок ♥':'Завязать ленту →';
      rotate.disabled=complete||chosen==null||m.pieces[chosen].shapes.length===1;
      undo.disabled=history.length===0;hint.disabled=complete;
      const focused=document.activeElement,wasPiece=focused?.matches('.rg-chip')&&root.contains(focused)?focused.dataset.i:null;
      tray.replaceChildren();m.pieces.forEach((piece,i)=>{
        const c=btn('','piece');c.className='rg-chip'+(i===chosen?' rg-active':'')+(placed[i]?' rg-packed':'');c.dataset.i=i;
        const s=piece.shapes[angles[i]],pic=mks('rg-swatch'),caption=mks('rg-piece-name','span');
        pic.style.aspectRatio=(1+Math.max(...s.map(p=>p[0])))+'/'+(1+Math.max(...s.map(p=>p[1])));pic.innerHTML=pieceSVG(i,s,uid+'-tray');caption.textContent=INKS[i][0]+(placed[i]?' ✓':'');c.append(pic,caption);
        c.setAttribute('aria-pressed',String(i===chosen));c.setAttribute('aria-label',INKS[i][0]+(placed[i]?', достать из коробки':', выбрать'));tray.append(c);
      });
      if(wasPiece!=null)tray.children[wasPiece]?.focus({preventScroll:true});
      Array.from(grid.children).forEach((c,j)=>{
        const i=placed.findIndex(p=>p&&(p.mask&(1<<j)));c.setAttribute('aria-label','Ряд '+(1+Math.floor(j/m.w))+', клетка '+(1+j%m.w)+((m.blocked&(1<<j))?', еловая веточка, ячейка занята':i<0?(Object.values(m.tags).includes(j)?', бирка: '+INKS[m.pieces.findIndex(p=>m.tags[p.label]===j)][0]:', пусто'):', '+INKS[i][0]));c.tabIndex=j===cursor?0:-1;
      });
      renderOverlay();
    }
    function snap(){history.push({placed:placed.slice(),angles:angles.slice(),chosen,cursor});hintView=null;sticky=null;}
    function drop(j){
      if(stopped||ended||complete)return;
      cursor=j;const o=optionAt(j);
      if(!o||(o.mask&occupied())){
        let why='Край свёртка выглядывает из коробки. Сдвинь или поверни его.';
        const shape=m.pieces[chosen].shapes[angles[chosen]],xx=j%m.w-shape[0][0],yy=Math.floor(j/m.w)-shape[0][1],cells=shape.map(([a,b])=>[a+xx,b+yy]);
        if(cells.every(([a,b])=>a>=0&&b>=0&&a<m.w&&b<m.h)){
          const mask=cells.reduce((v,[a,b])=>v|(1<<id(a,b,m.w)),0),entries=Object.entries(m.tags),wrong=entries.find(([ch,k])=>ch!==m.pieces[chosen].label&&(mask&(1<<k)));
          if(mask&m.blocked)why='Здесь лежит веточка. Её ячейки нужно оставить свободными.';
          else if(wrong)why='Это бирка для «'+INKS[m.pieces.findIndex(p=>p.label===wrong[0])][0]+'». Не накрывай её другим свёртком.';
          else if(!o&&m.tags[m.pieces[chosen].label]!=null)why='Накрой этим свёртком его бирку на дне коробки.';
          else if(o)why='Тут уже лежит свёрток. Выбери свободные клетки.';
        }
        note(why);beep(175);return;
      }
      snap();placed[chosen]=o;beep(390+placed.filter(Boolean).length*65);
      const n=placed.findIndex(p=>!p);chosen=n<0?null:n;pointing=false;
      note(chosen==null?'Красиво уложено! Осталось завязать ленту.':'Лежит ровно. Теперь выбран свёрток «'+INKS[chosen][0]+'».');render();
    }
    function select(i) {
      if(placed[i]){snap();placed[i]=null;note('«'+INKS[i][0]+'» снова в руках. Положи на новое место.');}
      else{hintView=null;sticky=null;note('«'+INKS[i][0]+'»: выбери клетку для значка.');}
      chosen=i;pointing=false;render();
    }
    function turn(){
      if(rotate.disabled)return;angles[chosen]=(angles[chosen]+1)%m.pieces[chosen].shapes.length;hintView=null;sticky=null;note('Повернули. Значок показывает точку, за которую кладём свёрток.');render();
    }
    function rollback(){
      const v=history.pop();if(!v)return;undos++;placed=v.placed;angles=v.angles;chosen=v.chosen;cursor=v.cursor;hintView=null;sticky=null;pointing=false;note('Последний ход отменён. Попробуй другое место.');render();
    }
    function showHint(){
      if(complete)return;hints++;hintView=null;sticky=null;pointing=false;
      const result=solution(m,placed);
      if(result){if(chosen==null||placed[chosen])chosen=placed.findIndex(p=>!p);const o=result[chosen],s=m.pieces[chosen].shapes[o.r];angles[chosen]=o.r;cursor=id(o.x+s[0][0],o.y+s[0][1],m.w);hintView={i:chosen,o};
        note('«'+INKS[chosen][0]+'» поместится по пунктиру. Нажми клетку со значком: ряд '+(1+Math.floor(cursor/m.w))+', клетка '+(1+cursor%m.w)+'.');
      }else{
        // Prefer moving one piece; if several need to move, identify a piece in a minimum removal set.
        outer: for(let k=1;k<=placed.length;k++)for(let mask=1;mask<(1<<placed.length);mask++){
          const inds=placed.map((p,i)=>p&&(mask&(1<<i))?i:-1).filter(i=>i>=0);
          if(inds.length!==k||inds.reduce((v,i)=>v|(1<<i),0)!==mask)continue;
          if(solution(m,placed.map((p,i)=>(mask&(1<<i))?null:p))){sticky=inds[0];break outer;}
        }
        note('Здесь останется щель. Достань «'+INKS[sticky??0][0]+'» нажатием на его карточку, затем попроси подсказку ещё раз.');
      }
      render();
    }
    function advance(){
      if(!complete||ended||stopped)return;
      if(round<2){round++;beep(660);initialize();tray.children[0]?.focus({preventScroll:true});}
      else{ended=true;beep(880);api.finish({score:Math.max(300,600+(level-1)*100-10*hints-2*undos),won:true,label:'Подарок собран!',details:'Три коробки уложены и перевязаны. Для Маши, с любовью. Подсказок: '+hints+'.'});}
    }
    listen(root,'click',e=>{
      if(stopped||ended)return;const b=e.target.closest('button[data-action]');if(!b||!root.contains(b)||b.disabled)return;
      const a=b.dataset.action;if(confirming&&a!=='resume'&&a!=='giveup')return;
      if(a==='pause'){confirming=true;confirm.hidden=false;note('Завершить весь раунд без победы? Можно продолжить с этого же места.');resume.focus({preventScroll:true});return;}
      if(a==='resume'&&confirming){confirming=false;confirm.hidden=true;note('Продолжаем с той же коробки.');pause.focus({preventScroll:true});return;}
      if(a==='giveup'&&confirming){ended=true;api.finish({won:false,score:0,label:'Подарок пока открыт',details:'Завязано коробок: '+round+' из 3. Можно заново открыть мастерскую.'});return;}
      switch(a){case'cell':drop(+b.dataset.cell);break;case'piece':select(+b.dataset.i);break;case'rotate':turn();break;case'undo':rollback();break;case'hint':showHint();break;case'next':advance();break;}
    });
    listen(grid,'pointermove',e=>{if(e.pointerType==='touch'||complete||hintView||stopped)return;const c=e.target.closest('[data-cell]');if(!c)return;const n=+c.dataset.cell;if(!pointing||cursor!==n){cursor=n;pointing=true;renderOverlay();}});
    listen(grid,'pointerleave',()=>{pointing=false;if(!stopped)renderOverlay();});
    listen(root,'keydown',e=>{
      if(stopped||ended||confirming||e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.code==='KeyR'){e.preventDefault();turn();return;}
      if(e.code==='KeyZ'){e.preventDefault();rollback();return;}
      if(/^Digit[1-8]$/.test(e.code)){const i=+e.code.slice(-1)-1;if(i<m.pieces.length){e.preventDefault();select(i);grid.children[cursor]?.focus();}return;}
      const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!delta)return;
      e.preventDefault();let x=cursor%m.w,y=Math.floor(cursor/m.w);x=Math.max(0,Math.min(m.w-1,x+delta[0]));y=Math.max(0,Math.min(m.h-1,y+delta[1]));cursor=id(x,y,m.w);
      Array.from(grid.children).forEach((c,j)=>c.tabIndex=j===cursor?0:-1);pointing=true;grid.children[cursor].focus({preventScroll:true});renderOverlay();
    });
    function cleanup(){if(stopped)return;stopped=true;listeners.abort();root.remove();api.signal?.removeEventListener('abort',cleanup);}
    api.signal?.addEventListener('abort',cleanup,{once:true});initialize();return cleanup;
  }
  const arcade=window.ReleaseArcade??={};
  arcade.gift={levels,title:'Упакуй подарок',icon:'🎁',description:'Собери три уютных коробки без спешки. Поворачивай свёртки, заполняй все клетки и завязывай ленту.',start};
})();
