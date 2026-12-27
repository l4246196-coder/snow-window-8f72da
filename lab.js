'use strict';
(() => {

 const list=Object.entries(globalThis.AdventLabGames??{});const L=window.AdventLevels;
 const scores=saveId+'-lab-scores';
 const rewards={
  bites:{label:'200 кусаний · действует неделю',weekly:true},
  blooms:{label:'500 блюмканий · действует неделю',weekly:true},
  vault:{label:"Подарочный сертификат Ozon на 1000 рублей",goal:"Пройди 4 уровня"},
  kitchen:{label:"Любое блюдо заказывает Димас, срок неограничен",goal:'Пройди 4 уровня'},
  kitty:{label:"Купон на 5 свиданий, которые ты выберешь, срок неограничен",goal:'Пройди 4 уровня'},
  lights:{label:"Купон на 1000 лизей глазок, срок ограничен неделей.",goal:'Пройди 4 уровня'}
 };
 for(const id of ['yard','icepark','pack','kiss','claw'])rewards[id]={label:'Сюрприз от Димы',pending:true};
 const fallbackBest={};
 const readBest=id=>{try{const n=localStorage.getItem(scores+'-'+id);return n===null?fallbackBest[id]:Math.max(Number(n)||0,fallbackBest[id]||0)}catch{return fallbackBest[id]}};
 const fallbackCoupons = new Map();
 function couponValue(id){
  const fallback = fallbackCoupons.get(id);
  try{return localStorage.getItem(saveId+'-coupon-'+id) || fallback}catch{return fallback}
 }
 const earned=id=>Boolean(couponValue(id));
 function mark(id){
  const value = rewards[id].weekly ? String(Date.now()) : '1';
  fallbackCoupons.set(id,value);
  try{localStorage.setItem(saveId+'-coupon-'+id,value)}
  catch{toast('Купон открыт в этой сессии, но память браузера недоступна')}
 }
 function ticket(id){
  const reward=rewards[id], value=couponValue(id);
  if(reward.pending)return value?'♥ Победа сохранена · Приз объявит Дима':'♡ Сюрприз за 4 уровня';
  if(!value)return (reward.weekly?'♡ Купон на ':'♡ Купон: ')+reward.label;
  if(!reward.weekly)return '♥ Получен: '+reward.label;
  const end=Number(value)+7*86400000;
  const date=new Date(end).toLocaleString('ru-RU',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
  const active=Date.now()<end;
  return (active?'♥ Купон на ':'⌛ Купон на ')+reward.label.split(' · ')[0]+(active?' · до ':' · срок истёк ')+date;
 }
 function recordBest(id,n){fallbackBest[id]=n;try{localStorage.setItem(scores+'-'+id,String(n))}catch{}}

 const node=(name, cls, content)=>{
  const e=document.createElement(name);if(cls)e.className=cls;if(content)e.textContent=content;return e
 };
 const effects={correct:660,success:784,catch:880,win:988,wrong:191,miss:220,start:494,click:440,tap:440,collect:784,select:550,match:660,clear:880};
 function open(){
  show('<section class="lab-shell"><h2 id="heading">Твои купоны</h2><p class="lab-intro" id="coupon-count"></p><div class="lab-deck" id="lab-deck"></div></section>','lab-dialog');
  const deck=box.querySelector('#lab-deck');
  box.querySelector('#coupon-count').textContent='Открыто '+list.filter(([id])=>earned(id)).length+' из '+list.length+' · Можно играть сколько угодно';
  for(const [id,g] of list){
   const b=node('button','lab-card');b.type='button';b.dataset.labGame=id;
   const pict=node('span','lab-glyph',g.icon??'★');pict.setAttribute('aria-hidden','true');
   b.append(pict,node('strong','lab-card-title',g.title),node('span','lab-subtitle',g.subtitle||g.description),node('span','lab-subtitle','Уровни: '+L.progress('coupon',id)+' / 4'),node('span','coupon-ticket',ticket(id)),node('span','lab-card-play',Number.isFinite(readBest(id))?'Рекорд: '+readBest(id)+' · Играть':'Играть →'));
   b.onclick=()=>choose(id,g);deck.append(b)
  }
 }
 function choose(id,g){if(!g)return;L.choose('coupon',id,g,{coupon:rewards[id].label,play:(n,p)=>begin(id,g,n,p),back:open})}
 function begin(id,g,level=1,practice=false,introDone=false){
  if(introDone!==true&&window.AdventGameIntro?.open(id,{title:g.title,kicker:'Купоны · уровень '+level+'/4'},()=>begin(id,g,level,practice,true),()=>choose(id,g)))return;
  show('<section class="lab-shell"><p class="lab-kicker">✦ Игры для купонов</p><h2 id="heading"></h2><div id="lab-stage"></div></section>','lab-dialog');
  box.querySelector('#heading').textContent=g.title;
  const host=box.querySelector('#lab-stage'), scope=new AbortController();
  host.before(node('p','lab-intro','Уровень '+level+'/4 · '+L.levels(g)[level-1].goal+(practice?' · Проверка без награды':'')));
  let stop, live=true, done=false;
  cleanup=()=>{live=false;scope.abort();if(typeof stop==='function')stop()};
  const finish=out=>{
   if(done||!live)return;done=true;
   queueMicrotask(()=>{
    if(!live)return;
    const score=Number(out?.score), n=Number.isFinite(score)?Math.max(0,Math.trunc(score)):0;
    const previous=readBest(id);const record=!practice&&(!Number.isFinite(previous)||n>previous);
    if(record&&!practice)recordBest(id,n);
    if(!practice)L.record('coupon',id,level,n);const passed=out?.won===true?L.win('coupon',id,level,practice):L.progress('coupon',id);const newCoupon=!practice&&out?.won===true&&passed===4&&!earned(id);if(newCoupon)mark(id);
    show('<section class="lab-shell"><p class="lab-kicker"></p><h2 id="heading"></h2><output class="lab-score"></output><p class="lab-details"></p><div class="lab-results-actions"></div></section>','lab-dialog');
    box.querySelector('.lab-kicker').textContent=newCoupon?'♥ Новый купон!':out?.won===true?'★ Уровень пройден':record?'★ Новый результат':'✦ Игры для купонов';
    box.querySelector('#heading').textContent=out?.label||g.title;
    box.querySelector('.lab-score').textContent=n+' очков';
    box.querySelector('.lab-details').textContent=(out?.details||'Ещё один зимний раунд?')+' · '+(earned(id)?ticket(id):'Уровни: '+passed+' / 4'+(practice?' · Тест без награды':''));
    if(newCoupon)chime();
    const actions=box.querySelector('.lab-results-actions');
    if(out?.won===true&&!practice&&level<4&&passed>=level)action('Следующий уровень',()=>begin(id,g,level+1,false),'primary',actions);
    action('Ещё раунд',()=>begin(id,g,level,practice),'soft',actions);action('К уровням',()=>choose(id,g),'soft',actions);
    action('К играм для купонов',open,'soft',actions)
   })
  };
  action('К играм для купонов',open,'soft lab-back',box.querySelector('.lab-shell'));
  try{
   stop=g.start(host,{signal:scope.signal,level,finish,sound(cue){if(live&&!document.hidden)sound(typeof cue==='number'?cue:(effects[cue]||520),.115)}});
  }catch(err){
   console.error('Advent Lab',err);cleanup();host.replaceChildren(node('p','lab-error','Раунд не запустился. Вернись к мини-играм и попробуй ещё раз.'));
  }
 }
 window.AdventLabUI={open,play(id){choose(id,globalThis.AdventLabGames[id])}};
})();
