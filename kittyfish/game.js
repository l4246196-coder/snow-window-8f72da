'use strict';
const $=id=>document.getElementById(id);
const art=$('art'),ctx=art.getContext('2d'),ui=$('ui'),bg=$('scene');
const params=new URLSearchParams(location.search),test=params.has('test');
const advent=params.get('advent')==='29'&&window.parent!==window;
const key='mf-kitty-fish-1'+(test?'-test':'');
const chapters=['Кухня Китти','Снежная мансарда','Кондитерская','Лунное окно','Мастерская','Под ёлкой'];
const {sin,cos,hypot,min,max,PI}=Math;
const icons={
  audio:'M3 9H8L14 4V20L8 15H3Z M16 8Q20 12 16 16L17 17Q23 12 17 7Z M19 5Q26 12 19 19L20 21Q29 12 20 3Z',
  mute:'M2 9H7L13 4V20L7 15H2Z M15 9L17 7L19 10L22 7L24 9L21 12L24 15L22 17L19 14L17 17L15 15L18 12Z',
  play:'M5 4Q5 1 8 3L21 11Q23 12 21 14L8 22Q5 23 5 20Z',
  right:'M6 4L10 1L21 12L10 23L6 20L14 12Z',
  left:'M18 4L14 1L3 12L14 23L18 20L10 12Z',
  home:'M1 11L12 1L23 11L21 14L19 12V22H14V15H10V22H5V12L3 14Z',
  map:'M2 2H10V10H2Z M14 2H22V10H14Z M2 14H10V22H2Z M14 14H22V22H14Z',
  retry:'M5 5A10 10 0 1 1 2 14H6A6 6 0 1 0 8 8L12 11H2V1Z',
  bulb:'M8 16C8 13 4 13 4 8A8 8 0 1 1 20 8C20 13 16 13 16 16Z M8 18H16V21H8Z M10 22H14V24H10Z',
  lock:'M4 10H6V7A6 6 0 0 1 18 7V10H20V22H4ZM9 10H15V7A3 3 0 0 0 9 7Z'
};
const svg=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path fill-rule="evenodd" d="'+icons[k]+'"/></svg>';
let mode='home',chapter=0,index=0,s,L,t=0,last=0,acc=0,age=0,pet=-5,flights=[],scale,ox,oy,pixel;
let guide=false,next=0,particles=[],swipe=[],finger=null,face=1,stale=0,failures=0;
let saved={};
try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
const scores=saved.scores||{},total=()=>Object.values(scores).reduce((a,b)=>a+b,0);
const completed=i=>Object.prototype.hasOwnProperty.call(scores,i);
const count=ch=>min(3,levels.slice(ch*10,ch*10+10).filter((_,j)=>completed(ch*10+j)).length);
const counts=()=>chapters.map((_,ch)=>count(ch));
const progress=()=>counts().reduce((a,b)=>a+b,0);
const earned=()=>progress()===18;
let newlyEarned=false;
function current(){
  const free=earned();
  return levels.findIndex((l,i)=>!completed(i)&&(free||count(Math.floor(i/10))<3));
}
function message(type){
  if(!advent)return;
  parent.postMessage({type,day:29,counts:counts()},location.protocol==='file:'?'*':location.origin);
}
function getKey(){
  if(!earned())return;
  if(advent)return message('kittyfish-key');
  map(0);
}
function nextLevel(){
  if(!earned()&&count(chapter)>=3)return current();
  for(let n=1;n<=10;n++){
    const i=chapter*10+(index+n)%10;
    if(!completed(i))return i;
  }
  return current();
}
function keyMeter(){
  const done=earned();
  const b=button(done?'Забрать ключ':'Путь к ключу','<i class="littlekey"></i>'+(done?'Ключик':progress()+' / 18'),168,9,144,42,done?getKey:()=>map(Math.floor(current()/10)),'meter');
  if(done)b.classList.add('ready');
}
function write(){try{localStorage.setItem(key,JSON.stringify({...saved,scores}))}catch{}}
if(advent&&params.has('sound'))saved.mute=params.get('sound')==='0';
if(saved.mute)sfx('mute');
function fit(){
  const w=innerWidth,h=innerHeight;
  scale=min(w/480,h/760);ox=(w-scale*480)/2;oy=(h-scale*760)/2;
  pixel=min(2,window.devicePixelRatio||1,Math.sqrt(4e6/(w*h)));
  for(const canvas of [art,bg]){
    canvas.width=Math.round(w*pixel);canvas.height=Math.round(h*pixel);
  }
  ui.style.transform='translate('+ox+'px,'+oy+'px) scale('+scale+')';
  ctx.setTransform(scale*pixel,0,0,scale*pixel,ox*pixel,oy*pixel);
  backdrop();
}
function backdrop(){
  const c=bg.getContext('2d');
  c.setTransform(pixel*scale,0,0,pixel*scale,0,0);
  drawScene(c,chapter,innerWidth/scale,innerHeight/scale);
}
function setMode(m,ch=chapter){
  ui.replaceChildren();mode=m;age=0;flights=[];pet=-5;particles=[];finger=null;swipe=[];acc=0;
  if(chapter!==ch){chapter=ch;backdrop()}
}
function el(tag,cl,html,parent=ui){
  const n=document.createElement(tag);n.className=cl;n.innerHTML=html;parent.append(n);return n;
}
function button(label,html,x,y,w,h,fn,cl='',parent=ui){
  const b=el('button',cl,html,parent);b.setAttribute('aria-label',label);
  b.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px';
  b.disabled=!fn;b.onclick=()=>{sfx('click');fn?.()};return b;
}
function icon(name,label,x,y,fn){return button(label,svg(name),x,y,51,51,fn,'icon')}
function soundButton(){
  const b=icon('audio','Звук',410,15,()=>{
    saved.mute=!saved.mute;sfx(saved.mute?'mute':'unmute');write();refresh();
  });
  function refresh(){b.innerHTML=svg(saved.mute?'mute':'audio');b.setAttribute('aria-label',saved.mute?'Включить звук':'Выключить звук')}
  refresh();
}
function stars(n){return [0,1,2].map(i=>'<b class="'+(i<n?'gold':'empty')+'">★</b>').join('')}
function counter(){el('div','total','<b class="gold">★</b>'+total()+' / 180')}
function home(){
  setMode('home',0);soundButton();counter();keyMeter();
  ui.querySelector('.total').style.cssText='left:18px;top:9px;transform:none;font-size:19px;padding:4px 11px';
  const i=current();
  const label=Object.keys(scores).length===0?'Играть':i===-1?'Ещё раз':'Продолжить';
  button(label,svg('play')+label,107,599,266,72,()=>start(max(0,i)),'red');
  button('Уровни',svg('map')+'Уровни',advent?43:141,692,198,51,()=>map(Math.floor(max(i,0)/10)));
  if(advent)button('В адвент',svg('left')+'В адвент',255,692,180,51,()=>message('kittyfish-close'));
  if(!earned())el('div','mission','По 3 уровня в каждой главе — и ключик твой!');
}
const spots=[[92,222],[240,222],[388,222],[388,359],[240,359],[92,359],[74,508],[184,508],[296,508],[406,508]];
function map(ch){
  setMode('map',ch);
  soundButton();icon('home','На главную',19,15,home);keyMeter();
  spots.forEach(([x,y],j)=>{
    const i=chapter*10+j,n=scores[i];
    button('Уровень '+(i+1)+' · '+levels[i].name,(i+1)+'<span>'+stars(n||0)+'</span>',
      x-40,y-37,80,74,()=>start(i),'level '+(i===current()?'red':n!==undefined?'teal':''));
  });
  if(ch>0)icon('left','Предыдущая глава',30,622,()=>map(ch-1));
  if(ch<5)icon('right','Следующая глава',397,622,()=>map(ch+1));
  const n=el('div','note',earned()?'Ключик получен! Пройдено '+Object.keys(scores).length+' из 60':count(ch)===3?'Глава зачтена! Выбери другую главу':'Для ключика пройди любые 3 разных уровня');
  chapters.forEach((name,j)=>{
    const btn=button(name+' · '+count(j)+' из 3',count(j)===3?'✓':(j+1),69+59*j,577,45,38,()=>map(j),'chapter '+(j===ch?'red':count(j)===3?'teal':''));
    btn.title=name;
  });
  n.style.bottom='22px';
}
const tips={
  1:'Проведи пальцем по верёвке, чтобы накормить Китти',
  2:'Перережь обе нитки одним движением',
  3:'Отрежь левую. Когда рыбка качнётся вправо, режь вторую',
  4:'Берегись колючек! Сначала режь справа',
  5:'Дай рыбке раскачаться',
  6:'Сначала освободи боковые нитки',
  7:'В пунктирном круге рыбку подхватит новая нить',
  8:'Поймай момент для второго разреза',
  9:'Дождись обратного взмаха',
  10:'Дождись, пока новая нитка подхватит рыбку',
  11:'Пузырь поднимет рыбку прямо к Китти',
  12:'Нажми на меха, а потом лопни пузырь пальцем',
  13:'Забрось рыбку в пузырь',
  14:'Попади в пузырь слева',
  15:'Подожди, пока пузырь поднимется выше колючки',
  16:'Перелети из пузыря в пузырь',
  17:'Сначала всплыви повыше',
  18:'Короткий взмах отправит рыбку в пузырь',
  19:'Новая нить поможет попасть в пузырь',
  20:'Направь пузырь между колючками',
  21:'Батут подбросит рыбку по стрелке',
  22:'Коснись батута, чтобы изменить наклон',
  23:'Куда должна смотреть стрелка?',
  24:'Подготовь второй батут до старта',
  25:'Раскачай рыбку до батута справа',
  26:'Отскочи прямо в пузырь',
  27:'Собери дорожку из двух батутов',
  28:'Новую нить тоже можно перерезать',
  29:'Сначала настрой батут',
  30:'Поверни оба батута, чтобы добраться до пузыря',
  31:'Вход в розовый пончик, выход из голубого',
  32:'Нажми на голубой пончик и поверни стрелку',
  33:'Пончик выстрелит рыбкой вверх',
  34:'Настрой выход и целься в розовый пончик',
  35:'Подготовь батут к приземлению',
  36:'Нажми на фиолетовую стрелку, затем режь',
  37:'После перелёта снова переверни притяжение',
  38:'Смени притяжение в полёте',
  39:'Переверни мир перед входом в пончик',
  40:'Поверни выход. Колючка поедет после разреза',
  41:'Сразу после разреза нажми на меха',
  42:'Подгадай момент для порыва ветра',
  43:'На меха можно нажать дважды',
  44:'Встречный ветер замедлит рыбку',
  45:'Обогни колючку двумя порывами ветра',
  46:'Колючка двигается по пунктиру',
  47:'Дай рыбке толчок, пока она ещё висит',
  48:'Пусть ветер подхватит пузырь',
  49:'Попади на батут с помощью мехов',
  50:'Ветер поможет изменить траекторию',
  51:'Проверь, куда направлен выход',
  52:'Из пончика в пузырь и к Китти',
  53:'Раскачайся на новой нитке до пончика',
  54:'Порыв ветра, затем переворот',
  55:'Проверь батут перед полётом',
  56:'Поймай ветер и лопни пузырь у пончика',
  57:'Настрой батут. Ветер доставит рыбку в пончик',
  58:'Разверни притяжение дважды',
  59:'Поймай пончик на новой верёвке',
  60:'Настрой пончик и батут. Дальше поможет ветер'
};
function start(i,help=false){
  if(i!==index)failures=0;
  index=i;L=levels[i];s=FishSim.create(L);
  guide=help;next=0;face=1;stale=0;
  setMode('play',Math.floor(i/10));
  icon('map','К уровням',17,15,()=>map(chapter));
  icon('retry','Сначала',76,15,()=>start(index));
  icon('bulb',guide?'Играть без подсказок':'По шагам',352,15,()=>start(index,!guide)).classList.toggle('teal',guide);
  soundButton();
  const title=el('div','stage',(index+1)+' · '+L.name+'<span id="stars">'+stars(0)+'</span>');
  if(L.name.length>14)title.style.fontSize='16px';
  el('div',guide?'note help':'note',tips[i+1]).id='tip';updateTip();
}
function waiting(){return guide&&L.solution[next]?.[0]===s.tick}
function updateTip(){
  if(!guide)return;
  const action=L.solution[next]?.[1]?.[0];
  const msg={c:'Коснись отмеченной нитки',b:'Лопни пузырь',g:'Переверни притяжение',s:'Поверни батут',f:'Нажми на меха',p:'Поверни выход'};
  $('tip').textContent=waiting()?'Шаг '+(next+1)+' из '+L.solution.length+' · '+msg[action]:'Следи за рыбкой…';
}
function finish(){
  const win=s.status==='win',n=s.stars.length;
  newlyEarned=false;
  if(win){
    const hadKey=earned();
    scores[index]=max(scores[index]||0,n);
    newlyEarned=!hadKey&&earned();
    write();
  }else failures++;
  mode=win?'win':'lose';age=0;finger=null;swipe=[];
  sfx(mode);
  if(win)burst(...L.cat,'#ff5777',22);
  $('tip').textContent=win?'Мур-р-р!':s.cause==='spike'?'Ой, колючка!':'Рыбка уплыла…';
}
function result(){
  const win=mode==='win',final=win&&current()===-1,goal=win&&newlyEarned;
  setMode(win?'won':'lost');
  const box=el('div','sheet','<h1>'+(goal?'Ключик за 29 декабря!':final?'С праздником, Машик!':win?['Ням-ням!','Спасибо, Маша!','Вот это улов!','Идеально!'][s.stars.length]:'Ещё попытка?')+'</h1>');
  const sticker=el('canvas','', '',box);
  sticker.width=440;sticker.height=380;sticker.style.cssText='width:220px;height:190px;top:-95px;left:86px';
  if(win){
    const prize=el('canvas','award','',box);
    prize.width=600;prize.height=200;
    prize.style.cssText='width:300px;height:100px;left:46px;top:129px';
    if(win){
      const what=goal?'Машик, ты умница!':final?'60 уровней · '+total()+' ★':earned()?'Пройдено '+Object.keys(scores).length+' из 60':'Глава '+(chapter+1)+' · '+count(chapter)+'/3   •   Ключик '+progress()+'/18';
      const ribbon=el('div','total',what);
      ribbon.style.cssText='top:10px;white-space:nowrap';
      if(goal||final||count(chapter)===3)for(const x of [80,400])burst(x,245,'#ffb700',23);
      if(goal)el('div','prizeKey','<i class="littlekey"></i>',box);
    }
  }
  else el('p','',failures>1?'Нажми «По шагам». Я подожду, пока ты коснёшься подсвеченного места.':tips[index+1],box);
  const primary=goal?(advent?'Забрать ключ':'Ключик твой!'):final?'На главную':win?(Math.floor(nextLevel()/10)!==chapter?'К главе '+(1+Math.floor(nextLevel()/10)):'Дальше'):'Ещё раз';
  button(primary,svg(win?'play':'retry')+primary,63,246,266,69,()=>goal?getKey():final?home():start(win?nextLevel():index),'red',box);
  button('Уровни',svg('map')+'Уровни',29,345,155,56,()=>map(chapter),'',box);
  button(win?'Повторить':'По шагам',svg(win?'retry':'bulb')+(win?'Повторить':'По шагам'),202,345,162,56,()=>start(index,!win),'',box).style.fontSize='21px';
}

function burst(x,y,color,n=9){
  for(let i=0;i<n;i++){
    const a=PI*2*i/n,v=60+Math.random()*180;
    particles.push({x,y,vx:cos(a)*v,vy:sin(a)*v-60,life:.45+Math.random()*.25,color});
  }
}
function events(){
  for(const id of s.events){
    const type=id[0],i=+id.slice(-1);
    if(id.startsWith('star')){
      flights.push({p:L.stars[i],birth:t,slot:s.stars.length});
      burst(...L.stars[i],'#ffb20e',13);sfx('star');continue;
    }
    if(id.startsWith('jump')){burst(s.x,s.y,'#ff7383');sfx('jump');continue}
    if(id==='warp'){burst(L.gate[0],L.gate[1],'#ff86dc');burst(s.x,s.y,'#42ddff');sfx(id);continue}
    if(id==='float'||id==='grab'){
      if(!guide&&index===11&&id==='float')$('tip').textContent='Нажми на голубые меха слева';
      sfx(id);burst(s.x,s.y,'#70ddff');continue}
    if(type==='c'){
      const r=s.ropes[i];r.time=t;r.end=[s.x,s.y];
      burst((s.x+r.x)/2,(s.y+r.y)/2,'#ffd57b',6);
    }
    if(type==='b')burst(s.x,s.y,'#7beeff',18);
    sfx(({c:'cut',b:'pop',s:'turn',p:'turn',g:'turn',f:'wind'})[type]);
  }
  s.events.length=0;
}
function action(id){
  if(guide&&(!waiting()||id!==L.solution[next][1]))return;
  if(!FishSim.act(s,id))return;
  stale=0;events();
  if(guide){next++;updateTip()}
  else if(index===11&&id==='f0')$('tip').textContent='Теперь коснись пузыря, чтобы рыбка упала';
}
function aim(id){
  const i=+id.slice(1);
  switch(id[0]){
    case 'c':{const r=s.ropes[i];return [(r.x+s.x)/2,(r.y+s.y)/2]}
    case 'f':return L.fans[i];
    case 'p':return L.gate.slice(2);
    case 'g':return L.flip;
    case 's':return L.springs[i];
    case 'b':return [s.x,s.y];
  }
}
function near(x,y,p,r){return p&&hypot(x-p[0],y-p[1])<=r}
function tap(x,y){
  if(mode==='home'){
    if(near(x,y,[240,497],123)){sfx('pet');pet=t}
    return;
  }
  if(mode!=='play')return;
  if(guide){
    if(waiting()){
      const id=L.solution[next][1];
      if(near(x,y,aim(id),53))action(id);
    }
    return;
  }
  const controls=[];
  if(s.bubble)controls.push('b');
  if(L.flip)controls.push('g');
  if(L.gate?.length>6)controls.push('p');
  L.fans?.forEach((_,i)=>controls.push('f'+i));
  L.springs?.forEach((p,i)=>{if(p.length>4)controls.push('s'+i)});
  for(const id of controls)if(near(x,y,aim(id),id==='s0'||id==='s1'?49:43))return action(id);
  let nearest=24,hit=-1;
  s.ropes.forEach((r,i)=>{
    if(r.state!=='on')return;
    const dx=s.x-r.x,dy=s.y-r.y;
    const a=max(0,min(.87,((x-r.x)*dx+(y-r.y)*dy)/(dx*dx+dy*dy||1)));
    const d=hypot(x-r.x-a*dx,y-r.y-a*dy);
    if(d<nearest){nearest=d;hit=i}
  });
  if(hit>=0)return action('c'+hit);
  if(near(x,y,L.cat,82)){sfx('pet');pet=t;burst(L.cat[0],L.cat[1]-45,'#ff6980',5)}
}
function cut(x,y,X,Y){
  if(guide||mode!=='play')return;
  const dx=X-x,dy=Y-y;
  s.ropes.forEach((r,i)=>{
    if(r.state!=='on')return;
    const u=s.x-r.x,v=s.y-r.y,det=dx*v-dy*u;
    if(!det)return;
    const p=((r.x-x)*v-(r.y-y)*u)/det,q=((r.x-x)*dy-(r.y-y)*dx)/det;
    if(p>=0&&p<=1&&q>=0&&q<.96)action('c'+i);
  });
}
function point(e){return [(e.clientX-ox)/scale,(e.clientY-oy)/scale]}
document.addEventListener('pointerdown',()=>sfx('unlock'),true);
art.onpointerdown=e=>{
  if(finger||e.button!==0)return;
  art.setPointerCapture(e.pointerId);
  const [x,y]=point(e);finger={x,y,id:e.pointerId};
  swipe=[{x,y,t}];tap(x,y);
};
art.onpointermove=e=>{
  if(!finger||finger.id!==e.pointerId)return;
  const [x,y]=point(e);
  cut(finger.x,finger.y,x,y);
  finger.x=x;finger.y=y;swipe.push({x,y,t});
};
art.onpointerup=e=>{art.onpointermove(e);if(finger?.id===e.pointerId)finger=null};
art.onpointercancel=art.onlostpointercapture=e=>{if(finger?.id===e.pointerId)finger=null};
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(mode==='map')home();else if(mode!=='home')map(chapter)}
  if(e.code==='KeyR'&&mode==='play')start(index,guide);
});
function update(dt){
  t+=dt;age+=dt;
  for(const f of flights)if(t-f.birth>=.48&&$('stars'))$('stars').innerHTML=stars(f.slot);
  flights=flights.filter(f=>t-f.birth<.48);
  for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=480*dt;p.life-=dt}
  particles=particles.filter(p=>p.life>0);swipe=swipe.filter(p=>t-p.t<.18);
  if(mode==='win'&&age>1.8||mode==='lose'&&age>1.18)return result();
  if(mode!=='play'||!s.running||waiting())return;
  // Slow the first swing while learning the two-rope gesture.
  const learning=index===1&&s.tick<20&&s.ropes.some(r=>r.state==='on');
  acc+=dt*(learning?31:76);
  while(acc>=1){
    acc--;FishSim.step(s);
    if(s.events.length)events();
    if(s.status)return finish();
    if(waiting()){acc=0;updateTip();break}
    if(Math.abs(s.vx)>35)face=Math.sign(s.vx);
    if(!guide){
      stale++;
      if(stale===530)$('tip').textContent='Застряла? Нажми на лампочку для подсказки';
      if(stale===1000&&!s.ropes.some(r=>r.state==='on')){s.status='lose';return finish()}
    }
  }
}
function line(x,y,X,Y,color,w,dash=[]){
  ctx.beginPath();ctx.setLineDash(dash);ctx.moveTo(x,y);ctx.lineTo(X,Y);
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();ctx.setLineDash([]);
}
function ring(x,y,r,color,w,d=[]){
  ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.lineWidth=w;ctx.strokeStyle=color;
  ctx.setLineDash(d);ctx.stroke();ctx.setLineDash([]);
}
function sprite(type,x,y,angle=0,z=1){prop(ctx,type,x,y,t,angle,z)}
function rope(x,y,X,Y){
  const l=hypot(X-x,Y-y);
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(Y-y,X-x));
  line(0,2,l,2,'#4e283d40',10);
  line(0,0,l,0,'#612d32',9);line(0,0,l,0,'#df7941',5.5);
  for(let a=1;a<l;a+=7)line(a,2,a+2,-2,'#ffedab',3.3);
  ctx.restore();
}
function plank(x,y,w){
  const grad=ctx.createLinearGradient(0,y-3,0,y+19);
  grad.addColorStop(0,'#fff0bb');grad.addColorStop(.4,'#ffba66');grad.addColorStop(.5,'#c77244');grad.addColorStop(1,'#984737');
  ctx.beginPath();ctx.roundRect(x-w/2,y-4,w,21,10);ctx.fillStyle=grad;ctx.fill();ctx.strokeStyle='#6d3440';ctx.lineWidth=3;ctx.stroke();
  for(let k of [-1,1])line(x+k*(w/2-13),y+9,x+k*(w/2-37),y+9,'#ffb980',2);
}
function kitty(x,y,z,fx,fy,emotion='idle'){
  plank(x,y+z*67,167*z);
  ctx.save();ctx.translate(x,y);ctx.scale(z,z);
  const petting=emotion==='idle'&&t-pet<1.32;
  drawKitty(ctx,0,0,t,petting?'pet':emotion,petting?t-pet:age,(fx-x)/z,(fy-y)/z);
  ctx.restore();
}
function label(text,x,y,size,color,edge='#653141',tilt=0){
  ctx.save();ctx.translate(x,y);ctx.rotate(tilt);
  ctx.font='bold '+size+'px Pangolin';ctx.textAlign='center';ctx.textBaseline='middle';
  const w=min(1,418/ctx.measureText(text).width);ctx.scale(w,1);
  for(const [outline,dy,stroke] of [['#53324940',size*.104,size*.24],['#fff8de',size*.05,size*.23],[edge,size*.056,size*.16],[edge,0,size*.14]]){
    ctx.strokeStyle=outline;ctx.lineWidth=stroke;ctx.strokeText(text,0,dy);
  }
  ctx.fillStyle=color;ctx.fillText(text,0,0);ctx.restore();
}
function menuArt(){
  const a=.83*sin(1.58*t),x=240+108*sin(a),y=229+108*cos(a);
  for(let k of [-1,1]){
    sprite('star',240+k*166,366+sin(t*2+k)*8,k*.26,.99);
    sprite('star',240+k*143,451+cos(t*3+k)*6,-k*.32,.56);
  }
  kitty(240,467,1.14,x,y);
  rope(240,229,x,y);sprite('pin',240,229);sprite('fish',x,y,-a*.45,1.27);
  label('Рыбка',240,115,80,'#ffdf67','#80303e',-.055);
  label('для  Китти',240,182,60,'#fff6d5','#085465',.024);
}
function mapArt(){
  label(chapters[chapter],240,116,43,'#fff6ce','#653145',-.026);
  for(let j=1;j<10;j++){
    const [x,y]=spots[j-1],[X,Y]=spots[j];
    line(x,y,X,Y,'#71343d8c',9);line(x,y,X,Y,'#fff6c1',5,[6,10]);
  }
  label('Глава '+(chapter+1)+'   ·   '+count(chapter)+' / 3',240,659,29,'#fff8dc');
}
function promptAt(x,y,swipe=false){
  const pulse=.5+.5*sin(t*5);
  ctx.save();
  if(swipe){
    line(x-81,y,x+81,y,'#175968a0',6,[4,9]);line(x-81,y,x+81,y,'white',3,[4,9]);
    x+=-75+150*min(1,(t%2)/1.4);
  }
  ring(x,y,19+pulse*10,'#1f626f99',7);ring(x,y,19+pulse*10,'#fffde6',4);
  ctx.translate(x+4,y+2+pulse*4);ctx.rotate(-.43);
  const hand=new Path2D('M-6 28V4C-6 -5 5 -5 5 4V20Q10 16 15 21Q21 19 24 24Q35 21 34 37L30 53Q25 62 11 61Q3 61 -2 54L-17 35Q-20 25 -11 28L-6 33Z');
  ctx.fillStyle='#fffbec';ctx.strokeStyle='#613449';ctx.lineWidth=3;ctx.fill(hand);ctx.stroke(hand);
  line(5,20,5,27,'#9b6163',2);line(15,21,15,28,'#9b6163',2);line(24,24,24,30,'#9b6163',2);
  ctx.restore();
}
function activeMark(x,y,r){
  ring(x,y,r+2*sin(4*t),'#87444288',5,[3,7]);ring(x,y,r+2*sin(4*t),'#fffce1',3,[3,7]);
}
function drawPlay(){
  const [cx,cy]=L.cat;
  for(const r of s.ropes){
    if(r.state==='waiting'){
      ring(r.x,r.y,r.len,'#23495891',5,[7,9]);ring(r.x,r.y,r.len,'#fff9df',2,[7,9]);
    }else if(r.state==='on')rope(r.x,r.y,s.x,s.y);
    else if(r.end&&t-r.time<.27){
      const f=1-(t-r.time)/.27;
      rope(r.x,r.y,r.x+(r.end[0]-r.x)*f,r.y+(r.end[1]-r.y)*f);
    }
    sprite('pin',r.x,r.y);
  }
  L.bubbles?.forEach(([x,y],i)=>{if(!s.used.includes(i))sprite('bubble',x,y)});
  if(L.gate){
    const [x,y,X,Y,a,,alt]=L.gate;
    ctx.save();if(s.gateTime>=0)ctx.globalAlpha=.33;
    if(alt!=null)activeMark(X,Y,46);
    sprite('gate',x,y);sprite('exit',X,Y,s.turned?alt:a);ctx.restore();
  }
  L.fans?.forEach(([x,y,a],i)=>{
    const p=(s.tick-s.fanTimes[i])/48;
    ctx.save();ctx.translate(x,y);ctx.rotate(a);
    if(p<1){
      ctx.globalAlpha=1-p;
      for(let j=-1;j<2;j++)line(36+p*70,13*j,65+p*145,24*j,'white',5);
    }
    sprite('fan',0,0,0,p<1?1-.19*sin(p*PI):1);ctx.restore();
  });
  if(L.flip)sprite('flip',...L.flip,s.gravity>0?0:PI);
  L.springs?.forEach(([x,y,a,v,alt],i)=>{
    const h=(s.tick-s.jumpTimes[i])/34;
    if(alt!=null)activeMark(x,y,34);
    sprite('spring',x,y+(h<1?sin(h*PI)*7:0),s.tilted[i]?alt:a);
  });
  for(const p of L.spikes||[]){
    if(p[2]||p[3])line(p[0]-p[2],p[1]-p[3],p[0]+p[2],p[1]+p[3],'#7231468c',4,[3,8]);
    sprite('spike',...FishSim.spikeAt(p,s.tick),sin(t*3)*.1);
  }
  kitty(cx,cy,1,s.x,s.y,mode==='play'?'idle':mode);
  L.stars.forEach(([x,y],i)=>{if(!s.stars.includes(i))sprite('star',x,y+sin(t*3+i)*2,.1*sin(t*2+i))});
  const zoom=mode==='play'?1:max(0,1-age*4.4);
  if(zoom>0){
    const x=mode==='win'?cx+(s.x-cx)*zoom:s.x,y=mode==='win'?cy+(s.y-cy)*zoom:s.y;
    ctx.save();ctx.translate(x,y);ctx.scale(face,1);
    sprite('fish',0,0,s.running?Math.atan2(s.vy,Math.abs(s.vx)+150)*.54:sin(t*3)*.08,zoom*(s.bubble?.9:1));
    if(s.bubble)sprite('bubble',0,0,0,zoom);
    ctx.restore();
  }
  for(const f of flights){
    const u=(t-f.birth)/.48,v=u*u*(3-2*u);
    const x=f.p[0]*(1-v)+(240+(f.slot-2)*30)*v+40*sin(PI*u);
    const y=f.p[1]*(1-v)+53*v;
    sprite('star',x,y,PI*2*v,.95+sin(PI*u)*.27-.32*u);
  }
  if(mode==='play'&&waiting()){
    const [x,y]=aim(L.solution[next][1]);promptAt(x,y);
  }else if(mode==='play'&&!s.running&&!guide&&age>.55){
    if(index===0)promptAt(240,177,true);
    if(index===1)promptAt(242,246,true);
    if([21,31,35].includes(index)&&next===0&&!s.tilted[0]&&!s.turned&&s.gravity===1)promptAt(...aim(L.solution[0][1]).slice(0,2));
  }
}

function paint(){
  const X=ox/scale,Y=oy/scale,W=480+2*X,H=760+2*Y;
  ctx.clearRect(-X,-Y,W,H);ctx.lineJoin=ctx.lineCap='round';
  for(let i=1;i<=38;i++){
    const x=(W*(i*.618%1))-X+sin(t*.72+i)*11,y=((i*147+t*(9+i%19))%H)-Y;
    ctx.fillStyle='#fffef39c';ctx.beginPath();ctx.arc(x,y,1+i%3*.62,0,PI*2);ctx.fill();
  }
  if(mode==='home')menuArt();
  else if(mode==='map')mapArt();
  else{
    if(mode!=='won'&&mode!=='lost')drawPlay();
    else{
      ctx.fillStyle='#2d143e80';ctx.fillRect(-X,-Y,W,H);
      const c=ui.querySelector('canvas').getContext('2d');
      c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,220,190);
      drawKitty(c,110,101,t,mode==='won'?'win':'lose',age,110,0);
      if(mode==='won'){
        const award=ui.querySelector('.award').getContext('2d');
        award.setTransform(2,0,0,2,0,0);award.clearRect(0,0,300,100);
        for(let i=0;i<3;i++){
          const u=max(0,min(1,(age-.12*i)*3.3));
          award.save();award.globalAlpha=i<s.stars.length?1:.24;
          prop(award,'star',68+82*i,i===1?44:61,t,(i-1)*.18,(1.6+(i===1?.37:0))*(u+.48*sin(PI*u)));
          award.restore();
        }
      }
    }
  }
  for(const p of particles){
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.life*8);ctx.globalAlpha=min(1,p.life*5);
    ctx.fillStyle=p.color;ctx.fillRect(-4,-4,8,8);ctx.strokeStyle='#fff5d5';ctx.lineWidth=1.5;ctx.strokeRect(-4,-4,8,8);ctx.restore();
  }
  for(let i=1;i<swipe.length;i++){
    const {x,y,t:time}=swipe[i],p=swipe[i-1];
    line(p.x,p.y,x,y,'#ffffffcd',7*(1-(t-time)/.18));
  }
}
function frame(now){
  const dt=last?min(.06,(now-last)/1000):0;last=now;
  if(!document.hidden){update(dt);paint()}
  requestAnimationFrame(frame);
}
window.addEventListener('resize',fit);
document.addEventListener('visibilitychange',()=>{last=0;finger=null});
document.addEventListener('contextmenu',e=>e.preventDefault());
fit();
if(test&&params.has('level'))start(max(0,min(59,(+params.get('level')||1)-1)));
else if(test)map(0);else home();
requestAnimationFrame(frame);
