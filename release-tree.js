/* Six small optional game-art overlays; the original painted evergreen is never changed. */
(() => {
 'use strict';
 const dims={w:1536,h:1024}, crop={x:795,y:127,w:380,h:442};
 const slots=[
  {x:990,y:221,name:'У макушки'}, {x:1058,y:284,name:'Верхняя справа'},
  {x:950,y:320,name:'Верхняя слева'},{x:1021,y:361,name:'Средняя справа'},
  {x:924,y:397,name:'Средняя слева'},{x:894,y:478,name:'Нижняя слева'}
 ];
 const ink='#613b35', line='#a37d50';
 const path=(d,f,s=ink,w=1.65)=>({d,f,s,w}); const no='none';
 const stem=path('M20 2C14 2 15 9 19 9C24 9 24 3 21 3M19 9V14',no,line,2);
 const shapes={
  heart:{label:'Сердечко',parts:[
   path('M20 40Q2 28 5 19Q8 10 16 15L20 20Q25 10 32 15Q42 22 32 32Z','#dd706a'),
   path('M8 21Q8 17 12 17',no,'#ffe9d0',2.4),path('M24 33l4-3',no,'#a94b4a',2)]},
  candy:{label:'Леденец',parts:[
   path('M15 39L22 21Q24 15 29 18Q32 21 29 24Q27 27 31 29Q38 28 38 22Q39 13 32 10Q21 5 16 16L7 36Q5 40 9 42Q13 44 15 39Z','#fff0d3'),
   path('M12 25l7 3M9 33l7 3M17 15l6 4M28 11l-1 5M34 14l-3 3',no,'#c24d60',3.3)]},
  bell:{label:'Колокольчик',parts:[
   path('M15 37Q16 45 21 45Q26 44 27 37','#e8a651'),
   path('M5 36Q12 28 12 21Q12 14 19 12Q26 11 29 16Q32 19 31 25Q30 30 36 35Q38 40 21 40Q3 40 5 36Z','#f4bd63'),
   path('M14 25Q14 19 18 17',no,'#fff0b0',2.6),path('M9 35Q22 38 32 34',no,'#a86645',2)]},
  paw:{label:'Лапка Китти',parts:[
   path('M17 14H23V18H17Z','#f1c27d'),path('M20 16C39 16 40 43 21 44C0 44 0 17 20 16Z','#70a39e'),
   path('M13 34Q14 31 17 28Q21 24 24 30Q29 36 24 37Q21 36 19 37Q12 40 13 34ZM8 27Q7 24 9 23Q12 22 13 27Q13 30 11 30Q9 30 8 27ZM15 23Q14 19 17 19Q20 19 20 23Q20 26 18 26Q16 26 15 23ZM22 23Q22 20 25 20Q28 21 26 24Q24 27 22 25ZM28 28Q28 25 31 25Q34 26 31 29Q29 31 28 29Z','#fff0cd',no)]},
  flake:{label:'Снежинка',parts:[
   path('M20 12L33 18L36 31L26 42L13 42L4 31L7 18Z','#a7d6de'),
   path('M20 16v22M10 22l20 12M10 34l20-12M16 19l4 4 4-4M16 35l4-4 4 4M11 26l5-.4-1-5M29 30l-5 .3 1 4M15 35l1-5-5 .4M25 21l-1 5 5-.4',no,'#fdf8eb',2)]},
  star:{label:'Звезда',parts:[
   path('M20 11L24 22L37 22L28 30L31 42L20 35L9 42L12 30L3 22L16 21Z','#edb955'),
   path('M9 24l9-1 2-6',no,'#fff3be',2.5),path('M21 32l7 5-2-7',no,'#c17c4d',1.8)]}
 };
 const key=saveId+'-tree-v1';
 const valid=v=>typeof v==='string'&&Object.hasOwn(shapes,v)?v:'';
 const clean=v=>slots.map((_,i)=>valid(v?.[i]));
 let state=clean(null),blocked=false,activeSlot=0,panel=null,confirmPanel=null,layer=null;
 function read(){
   if(blocked)return state.slice();
   let data;
   try{data=localStorage.getItem(key);}catch{blocked=true;return state.slice()}
   try{return clean(JSON.parse(data||'null'));}catch{return clean(null)}
 }
 function save(change){const next=read();change(next);state=clean(next);if(!blocked)try{localStorage.setItem(key,JSON.stringify(state))}catch{blocked=true}paintLobby();}
 function paths(id){return [stem,...shapes[id].parts]}
 function pattern(id){
   if(!valid(id))return '';
   return '<svg viewBox="0 0 40 48" aria-hidden="true" focusable="false">'+paths(id).map(v=>'<path d="'+v.d+'" fill="'+v.f+'" stroke="'+v.s+'" stroke-width="'+v.w+'" stroke-linejoin="round" stroke-linecap="round"/>').join('')+'</svg>';
 }
 function pct(n,k){return n/k*100+'%'}
 function paintLobby(){
   if(!layer){const room=document.getElementById('room');if(!room)return;layer=document.createElement('div');layer.id='rt-tree-layer';layer.setAttribute('aria-hidden','true');room.append(layer);}
   for(let i=0;i<slots.length;i++){
     let el=layer.children[i];if(!el){el=document.createElement('span');el.className='rt-bauble';el.style.left=pct(slots[i].x,dims.w);el.style.top=pct(slots[i].y,dims.h);layer.append(el);}
     if(el.dataset.ornament!==state[i]){el.dataset.ornament=state[i];el.innerHTML=pattern(state[i]);}
   }
 }
 function paintPhoto(c){
   if(!c||typeof Path2D==='undefined')return;
   state.forEach((v,i)=>{if(!valid(v))return;
    c.save();c.translate(slots[i].x-19,slots[i].y-22.8);c.scale(.95,.95);c.lineJoin='round';c.lineCap='round';
    for(const p of paths(v)){const shape=new Path2D(p.d);if(p.f!==no){c.fillStyle=p.f;c.fill(shape);}if(p.s!==no){c.strokeStyle=p.s;c.lineWidth=p.w;c.stroke(shape);}}
    c.restore();});
 }
 function makeButton(p,cls,text,click){
   const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text;b.onclick=click;p.append(b);return b;
 }
 function sync(){
   if(!panel||!panel.isConnected)return;
   const candidate=state[activeSlot],place=slots[activeSlot];
   panel.querySelector('.rt-current').textContent=place.name+': '+(candidate?shapes[candidate].label:'пустая ветка');
   const group=panel.querySelector('.rt-spots');
   Array.from(group.children).forEach((b,i)=>{
     const v=state[i];b.setAttribute('aria-pressed',String(i===activeSlot));b.setAttribute('aria-label',(i+1)+'. '+slots[i].name+', '+(v?shapes[v].label:'пусто'));
     if(b.dataset.ornament!==v){b.dataset.ornament=v;b.innerHTML='<span class="rt-num">'+(i+1)+'</span>'+pattern(v);}
   });
   for(const b of panel.querySelector('.rt-picks').children)b.setAttribute('aria-pressed',String(candidate===b.dataset.ornament));
   panel.querySelector('.rt-remove').disabled=!candidate;
   panel.querySelector('.rt-reset').disabled=!state.some(Boolean);
   if(!state.some(Boolean))confirmPanel.hidden=true;
   panel.querySelector('.rt-privacy').textContent=blocked?'Браузер не дал сохранить игрушки. Они останутся до закрытия страницы.':'Сохраняется в этом браузере. Нарисованные на ёлке игрушки останутся на месте.';
 }
 function open(){
   state=read();paintLobby();activeSlot=0;
   show('<section id="rt-tree"><p class="rt-kicker">МАСТЕРСКАЯ В КОМНАТЕ</p><h2 id="heading" tabindex="-1">Наряжаем ёлку</h2><p class="rt-intro">Коснись номера на ветке, а потом выбери игрушку.</p><div class="rt-editor"><div><div class="rt-branch"><div class="rt-spots" role="group" aria-label="Шесть мест на ёлке"></div></div></div><div class="rt-tools"><p class="rt-current" role="status"></p><div class="rt-picks" role="group" aria-label="Игрушки"></div><button type="button" class="rt-remove">Снять с этой ветки</button></div></div><p class="rt-privacy"></p><div class="rt-bottom"><button class="primary rt-back" type="button">Посмотреть в комнате</button><button class="rt-reset" type="button">Снять все наши игрушки</button></div><div class="rt-confirm" hidden><p>Снять все игрушки, которые вы повесили? Исходный рисунок ёлки останется.</p><button class="soft rt-keep" type="button">Оставить как есть</button><button class="soft rt-clear" type="button">Да, снять все</button></div></section>','rt-tree-dialog');
   panel=document.getElementById('rt-tree');confirmPanel=panel.querySelector('.rt-confirm');
   const targets=panel.querySelector('.rt-spots'),picks=panel.querySelector('.rt-picks');
   slots.forEach((s,i)=>{const b=makeButton(targets,'rt-spot','',()=>{activeSlot=i;confirmPanel.hidden=true;sync()});b.style.left=pct(s.x-crop.x,crop.w);b.style.top=pct(s.y-crop.y,crop.h);});
   Object.entries(shapes).forEach(([id,s])=>{const b=makeButton(picks,'rt-pick','',()=>{confirmPanel.hidden=true;save(v=>{v[activeSlot]=id});sync()});
    b.dataset.ornament=id;b.innerHTML=pattern(id)+'<span>'+s.label+'</span>';});
   panel.querySelector('.rt-back').onclick=closeModal;
   panel.querySelector('.rt-remove').onclick=()=>{save(v=>{v[activeSlot]=''});sync()};
   panel.querySelector('.rt-reset').onclick=()=>{confirmPanel.hidden=false;panel.querySelector('.rt-keep').focus()};
   panel.querySelector('.rt-keep').onclick=()=>{confirmPanel.hidden=true;panel.querySelector('.rt-reset').focus()};
   panel.querySelector('.rt-clear').onclick=()=>{save(v=>v.fill(''));confirmPanel.hidden=true;sync();targets.children[activeSlot].focus()};
   sync();panel.querySelector('#heading').focus({preventScroll:true});
   cleanup=()=>{panel=null;confirmPanel=null};
 }
 state=read();paintLobby();
 window.addEventListener('storage',e=>{if(e.key!==key&&e.key!==null)return;state=read();paintLobby();sync()});
 window.ReleaseTree=Object.freeze({open,paintPhoto});
})();
