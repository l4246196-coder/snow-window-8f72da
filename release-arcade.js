(() => {
 'use strict';
 const tags={gift:['Головоломка','Без таймера'],stars:['Логика','Без таймера'],pong:['Вдвоём или с Китти','До 50 с'],hunt:['Наблюдательность','50 с или спокойно'],snowpost:['Логика','Без таймера'],mail:['Реакция','До 60 с или спокойно'],stack:['Реакция','Спокойный режим'],dance:['Ритм','Спокойный режим']};
 const groups={gift:['puzzle'],stars:['puzzle'],pong:['action','duo'],hunt:['puzzle'],snowpost:['puzzle'],mail:['action'],stack:['action'],dance:['action']};
 const order=['gift','stars','pong','hunt','snowpost','mail','stack','dance'];
 const games=()=>Object.entries(window.ReleaseArcade||{}).filter(([id])=>order.includes(id)).sort(([a],[b])=>{
  const rank=k=>order.includes(k)?order.indexOf(k):order.length;
  return rank(a)-rank(b)
 });
 const L=window.AdventLevels;
 const base=saveId+'-arcade-';
 const volatile=new Map();
 function best(id){
  const n=volatile.get(id);
  try{const raw=localStorage.getItem(base+id);return raw===null?n:Math.max(Number(raw)||0,n||0)}catch{return n}
 }
 function store(id,n){volatile.set(id,n);try{localStorage.setItem(base+id,String(n))}catch{}}
 function el(tag,cls,label){const node=document.createElement(tag);node.className=cls||'';if(label!=null)node.textContent=label;return node}
 function open(){
  show('<section class="arcade-shell"><p class="arcade-eyebrow">После приключений · без ключиков</p><h2 id="heading">Зимняя игротека</h2><p class="arcade-description">8 игр · 4 уровня в каждой · без купонов и календарных ключей.</p><div class="arcade-filters" role="group" aria-label="Виды игр"></div><div class="arcade-deck"></div><div class="arcade-extras"></div><div class="arcade-testtools" hidden></div></section>','release-arcade-dialog');
  const deck=box.querySelector('.arcade-deck'),filters=box.querySelector('.arcade-filters');
  const cards=[],tabs=[];
  function filter(kind){
   for(const [id,b] of cards)b.hidden=kind!=='all'&&!(groups[id]||[]).includes(kind);
   for(const [k,b] of tabs)b.setAttribute('aria-pressed',String(k===kind))
  }
  for(const [kind,name] of [['all','Все'],['puzzle','Головоломки'],['action','Динамичные'],['duo','Вдвоём']]){
   const b=el('button','arcade-filter',name);b.type='button';b.onclick=()=>filter(kind);tabs.push([kind,b]);filters.append(b)
  }
  for(const [id,g] of games()){
   const b=el('button','arcade-card');b.type='button';b.dataset.arcadeGame=id;
   const pict=el('span','arcade-icon',g.icon||'✦');pict.setAttribute('aria-hidden','true');
   b.append(pict,el('strong','arcade-title',g.title),el('span','arcade-description',g.description));
   if(tags[id])b.append(el('span','arcade-tags','Уровни '+L.progress('arcade',id)+'/4 · '+tags[id][0]));
   b.append(el('span','arcade-record',Number.isFinite(best(id))?'Рекорд: '+best(id):'Играть →'));
   b.onclick=()=>choose(id,g);cards.push([id,b]);deck.append(b)
  }
  filter('all');
  const extras=box.querySelector('.arcade-extras');
  action('В комнату',closeModal,'soft',extras);
 }
 function choose(id,g){if(!g||!order.includes(id))return;L.choose('arcade',id,g,{play:(n,p)=>begin(id,g,n,p),back:open})}
 function begin(id,g,level=1,practice=false,introDone=false){
  if(introDone!==true&&window.AdventGameIntro?.open(id,{title:g.title,kicker:'Игротека · уровень '+level+'/4'},()=>begin(id,g,level,practice,true),()=>choose(id,g)))return;
  show('<section class="arcade-shell"><p class="arcade-eyebrow">Зимняя игротека</p><h2 id="heading"></h2><div class="arcade-stage"></div></section>','release-arcade-dialog');
  box.querySelector('#heading').textContent=g.title+' · '+level+'/4';
  const host=box.querySelector('.arcade-stage'),scope=new AbortController();
  let active=true,ended=false,stop;
  cleanup=()=>{active=false;scope.abort();if(typeof stop==='function')stop()};
  const finish=result=>{
   if(!active||ended)return;ended=true;
   queueMicrotask(()=>{
    if(!active)return;
    const raw=Number(result?.score),score=Number.isFinite(raw)?Math.max(0,Math.trunc(raw)):0,old=best(id),record=!practice&&(!Number.isFinite(old)||score>old);
    if(record&&!practice)store(id,score);if(!practice)L.record('arcade',id,level,score);const passed=result?.won===true?L.win('arcade',id,level,practice):L.progress('arcade',id);
    show('<section class="arcade-shell"><p class="arcade-eyebrow"></p><h2 id="heading"></h2><output class="arcade-score"></output><p class="arcade-description arcade-result"></p><div class="arcade-extras"></div></section>','release-arcade-dialog');
    box.querySelector('.arcade-eyebrow').textContent=result?.won?'♥ Отличная работа!':record?'✦ Новый рекорд':'До следующего раунда';
    box.querySelector('#heading').textContent=result?.label||g.title;
    box.querySelector('.arcade-score').textContent=score+' очков';
    box.querySelector('.arcade-result').textContent=(result?.details||'Повторить можно в любой момент.')+' · Уровни: '+passed+'/4'+(practice?' · Тест уровня':'');
    const extra=box.querySelector('.arcade-extras');
    if(result?.won&&!practice&&level<4&&passed>=level)action('Следующий уровень',()=>begin(id,g,level+1,false),'primary',extra);
    action('Ещё раз',()=>begin(id,g,level,practice),'soft',extra);action('К уровням',()=>choose(id,g),'soft',extra);action('В игротеку',open,'soft',extra);
    if(result?.won)chime()
   })
  };
  action('В игротеку',open,'soft arcade-back',box.querySelector('.arcade-shell'));
  try{stop=g.start(host,{signal:scope.signal,level,finish,sound(hz){if(active&&!document.hidden)sound(typeof hz==='number'?hz:620,.12)}})}
  catch(e){console.error('Release arcade',e);cleanup();host.replaceChildren(el('p','arcade-description','Не получилось начать игру. Вернись в игротеку и попробуй снова.'))}
 }
 window.ReleaseArcadeUI={open,play(id){const g=window.ReleaseArcade?.[id];if(g&&Object.hasOwn(window.ReleaseArcade,id))choose(id,g)}};
 const dock=document.querySelector('#cozy-dock');
 if(dock){const button=el('button','cozy-open','✦ Игротека');button.type='button';button.id='arcade-open';button.onclick=open;dock.append(button)}
})();
