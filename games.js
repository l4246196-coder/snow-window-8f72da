'use strict';

function playDefense(el,level,finish,options={}){
 const fx=[];let game=new Garden(level,onEvent);
 let paused=true,selected=1,frame,last=0,stopped=false,hintUntil=0,prevScore=-1;
 const types=[...Array.from({length:2+level*2},(_,i)=>i),-1];
 el.innerHTML='<div class="hud"><span class="mood" role="img"></span><strong id="heading">Уровень '+(level+1)+'</strong><b><i>♥</i><span id="money"></span></b><span id="count"></span><span id="rescue"></span><button id="pause" aria-label="Пауза">Ⅱ</button></div><div class="track"><div></div></div><canvas id="board" aria-label="Игровое поле"></canvas><div id="hint"></div><div id="cards"></div><div id="veil"><div class="sheet"></div></div>';
 const board=$('#board'),g=board.getContext('2d'),veil=$('#veil'),sheet=$('.sheet');
 let W=800;const H=game.rows*100+28,scale=2;
 board.width=W*scale;board.height=H*scale;g.scale(scale,scale);
 const motion=new WeakMap(), shockBirth=new WeakMap(),tau=2*Math.PI;
 const clamp=x=>Math.max(0,Math.min(1,x)), rise=x=>1-Math.pow(1-clamp(x),3);
 const bump=x=>Math.sin(Math.PI*clamp(x));
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const hud={money:$('#money'),count:$('#count'),rescue:$('#rescue'),hint:$('#hint'),track:$('.track div')};
 const mood=el.querySelector('.mood'),falls=new Image();
 falls.src='assets/rival-falls.png';
 let alarm=0,cheer=0,eyeroll=0,previousMood=-1;
 function reactToBattle(t){
  const danger=game.enemies.some(e=>e.hp>0&&e.x<1.45);
  const next=game.result===true?3:danger||t<alarm||game.result===false?1:t<eyeroll?2:t<cheer?3:0;
  if(next===previousMood)return;
  previousMood=next;
  mood.dataset.face=next;
  mood.setAttribute('aria-label',['Маша улыбается','Маша в панике','Маша закатывает глаза','Маша ликует'][next]);
  if(!still&&mood.animate)mood.animate({transform:next===1?['rotate(-9deg)','rotate(9deg)','rotate(-5deg)','none']:['scale(.86)','scale(1.12)','none']},{duration:360})
 }
 let prevMoney=-1,prevRescue=-1,iconTime=-1;
 function beat(node,style){
  if(still)return;
  if(node.classList.contains('card'))node.classList.remove('ready-now','denied','placed');
  else node.classList.remove(style);
  // Don't synchronously reflow the board to replay a CSS gesture.
  requestAnimationFrame(()=>{if(!stopped&&node.isConnected)node.classList.add(style)})
 }
 el.onanimationend=e=>{
  const c=e.target.classList;
  if(e.target.matches('.card')){
   if(e.animationName==='deckShimmer')c.remove('ready-now');
   if(e.animationName==='deckDenied')c.remove('denied');
   if(e.animationName==='deckPlaced')c.remove('placed');
   if(e.animationName==='deckDeal'&&e.target===cards.at(-1))el.classList.remove('arsenal-open')
  }else if(!e.pseudoElement)c.remove('rewarded','changed','spent')
 };
 function visual(p){
  let m=motion.get(p);
  if(!m){
   const seed=p.row*11.41+(p.col??p.born)*3.29+p.type*.71;
   m={time:game.time,born:game.time,seed,phase:seed,hp:p.hp,hit:-10,strike:-10,contact:0,kind:'idle',direction:1,actions:0,alternate:0};
   motion.set(p,m)
  }
  return m
 }
 function gesture(p,kind,dir=1){
  const m=visual(p);m.kind=kind;m.strike=game.time;m.direction=dir;m.alternate=m.actions++%2
 }
 function add(kind,x,y,life,extra){
  // Effects do not own any timers: pausing the simulation also pauses all arcs and particles.
  if(still&&!['coin','invalid'].includes(kind))return;
  if(fx.length>=96)fx.shift();
  fx.push({kind,x,y,t:game.time,life,...extra})
 }
 function portrait(b,id,animate=false){
  const ctx=b.firstChild.getContext('2d');
  ctx.clearRect(0,0,200,200);
  const a=animate&&!still?game.time:0;
  if(id<0){sprite(ctx,-1,100,100,185);return}
  sprite(ctx,id>=4?id+5:id,100,100,170,3.8*a+id*1.6,false,
   {time:a,t:a,seed:id,walk:0,wind:0,action:0,attack:0,windup:0,hit:0,dead:0,spawn:1,moving:false,muted:false,still:!animate||still,kind:'idle'})
 }
 const cards=types.map(id=>{
  const b=document.createElement('button');b.className='card';b.dataset.unit=id;
  b.innerHTML='<canvas aria-hidden="true" width="200" height="200"></canvas><strong>'+(id<0?'Убрать':defenders[id].name)+'</strong>'+(id<0?'':'<span>♥ '+units[id].cost+'</span>')+'<i></i>';
  const draw=()=>{if(!stopped)portrait(b,id)};
  if(heroes.naturalWidth||id<0)draw();else heroes.addEventListener('load',draw,{once:true});
  b.onclick=()=>{
   if(paused||stopped||spotlight>0||game.boss?.transformLeft>0)return;
   if(selected!==id){portrait(cards[types.indexOf(selected)],selected);selected=id;iconTime=-1}
   sound(530);hint(id<0?'Выбери, кого убрать. Часть сердечек вернётся.':defenders[id].tip,4);sync()
  };
  $('#cards').append(b);return b
 });

 // The test launcher, the ordinary clear and a retry all come through the same
 // controller. Only the engine snapshot is shared; no local-storage key is touched.
 let checkpoint=null,disposeDialog=null,disposeFinale=null,inDialog=false;
 const vortexTrails=new WeakMap();
 let notice='',noticeUntil=0,hitAt=-9,castAt=-9,castKind='',changeTime=0,lastPattern=-10,nextPing=-1,interruptUntil=0;
 const captions={
  episode:'Ещё одну серию!',swap:'Монтажная склейка',friends:'Сила дружбы',filler:'Филлерная арка',
  clone:'Теневое клонирование',army:'Армия анимешников',
  meaning:'Аниме — это про глубокий смысл',shield:'Щит призыва',
  wave:'Большая волна',fire:'Фаерболл',purple:'Фиолетовый',opening:'Финальный опенинг',
  spark:'Веер искр',vortex:'Вихрь',fall:'Энергия сверху',summon:'Усиленный призыв',ward:'Щит призыва'
 };
 const spell={
  swap:{lit:'#7dffdc',dark:'#125368'},episode:{lit:'#ffd080',dark:'#863751'},
  fire:{lit:'#ff6e1d',dark:'#8c260e'},purple:{lit:'#a64cff',dark:'#500c7f'},
  opening:{lit:'#fff368',dark:'#803310'},spark:{lit:'#ffcc61',dark:'#8d4621'},
  vortex:{lit:'#62f1ec',dark:'#076166'},fall:{lit:'#ff7ba5',dark:'#811249'},
  summon:{lit:'#dfaeff',dark:'#522776'}
 };
 function front(row){
  let pick=null;
  for(const p of game.team)if(p.row===row&&p.hp>0&&(!pick||p.col>pick.col))pick=p;
  return pick
 }
 const header=el.querySelector('.hud #heading'),healthTrack=hud.track.parentElement;
 function intro(snapshot){
  battleVoice.pause();score.scene('');
  paused=inDialog=true;checkpoint=snapshot;
  el.classList.add('battle-paused');banner.hidden=veil.hidden=true;
  cancelAnimationFrame(frame);
  disposeDialog=globalThis.showBossDialog(el,{
   sound:()=>state.sound,
   onFight:()=>{if(!stopped){inDialog=false;startDuel()}},
   onVideoEnd:()=>{if(!stopped){inDialog=false;stopped=true;finish(true)}},
   onBack:()=>{if(!stopped){inDialog=false;levels()}}
  })
 }
 function startDuel(){
  paused=true;
  voiceReadyAt=nextKittyVoice=0;
  game=Garden.fromBossSnapshot(checkpoint,onEvent);
  alarm=cheer=0;eyeroll=game.time+3;
  fx.length=0;focusCell=null;until=hintUntil=0;
  selected=1;iconTime=prevScore=-1;prevMoney=game.energy;hud.money.textContent=game.energy;
  cards.forEach((card,i)=>portrait(card,types[i]));
  W=958;board.width=W*scale;g.scale(scale,scale);
  el.classList.add('dima-battle');healthTrack.setAttribute('role','progressbar');
  healthTrack.setAttribute('aria-label','Здоровье Димы');healthTrack.setAttribute('aria-valuemin','0');
  healthTrack.setAttribute('aria-valuemax','100');
  hud.hint.innerHTML='<span id="bossSignal" role="status"></span><span class="boss-counter"></span>';
  hud.signal=$('#bossSignal');hud.counter=hud.hint.querySelector('.boss-counter');
  hud.evacuate=document.createElement('button');
  hud.evacuate.className='evacuate';
  hud.evacuate.textContent='Убрать ряд';
  hud.evacuate.onclick=()=>{
   const warning=game.boss.warning;
   if(paused||stopped||warning?.kind!=='purple')return;
   for(let col=0;col<game.cols;col++)game.place(warning.rows[0],col,-1);
   sync();paint()
  };
  hud.hint.append(hud.evacuate);
  sync();paint();run();
  if(document.hidden)pause()
 }
 function bossNotice(text,duration=2.1){
  notice=text;noticeUntil=game.time+duration
 }

 function bossEvent(kind,data){
  const t=game.time,audio=globalThis.DimaSound;
  switch(kind){
   case 'bossBounce':sfx('bounce');add('arcStrike',744,64+100*data.to,.4,{row:data.to});return;
   case 'bossBreak':sfx('unravel');return;
   case 'bossPair':bossNotice('Юля и Егор прикрывают Диму!');return;
   case 'bossHeal':sfx('restore');bossNotice('Сила дружбы · Дима лечится');return;
   case 'bossOpen':
    if(castKind==='shield'||castKind==='ward')audio?.fx('break','shield');
    else audio?.fx('open');
    return;
   case 'bossHit':
    if(data.damage){
     hitAt=t;
     if(t>lastPattern+.16){audio?.fx('hit');lastPattern=t}
    }
    add('deflect',782,64+100*data.row,.35,{pass:!!data.damage});return;
   case 'bossCast':
    if(['fire','clone','purple','meaning'].includes(data.kind))battleLine('boss-'+data.kind,5);
    if(['swap','episode','friends','filler','purple','wave'].includes(data.kind))sfx(data.kind);
    castAt=t;castKind=data.kind;nextPing=-1;
    bossNotice(captions[data.kind],data.kind==='meaning'?3.2:1.75);
    if(data.kind==='clone')audio?.fx('clone',data.kind);
    else audio?.fx(data.end>data.start&&spell[data.kind]?'warn':'cast',data.kind==='ward'?'shield':data.kind);
    return;
   case 'bossStrike': {
    const move=data.kind;
    if(move==='spark'){
     for(const row of data.rows){
      const target=data.cells?.find(p=>p.row===row)??front(row),x=target?104+100*target.col:144;
      add('arcStrike',x,64+100*row,.69,{row})
     }
    }else if(move==='fall'){
     for(const {row,col} of data.cells)add('fallStrike',104+100*col,64+100*row,.74);
    }else if(move==='vortex'){
     for(const {e,from,to} of data.moves??[])vortexTrails.set(e,{from,to,t});
     add('vortexStrike',745,64+100*data.target,.67,{from:data.from??[]});
    }else if(move==='summon'){
     add('summonStrike',874,H*.5,.68);
    }else{
     for(const row of data.rows)add('sweep',54,64+100*row,.52,{move});
    }
    audio?.fx('cast',move);return
   }
   case 'bossInterrupt':
    castAt=-9;interruptUntil=t+2.35;add('interrupt',874,H*.5,.68);audio?.fx('interrupt','summon');return;
   case 'bossPhase':
    battleLine(data.phase===3?'boss-power':'masha-shocked',6);
    changeTime=data.duration;bossNotice('Стадия '+data.phase+'  ·  Передышка',2.5);
    audio?.fx('change',String(data.phase));return;
   case 'bossImpact':
    add('ember',54+100*data.x,64+100*data.row,.36,{fire:data.kind==='fire'});
    audio?.fx('hit',data.kind);return
  }
 }
 function updateDuel(){
  const m=game.boss,t=game.time,w=m.warning,ratio=clamp(m.hp/m.maxHp),percent=Math.ceil(ratio*100);
  hud.evacuate.hidden=w?.kind!=='purple'||!front(w.rows[0]);
  if(el.dataset.dimaStage!==String(m.phase)){
   el.dataset.dimaStage=m.phase;header.textContent=m.phaseName
  }
  const healthLabel='Дима '+percent+'%';
  if(hud.count.textContent!==healthLabel){
   hud.count.textContent=healthLabel;
   healthTrack.setAttribute('aria-valuenow',percent)
  }
  if(prevScore!==m.hp){hud.track.style.width=(100*ratio)+'%';prevScore=m.hp}
  let mode='closed',text='Барьер закрыт  ·  Ставь Машу на свободные дорожки',counter='';
  if(w){
   const remain=Math.max(0,w.end-t);
   const seconds=Math.max(1,Math.ceil(remain));
   const initial=(w.end-w.start+1e-8).toFixed(1),whole=Math.floor(Number(initial));
   const countdown=remain>whole&&Math.abs(Number(initial)-whole)>.05?initial.replace('.',','):seconds;
   const lane=w.rows.map(i=>i+1).join(' и ');
   const rowsText=(w.rows.length===1?'Ряд ':'Ряды ')+lane;
   mode=w.kind;
   switch(w.kind){
    case 'swap':
     text='Склейка · Ряды '+lane+' · '+countdown+' с';counter='Враги поменяются местами';break;
    case 'episode':
     text='Ещё одну серию! · '+rowsText+' · '+countdown+' с';counter='Подкрепление перед снятием щита';break;
    case 'fire':
     text='Фаерболл · '+(w.rows[0]+1)+' → '+(w.rows[1]+1)+' · '+countdown+' с';counter='Оба удара смертельны';break;
    case 'summon': {
     const hit=Math.floor(w.progress??0),need=Math.ceil(w.needed??0);
     text=captions[w.kind]+'  ·  '+countdown+' с'+(need>0?'  ·  '+Math.min(hit,need)+'/'+need:'');
     counter='Бей Диму на свободных рядах';
     break
    }
    case 'vortex':
     text=captions[w.kind]+'  ·  Враги → ряд '+((w.target??w.rows.at(-1))+1)+'  ·  '+countdown+' с';
     counter='Укрепи этот ряд';break;
    case 'fall':
     text=captions[w.kind]+'  ·  '+rowsText+'  ·  '+countdown+' с';counter='Убери ценных из мишеней';break;
    case 'spark':
     text=captions[w.kind]+'  ·  '+rowsText+'  ·  '+countdown+' с';counter='Ударит по передним';break;
    default:
     text=captions[w.kind]+'  ·  '+rowsText+'  ·  '+countdown+' с';
     if(w.kind==='purple'&&!front(w.rows[0]))text+=' · Ряд пуст';
   }
   if(nextPing!==seconds){
    if(seconds===1)globalThis.DimaSound?.fx('warn',w.kind);
    nextPing=seconds
   }
  }else if(m.transformLeft>0){mode='change';text='Аниме-бог  ·  Пробуждение'}
  else if(m.filler?.hp>0){mode='cast';text='Филлер · Сбей «Предысторию» в ряду '+(m.filler.row+1)}
  else if(m.friends){mode='cast';text='Оборви нити · '+Math.ceil(m.friendDeadline-t)+' с'}
  else if(interruptUntil>t){
   mode='interrupt';text='Призыв сорван  ·  Барьер снят!'
  }else if(m.openUntil>t){
   if(m.boostUntil>t)counter='Глубокий смысл · Маша и Китти ×2';
   mode='open';text='Барьер снят  ·  Маши, огонь!  ·  '+Math.ceil(m.openUntil-t)+' с'
  }else if(noticeUntil>t){text=notice;mode='cast'}
  else if(hintUntil>t){text=lastHint}
  else if(selected===-1)text='Выбери защитника, чтобы вернуть часть ♥';
  if(hud.hint.dataset.mode!==mode)hud.hint.dataset.mode=mode;
  if(hud.signal.textContent!==text)hud.signal.textContent=text;
  if(hud.counter.textContent!==counter)hud.counter.textContent=counter;
 }

 let lastHint='';
 function hint(msg,seconds=3){
  if(game.boss){lastHint=msg;hintUntil=game.time+seconds;return}
  if(hud.hint.textContent!==msg){hud.hint.textContent=msg;beat(hud.hint,'changed')}
  hintUntil=game.time+seconds
 }
 function sync(){
  if(prevMoney!==game.energy){
   if(prevMoney>=0&&game.energy>prevMoney){
    hud.money.parentElement.dataset.earned='+'+(game.energy-prevMoney)+' ♥';beat(hud.money,'rewarded')
   }
   prevMoney=game.energy;hud.money.textContent=game.energy
  }
  if(game.boss)updateDuel();
  else if(prevScore!==game.score){
   if(prevScore>=0)beat(hud.count,'changed');
   prevScore=game.score;hud.count.textContent='Гости '+game.score+' / '+game.wave.length;
   hud.track.style.width=100*game.score/game.wave.length+'%'
  }
  if(prevRescue!==game.rescue){
   if(prevRescue>=0)beat(hud.rescue,'spent');
   prevRescue=game.rescue;hud.rescue.innerHTML=icon('paw')+' '+game.rescue
  }
  const animateCard=!still&&!paused&&game.time>=iconTime;
  cards.forEach((b,i)=>{
   const id=types[i],active=selected===id,pressed=String(active);
   if(b.getAttribute('aria-pressed')!==pressed){b.classList.toggle('selected',active);b.setAttribute('aria-pressed',pressed)}
   if(id>=0){
    const wait=game.ready[id]-game.time,dim=game.energy<units[id].cost||wait>0;
    if(!dim&&b.classList.contains('dim'))beat(b,'ready-now');
    b.classList.toggle('dim',dim);
    const progress=Math.max(0,Math.ceil(100*wait/game.defenderCooldown(id)))+'%';
    if(b.lastChild.style.height!==progress)b.lastChild.style.height=progress;
    if(active&&animateCard)portrait(b,id,true)
   }
  });
  if(animateCard)iconTime=game.time+1/20;
  if(!game.boss&&game.time>=hintUntil){
   let msg=selected===-1?'Коснись защитника, чтобы убрать его.':defenders[selected].name+' · '+defenders[selected].tip;
   if(level===0&&game.team.filter(p=>p.type===1).length<3)msg='Поставь по Маше в каждый ряд слева.';
   if(game.team.length===0&&level>0)msg='Поставь пару слева и копи сердечки на Машу.';
   hint(msg,.45)
  }
 }
 let shouts=0,until=0;
 const battleVoice=new Audio('assets/voice-silence.wav');
 let nextPair=0,nextSlam=0,nextSplit=0;
 let voicePriority=0,voiceReadyAt=0,nextKittyVoice=0;
 function battleLine(file,priority){
  if(!state.sound||game.time<voiceReadyAt&&priority<=voicePriority)return;
  if(!battleVoice.paused&&!battleVoice.ended&&priority<=voicePriority)return;
  battleVoice.src='assets/'+file+'.wav';
  voicePriority=priority;
  voiceReadyAt=game.time+1.5;
  battleVoice.play().catch(()=>{});
 }
 const banner=document.createElement('div');banner.className='callout';banner.hidden=true;el.append(banner);
 function announce(text,seconds=2,urgent=false){
  if(game.boss){if(urgent&&!game.boss.warning)bossNotice(text,seconds);return}
  banner.classList.toggle('urgent',urgent);banner.hidden=false;banner.textContent=text;until=game.time+seconds;
  banner.getAnimations?.().forEach(a=>a.cancel());
  if(!still)banner.animate?.([{opacity:0,transform:'scale(.55) translateY(-30px)'},{opacity:1,transform:'scale(1.09)',offset:.7},{transform:'scale(1)'}],{duration:380})
 }
 let spotlight=0,bossActive=false;
 const duration=4.8;
 const trailer=document.createElement('section');trailer.id='premiere';trailer.hidden=true;
 trailer.innerHTML='<div class="sleeve"><div class="record"></div><canvas width="640" height="640"></canvas></div><div class="credits"><small>МИНИ-БОСС</small><strong>Артём</strong><span>«А обложку Heavy Metall 2<br>вообще-то я делал!»</span></div><button type="button">Пропустить ›</button>';
 el.append(trailer);
 const picture=trailer.querySelector('canvas').getContext('2d');
 function cut(time){
  trailer.hidden=time<=0;
  if(!time)return;
  const t=duration-time,show=still?1:rise(t/.84);
  trailer.style.opacity=still?1:Math.min(1,t*5,time*3.6);
  trailer.style.setProperty('--arrival',show);
  trailer.style.setProperty('--turn',still?'0deg':t*95+'deg');
  trailer.querySelector('.credits').style.opacity=still?1:rise((t-.55)/.54);
  trailer.querySelector('span').style.opacity=still?1:rise((t-1.42)/.55);
  picture.clearRect(0,0,640,640);
  const talk=clamp((t-1.36)/2.3);
  sprite(picture,8,320,352,575,8*t,false,{kind:talk>0&&talk<1?'story':'idle',progress:talk,story:1,walk:t<1?1:0,hit:0,dead:0,still,action:0,attack:0,wind:0})
 }
 trailer.querySelector('button').onclick=()=>{
  if(paused||!spotlight)return;
  spotlight=0;cut(0);battleVoice.pause();last=performance.now()
 };
 const rush=document.createElement('span');rush.id='rush';rush.hidden=true;el.append(rush);
 let lastPop=-10,chain=0,nextAccent=0;
 function onEvent(kind,p,source){
  if(p?.pair){
   if(kind==='enter'&&game.time>=nextPair){battleLine('egor-enter',3);nextPair=game.time+28}
   if(kind==='windup'&&game.time>=nextSlam){battleLine('yulia-attack',4);nextSlam=game.time+9}
   if(kind==='pop'&&game.time>=nextSplit){battleLine('pair-defeat',5);nextSplit=game.time+6}
  }
  if(kind==='bossPhase'||kind==='story'||kind==='enter'&&p.type===4)eyeroll=game.time+2.35;
  if(kind==='lost'||kind==='rescue')alarm=game.time+1.6;
  if(kind.startsWith('boss')){bossEvent(kind,p);return}
  sfx(kind,source?.food);
  const x=p?54+100*(p.x??p.col+.5):395,y=p?64+p.row*100:69;
  if(kind==='pop'){
   chain=game.time-lastPop<2.6?chain+1:1;lastPop=game.time;
   if(chain>1){
    cheer=game.time+1.85;
    sfx('combo');award('combo');game.rush=game.time+(game.boss?1.8:4);
    for(const ally of game.team)if(ally.type===1)ally.tick=Math.min(ally.tick,game.time+(game.boss?.89:.62))
   }
   if(p.type===4)award('boss')
  }
  if(kind==='rescue')award('rescue');
  if(kind==='impact'){const m=visual(p);m.splat=game.time;m.snack=source.food}
  const word=({slam:'БАБАХ!',blast:'Я СПАЛА!',punch:'РУКИ ПРОЧЬ!',rescue:'УСЫ СПАСЛИ!',claw:'ЦАП!',pop:chain>1?'СЕРИЯ ×'+chain:'',impact:['ХРУСТЬ!','БУЛЬК!','ХЛОП!','ШЛЁП!','ПУФ!'][source?.food]})[kind];
  if(word&&(game.time>=nextAccent||!['impact','claw'].includes(kind))){
   nextAccent=game.time+1.6;
   const offset=kind==='impact'||kind==='pop'?-63:0;
   add('accent',Math.max(78,Math.min(W-78,x+offset)),Math.max(28*sy,y-48*sy),.72,{word})
  }
  switch(kind){
   case 'place':
    visual(p);add('place',x,y,.46);return;
   case 'remove':
    add('remove',x,y,.42,{p});return;
   case 'shoot':
    gesture(p,kind);return;
   case 'toss':
    gesture(p,kind);return;
   case 'land':
    add('land',x,y,.32);return;
   case 'impact':
    {const end=foodFlight(source,game.time);add('impact',end.x,end.y,.31,{food:source.food});return}
   case 'shout':
    if(game.pulses.length)shockBirth.set(game.pulses.at(-1),game.time);
    gesture(p,kind);
    {const line=shouts++%2;
    battleLine('bogdan-shout-'+(line+1),2);
    announce('Богдик · '+cast[5].lines[line],1.7);sound(295,.18);sound(185,.25,.08);return;}
   case 'bump':
    gesture(p,kind);add('bump',x-26,y,.32);return;
   case 'story': {
    if(!p.story)battleLine('artem-med',3);
    const mount=actorMount(p);gesture(p,kind);add('story',mount.x,mount.y,.75,{shield:!!p.story});
    announce('Артём · '+cast[8].lines[p.story],3.1,true);
    hint(p.story?'Обложка снижает урон на 70%':'Защитники заслушались и пропускают ход',2.5);
    sound(196,.42);sound(293,.4,.15);return
   }
   case 'enter':
    visual(p);if(p.type>=5){
     if(!seen.has(p.kind)){
      seen.add(p.kind);
      if(p.type>=8)bossNotice('Большая волна · Рэй Стриж, Бран Гром и Люма',2.45);
      else if(p.type>=6)bossNotice('Вишня · быстрая   /   Индиго · крепкий',2.15)
     }
     return
    }
    if(p.type===4&&game.boss){battleLine("artem-enter",3);return}
    if(p.type===4){spotlight=duration;bossActive=true;score.scene('boss',battleVoice);battleLine('artem-enter',4);cut(spotlight);return}
    if(p.type===1)return;
    if(!seen.has('intro'+p.type)){seen.add('intro'+p.type);announce(p.pair?'Мини-босс · Юля и Егор':cast[4+p.type].name)}
    if(p.type===0&&!seen.has(0)){seen.add(0);battleLine('misha-enter',2);hint("Миша: «ХОЧУ ВЫЛИЗАТЬ ПИЗДУУУУ»",4)}
    if(p.type===3){battleLine('dasha-enter',2);hint("Даша: «ИЛЬЯЯЯЯЯ»"+cast[7].lines[phrase++%2]+'»',4);return}
    if(p.type>0&&!seen.has(p.type)){seen.add(p.type);hint(p.pair?'Один удар Егором сносит защитника! Замедли их соком.':cast[p.type+4].name+' очень крепкий. Поставь Китти впереди!',4)}
    return;
   case 'blast':
    gesture(p,'blast');add('blast',x,y,.72,{p});return;
   case 'freeze':
    gesture(p,kind);add('freeze',x,y,.68);return;
   case 'claw':
    if(game.time>=nextKittyVoice){battleLine('kitty-fight',1);nextKittyVoice=game.time+10}
    gesture(p,kind,source&&source.x<p.col+.5?-1:1);add('claw',source?54+source.x*100:x+55,y,.29);return;
   case 'slam':add('punch',x,y,.39,{dx:58,dy:-52});return
   case 'punch':{
    const origin=104+source.col*100,dy=(source.row-p.row)*100;
    gesture(source,kind,x<origin?-1:1);
    add('punch',x,y,.39,{dx:origin-x,dy});return
   }
   case 'earn':
    gesture(p,kind);add('earn',x,y,.85);
    return;
   case 'income':
    add('coin',x,y,.94,{earned:false});return;
   case 'rescue':
    add('rescue',x,y,.88,{guests:game.enemies.filter(e=>e.row===p.row)});
    hint('Китти спасла дорожку! Осталось спасений — '+game.rescue,3);return;
   case 'pop':
   case 'lost':{
    const mount=actorMount(p);
    if(kind==='pop'&&(p.pair||p.type===4))cheer=game.time+2;
    if(kind==='pop'&&p.type===0)battleLine('misha-defeat',2);
    if(kind==='pop'&&p.type===3)battleLine('dasha-defeat',2);
    
    add(kind,mount.x,mount.y,kind==='pop'&&!still?(p.pair||p.type===4?1.12:.84):.42,{p});return
   }
  }
 }
 let phrase=0;const seen=new Set();
 board.onclick=e=>{
  if(spotlight>0||game.result!==null)return;
  if(paused||stopped||game.boss?.transformLeft>0)return;
  const r=board.getBoundingClientRect(),col=Math.floor(((e.clientX-r.left)*W/r.width-54)/100),row=Math.floor(((e.clientY-r.top)*H/r.height-14)/100);
  if(col<0||col>6||row<0||row>=game.rows)return;
  const placed=game.place(row,col,selected);
  if(!placed){add('invalid',104+col*100,64+row*100,.35);beat(cards[types.indexOf(selected)],'denied')}
  if(placed){
   if(selected>=0)beat(cards[types.indexOf(selected)],'placed');
   sound(selected<0?320:640,.18);
   if(selected<0)selected=1;
   hintUntil=0
  }else if(game.boss?.cracks.some(cell=>cell.row===row&&cell.col===col))hint('Лёд треснул! Выбери другую клетку.',1.5);
  else if(game.at(row,col))hint('Клетка занята. Выбери свободную.',1.5);
  else if(selected<0)hint('Здесь пока никого нет.',1.5);
  else if(selected>=0)hint(game.energy<units[selected].cost?'Нужно ещё '+(units[selected].cost-game.energy)+' сердечек.':'Ещё чуть-чуть, карточка заряжается!',1.5);
  sync();paint()
 };
 const bg=document.createElement('canvas');bg.width=board.width;bg.height=board.height;
 const b=bg.getContext('2d');b.scale(scale,scale);
  const flakes=Array.from({length:155},()=>[Math.random()*800,Math.random()*H,Math.random()*2.2+.65]);
 let focusCell=null;
 board.onpointermove=e=>{
  const r=board.getBoundingClientRect();
  focusCell=[Math.floor(((e.clientX-r.left)*W/r.width-54)/100),Math.floor(((e.clientY-r.top)*H/r.height-14)/100)]
 };
 board.onpointerleave=()=>focusCell=null;
 for(let row=0;row<game.rows;row++){
  const y=row*100+14;
  for(let col=0;col<7;col++){
   const x=54+col*100;
   b.fillStyle=(row+col)%2?'#82afe84d':'#ffffff65';b.beginPath();b.roundRect(x+1,y+1,98,98,7);b.fill();
   b.strokeStyle='#ffffff96';b.lineWidth=3;b.beginPath();b.moveTo(x+12,y+4);b.lineTo(x+88,y+4);b.stroke();
   b.fillStyle='#fff9d859';
   for(let i=0;i<6;i++){b.beginPath();b.arc(x+10+((row*43+col*21+31*i)%78),y+11+((row*26+col*37+19*i)%78),i%3+1,0,Math.PI*2);b.fill()}
   if((row*5+col)%3===1){
    b.strokeStyle='#90b7de77';b.beginPath();b.moveTo(x+70,y+80);b.lineTo(x+64,y+69);b.lineTo(x+70,y+80);b.lineTo(x+73,y+67);b.stroke()
   }
  }
  b.fillStyle='#ffcf80';b.strokeStyle='#5e3328';b.lineWidth=3;
  b.beginPath();b.roundRect(6,y+38,40,32,4);b.fill();b.stroke();
  b.fillStyle='#f15449';b.fillRect(21,y+37,10,33);b.fillRect(6,y+46,40,7);
  for(const s of [-1,1]){b.beginPath();b.ellipse(26+s*7,y+33,10,6,s*-.6,0,Math.PI*2);b.fill();b.stroke()}
  b.strokeStyle='#4272af';b.lineWidth=5;b.beginPath();b.moveTo(785,y+35);b.lineTo(772,y+50);b.lineTo(785,y+65);b.stroke()
 }
 // Coordinates are in cells, but portraits, warnings and particles stay square on any display.
 let sx=1,sy=1,aspect=1;
 function local(x,y){g.save();g.translate(x,y);g.scale(sx,sy)}
 function oval(x,y,rx,ry,color){
  g.beginPath();g.ellipse(x,y,rx,ry,0,0,tau);g.fillStyle=color;g.fill()
 }
 function ring(x,y,r,width,color){
  g.beginPath();g.arc(x,y,r,0,tau);g.lineWidth=width;g.strokeStyle=color;g.stroke()
 }
 function strokeArc(x,y,r,from,to,width,color){
  g.beginPath();g.arc(x,y,r,from,to);g.lineCap='round';g.lineWidth=width;g.strokeStyle=color;g.stroke()
 }
 function spark(x,y,r,color='#fff9cc'){
  g.beginPath();g.moveTo(x,y-r);g.quadraticCurveTo(x+1,y-1,x+r*.8,y);
  g.quadraticCurveTo(x+1,y+1,x,y+r);g.quadraticCurveTo(x-1,y+1,x-r*.8,y);
  g.quadraticCurveTo(x-1,y-1,x,y-r);g.fillStyle=color;g.fill()
 }
 function health(x,y,hp,max,width=56){
  if(hp>=max)return;
  local(x,y);g.fillStyle='#45283e';g.beginPath();g.roundRect(-width/2-2,-4,width+4,8,4);g.fill();
  g.fillStyle=hp>max*.35?'#acff9a':'#ff7162';g.beginPath();g.roundRect(-width/2,-2,width*clamp(hp/max),4,2);g.fill();g.restore()
 }
 // Wind-up is predictive only. A defender never delays a shot, hit or recharge for a pose.
 const directed={
  0:{kind:'earn',pre:.43,post:.547273},
  1:{kind:'shoot',pre:.39,post:.49},
  2:{kind:'claw',pre:.29,post:.369091},
  3:{kind:'freeze',pre:.49,post:.623636},
  4:{kind:'punch',pre:.31,post:.394545},
  5:{kind:'blast',pre:.34,post:.432727}
 };
 const rivalClips={
  bump:{pre:.22,post:.36},shout:{pre:.41,post:.65},
  toss:{pre:.38,post:.53},story:{pre:.56,post:.78}
 };
 // These times sample the existing engine tick, not new game deadlines.
 function staged(p,m,t,dead){
  const cfg=directed[p.type];if(!cfg||still)return null;
  const age=t-m.strike;
  if(age<cfg.post&&m.kind===cfg.kind&&(!dead||p.type===5)){
   return {kind:cfg.kind,age,progress:.44+.56*age/cfg.post,direction:m.direction,alternate:m.alternate}
  }
  if(dead||p.mute>t||p.tick-t>cfg.pre)return null;
  let due=p.tick,side=1;
  if(p.type===1||p.type===3){
   if(!(p.type===1&&game.boss)&&!game.enemies.some(e=>e.hp>0&&e.row===p.row&&(p.type===3||e.x>=p.col+.15))){
    let spawn;
    for(let i=game.next;i<game.wave.length;i++){
     const [at,row,type]=game.wave[i];
     if(at>t+cfg.pre||type===4&&game.enemies.length)break;
     if(row===p.row&&at>=t){spawn=at;break}
    }
    if(spawn==null)return null;
    due=Math.max(due,spawn)
   }else if(due<t){return null}
  }else if([2,4,5].includes(p.type)){
   const center=p.col+.5,reach=p.type===2?1.15:p.type===4?1.65:1.05;
   const targets=game.enemies.filter(e=>{
    if(e.hp<=0)return false;
    if(p.type!==4)return e.row===p.row;
    return Math.abs(e.row-p.row)<=1&&game.team.some(a=>[0,1,5].includes(a.type)&&a.hp>0&&a.row===e.row&&Math.abs(e.x-a.col-.5)<=2)
   });
   const close=targets.find(e=>Math.abs(e.x-center)<=reach);
   if(close){if(due<t)return null;side=close.x>=center?1:-1}
   else{
    // An approaching target can start a wind-up before the actual melee range test.
    let soon=Infinity;
    for(const e of targets){
     if(e.x<=center+reach||e.biting)continue;
     soon=Math.min(soon,(e.x-center-reach)/(rivals[e.type].speed*(e.slow>t?.5:1)))
    }
    if(soon>cfg.pre)return null;
    due=Math.max(due,t+soon)
   }
  }
  if(due<t||due-t>cfg.pre)return null;
  return {kind:cfg.kind,age:t-due,progress:.44*(1-(due-t)/cfg.pre),direction:side,alternate:m.actions%2}
 }
 function rivalStage(e,m,t,dead){
  if(still||dead)return null;
  const age=t-m.strike,c=rivalClips[m.kind];
  if(c&&age<c.post)return {kind:m.kind,age,progress:.44+.56*age/c.post,direction:-1,alternate:m.alternate};
  let due=Infinity,kind;
  if(e.type===1){
   if(e.biting){due=e.butt??Infinity;kind='bump'}
   else{due=e.reload??e.born+.45;kind='shout'}
  }else if(e.type===3&&!e.biting&&e.reload>t){
   if(game.team.some(p=>p.row===e.row&&p.col+.5<e.x&&p.hp>0)){due=e.reload;kind='toss'}
  }else if(e.type===4){
   due=e.reload??e.born+1;kind='story'
  }
  const cue=rivalClips[kind];
  return cue&&due>=t&&due-t<=cue.pre
   ?{kind,age:t-due,progress:.44*(1-(due-t)/cue.pre),direction:-1,alternate:m.actions%2}:null
 }
 // Shoulder, elbow and wrist mounts use the original 512 px character atlas.
 // The release coordinates are shared by the hand drawing and the projectile.
 const throwKeys=[
  [-.39,211,266,176,302,191,280,-1.34],
  [-.25,209,264,163,286,127,241,-2.36],
  [-.115,210,262,151,226,137,156,-1.84],
  [-.054,219,255,162,200,211,112,-.96],
  [-.018,225,254,264,241,358,146,-.56],
  [0,227,256,309,258,397,219,-.29],
  [.085,231,261,321,280,420,265,-.04],
  [.206,229,266,318,287,399,295,.21],
  [.353,218,269,270,300,284,305,.14],
  [.49,211,266,176,302,191,280,-1.34]
 ];
 function throwRig(age){
  let k=0;
  while(k<throwKeys.length-2&&age>throwKeys[k+1][0])k++;
  const a=throwKeys[k],b=throwKeys[k+1],u=clamp((age-a[0])/(b[0]-a[0]));
  const w=k>=3&&k<=5?u:u*u*(3-2*u);
  const [shx,shy,ex,ey,hx,hy,twist]=a.slice(1).map((v,j)=>v+(b[j+1]-v)*w);
  return {shx,shy,ex,ey,hx,hy,twist,foodX:hx+20*Math.cos(twist),foodY:hy+20*Math.sin(twist),
   open:clamp((age+.032)/.055)*clamp((.36-age)/.19)}
 }
 const loose=throwRig(0),convert=(v,size)=>v*size/512;
 function foodFlight(a,t){
  const age=t-a.born,k=clamp(age/.46);
  const dx=convert(loose.foodX-256,98)*sx-5;
  const dy=convert(loose.foodY-261.12,98)*sy;
  // The engine advances a brand-new shot in its birth step. Render the
  // leading few pixels from the wrist instead of teleporting ahead by one tick.
  const bornAdvance=clamp((a.x-a.launch-age*4.8)/.12)*.12;
  const x=54+(a.x-bornAdvance*(1-rise(age/.13)))*100+dx*(1-rise(age/.25));
  const y=64+a.row*100+(39-.398*98)*sy+dy+(still?31*k*sy:sy*(-16*k+47*k*k));
  return {x,y,angle:still?loose.twist:loose.twist+age*[9,6.6,6.2,7.3,9.8][a.food]}
 }
 function actorMount(p){
  const guest=p.x!=null,boss=guest&&p.type===4;
  // Art expands around a real lane footpoint. Don't clamp horizontal position:
  // a guest can now enter/exit smoothly rather than stepping in place at an edge.
  const size=guest?(boss?(p.row===0?104:116):[94,79,91,93,0,86,80,91,88,93,86][p.type]):98;
  const shapeY=boss&&size>104?.825:1;
  let row=p.row;
  if(guest&&!still){
   const trail=vortexTrails.get(p);
   if(trail&&p.row===trail.to&&game.time<trail.t+.37)
    row=trail.from+(trail.to-trail.from)*rise((game.time-trail.t)/.37)
  }
  return {x:guest?54+p.x*100:104+p.col*100,
   y:64+100*row+(39-.398*size*shapeY)*sy,size,boss,shapeY};
 }
 function figure(p,life=null){
  const dead=life?.dead??0,remove=!!life?.remove,exiting=!!life;
  const t=game.time,guest=p.x!=null,n=p.type,id=guest?4+n:n<4?n:n+5;
  const m=visual(p),age=t-m.born;
  const {x,y,size,boss,shapeY}=actorMount(p);
  const frozen=!exiting&&guest&&p.slow>t,muted=!exiting&&!guest&&p.mute>t;
  const dt=t-m.time;m.time=t;
  if(p.hp<m.hp&&t-m.hit>.34)m.hit=t;
  m.hp=p.hp;
  const moving=guest&&!p.biting&&!exiting;
  if(!still&&!exiting)m.phase+=dt*(frozen?.38:muted?.27:1)*(moving?[6.6,13.7,4.7,5.4,4.2,8,14,5,14,4.5,6.1][n]:guest?8.2:[3.2,4.3,4.9,3.8,4.2,2.1][n]);
  m.contact=p.biting&&!still&&!exiting?m.contact+dt*(frozen?.38:1):0;
  const step=Math.sin(m.phase);
  const spawn=still||boss?1:clamp(age/.32);
  const hit=still?0:1-rise((t-m.hit)/.27);
  const elapsed=t-m.strike;
  let kind=elapsed<.5?m.kind:'idle',attack=still?0:clamp(1-elapsed/.38)**2;
  const gestureStage=guest?rivalStage(p,m,t,exiting):staged(p,m,t,exiting);
  let wind=0;
  if(gestureStage||!guest){
   kind=gestureStage?.kind||'idle';
   const q=gestureStage?.progress;
   if(q!=null){
    wind=q<.44?Math.sin(Math.PI/2*q/.44):0;
    attack=q>=.44?clamp(1-(q-.44)/.56)**1.55:0
   }else attack=0
  }
  if(!still&&guest&&!exiting&&!gestureStage){
   if(p.biting&&n!==1&&kind==='idle'){
    const cycle=(m.contact/(boss?.76:n===2?.71:.55))%1;
    attack=bump(cycle/.42);wind=bump((cycle-.59)/.41);kind='bite'
   }else if(n===1&&p.biting)wind=clamp(1-(p.butt-t)/.19);
   else if(p.reload>t&&p.reload-t<.25)wind=rise(1-(p.reload-t)/.25)
  }
  const throwHand=id===1?throwRig(gestureStage?.age??-.39):null;
  if(exiting&&id!==10){kind='exit';wind=0;attack=0}
  const handFood=id===1&&!exiting&&(m.kind!=='shoot'||elapsed>=directed[1].post||gestureStage?.age<0)?p.food:null;
  const direction=gestureStage?.direction??m.direction;
  const pose={t,time:t,seed:m.seed,direction,alternate:gestureStage?.alternate??m.alternate,
   progress:gestureStage?.progress,strikeAge:gestureStage?.age,throwHand,moving,walk:moving?(frozen?.52:1):0,wind,windup:wind,attack,action:attack,
   hit:exiting?0:hit,dead:exiting?Math.max(.0001,dead):0,spawn,still,frozen,muted,kind,
   story:p.story,shield:!exiting&&p.shield>t,shout:kind==='shout'?attack:0};
  let dx=0,dy=0,tilt=0,wide=1,tall=1;
  if(!still){
   const land=bump((spawn-.53)/.41);
   // Actor rigs own leg motion, crouches, swings and bends. Move the entire
   // figure only at genuine ground events: entering, taking a hit, exiting.
   if(!guest&&!exiting&&spawn<1){
    dy=-21*(1-rise(spawn*1.72));wide=1+.037*land;tall=.94+.06*rise(spawn)-.082*land;
   }
   if(!exiting&&id!==1){dx=(guest?1:-1)*4.2*hit;wide=wide*(1-.027*hit);tall=tall*(1+.024*hit)}
   if(!exiting&&kind==='bump'){dx-=10.5*attack;dx+=3.8*wind}
   if(exiting){
    const sign=guest?1:-1,k=rise(dead);
    dx=sign*(remove?3:14)*k;
    dy=remove?-30*dead:15*dead*dead-12*bump(dead);
    tilt=sign*(remove?-.16:.43)*k;wide=1-.29*dead*dead;tall=1-.53*dead*dead;
   }
  }
  // Masha's shoulder/head can recoil in the rig. The toss mount itself
  // has no second body bounce to move the release point out from under the shot.
  if(id===1&&gestureStage&&!exiting){dx=dy=tilt=0;wide=tall=1}
  local(x,y);
  const entrance=guest&&!still?rise((W-x+size*.22*sx)/(size*.65*sx)):1;
  const alpha=(1-clamp((dead-.35)/.65))*(guest?rise(spawn*1.35)*entrance:clamp(.32+spawn*2.4));
  g.globalAlpha*=alpha;
  const foot=.398*size;
  oval(0,foot*shapeY,Math.max(6,size*.34+dy*.3),size*.065,'#142d5166');
  if(frozen){
   oval(0,foot*shapeY-1,size*.39,7,'#adf5ffb0');spark(29,foot*shapeY-6,5)
  }
  if(boss&&!exiting){
   const a=still?0:t*2.2,r=size*.54;
   g.save();g.scale(1,.74);
   ring(0,0,r,4,'#60378380');
   strokeArc(0,0,r,a,a+3.9,3,p.shield>t?'#fff5b4':'#e892ff');
   if(p.shield>t){oval(0,0,r,r,'#ae5af438');spark(r*Math.cos(a),r*Math.sin(a),9)}
   g.restore()
  }
  if(id===5&&moving&&!still){
   for(let j=0;j<3;j++){g.fillStyle='#f8feffde';g.fillRect(23,5+8*j,14+9*step+4*j,2.5)}
  }
  g.translate(dx,dy+foot*shapeY);g.rotate(tilt);g.scale(wide,tall*shapeY);g.translate(0,-foot);
  if(p.pair&&exiting&&!still&&falls.naturalWidth){/* both actors drawn in foreground */}else if(p.pair){drawEgorPair(g,p,t,m.phase,pose,sx,sy)}else if(guest&&n>=5){
   DimaArt.minion(g,0,0,size,{time:t,kind:p.kind,phase:m.phase,walk:pose.walk,
    attack:still?0:Math.max(p.toss>t?clamp((p.toss-t)/.26):0,attack),
    variant:p.variant??0,guard:p.guard>t,dash:p.dash>t,support:p.supportAt>t,boost:p.mageBoost>t,hit,freeze:frozen,still})
  }else{
   pose.slip=id===7&&!still&&t-m.splat<1?Math.sin(Math.PI*(t-m.splat)):0;
   sprite(g,id,0,0,size,m.phase,attack>.2,pose);
   if(guest&&!exiting)snackReaction(g,id,m,t,size)
  }
  if(guest&&p.label&&!exiting){
   g.save();g.font='bold 14px Pangolin';g.textAlign='center';g.fillStyle='#ffeab0';
   g.strokeStyle='#551d4a';g.lineWidth=5;g.strokeText(p.label,0,20);g.fillText(p.label,0,20);g.restore()
  }
  if(throwHand&&handFood!=null){
   g.save();g.translate(convert(throwHand.foodX-256,size),convert(throwHand.foodY-261.12,size));
   g.rotate(throwHand.twist);g.scale(.67,.67);paintSnack(handFood);g.restore()
  }
  if(muted&&!game.boss){
   g.font='bold 31px Pangolin';g.textAlign='center';g.fillStyle='#452878';g.fillText('…',0,-32)
  }
  g.restore();
 }
 function paintActorHealth(list){
  const lanes=Array.from({length:game.rows},()=>[]);
  for(const item of list){
   if(item.exit)continue;
   const p=item.p,guest=p.x!=null,max=guest?p.max:game.defenderHp(p.type);
   if(p.hp>=max||p.hp<=0)continue;
   const {x,y,size,boss,shapeY}=actorMount(p),width=boss||p.pair?78:45;
   if(x<0||x>=W||(guest&&W-x<6*sx))continue;
   const pad=(width/2+5)*sx,bx=Math.min(W-pad,Math.max(pad,x));
   lanes[p.row].push({x:bx,y:Math.max(9*sy,y-(p.pair?96:size*.615)*sy*shapeY),width,hp:p.hp,max,boss,guest})
  }
  for(const row of lanes){
   // Prioritize the boss and allied health, then the frontmost guest.
   // In a pile-up, fit a second bar on the next line, not over the first.
   row.sort((a,b)=>+b.boss-+a.boss||+a.guest-+b.guest||a.x-b.x);
   const occupied=[];
   for(const {x,y,width,hp,max} of row){
    for(const dy of [0,-11,-22]){
     const by=y+sy*dy;
     if(by<8*sy||occupied.some(p=>Math.abs(p.y-by)<8.5*sy&&Math.abs(p.x-x)<((p.width+width)/2+5)*sx))continue;
     health(x,by,hp,max,width);occupied.push({x,y:by,width});break
    }
   }
  }
 }
 const snackColors=['#cb6643','#ffa72a','#ef5546','#ff9191','#cc7c42'];
 function drawFood(a,t){
  const age=t-a.born,pos=foodFlight(a,t);
  local(pos.x,pos.y);
  if(!still){
   for(let j=1;j<=4;j++){
    const ago=age-j*.012;
    if(ago<0)break;
    const back=foodFlight({...a,born:t-ago,x:Math.max(a.launch,a.x-(age-ago)*4.8)},t);
    oval((back.x-pos.x)/sx,(back.y-pos.y)/sy,3.8-j*.65,3.8-j*.65,j%2?'#fff5bcc9':'#ffb158d9')
   }
  }
  g.rotate(pos.angle);g.scale(.67,.67);paintSnack(a.food);g.restore()
 }
 function paintSnack(food){
  g.fillStyle=snackColors[food];g.strokeStyle='#6b331e';g.lineJoin='round';g.lineWidth=2.3;
  function box(x,y,w,h,r=4){
   g.beginPath();g.roundRect(x,y,w,h,r);g.fill();g.stroke()
  }
  switch(food){
   case 0:
    box(-11,-15,22,30);
    g.fillStyle='#ffae72';
    for(let i=0;i<6;i++)g.fillRect(-8+i%2*9,-12+Math.floor(i/2)*9,7,3);
    g.fillStyle='#e65d42';box(-13,-1,26,17,2);spark(0,7,6);break;
   case 1:
   case 2:{
    const pack=food===2;
    box(pack?-21:-12,-15,pack?42:24,31);
    g.fillStyle='#fff4c2';g.font='bold 12px Pangolin';g.textAlign='center';g.fillText(pack?'ЧЕБУ':'СОК',0,2);
    if(pack){g.font='10px Pangolin';g.fillText('ПИЦЦА',0,12)}
    else{g.strokeStyle='#fff6d8';g.lineWidth=3;g.beginPath();g.moveTo(6,-14);g.lineTo(6,-20);g.lineTo(1,-23);g.stroke()}
    break
   }
   case 3:{
    g.beginPath();g.moveTo(-17,11);g.lineTo(15,11);g.lineTo(15,-13);g.lineTo(-17,-2);g.closePath();g.fill();g.stroke();
    g.fillStyle='#ffecc7';g.fillRect(-15,3,28,3);g.fillStyle='#fff9ec';
    g.beginPath();g.moveTo(-17,-2);g.lineTo(15,-13);g.lineTo(15,-4);g.closePath();g.fill();
    oval(8,-13,5,5,'#e53a45');break
   }
   case 4:
    ring(0,0,10,14,'#713c22');ring(0,0,10,10,'#ffc460');ring(0,-1,10,7,'#fc7a9a');
    for(let i=0;i<6;i++)oval(Math.sin(i)*10,Math.cos(i)*10,1.8,1.6,i%2?'#fff0cf':'#ffdf67');
    break
  }
 }
 const icyArms=Array.from({length:6},(_,i)=>[Math.cos(tau*i/6),Math.sin(tau*i/6)]);
 function ice(x,y,size){
  g.beginPath();
  for(const [a,b] of icyArms){
   g.moveTo(x,y);g.lineTo(x+a*size,y+b*size);
   for(const side of [-1,1]){
    g.moveTo(x+.58*a*size,y+.58*b*size);g.lineTo(x+(.78*a+side*.24*b)*size,y+(.78*b-side*.24*a)*size)
   }
  }
  g.lineWidth=2.5;g.strokeStyle='#efffff';g.stroke()
 }
 function paintGround(t){
  if(focusCell){
   const [col,row]=focusCell;
   if(col>=0&&col<7&&row>=0&&row<game.rows){
    const valid=selected<0?game.at(row,col):!game.at(row,col)&&game.ready[selected]<=t&&game.energy>=units[selected].cost;
    g.fillStyle=valid?'#ffe17788':'#ef725765';g.fillRect(55+100*col,15+100*row,98,98)
   }
  }
  const wind=still?0:t;
  g.fillStyle='#fff';g.beginPath();
  for(const [x,y,r] of flakes){
   const px=(x+800+wind*12+Math.sin(wind*1.6+y)*11)%800,py=(y+wind*(17+r*10))%H;
   g.moveTo(px+r*sx,py);g.ellipse(px,py,r*sx,r*sy,0,0,tau)
  }
  g.fill();
  if(level===0&&!game.team.length&&selected===1){
   g.strokeStyle='#ffae35';g.lineWidth=5+1.4*Math.cos(5*wind);g.beginPath();g.roundRect(159,19,90,90,12);g.stroke()
  }
  let warned=0;
  for(let i=game.next;i<game.wave.length;i++){
   const [at,row,kind]=game.wave[i];if(at-t>3.5||kind===4&&game.enemies.length)break;
   if(warned&(1<<row))continue;warned|=1<<row;
   local(777,row*100+63);
   const alarm=still?0:bump((wind*1.8)%1);
   const radius=18+2.6*alarm;
   oval(0,0,radius,radius,'#962d31');ring(0,0,radius,2,'#ffecb4');
   strokeArc(0,0,radius,-Math.PI/2,tau*clamp(1-(at-t)/3.5)-Math.PI/2,3.8,'#ffb52e');
   g.fillStyle='#fff6c4';g.textAlign='center';g.font='bold 35px Pangolin';g.fillText('!',0,11);g.restore()
  }
  for(let row=0;row<game.rows;row++)if(game.frost[row]>t){
   const remaining=game.frost[row]-t;
   g.save();g.globalAlpha=clamp(remaining*3.5);
   g.fillStyle='#34dfff66';g.fillRect(54,row*100+14,700,100);
   for(let j=0;j<7;j++){
    local(105+j*100,row*100+64);g.translate(0,11*Math.sin(wind*3+j));g.rotate(wind*.45+j);ice(0,0,17);g.restore()
   }
   g.restore()
  }
 }
 function flakesBurst(u,count,spread,tint){
  for(let i=0;i<count;i++){
   const angle=i*2.39996,r=(.62+.38*(i%3)/2)*spread*rise(u),xx=Math.cos(angle)*r,yy=Math.sin(angle)*r+u*u*20;
   if(i%3===0)spark(xx,yy,(1-u)*12,tint);
   else oval(xx,yy,(1-u)*5,(1-u)*4,i%2?tint:'#fff7dd')
  }
 }
 function paintFrostWave(t){
  for(const f of fx){
   if(f.kind!=='freeze')continue;
   const u=clamp((t-f.t)/f.life);
   for(let k=0;k<7;k++){
    const x=104+100*k,q=clamp(u*2-Math.abs(x-f.x)/620);
    local(x,f.y);g.globalAlpha=bump(q);g.rotate(q*.67);ice(0,0,28*bump(q));g.restore()
   }
  }
 }
 function rescueX(u){return -38+885*clamp(u*1.35)}
 function boardActors(t){
  const list=[];
  for(const p of game.team)list.push({p});
  for(const e of game.enemies)list.push({p:e});
  for(const f of fx){
   const u=clamp((t-f.t)/f.life);if(u>=1)continue;
   if(f.kind==='pop'||f.kind==='lost'||f.kind==='remove')list.push({p:f.p,exit:{dead:u,remove:f.kind==='remove'}});
   else if(f.kind==='blast'&&u<.56)list.push({p:f.p,exit:{dead:u/.56}});
   else if(f.kind==='rescue')for(const e of f.guests)
    list.push({p:e,exit:{dead:clamp((rescueX(u)-(54+100*e.x))/153)}});
  }
  // Depth is a lane footpoint. Nearby fighters no longer repaint the full
  // row in separate team/enemy passes, and exits stay behind active actors.
  list.sort((a,b)=>a.p.row-b.p.row||(+!a.exit)-(+!b.exit)||
   +(b.p.x!=null&&b.p.type===4)-+(a.p.x!=null&&a.p.type===4)||
   (b.p.x??b.p.col+.5)-(a.p.x??a.p.col+.5));
  for(const item of list)figure(item.p,item.exit);
  return list;
 }
 function farewell(f,u){
  const p=f.p,n=p.type,k=clamp(u/.8),arc=bump(k),dir=f.x>W-126?-1:1;
  function stamp(id,x,y,size,angle){
   if(!falls.naturalWidth)return;
   const w=falls.naturalWidth/2,h=falls.naturalHeight/2;
   g.save();g.translate(x,y);g.rotate(angle);
   g.drawImage(falls,id%2*w,Math.floor(id/2)*h,w,h,-size/2,-size/2,size,size);g.restore()
  }
  g.save();g.globalAlpha=1-clamp((u-.68)/.32);
  if(p.pair){
   const landing=clamp(u/.3);
   stamp(0,0,-8-26*(1-landing*landing)+4*bump((u-.3)/.13),94,-.15*(1-landing));
   const y=p.row? -64+79*k-71*arc:-34+50*k-31*arc;
   stamp(1,dir*99*k,y-10*bump((u-.8)/.18),65,dir*(k*tau+.3*k));
   if(u>.3)for(let i=0;i<3;i++)spark(26*Math.cos(i*2.1+u*6),-50+6*Math.sin(i*2.1+u*6),5);
  }else if(n===0){
   const flight=clamp((u-.32)/.54);
   g.globalAlpha*=rise(flight*4);
   stamp(2,24+dir*58*flight,24*flight-38*bump(flight),56,-.3+dir*flight*3.65);
  }else if(n===3){
   stamp(3,dir*78*k,17*k-38*arc,45,dir*2.1*k);
   for(let j=0;j<7;j++){
    g.save();g.translate((j-2)*17*k,24*k-(34+23*(j%3))*arc);g.rotate((j-3)*k*3);
    g.fillStyle='#ad4522';g.fillRect(-3,-8,6,16);g.fillStyle='#ffda65';g.fillRect(-2,-7,4,13);g.restore()
   }
  }else if(n===1){
   for(let i=0;i<3;i++){
    const r=clamp(1.5*u-.2*i);
    if(r>0&&r<1)ring(0,-7,8+52*r,4*(1-r),['#ffc645','#fefbef','#6eeaff'][i])
   }
  }else if(n===4){
   g.translate(Math.min(0,(W-f.x)/sx-75),-31-11*k);
   g.font='bold 17px Pangolin';g.textAlign='center';g.lineJoin='round';g.lineWidth=6;
   const line=u<.45?'А я ещё…':'Я не договорил!';
   g.strokeStyle='#492349';g.strokeText(line,0,0);g.fillStyle='#fff4c8';g.fillText(line,0,0)
  }else{
   const colors=['#d7aaff','#ff98be','#87e8ff','#fff3bf','#ff9648','#90fff6'];
   if(n===5){
    for(let i=-1;i<=1;i++)oval(27*i*k,-32*k,18*(1-u),31*(1-u),'#8750b97d')
   }else if(n===6){
    for(let i=0;i<7;i++){
     g.save();g.translate((i-3)*18*k,31*k-42*bump(k+i*.06));g.rotate(i+7*k);
     oval(0,0,4,8,'#ffadd8');g.restore()
    }
   }else if(n===7){
    for(let i=0;i<4;i++){g.save();g.translate((i-1.5)*38*k,24*k-46*arc);g.rotate(i+5*k);
     g.fillStyle='#3875a9';g.fillRect(-6,-9,12,18);g.fillStyle='#c1faff';g.fillRect(-5,-8,3,14);g.restore()}
   }else if(n===8){
    for(const sign of [-1,1]){g.rotate(sign*.7);g.fillStyle='#fff9cd';g.fillRect(-52*k,-2,104*k,4);g.rotate(-sign*.7)}
   }else if(n===9){
    g.translate(0,28);g.scale(1,.26);ring(0,0,64*k,5*(1-u),'#ffbd6a')
   }else if(n===10)ring(0,-12,32*(1-k),3,'#9bffe7');
   for(let i=0;i<6;i++){
    const a=i*tau/6+k*(n-6);
    spark(Math.cos(a)*52*k,Math.sin(a)*32*k-26*arc,8*(1-u),colors[n-5])
   }
  }
  g.restore()
 }
 function paintFX(t){
  for(let i=fx.length-1;i>=0;i--){
   const f=fx[i],u=clamp((t-f.t)/f.life),a=rise(u);
   if(u>=1){fx.splice(i,1);continue}
   if(f.kind==='rescue'){
    const cx=rescueX(u);
    local(cx,f.y);g.globalAlpha=1-clamp((u-.7)/.3);
    for(let j=0;j<6;j++){
     g.fillStyle=j%2?'#fffbd9cc':'#b8eeffcc';g.fillRect(-117+j*8,13-j*5,59-2*j,3)
    }
    g.translate(0,-12*Math.abs(Math.sin(u*19)));g.rotate(-.07);
    sprite(g,2,0,0,106,t*17,true,{time:t,t,walk:1,wind:0,hit:0,action:1,attack:1,still,kind:'rescue',seed:0,dead:0,spawn:1,moving:true});
    g.restore();continue
   }
   if(f.kind==='blast'){
    g.save();g.fillStyle='rgba(255,178,61,'+.27*(1-u)+')';g.fillRect(f.x-150,f.y-150,300,300);g.restore()
   }
   if(f.kind==='punch'&&u<.6){
    // A short clothing/air follow-through at Dima, followed by separate
    // contact sparks at the guest. Never connect them with a laser line.
    const facing=f.dx>0?-1:1,fade=1-u/.6;
    local(f.x+f.dx,f.y+f.dy);g.scale(facing,1);g.globalAlpha*=fade*.72;
    for(let i=0;i<3;i++){
     g.beginPath();g.moveTo(20+i*3,-11+i*7);
     g.quadraticCurveTo(32+i*4,-16+i*7,37+i*5+5*a,-10+i*7);
     g.strokeStyle=i===1?'#fff5b0':'#fffdf1';g.lineCap='round';g.lineWidth=(2.7-i*.47)*fade;g.stroke()
    }
    g.restore()
   }
   if(f.kind==='freeze')continue;
   // The reward never flies through the embrace. Park it at the visible
   // row edge and move along the open strip below the actors.
   const coinY=f.kind==='coin'?(f.earned?Math.min(H-7*sy,f.y+46*sy):Math.min(H-7*sy,23*sy)):f.y;
   const coinX=f.kind==='coin'?Math.max(35*sx,Math.min(W-36*sx,f.x)):f.x;
   local(coinX,coinY);g.globalAlpha=1-u*u;
   switch(f.kind){
    case 'accent':{
     const k=.54+.5*rise(u*5)+.2*bump(u*4);
     g.translate(0,-17*a);g.rotate(-.11+.06*a);g.scale(k,k);
     g.textAlign='center';g.textBaseline='middle';g.font='bold 20px Pangolin';
     g.lineJoin='round';g.lineWidth=7;g.strokeStyle='#572239';g.strokeText(f.word,0,0);
     g.fillStyle='#ffed87';g.fillText(f.word,0,0);break
    }

    case 'arcStrike':{
     g.lineJoin='round';g.lineCap='round';
     const length=(782-f.x)/sx;
     g.beginPath();g.moveTo(length,0);
     for(let j=7;j>=0;j--)g.lineTo(j*length/8,j===0?0:((j%2?1:-1)*15*(.75+.25*Math.sin(u*11+j))));
     g.strokeStyle='#ffae3c';g.lineWidth=13*(1-u)+2;g.stroke();
     g.strokeStyle='#fff9cb';g.lineWidth=6*(1-u)+1;g.stroke();
     spark(0,0,29*(1-u),'#ffffc8');flakesBurst(u,7,56,'#ffb93d');break
    }
    case 'fallStrike':{
     g.strokeStyle='#ff4076';g.lineWidth=15*(1-u)+3;
     g.beginPath();g.moveTo(20,-145);g.lineTo(0,-6);g.stroke();
     g.strokeStyle='#fff1bc';g.lineWidth=5*(1-u)+2;g.stroke();
     ring(0,0,13+45*a,5*(1-u),'#ff5586');spark(0,0,29*(1-u),'#ffecc5');
     flakesBurst(u,8,66,'#ff5e8e');break
    }
    case 'vortexStrike':{
     const color='#82fcf5';
     for(let j=0;j<4;j++){
      const r=22+24*j*a,q=u*5+j*.72;
      strokeArc(-38*a,0,r,q,q+3,6*(1-u),color)
     }
     for(const from of f.from){
      const offset=100*(from-(f.y-64)/100)/sy;
      g.beginPath();g.moveTo(38,offset);
      g.quadraticCurveTo(-100,offset,-84*a,0);g.lineWidth=5;g.strokeStyle=color;g.stroke();
      spark(-86*a,0,13*(1-u),color)
     }
     break
    }
    case 'summonStrike':
    case 'interrupt':{
     const color=f.kind==='interrupt'?'#9affbb':'#f6c2ff';
     g.save();g.scale(1,.7);ring(0,0,46+58*a,8*(1-u),color);
     strokeArc(0,0,37+68*a,-2.8,.3,4*(1-u),color);g.restore();
     flakesBurst(u,14,92,color);break
    }
    case 'ember':
     ring(0,0,9+32*a,6*(1-u),f.fire?'#ff8b21':'#97eafe');
     flakesBurst(u,9,47,f.fire?'#ffdd5f':'#e7ccff');break;
    case 'deflect':
     if(!f.pass){strokeArc(0,0,10+17*a,-1.3,1.3,5*(1-u),'#b2f6ff');flakesBurst(u,5,21,'#b7fbff')}
     else{ring(0,0,24*a,5*(1-u),'#95ffc1')}
     break;
    case 'sweep':{
     if(f.move==='fire'){ring(721/sx,0,9+28*a,7*(1-u),'#ffb229');break}
     const hue=f.move==='purple'?'#9627ff':'#ffc538';
     const length=703/sx;
     const high=23*bump(u);
     g.fillStyle=hue+'a6';g.fillRect(length*(1-a),-high,length*a,high*2);
     g.fillStyle='#fffee2';g.fillRect(length*(1-a),-high*.35,length*a,high*.7);
     for(let j=0;j<7;j++)spark((50+j*100)/sx,Math.sin(j*12.23)*25,17*bump(u));
     break
    }
    case 'place':
     g.translate(0,36);g.scale(1,.34);ring(0,0,16+35*a,5*(1-u),'#ffffda');flakesBurst(u,9,58,'#b4eaff');break;
    case 'invalid':
     g.translate(still?0:4*Math.sin(u*17)*(1-u),0);
     ring(0,0,20,5,'#c94140');
     g.strokeStyle='#fff8e4';g.lineWidth=4;g.beginPath();g.moveTo(-10,10);g.lineTo(10,-10);g.stroke();break;
    case 'land':case 'impact':case 'bump':
     flakesBurst(u,6,26,snackColors[f.food]||'#fff38f');break;
    case 'pop':case 'lost':case 'remove':
     if(f.kind==='pop'&&!still)farewell(f,u);
     flakesBurst(u,11,52,f.kind==='pop'?'#ffcd49':'#c6f7ff');break;
    case 'claw':
     g.translate(-4,19);g.scale(.79,.79);g.lineCap='round';
     for(let k=0;k<3;k++){
      g.beginPath();g.moveTo(20+k*7,-31+12*u);g.quadraticCurveTo(8+9*k,3,-23+k*10,8+23*a);
      g.strokeStyle='#b64151';g.lineWidth=6*(1-u);g.stroke();g.strokeStyle='#fff9f3';g.lineWidth=3*(1-u);g.stroke()
     }
     break;
    case 'punch':
    case 'blast':{
     const rad=f.kind==='punch'?41:127;
     ring(0,0,rad*a,9*(1-u),'#ffd769');ring(0,0,rad*a*.79,4*(1-u),'#fff9cf');
     flakesBurst(u,14,rad*1.13,'#ffb03d');spark(0,0,42*(1-u));break
    }
    case 'earn':
     g.fillStyle='#ed4b62';g.font='23px sans-serif';g.textAlign='center';
     for(const side of [-1,1])g.fillText('♥',side*(10+u*28),-7-u*36);
     break;
    case 'coin':{
     const dx=f.earned&&!still?10*a:0;
     const dy=f.earned?(still?0:4*a):(still?1:1+4*a);
     g.font='bold 20px Pangolin';g.textAlign='center';g.strokeStyle='#5e3328';g.lineWidth=4;g.fillStyle='#ffecac';
     g.strokeText('+25 ♥',dx,dy);g.fillText('+25 ♥',dx,dy);break
    }
    case 'story':
     g.translate(0,1);g.scale(1,.70);
     ring(0,0,23+31*a,4*(1-u),f.shield?'#fff292':'#c2aaff');
     flakesBurst(u,9,59,f.shield?'#fff6b8':'#eec7ff');break
   }
   g.restore()
  }
 }

 // Original 7 x 5 grid retains its units. Add a dedicated 158 px strip to its
 // right instead of hiding a column under a portrait or shrinking hit targets.
 function duelGround(t){
  const m=game.boss,w=m.warning,open=t<m.openUntil;
  g.save();
  const panel=g.createLinearGradient(755,0,W,0);
  panel.addColorStop(0,'#19294373');panel.addColorStop(.28,'#192943d9');panel.addColorStop(1,'#0d1532ea');
  g.fillStyle=panel;g.beginPath();g.roundRect(755,14,W-756,H-28,[6,24,24,6]);g.fill();
  const border=open?'#92ffb7':'#9ae6ff';
  for(const cell of m.cracks){
   local(104+100*cell.col,64+100*cell.row);
   g.globalAlpha=clamp(cell.end-t);
   g.fillStyle='#192e5080';g.fillRect(-45,-45,90,90);
   g.strokeStyle='#e3faff';g.lineWidth=3;
   g.stroke(new Path2D('M-42 -34L-7 -11L-13 3L12 9L40 41M-7 -11L12 -28L8 -44M12 9L-17 26L-38 23'));
   g.restore()
  }
  g.strokeStyle=border;g.lineWidth=3;
  g.setLineDash(open?[4,11]:[]);
  g.beginPath();g.moveTo(781,16);g.lineTo(781,H-16);g.stroke();g.setLineDash([]);
  for(let i=0;i<game.rows;i++){
   const y=64+i*100;
   local(781,y);
   if(open){
    for(let k=0;k<2;k++){
     const x=6+k*10+(still?0:4*Math.sin(t*7));
     g.beginPath();g.moveTo(x-13,-11);g.lineTo(x,0);g.lineTo(x-13,11);
     g.lineWidth=5;g.stroke()
    }
   }else{
    g.fillStyle='#192e50';g.strokeStyle=border;g.lineWidth=3;
    g.beginPath();g.moveTo(0,-15);g.lineTo(12,-10);g.quadraticCurveTo(13,8,0,15);
    g.quadraticCurveTo(-13,8,-12,-10);g.closePath();g.fill();g.stroke()
   }
   g.restore();

  }
  g.restore();
  threats(t,w)
 }

 function railMark(y,c,fade,frame='solid'){
  g.save();
  g.fillStyle=c.lit+(frame==='dashed'?'3c':'66');g.fillRect(54,y-50,701,100);
  if(frame==='dashed')g.setLineDash([12,8]);
  for(let col=0;col<7;col++){
   const x=54+col*100;
   g.lineWidth=5;g.strokeStyle=c.dark;g.beginPath();g.roundRect(x+4,y-46,92,92,9);g.stroke();
   g.lineWidth=2;g.strokeStyle=c.lit;g.stroke();
   if(frame==='solid'){
    g.fillStyle='#fff9cb';g.fillRect(x+8,y+39,fade*84,4);
   }
  }
  g.restore()
 }
 function targetMark(row,col,c,fade,type){
  const x=104+col*100,y=64+100*row;
  g.save();
  g.fillStyle=c.lit+'66';g.fillRect(x-47,y-47,94,94);
  if(type==='fall'){
   for(let j=0;j<4;j++){
    const sx=(j&1)?1:-1,sy=(j&2)?1:-1;
    g.beginPath();g.moveTo(x+sx*29,y+sy*42);g.lineTo(x+sx*42,y+sy*42);g.lineTo(x+sx*42,y+sy*29);
    g.strokeStyle=c.dark;g.lineWidth=9;g.stroke();g.strokeStyle=c.lit;g.lineWidth=5;g.stroke()
   }
  }else{
   g.beginPath();g.roundRect(x-46,y-46,92,92,9);
   g.strokeStyle=c.dark;g.lineWidth=7;g.stroke();g.strokeStyle=c.lit;g.lineWidth=4;g.stroke()
  }
  g.fillStyle=c.dark;g.fillRect(x-42,y+38,84,6);
  g.fillStyle='#fff9d6';g.fillRect(x-42,y+38,84*fade,5);
  local(x+26*sx,y-24*sy);
  oval(0,0,15,15,c.dark);ring(0,0,14,2,c.lit);
  g.lineJoin='round';g.fillStyle='#fffaf0';
  if(type==='fall'){
   g.beginPath();g.moveTo(0,-8);g.lineTo(9,0);g.lineTo(0,9);g.lineTo(-9,0);g.closePath();g.fill()
  }else spark(0,0,11,'#fffada');
  g.restore();g.restore()
 }
 function threatBadge(row,c,fade,tag){
  local(27,64+row*100);
  oval(0,0,25,25,c.dark);ring(0,0,24,3,'#fff9ce');
  strokeArc(0,0,20,-Math.PI/2,tau*fade-Math.PI/2,4,c.lit);
  g.fillStyle='#fff';g.textAlign='center';g.font='bold 27px Pangolin';g.fillText(tag,0,9);g.restore()
 }
 function vortexPaths(w,fade){
  const c=spell.vortex,dest=64+100*w.target;
  const from=w.from??[];
  for(let j=0;j<from.length;j++){
   const y=64+100*from[j],depth=(j%2?731:685);
   g.save();
   g.beginPath();g.moveTo(554,y);g.bezierCurveTo(depth+46,y,depth+7,dest,610,dest);
   g.strokeStyle=c.dark;g.lineWidth=12;g.stroke();
   g.setLineDash([12,12]);g.lineDashOffset=still?0:(1-fade)*-30;
   g.strokeStyle=c.lit;g.lineWidth=6;g.stroke();
   g.restore();
  }
  local(611,dest);g.fillStyle=c.dark;g.beginPath();g.moveTo(-26,0);g.lineTo(2,-16);g.lineTo(2,16);g.closePath();g.fill();
  g.fillStyle=c.lit;g.beginPath();g.moveTo(-21,0);g.lineTo(-2,-11);g.lineTo(-2,11);g.closePath();g.fill();g.restore()
 }
 function threats(t,w){
  if(!w||!spell[w.kind])return;
  const c=spell[w.kind],fade=1-clamp((t-w.start)/Math.max(.01,w.end-w.start));
  if(w.kind==='swap'){
   for(const row of w.rows){
    railMark(64+100*row,c,fade);threatBadge(row,c,fade,'⇄')
   }
   return
  }
  if(w.kind==='vortex'){
   for(const row of w.from??[]){
    if(row===w.target)continue;
    railMark(64+100*row,c,fade,'dashed');threatBadge(row,c,fade,'>')
   }
   railMark(64+100*w.target,c,fade);threatBadge(w.target,c,fade,'!');
   vortexPaths(w,fade);return
  }
  if(w.kind==='fall'){
   for(const {row,col} of w.cells??[])targetMark(row,col,c,fade,'fall');
   for(const row of w.rows)threatBadge(row,c,fade,'↓');return
  }
  if(w.kind==='summon'){
   const power=clamp((w.progress??0)/Math.max(1,w.needed??1));
   local(874,H*.5);
   const fair=Math.min(158/sx,194/sy);
   const r=.41*fair+4;
   oval(0,0,r+8,r+8,c.dark+'75');ring(0,0,r+8,4,c.lit);
   strokeArc(0,0,r+8,-Math.PI/2,tau*fade-Math.PI/2,8,c.lit);
   if(power>0)strokeArc(0,0,r+15,-Math.PI/2,tau*power-Math.PI/2,5,'#8effc3');
   g.restore();return
  }
  for(const row of w.rows){
   const y=64+100*row;
   if(w.kind==='fire'){
    const first=row===w.rows[0];
    railMark(y,c,fade,first?'solid':'dashed');
    const target=front(row);
    if(target)targetMark(row,target.col,c,fade,'fire');
    threatBadge(row,c,fade,first?'1':'2')
   }else if(w.kind==='spark'){
    railMark(y,c,fade,'dashed');
    const target=front(row);if(target)targetMark(row,target.col,c,fade,'spark');
    threatBadge(row,c,fade,'✦');
   }else{
    railMark(y,c,fade);threatBadge(row,c,fade,'!');
    if(w.kind==='purple'){
     g.strokeStyle='#fff4ff';g.beginPath();
     for(let j=0;j<7;j++){
      const x=54+j*100;
      g.moveTo(x+38,y-12);g.lineTo(x+62,y+12);g.moveTo(x+62,y-12);g.lineTo(x+38,y+12)
     }
     g.lineWidth=5;g.stroke()
    }
   }
  }
 }
 function paintDima(t){
  const m=game.boss,x=874,y=H*.5;
  const phase=m.phase,trans=m.transformLeft>0;
  const progress=trans?clamp(1-m.transformLeft/(changeTime||2.2)):0;
  const wind=still?0:t+progress*2.2;
  const cast=still?0:m.warning?clamp(1-(m.warning.end-t)/(m.warning.end-m.warning.start)):1-clamp((t-castAt)/.65);
  local(x,y);
  const avatar=Math.min(121/sx,210/sy);
  DimaArt.boss(g,0,0,avatar,{time:wind,stage:phase,open:m.openUntil>t,casting:cast,castKind:m.warning?.kind??castKind,hit:1-clamp((t-hitAt)/.25),transform:progress,still});
  g.restore();
  // Fired snacks that reached an open lane carry the spark to Dima.
  for(const f of fx)if(f.kind==='deflect'&&f.pass&&!still){
   const q=clamp((t-f.t)/f.life),a=rise(q);
   local(f.x+(x-f.x)*a,f.y+(y-f.y)*a);
   spark(0,0,15*(1-q),'#fff084');g.restore()
  }
  for(const fire of [true,false]){
   for(const projectile of fire?m.fireballs:m.bolts){
    let px=54+100*projectile.x,py=64+100*projectile.row;
    const arc=projectile.rebound;
    if(arc){
     const u=clamp((t-projectile.born)/(arc.end-projectile.born));
     px+=100*(arc.x-projectile.x)*(1-u);
     py+=100*(arc.row-projectile.row)*(1-u)-34*bump(u)
    }
    local(px,py);
    const color=fire?'#e3421c':'#8645bb',stroke=fire?'#ffbf35':'#73e8ff';
    const r=fire?21:13;
    for(let i=5;i>0;i--){
     const l=r*(1-i*.116);
     oval(i*r*.69,still?0:Math.sin(wind*24-i*.71)*i,l,l*.81,color+'a0')
    }
    oval(0,0,r,r,color);ring(0,0,r,3,stroke);
    spark(-1,0,r*.91,'#fff9df');g.restore()
   }
  }
  for(const p of game.team){
   const plus=p.boost>t;
   if(!plus&&!(p.mute>t))continue;
   local(104+p.col*100-33*sx,64+p.row*100+25*sy);
   oval(0,0,17,17,plus?'#09594c':'#492875');ring(0,0,16,2,plus?'#8cffb7':'#eadcff');
   if(plus){
    g.fillStyle='#dbffe1';g.font='bold 20px Pangolin';g.textAlign='center';g.fillText('×2',0,7)
   }else{
    spark(-5,-4,7,'#fff49b');spark(5,3,6,'#fff49b');strokeArc(0,0,10,.21,2.1,2,'#efe5ff')
   }
   g.restore()
  }
  if(!trans)return;
  // Only transformation time advances here. Leaving and pausing still work.
  const beat=still?1:bump(progress);
  g.save();
  g.fillStyle='rgba(15,24,63,'+(.56+.36*beat)+')';g.fillRect(0,0,W,H);
  local(W*.5,H*.47);
  for(let i=0;i<46;i++){
   g.rotate(tau/46);
   const tip=158+23*Math.sin(i*12.3+progress*12);
   g.fillStyle=i%3?'#a1f2ff91':'#ffe4a8ba';g.beginPath();
   g.moveTo(tip,0);g.lineTo(1150,5);g.lineTo(1150,23);g.closePath();g.fill()
  }
  DimaArt.boss(g,0,0,260+45*beat,{stage:3,time:wind,transform:progress,portrait:true,hit:0,open:true,casting:0,still});
  g.font='bold 45px Pangolin';g.lineJoin='round';g.lineWidth=10;g.strokeStyle='#301b48';g.textAlign='center';
  g.fillStyle='#ffecaa';g.strokeText('АНИМЕ-БОГ',0,198);g.fillText('АНИМЕ-БОГ',0,198);
  g.restore();g.restore()
 }

 function paint(){
  const t=game.time;
  reactToBattle(t);
  if(t>=until)banner.hidden=true;
  const w=board.clientWidth,h=board.clientHeight;
  if(!w||!h)return;
  aspect=w*H/(W*h);sx=Math.min(1,1/aspect);sy=Math.min(1,aspect);
  g.clearRect(0,0,W,H);g.drawImage(bg,108,0,1492,H*2,54,0,746,H);
  for(let n=0;n<game.rows;n++){
   const gy=14+n*100,gh=100*sy;
   const danger=!still&&game.enemies.some(e=>e.row===n&&e.x<1.6);
   const bob=danger?3*sy*bump((t*3)%1):0,scaleGift=danger?1+.068*Math.sin(t*16):1;
   const gw=54*sx*scaleGift;
   g.drawImage(bg,0,gy*2,108,200,27-gw/2,gy+50-gh/2-bob,gw,gh)
  }
  paintGround(t);paintFrostWave(t);
  if(game.boss)duelGround(t);
  const visible=boardActors(t);
  for(const a of game.shots)drawFood(a,t);
  for(const pulse of game.pulses){
   const age=t-(shockBirth.get(pulse)??t-1),k=rise(age/.11);
   local(54+pulse.x*100,64+pulse.row*100);
   g.translate(-13-12*(1-k),9);g.scale(.86,.86);g.globalAlpha*=still?1:.27+.73*k;
   for(let j=0;j<3;j++){
    g.beginPath();g.arc(30,0,23+j*12,2.4,3.88);
    g.strokeStyle='#453c91';g.lineWidth=9;g.stroke();g.strokeStyle=j===1?'#ffe25b':'#9bfbff';g.lineWidth=5;g.stroke()
   }
   g.restore()
  }
  for(const {from,victim,u} of game.throws){
   local(54+100*(from+(victim.col+.5-from)*u),victim.row*100+64);
   g.translate(-17*(1-u)**3,-34*Math.sin(u*Math.PI)+7*(1-u));g.scale(.83,.83);
   if(!still)g.rotate(-u*tau);
   const fabric=new Path2D('M-25 -14H25L22 1Q9 1 6 15H-6Q-9 1 -22 1Z');
   g.fillStyle='#ffecf1';g.strokeStyle='#692f44';g.lineWidth=3;g.fill(fabric);g.stroke(fabric);
   g.stroke(new Path2D('M-24 -8H24'));g.fillStyle='#bd203c';
   g.fill(new Path2D('M-6 2Q-8 -8 2 -4Q12 -7 8 2L4 12H-4Z'));
   g.beginPath();g.arc(-12,-3,3,0,7);g.fill();g.restore()
  }
  paintFX(t);
  paintActorHealth(visible);
  rush.hidden=!(game.rush>t);
  if(!rush.hidden)rush.textContent='⚡ Машик ×'+(game.boss?'1,25':'1,7')+' · '+Math.ceil(game.rush-t);
  if(game.boss){
   for(const e of game.boss.friends||[]){
    if(!game.enemies.includes(e))continue;
    const pos=actorMount(e);g.save();g.strokeStyle='#ee477d';g.lineWidth=4;
    g.beginPath();g.moveTo(pos.x,pos.y);g.quadraticCurveTo(740,pos.y+30,874,H/2);g.stroke();
    g.setLineDash([6,9]);g.lineDashOffset=still?0:t*38;g.strokeStyle='#ffe8ce';g.lineWidth=2;g.stroke();g.restore()
   }
   paintDima(t)
  }
 }
 function loop(now){
  if(paused||stopped)return;
  let left=Math.min(.16,(now-last)/1000);last=now;
  if(spotlight>0){spotlight=Math.max(0,spotlight-left);cut(spotlight);left=0}
  while(left>0&&spotlight<=0){const dt=Math.min(.025,left);game.step(dt);left-=dt}
  // Let the final knockout finish without advancing combat or spawning more guests.
  if(game.result===true&&!game.boss&&!still&&fx.some(f=>f.kind==='pop'&&game.time-f.t<f.life)){
   game.time+=Math.min(.1,(now-(loop.ending??now))/1000);loop.ending=now;
   sync();paint();frame=requestAnimationFrame(loop);return
  }
  sync();paint();
  if(game.result===true&&level===2&&!game.boss){intro(game.bossSnapshot());return}
  if(game.result===true&&game.boss){bossWon();return}
  if(game.result!==null){stopped=true;finish(game.result,!game.result&&game.boss?checkpoint:null);return}
  frame=requestAnimationFrame(loop)
 }
 function bossWon(){
  stopped=true;paused=true;cancelAnimationFrame(frame);
  globalThis.DimaSound?.reset();
  el.classList.add('battle-paused');banner.hidden=veil.hidden=true;
  battleVoice.pause();score.scene('');options.onBossVictory?.();
  let shown=false;
  const onDone=()=>{if(shown||!el.isConnected)return;shown=true;finish(true)};
  const finale=globalThis.DimaFinale;
  if(finale?.play){
   disposeFinale=finale.play(el,{
    sound:()=>state.sound,onDone,background:bg,team:game.team.map(({row,col})=>({row,col}))
   })
  }else onDone()
 }
 function run(){
  if(stopped||!paused||inDialog)return;
  score.scene(game.boss||bossActive?'boss':'garden',battleVoice);
  if(spotlight&&state.sound&&!battleVoice.ended)battleVoice.play().catch(()=>{});
  if(game.time===0&&state.sound)battleVoice.play().catch(()=>{});
  if(game.boss){globalThis.DimaSound?.quiet(false);globalThis.DimaSound?.unlock()}
  banner.getAnimations?.().forEach(a=>{if(a.playState==='paused')a.play()});
  el.classList.remove('battle-paused');if(game.time===0&&!still)el.classList.add('arsenal-open');paused=false;veil.hidden=true;last=performance.now();sound(494);frame=requestAnimationFrame(loop)
 }
 function pause(intro=false){
  if(stopped||inDialog||(!intro&&paused))return;
  score.scene('');battleVoice.pause();
  if(game.boss)globalThis.DimaSound?.quiet(true);
  banner.getAnimations?.().forEach(a=>a.pause());
  el.classList.add('battle-paused');paused=true;cancelAnimationFrame(frame);veil.hidden=false;
  const guide=[
   'Поставь по Маше в каждый ряд. Пара в обнимку приносит 25 ♥ за поцелуй.',
   'Китти царапает вблизи, а Дима разливает сок и замораживает дорожку. Усиль третий ряд к финалу.',
   'Ревнивый Дима защищает Машу рядом. Спящая Маша взрывается на 3 × 3 клетки, если к ней подойти.'
  ];
  sheet.innerHTML='<h2>'+(intro?['Знакомство','Быстрые гости','Последний рубеж'][level]:'Пауза')+'</h2><p>'+guide[level]+'</p><div class="row"></div>';
  if(game.boss)sheet.querySelector('p').textContent='У Димы '+Math.ceil(game.boss.hp/game.boss.maxHp*100)+'% здоровья. Дождись, когда спадёт барьер. Маши на свободных дорожках атакуют сами.';
  sheet.classList.toggle('mystery',intro);
  if(intro){
   const clues=[
    ["Самый сельский парень...Кто же этот долбаеб?","лошадиная сила! ПХААПХВАХПВАХПХА"],
    ["Раз за разом он делал обзоры на поды и телефоны... Это что за дебилоид?","Видишь его? Делай вид что не заметил - беги нахуй"],
    ['Мелькает на дорожке и оглушает криком. Узнаёшь?',"Бегемот и мальчик-с-пальчик"]
   ][level];
   sheet.innerHTML='<h2>Маш, угадай, кто идёт!</h2><div class="clues">'+clues.map((line,i)=>'<article style="--delay:'+i*.23+'s"><strong>?</strong><small>'+(i&&level>=1?'Мини-босс':'Гость №'+(i+1))+'</small>'+line+'</article>').join('')+'</div><p>'+guide[level]+'</p><div class="row"></div>'
  }
  action(intro?'Начать':'Продолжить',run,'primary',sheet.lastChild);
  action('К уровням',levels,'soft',sheet.lastChild)
 }
 const hidden=()=>{if(document.hidden)pause()};
 const escape=e=>{if(!stopped&&!inDialog&&e.key==='Escape'){e.preventDefault();if(!paused)pause()}};
 $('#pause').onclick=()=>pause();
 document.addEventListener('visibilitychange',hidden);document.addEventListener('keydown',escape);
 const observer=new ResizeObserver(()=>{if(!stopped)paint()});observer.observe(board);sync();paint();
 if(level===2&&options.retryBoss){checkpoint=options.retryBoss;startDuel()}
 else if(level===2&&options.quickBoss)intro(Garden.quickBossSnapshot());
 else pause(true);
 return ()=>{score.scene('room');battleVoice.pause();observer.disconnect();el.onanimationend=null;stopped=true;disposeDialog?.();disposeFinale?.();if(game.boss)globalThis.DimaSound?.reset();cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',hidden);document.removeEventListener('keydown',escape)}
}
