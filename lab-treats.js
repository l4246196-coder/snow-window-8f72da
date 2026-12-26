(() => {
 'use strict';
 const games = window.AdventLabGames ??= {};
 const pick = count => Math.floor(Math.random()*count);

 const bites = [
  {title:'Разогрев', goal:12, first:1200, last:850, traps:2},
  {title:'С перчинкой', goal:16, first:1000, last:700, traps:4},
  {title:'Горячая партия', goal:20, first:890, last:600, traps:6},
  {title:'Турборежим', goal:25, first:790, last:510, traps:8}
 ];
 games.bites = {
  title:'Кусь за кусь', icon:'🍪', subtitle:'Лови только печенье. С каждым кусь времени всё меньше!',
  levels:bites.map(({title,goal},i)=>({
   title, goal:'Печеньки 🍪 — '+goal+'. Промах или пропуск стоит ♥.'+
    (i ? ' Когда на поле одни ловушки, не нажимай.' : '')
  })),
  start(host,{level,signal,sound,finish}) {
   const {goal,first,last,traps}=bites[level-1];
   host.innerHTML='<section class="treats bites"><output></output><div class="bite-time"><i></i></div><div class="treat-grid"></div><button class="primary treat-start">Начать</button></section>';
   const grid=host.querySelector('.treat-grid');
   const start=host.querySelector('.treat-start');
   const bar=host.querySelector('.bite-time i');
   const status=host.querySelector('output');
   let count=0, lives=3, target=-1, previous=-1, active=false;
   let remaining=0, duration=0, totalTime=0, lastFrame, frame, nextFake=3+pick(3);
   const cells=Array.from({length:9},(_,index)=>{
    const cell=document.createElement('button');
    cell.type='button';
    cell.disabled=true;
    cell.textContent=['🍪','','🌶️','','🍪','','🌶️','','🍪'][index];
    cell.addEventListener('pointerdown',event=>{
     if(event.isPrimary && event.button===0) resolve(index);
    },{signal});
    cell.onclick=event=>{if(event.detail===0) resolve(index)};
    grid.append(cell);
    return cell;
   });
   function update(){
    status.textContent='🍪 '+count+' / '+goal+'   '+ '♥'.repeat(lives)+'♡'.repeat(3-lives);
   }
   function resolve(index){
    if(!active)return;
    active=false;
    const correct=index===target;
    if(!correct) lives--;
    else if(target>=0){
     count++;
     totalTime+=duration-remaining;
    }
    cells.forEach(cell=>cell.disabled=true);
    if(index>=0)cells[index].textContent=correct?'😋':'✕';
    if(target>=0&&!correct)cells[target].textContent='💨';
    grid.classList.toggle('miss',!correct);
    sound(correct?'catch':'miss');
    update();
    remaining=correct?115+pick(125):360;
   }
   function next(){
    grid.classList.remove('miss');
    const fake=level>1 && count===nextFake;
    if(fake) nextFake+=Math.max(2,5-level)+pick(3);
    const free=cells.map((_,i)=>i);
    if(previous>=0) free.splice(previous,1);
    target=fake?-1:free.splice(pick(free.length),1)[0];
    if(previous>=0)free.push(previous);
    if(!fake)previous=target;
    const faces=Array(9).fill('');
    if(!fake)faces[target]='🍪';
    const decoys=['🌶️','🍩','🍅','🥨'];
    for(let i=0;i<traps+Number(fake);i++){
     faces[free.splice(pick(free.length),1)[0]]=decoys[pick(level)];
    }
    cells.forEach((cell,i)=>{
     cell.textContent=faces[i];
     cell.disabled=false;
     cell.setAttribute('aria-label',i===target?'Печенье':faces[i]?'Ловушка':'Пусто');
    });
    duration=first-(first-last)*count/(goal-1);
    remaining=duration;
    active=true;
    bar.style.transform='scaleX(1)';
   }
   function tick(now){
    if(lastFrame!=null)remaining-=now-lastFrame;
    lastFrame=now;
    if(active)bar.style.transform='scaleX('+Math.max(0,remaining/duration)+')';
    if(remaining<=0){
     if(active)resolve(-1);
     else if(!lives||count===goal){
      const average=count?Math.round(totalTime/count):0;
      finish({won:count===goal,score:count*level*10+lives*5,
       label:lives?'Ни крошки Димасу!':'Печеньки ускользнули',
       details:'Поймано '+count+' из '+goal+(count?' · Средняя реакция '+average+' мс':'')});
      return;
     }else next();
    }
    frame=requestAnimationFrame(tick);
   }
   document.addEventListener('visibilitychange',()=>{lastFrame=null},{signal});
   signal.addEventListener('abort',()=>cancelAnimationFrame(frame),{once:true});
   start.onclick=()=>{
    start.hidden=true;
    next();
    frame=requestAnimationFrame(tick);
   };
   update();
  }
 };

 const stages=[
  {title:'На опережение',hits:5,shots:8,speed:82,radius:25,rule:'Лови движущиеся цели.'},
  {title:'От борта',hits:6,shots:10,speed:104,radius:23,rule:'Перед попаданием нужен один отскок.'},
  {title:'Смена угла',hits:7,shots:12,speed:116,radius:21,rule:'Чередуй один и два отскока. Следи за цифрой на цели.'},
  {title:'Двойной рикошет',hits:8,shots:13,speed:130,radius:19,rule:'Сначала коснись шариком обоих бортов. Цели ускоряются.'}
 ];
 games.blooms={
  title:'Блюм за блюмом',icon:'🫧',subtitle:'Бей на опережение. Цифра на пузыре показывает, сколько нужно отскоков.',
  levels:stages.map(({title,hits,shots,rule})=>({
   title,goal:'Целей — '+hits+', выстрелов — '+shots+'. '+rule
  })),
  start(host,{level,signal,sound,finish}){
   const {hits,shots,speed,radius}=stages[level-1];
   host.innerHTML='<section class="treats blooms"><output aria-live="polite"></output><canvas width="720" height="640" aria-label="Прицелься и отпусти палец, чтобы выстрелить"></canvas><div class="bloom-tip"></div></section>';
   const canvas=host.querySelector('canvas');
   const ctx=canvas.getContext('2d');
   ctx.scale(2,2);
   const status=host.querySelector('output');
   const tip=host.querySelector('.bloom-tip');
   let count=0,left=shots,ball=null,aim=null,pointer=null,frame,last,burst=null;
   let target,required;
   function spawn(){
    required=[0,1,1+count%2,2][level-1];
    const velocity=speed+count*(level===4?4:2);
    const base=55+pick(54);
    target={x:48+pick(265),y:base,base,age:0,vx:pick(2)?velocity:-velocity};
    tip.textContent=['Веди пальцем и отпусти для выстрела','Один отскок от любого борта','Два отскока · по одному от каждого борта'][required];
   }
   function update(){
    status.textContent='♥ '+count+' / '+hits+'     Выстрелы · '+left;
   }
   function aimAt(event){
    const bounds=canvas.getBoundingClientRect();
    const x=(event.clientX-bounds.left)*360/bounds.width;
    const y=(event.clientY-bounds.top)*320/bounds.height;
    aim=Math.atan2(x-180,Math.max(14,290-y));
   }
   canvas.onpointerdown=event=>{
    if(ball||burst||pointer!==null||event.button!==0)return;
    pointer=event.pointerId;
    canvas.setPointerCapture(pointer);
    aimAt(event);
   };
   canvas.onpointermove=event=>{if(pointer===event.pointerId)aimAt(event)};
   canvas.onlostpointercapture=canvas.onpointercancel=event=>{
    if(pointer===event.pointerId){pointer=null;aim=null}
   };
   canvas.onpointerup=event=>{
    if(pointer!==event.pointerId)return;
    aimAt(event);
    ball={x:180,y:290,vx:540*Math.sin(aim),vy:-540*Math.cos(aim),bounces:0};
    pointer=aim=null;
    left--;
    update();
    sound('tap');
   };
   function step(point,dt){
    point.x+=point.vx*dt;
    point.y+=point.vy*dt;
    if(point.x<10||point.x>350){
     point.x=point.x<10?20-point.x:700-point.x;
     point.vx*=-1;
     point.bounces++;
    }
   }
   function move(dt){
    if(burst){
     burst.age+=dt;
     if(burst.age<.33)return;
     if(count===hits||left===0){
      finish({won:count===hits,score:count*level*40+left*10,
       label:count===hits?'Блюм! Все сердечки твои!':'Шарики закончились',
       details:'Лопнуло пузырей — '+count+' из '+hits});
      return true;
     }
     if(burst.hit)spawn();
     burst=null;
    }
    target.x+=target.vx*dt;
    const min=radius+5, max=360-min;
    if(target.x<min||target.x>max){
     target.x=2*(target.x<min?min:max)-target.x;
     target.vx*=-1;
    }
    target.age+=dt;
    if(level>=3)target.y=target.base+(level===4?21:13)*Math.sin(target.age*2.35);
    if(!ball)return;
    const before=ball.bounces;
    step(ball,dt);
    if(before!==ball.bounces)sound('click');
    // A shielded target lets the shot pass until the required bounce.
    const armed=!required||ball.bounces===required;
    const hit=armed&&Math.hypot(ball.x-target.x,ball.y-target.y)<=radius+10;
    if(!hit && ball.y>=-10 && ball.bounces<=(required||2))return;
    if(hit)count++;
    burst={x:ball.x,y:ball.y,hit,age:0};
    ball=null;
    update();
    sound(hit?'match':'miss');
   }
   function dot(x,y,r,fill){
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle=fill;
    ctx.fill();
   }
   function pearl(x,y,r,gold){
    const glow=ctx.createRadialGradient(x+r*.26,y+r*.25,0,x,y,r);
    glow.addColorStop(0,gold?'#ff8b38':'#4c70d4');
    glow.addColorStop(.72,gold?'#ffbc4c':'#53c7e9');
    glow.addColorStop(1,gold?'#fff5b0':'#b0faff');
    dot(x,y,r,glow);
    ctx.lineWidth=gold?4:1.5;
    ctx.strokeStyle=gold?'#ffda57':'#eeffff';
    ctx.stroke();
    dot(x-r*.4,y-r*.48,r*.15,'white');
   }
   function draw(){
    ctx.clearRect(0,0,360,320);
    for(let i=0;i<36;i++)dot((i*97)%358,(i*71)%319,1+i%3*.45,'#cdfbff40');
    if(aim!==null){
     const guide={x:180,y:290,vx:Math.sin(aim),vy:-Math.cos(aim),bounces:0};
     for(let i=0;i<90;i++){
      step(guide,10);
      if(guide.y<0||guide.bounces>(required||2))break;
      dot(guide.x,guide.y,2.1,guide.bounces<required?'#ffffff66':'#fff4af');
     }
    }
    if(!burst?.hit){
     pearl(target.x,target.y,radius,required>0);
     ctx.textAlign='center';
     ctx.font='bold 28px Arial';
     ctx.fillStyle=required?'#70223e':'#fff';
     ctx.fillText(required?String(required):'♥',target.x,target.y+10);
    }
    if(burst){
     const p=burst.age/.33;
     for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      dot(burst.x+Math.cos(a)*p*46,burst.y+Math.sin(a)*p*46,4*(1-p),burst.hit?'#ffec93':'#fa8798');
     }
    }
    dot(180,290,21,'#84eaff55');
    if(ball)pearl(ball.x,ball.y,10,false);
    else if(!burst)pearl(180,290,10,false);
   }
   function tick(now){
    let elapsed=Math.min(.06,(now-(last??now))/1000);
    last=now;
    while(elapsed>0){
     const dt=Math.min(.008,elapsed);
     if(move(dt))return;
     elapsed-=dt;
    }
    draw();
    frame=requestAnimationFrame(tick);
   }
   spawn();
   update();
   frame=requestAnimationFrame(tick);
   signal.addEventListener('abort',()=>cancelAnimationFrame(frame),{once:true});
  }
 };
})();
