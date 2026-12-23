/* Release lab only: a tiny gift-stacking crane game. No storage or calendar API. */
(() => {
 'use strict';
 const W=320,H=260,GROUND=222;
 // Every route keeps a full-width runway, a forecast and one rescue from Kitty.
 const tiers=[
  {title:'Двор у ёлки',count:9,bh:19,width:106,speed:[52,72,89],wind:[0,0,7],margin:[7,6,5]},
  {title:'Балкон с огоньками',count:10,bh:18,width:100,speed:[64,87,108],wind:[0,4,9],margin:[6,5,4]},
  {title:'Снежные крыши',count:11,bh:16.5,width:95,speed:[78,105,131],wind:[0,7,12],margin:[5,4,4]},
  {title:'Маяк для саней',count:12,bh:15,width:95,speed:[92,120,146],wind:[4,9,15],margin:[6,5,4]}
 ];
 const tierIndex=n=>Math.min(4,Math.max(1,Math.trunc(Number(n))||1))-1;
 const levels=tiers.map((t,i)=>({title:t.title,goal:'Поставь '+t.count+' коробок. '+['Кран набирает скорость, наверху появляется ветер.','На второй высоте начинается боковой ветер.','Стартовая опора уже, а ветер сильнее.','Ветер с первой коробки, на вершине самый быстрый кран.'][i]}));
 const phases=[
  ['Погрузка во дворе','Начинаем с широких коробок. Бросай, когда края совпадут.'],
  ['Выше фонарей','Лебёдка идёт быстрее. Смотри на пунктир у края стопки.'],
  ['Ветер над крышами','Ветер сдвигает коробку в полёте. Пунктир показывает, где она окажется.']
 ];
 const ink=[['#d47578','#ffd49c','#82474f'],['#7fa79d','#ffdfbb','#4f726e'],['#a28baf','#f6d69d','#695977'],['#d49c66','#f9e1aa','#8c6954'],['#729db4','#f8beab','#476f87'],['#aa7e9a','#e2c6af','#785367']];
 const bound=(x,a,b)=>Math.max(a,Math.min(b,x));
 const stage=(n,total=9)=>Math.min(2,Math.floor(3*n/total));
 const tri=z=>{const f=(z%2+2)%2;return f<=1?f:2-f;};
 const create=(calm=false,level=1)=>({calm,cfg:tiers[tierIndex(level)],n:0,boxes:[],perfect:0,chain:0,best:0,paw:true,attempt:0,over:null});
 function setup(m){
  const n=m.n,last=m.boxes.at(-1)||{x:(W-m.cfg.width)/2,w:m.cfg.width},phase=stage(n,m.cfg.count),speed=m.cfg.speed[phase],wind=m.cfg.wind[phase],w=last.w;
  const dir=(n+m.attempt)%2?-1:1,windX=(n%2?1:-1)*wind;
  return {last,w,min:9,max:W-9-w,z:dir>0?0:1,dir,velocity:speed,windX,manual:m.calm?bound(last.x-windX+dir*(2+n%3)*6,9,W-9-w):(dir>0?9:W-9-w)};
 }
 function position(m,c,t){if(m.calm)return c.manual;return c.min+(c.max-c.min)*tri(c.z+t*c.velocity/(c.max-c.min));}
 function impact(m,c,requested){
  const lo=bound(requested+c.windX,0,W-c.w),r=c.last.x+c.last.w;
  const margin=m.cfg.margin[stage(m.n,m.cfg.count)],delta=Math.abs(lo-c.last.x);
  const x=Math.max(lo,c.last.x),w=Math.max(0,Math.min(r,lo+c.w)-x),perfect=delta<=margin;
  return perfect?{kind:'perfect',x:c.last.x,w:c.last.w,destination:lo}:w<12?{kind:'miss',x,w,destination:lo}:{kind:'land',x,w,destination:lo};
 }
 function settle(m,res){
  if(m.over!==null)return {what:'ended'};
  if(res.kind==='miss'){
   m.chain=0;m.attempt++;
   if(m.paw){m.paw=false;return {what:'rescue'};}
   m.over=false;return {what:'lose'};
  }
  m.boxes.push({x:res.x,w:res.w});m.n++;m.attempt=0;
  if(res.kind==='perfect'){m.perfect++;m.chain++;m.best=Math.max(m.best,m.chain);}else m.chain=0;
  if(m.n===m.cfg.count){m.over=true;return {what:'win'};}
  return {what:stage(m.n,m.cfg.count)>stage(m.n-1,m.cfg.count)?'phase':'next'};
 }
 function points(m){return m.n*100+(m.calm?0:(m.perfect*15+m.best*5));}
 if(typeof module!=='undefined'&&module.exports&&typeof window==='undefined'){module.exports={setup,create,position,impact,settle,points,stage,tri};return;}
 const css=`
.sk-studio{--sk-text:#353342;max-width:680px;margin:auto;line-height:1.35;color:var(--sk-text);font-family:inherit;text-align:left}.sk-studio *{box-sizing:border-box}.sk-studio .sk-panel{background:#fff6e8;border:1px solid #d5b9ab;border-radius:20px;padding:clamp(10px,2.4vw,18px)}
.sk-studio .sk-kicker{font:800 .77rem/1.2 system-ui,sans-serif;letter-spacing:.11em;text-transform:uppercase;color:#7a4053}.sk-studio h3{margin:4px 0;color:#3b374c;line-height:1.18;font-size:clamp(1.13rem,4vw,1.58rem)}.sk-studio p{margin:7px 0}.sk-studio .sk-intro{max-width:57ch}.sk-studio .sk-badges,.sk-studio .sk-controls,.sk-studio .sk-mode{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:7px}.sk-studio .sk-badges{justify-content:space-between;margin:6px 0}.sk-studio .sk-pill{border-radius:999px;border:1px solid #c9bab8;background:#f4e3df;color:#4e3d46;padding:3px 8px;font-size:.86rem;font-weight:750}
.sk-studio button{font:inherit;min-height:44px;border-radius:12px;border:1px solid #b1a1a1;background:#fffdf9;color:var(--sk-text);padding:5px 12px;cursor:pointer}.sk-studio button:focus-visible{outline:3px solid #ae4c66;outline-offset:2px}.sk-studio button:disabled{opacity:.55;cursor:default}.sk-studio .sk-primary{background:#6d455b;color:#fff4db;border-color:#6d455b;font-weight:780}.sk-studio .sk-mode{justify-content:flex-start;margin:11px 0 2px}.sk-studio .sk-gamebody{display:grid;align-items:center;gap:10px;grid-template-columns:1fr}
.sk-studio .sk-board-button{width:100%;max-width:405px;margin:auto;display:block;padding:0;border:2px solid #495268;border-radius:14px;overflow:hidden;background:#27314d;line-height:0;touch-action:manipulation}.sk-studio .sk-board-button:disabled{opacity:1}.sk-studio .sk-board-button svg.sk-field{display:block;width:100%;height:auto;aspect-ratio:320/260;pointer-events:none}
.sk-studio .sk-note{min-height:2.45em;font-size:.96rem;text-align:center}.sk-studio .sk-help{text-align:center;color:#594b51;font-size:.83rem}.sk-studio .sk-adjust{font-weight:750}.sk-studio .sk-primary,.sk-studio .sk-adjust{touch-action:manipulation}.sk-studio .sk-field .sk-pulse{animation:sk-tingle .3s ease-out}@keyframes sk-tingle{50%{opacity:.4}}@media(min-width:710px){.sk-studio .sk-gamebody{grid-template-columns:minmax(210px,1.3fr) minmax(175px,.85fr)}}@media(prefers-reduced-motion:reduce){.sk-studio .sk-field .sk-pulse{animation:none}}
`;
 const sky=Array.from({length:29},(_,i)=>'<circle cx="'+((17+i*67)%314+2)+'" cy="'+((4+i*43)%109+4)+'" r="'+(i%4?'.65':'1.1')+'" fill="#fff5ce" opacity=".8"/>').join('');
 const backdrop='<rect width="320" height="260" fill="#283653"/><path d="M0 26q58-18 130 1t190-10V0H0Z" fill="#394460"/>'+sky+'<circle cx="266" cy="33" r="13" fill="#f3d9ae"/><circle cx="272" cy="29" r="12" fill="#283653"/><path d="M0 140 38 114l22 17 42-35 45 42 39-39 44 31 39-27 51 24v133H0Z" fill="#465a70"/><path d="M0 163q76-32 157-8t163-17v122H0Z" fill="#6a8292"/><g fill="#374b62"><path d="m-4 174 23-22 25 22h-6v25H2v-25Z"/><path d="m259 167 20-21 27 21h-6v25h-34v-25Z"/></g><g fill="#f9d99d"><path d="M9 177h5v7H9zm9 0h5v7h-5zm256-5h6v6h-6zm9 0h5v6h-5z"/></g><path d="M0 207q61-17 137-.5t183-4.5V260H0Z" fill="#d2e3e0"/><path d="M0 233q78-14 145 0t175-2v29H0Z" fill="#aac5cb"/><g fill="none" stroke="#764a48" stroke-width="3" stroke-linecap="round"><path d="M92 235q-7 1-10-4m9 4h134q7-.5 9-7m-123 5 5-10m82 10 5-10"/></g><rect x="98" y="221" width="124" height="5" rx="2.5" fill="#b57561"/><rect x="96" y="219" width="128" height="3" rx="1.5" fill="#fff1d9"/>';
 const kitty='<path d="m0 7 0-7 5 4 5-1 5 1 4-4v8c2 6-2 10-10 10S-2 13 0 7Z" fill="#adb9be" stroke="#485663" stroke-width="1"/><path d="m6 6 1 2m4-3v3m4-2-1 2" stroke="#667780" fill="none"/><path d="m3.3 10 1.8-1 1.8.8m5.4 0 1.6-.8 1.7.7m-7 3q1.2 1.5 2.4 0" fill="none" stroke="#414956" stroke-width="1.1" stroke-linecap="round"/>';
 function gift(width,index){
  const [base,ribbon,shade]=ink[index%ink.length],c=width*.46,rb=Math.max(2.4,Math.min(8,width*.12));
  let decor='';for(let i=8;i<width-3;i+=13){decor+=index%2?'<path d="m'+i+' 11 2.5-2.5 2.5 2.5-2.5 2.5Z" fill="'+shade+'" opacity=".65"/>':'<circle cx="'+i+'" cy="'+(8+(i%3)*2)+'" r="1.2" fill="'+ribbon+'"/>';}
  return '<rect width="'+width+'" height="18" rx="2" fill="'+base+'" stroke="'+shade+'" stroke-width=".8"/>'+decor+'<rect x=".2" y="2" width="'+(width-.4)+'" height="2.3" fill="'+ribbon+'" opacity=".6"/><path d="M'+c+' 0h'+rb+'v18h-'+rb+'Z" fill="'+ribbon+'"/><path d="M1 17h'+(width-2)+'" stroke="'+shade+'" opacity=".55" stroke-width="1"/>';
 }
 const tr=(node,x,y)=>node.setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+')');
 function start(host,api){
  const r=document.createElement('section');r.className='sk-studio';r.tabIndex=-1;
  let m=null,c=null,mode='intro',t=0,stamp=0,raf=0,drop=null,paused=false,live=true,label='';
  let ui=null,u=null;
  const evs=new AbortController(),sig=evs.signal,$=q=>r.querySelector(q);
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;
  function cancel(){if(raf)cancelAnimationFrame(raf);raf=0;}
  function close(){if(!live)return;live=false;cancel();evs.abort();api.signal?.removeEventListener('abort',close);r.remove();}
  if(api.signal?.aborted)return close;api.signal?.addEventListener('abort',close,{once:true});host.append(r);
  function card(s){r.innerHTML='<style>'+css+'</style><div class="sk-panel">'+s+'</div>';}
  function say(s){if(ui&&s!==label){label=s;ui.note.textContent=s;}}
  const beep=hz=>api.sound?.(hz);
  const groundY=()=>GROUND-(m.n+1)*m.cfg.bh;
  function status(){
   const i=stage(m.n,m.cfg.count);
   ui.phase.textContent=m.cfg.title+' · '+phases[i][0];
   ui.depth.textContent='Коробки: '+m.n+' / '+m.cfg.count;
   ui.paw.textContent=m.paw?'Китти подстрахует: 1':'Подстраховки больше нет';
   ui.windy.textContent=c?.windX?(c.windX>0?'Ветер →':'← Ветер'):'Тихо';
  }
  function newParcel(msg){
   mode='aim';t=0;c=setup(m);drop=null;u.active.innerHTML=gift(c.w,m.n);u.active.setAttribute('transform','scale(1 '+(m.cfg.bh/19)+')');u.guide.setAttribute('height',18*m.cfg.bh/19);
   u.landed.innerHTML=m.boxes.map((b,k)=>'<g transform="translate('+b.x+' '+(GROUND-m.cfg.bh*(k+1))+') scale(1 '+(m.cfg.bh/19)+')">'+gift(b.w,k)+'</g>').join('');
   u.guide.setAttribute('width',c.w);u.hook.setAttribute('x1',c.w/2);u.hook.setAttribute('x2',c.w/2);
   u.guideline.setAttribute('stroke-dasharray','2.1 2.8');u.guide.setAttribute('opacity','.9');
   ui.drop.disabled=false;ui.board.disabled=false;ui.releaseText.textContent='Опустить коробку';
   if(m.calm){ui.left.disabled=false;ui.right.disabled=false;}
   status();say(msg||phases[stage(m.n,m.cfg.count)][1]);draw();schedule();
  }
  function draw(){
   if(!c||!u)return;const y=groundY(),top=Math.max(11,y-47),x=drop?drop.at:position(m,c,t);
   const d=drop?drop.progress:0,landX=bound(x+c.windX,0,W-c.w);
   const fallX=x+(landX-x)*d,fallY=top+(y-top)*d*d;
   tr(u.car,fallX,fallY);u.hook.setAttribute('y1',-fallY);u.hook.setAttribute('y2',0);
   u.hook.setAttribute('opacity',drop?0:1);tr(u.guide,landX,y);u.guideline.setAttribute('x1',x+c.w/2);u.guideline.setAttribute('y1',top+18);u.guideline.setAttribute('x2',landX+c.w/2);u.guideline.setAttribute('y2',y+1);
   u.hintLine.setAttribute('opacity',mode==='aim'?.72:0);
  }
  function report(won){
   if(mode==='ended'||!live)return;mode='ended';cancel();
   api.finish({won,score:points(m),label:won?'Башня до самой луны!':'Китти сохранил подарки',details:'Уложено: '+m.n+' из '+m.cfg.count+' · точных попаданий: '+m.perfect+' · лучший ряд без сдвига: '+m.best+'. '+(won?'Можно идти за какао.':'Можно сразу попробовать ещё раз.')});
  }
  function landing(){
   if(!drop||mode!=='fall'||!live)return;
   const res=drop.res,event=settle(m,res);drop=null;const where=stage(m.n,m.cfg.count);
   if(event.what==='win'){
    u.landed.innerHTML=m.boxes.map((b,k)=>'<g transform="translate('+b.x+' '+(GROUND-m.cfg.bh*(k+1))+') scale(1 '+(m.cfg.bh/19)+')">'+gift(b.w,k)+'</g>').join('');
    beep(932);report(true);return;
   }
   if(event.what==='lose'){beep(220);report(false);return;}
   if(event.what==='rescue'){beep(330);newParcel('Мимо! Китти поймал коробку лапами. Ещё одна попытка на этой высоте.');return;}
   beep(res.kind==='perfect'?784:523);
   newParcel(event.what==='phase'?'Новая высота! '+phases[where][0]+'. '+phases[where][1]:res.kind==='perfect'?'Край к краю! Вся ширина сохранилась.':'Выступ оказался за краем. Следующая коробка будет уже.');
  }
  function frame(time){
   raf=0;if(!live||paused||!m||(mode!=='aim'&&mode!=='fall'))return;
   const dt=bound((time-stamp)/1000,0,.10);stamp=time;
   if(mode==='aim'){if(!m.calm)t+=dt;draw();}
   else {drop.progress=Math.min(1,drop.progress+dt/.36);draw();if(drop.progress>=1){landing();return;}}
   schedule();
  }
  function schedule(){if(!live||paused||raf||document.hidden||!(mode==='fall'||(mode==='aim'&&!m.calm)))return;stamp=performance.now();raf=requestAnimationFrame(frame);}
  function release(){
   if(!live||paused||mode!=='aim')return;
   const x=position(m,c,t);r.focus({preventScroll:true});drop={at:x,progress:0,res:impact(m,c,x)};mode='fall';ui.board.disabled=true;ui.drop.disabled=true;ui.left.disabled=true;ui.right.disabled=true;
   beep(416);
   if(reduced){draw();landing();return;}
   draw();schedule();
  }
  function shift(dir){
   if(!live||!m?.calm||paused||mode!=='aim')return;
   c.manual=bound(c.manual+dir*6,c.min,c.max);draw();say('Коробка: '+Math.round(c.manual+c.w/2)+' · середина опоры: '+Math.round(c.last.x+c.last.w/2)+(c.windX?' · ветер '+(c.windX>0?'вправо':'влево')+' на '+Math.abs(c.windX)+'.':'.'));
  }
  function pause(){
   if(!m||mode==='ended'||!live)return;
   paused=!paused;cancel();ui.pause.textContent=paused?'Продолжить':'Пауза';ui.pause.setAttribute('aria-pressed',String(paused));
   ui.board.disabled=paused||mode!=='aim';ui.drop.disabled=paused||mode!=='aim';ui.left.disabled=paused||mode!=='aim';ui.right.disabled=paused||mode!=='aim';
   if(paused)say('Пауза. Высота и положение коробки сохранены.');else{say('Продолжаем. Пунктир внизу показывает место падения.');draw();schedule();}
  }
  function begin(calm){
   if(mode!=='intro'||!live)return;m=create(calm,api.level);label='';
   card('<div class="sk-kicker">Зимняя мастерская</div><h3 data-phase></h3><div class="sk-badges"><span class="sk-pill" data-depth></span><span class="sk-pill" data-windy></span><span class="sk-pill" data-paw></span></div><div class="sk-gamebody"><button type="button" class="sk-board-button" data-do="drop" aria-label="Опустить текущую коробку"><svg class="sk-field" viewBox="0 0 320 260" aria-hidden="true">'+backdrop+'<g transform="translate(49 208)">'+kitty+'</g><g data-litter></g><g data-ghost><line data-ray stroke="#613b56" stroke-width="1.25"/><rect data-sil height="18" rx="2" fill="#fff9d8" fill-opacity=".29" stroke="#76465d" stroke-width="1.2" stroke-dasharray="3 2"/></g><g data-car><line data-hook stroke="#d4c8b7" stroke-width="1.25"/><g data-current></g></g></svg></button><div><p data-note class="sk-note" role="status" aria-live="polite"></p><div class="sk-controls"><button type="button" class="sk-adjust" data-do="left"'+(calm?'':' hidden')+'>← Левее</button><button type="button" data-do="drop" class="sk-primary" data-release><span data-release-text>Опустить коробку</span></button><button type="button" class="sk-adjust" data-do="right"'+(calm?'':' hidden')+'>Правее →</button><button type="button" data-do="pause" aria-pressed="false">Пауза</button></div><p class="sk-help">'+(calm?'Двигай коробку кнопками или клавишами ← →. Лебёдка подождёт.':'Коснись поля, кнопки или нажми пробел, чтобы отпустить коробку.')+'</p></div></div>');
   ui={phase:$('[data-phase]'),depth:$('[data-depth]'),windy:$('[data-windy]'),paw:$('[data-paw]'),board:$('.sk-board-button'),drop:$('[data-release]'),note:$('[data-note]'),left:$('[data-do="left"]'),right:$('[data-do="right"]'),pause:$('[data-do="pause"]'),releaseText:$('[data-release-text]')};
   u={active:$('[data-current]'),landed:$('[data-litter]'),guide:$('[data-sil]'),car:$('[data-car]'),hook:$('[data-hook]'),guideline:$('[data-ray]'),hintLine:$('[data-ghost]')};newParcel();r.focus({preventScroll:true});
  }
  card('<div class="sk-kicker">Доставка к ёлке · '+levels[tierIndex(api.level)].title+'</div><h3>Башня подарков</h3><p class="sk-intro"><strong>'+levels[tierIndex(api.level)].goal+'</strong> Если края совпали, для следующей останется вся ширина. Выступ за край пропадёт. Если опоры почти не осталось, Китти один раз поймает коробку.</p><p class="sk-intro">По мере роста башни кран ускоряется. Тёмный пунктир заранее показывает, куда приземлится коробка.</p><div class="sk-mode"><button type="button" class="sk-primary" data-do="time">Играть на точность</button><button type="button" data-do="calm">В своём темпе</button></div>');
  r.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled||!r.contains(b))return;switch(b.dataset.do){case 'time':begin(false);break;case 'calm':begin(true);break;case 'drop':release();break;case 'left':shift(-1);break;case 'right':shift(1);break;case 'pause':pause();break;}},{signal:sig});
  r.addEventListener('keydown',e=>{if(!m||!live||e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.code==='KeyP'&&!e.repeat){e.preventDefault();pause();return;}
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(m.calm&&!paused){e.preventDefault();shift(e.key==='ArrowRight'?1:-1);}return;}
   if((e.code==='Space'||e.code==='Enter')&&!e.target.closest('button')){e.preventDefault();if(!e.repeat)release();}
  },{signal:sig});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&m&&!paused)pause();},{signal:sig});
  return close;
 }
 (window.ReleaseArcade??={}).stack={title:'Башня подарков',description:'Опускай коробки с зимнего крана. Три высоты, ветер над крышами и одна страховка от Китти.',icon:'▥',levels,start};
})();
