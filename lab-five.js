'use strict';
(()=>{
const games=window.AdventLabGames??={};
function game(id,title,icon,subtitle,names,goals,start){
 games[id]={title,icon,subtitle,levels:names.map((title,i)=>({title,goal:goals[i]})),start(host,api){
 const {level,signal,sound,finish}=api;
 const node=(tag,cls='',text='',to=host)=>{const a=document.createElement(tag);a.className=cls;a.textContent=text;to.append(a);return a};
 const button=(to,text,fn,cls='')=>{const b=node('button',cls,text,to);b.type='button';b.onclick=fn;return b};
 const wrap=node('div','five'),stats=node('div','f-stats','',wrap),stage=node('div','f-stage','',wrap),
 info=node('div','f-info','',wrap),controls=node('div','f-row','',wrap);
 let ended=false,raf;
 const end=(won,details,points=0)=>{
 if(ended||signal.aborted)return;ended=true;
 sound(won?'win':'wrong');finish({won,details,label:won?['Красиво, Машик!','Полпути позади!','Остался финал!','Машик, ты это сделала!'][level-1]:'Ещё попытка?',score:Math.max(0,points)+(won?level*500:0)})
 };
 const on=(el,event,fn)=>el.addEventListener(event,fn,{signal});
 function loop(fn){
 let then=performance.now();
 const tick=now=>{if(ended||signal.aborted)return;
 if(!document.hidden)fn(Math.min(.06,(now-then)/1000));
 then=now;raf=requestAnimationFrame(tick)};
 raf=requestAnimationFrame(tick);
 }
 start({node,button,stats,stage,info,controls,level,i:level-1,end,sound,on,loop});
 return ()=>cancelAnimationFrame(raf)
 }};
}
const cats=[[[35,32,30,36,20,3,72,78,2,14,33,18,44,53,19,17,55,63,10,26,38,57,27,42,12,9,71,68,60,6,22,74,24,0],3],[[74,23,0,50,7,35,12,32,41,79,75,8,56,62,60,66,43,65,53,16,27,51,47,44,24,67,10,18,14,54],4],[[47,43,42,4,2,52,17,18,55,9,34,6,54,37,5,53,57,67,36,71,38,69,3,0,70,8,45,46],5],[[5,17,77,72,11,34,9,45,15,32,44,52,23,53,70,36,56,73,42,13,37,4,61,65,46,24,1,10,2,28,31],5],[[38,4,70,29,43,10,15,5,44,26,36,39,54,6,25,73,7,52,61,63,11,79,9,0,45,46,78,14,37],5]],cars=[[[0,1,2,3,4,5,6,7,8,9,13,17,18,21,22,26,27,32,35,36,41,44,45,49,52,53,54,62,63,70,71,72,73,74,75,76,77,78,79,80],[19,15,25,64],15],[[0,1,2,3,4,5,6,7,8,9,11,12,17,18,25,26,27,32,33,35,36,37,39,40,44,45,50,53,54,57,61,62,63,64,69,70,71,72,73,74,75,76,77,78,79,80],[56,43,15,24],19],[[0,1,2,3,4,5,6,7,8,9,13,17,18,23,24,26,27,29,30,31,35,36,40,42,44,45,49,52,53,54,55,56,62,63,66,67,71,72,73,74,75,76,77,78,79,80],[46,32,21,68],23],[[0,1,2,3,4,5,6,7,8,9,13,17,18,26,27,28,29,32,35,36,40,43,44,45,48,49,50,52,53,54,59,60,62,63,68,71,72,73,74,75,76,77,78,79,80],[16,64,51,58],29]];
const edge=p=>p%9===0||p%9===8||p<9||p>=72;
function chase(pos,blocks){
 const queue=[pos],first={[pos]:-1};
 for(const p of queue){
 if(edge(p))return first[p];
 for(const next of [p-9,p+1,p+9,p-1])if(!(next in first)&&!blocks.includes(next)){
 first[next]=p===pos?next:first[p];queue.push(next);
 }
 }
 return -1
}
game('yard','Китти сбежал','🐾','Перекрой коту все пути из двора',['У крыльца','Лаз в заборе','Последний сугроб','Двойной побег'],
['Запри Китти за 3 хода','Успей за 4 хода','Успей за 5 ходов','Два двора подряд, по 5 ходов на каждый'],
({i,button,node,stats,stage,info,controls,end,sound})=>{
 let round=0,pos,blocks,left,trail;
 const grid=node('div','f-grid yard','',stage);
 function reset(){pos=40;trail=[];const [b,d]=cats[i+round];blocks=b.slice();left=d;draw()}
 function draw(){
 stats.textContent=(i===3?'Двор '+(round+1)+'/2':'Китти ищет выход')+'   ·   Коробок '+left;
 info.textContent='Ставь коробку на плюс. Китти шагает к ближайшему краю без диагоналей. На краю он сбежит!';
 grid.replaceChildren();
 for(let p=0;p<81;p++){
 const allowed=!blocks.includes(p)&&p!==pos&&Math.abs(p%9-pos%9)+Math.abs((p/9|0)-(pos/9|0))<=2;
 const b=button(grid,p===pos?'':blocks.includes(p)?trail.includes(p)?'📦':'🌲':allowed?'＋':edge(p)?'•':'',()=>move(p),allowed?'place':p===pos?'cat':edge(p)?'exit':'');
 if(p===pos)node('span','f-kitty','🐈',b);
 b.disabled=!allowed;b.setAttribute('aria-label','Клетка '+(p%9+1)+' × '+(1+(p/9|0)));
 }
 }
 function move(p){
 blocks.push(p);trail.push(p);left--;
 const next=chase(pos,blocks);
 if(next>=0)pos=next;
 sound('tap');draw();
 if(next<0||!edge(pos)&&chase(pos,blocks)<0){
 if(i===3&&!round){round++;sound('success');return reset()}
 return end(true,'Китти вернулся домой и уже требует ужин.',left*50)
 }
 if(edge(pos)||!left)end(false,edge(pos)?'Китти выскочил через край. Попробуй направить его к ёлкам.':'Коробки закончились. Попробуй перекрыть путь на шаг впереди.',round*200)
 }
 button(controls,'Заново',()=>{round=0;reset()});reset()
});
game('icepark','Машик за рулём','🚗','Гололёд, два пассажира и одна парковка',['Двор','Вечерний каток','Занос','Доставка домой'],
cars.map(c=>'Остановись на ①, ② и P за '+c[2]+' ходов'),
({i,button,node,stats,stage,info,controls,end,sound,on})=>{
 const [walls,route,limit]=cars[i],grid=node('div','f-grid ice','',stage);
 let pos,goal,left,history;
 const labels=['','①','②','P'];
 function draw(){
 stats.textContent='Цель  '+labels[goal]+'   ·   Осталось ходов  '+left;
 grid.replaceChildren();
 for(let p=0;p<81;p++){
 const k=route.indexOf(p);
 node('div',walls.includes(p)?'wall':pos===p?'car':k===goal?'target':k>goal?'future':'',walls.includes(p)?'':pos===p?'🚗':k>=goal?labels[k]:'',grid)
 }
 info.textContent='Машина скользит до упора. Забери Диму ①, потом Китти ② и припаркуйся. Проехать мимо не считается.'
 }
 function reset(){pos=route[0];goal=1;left=limit;history=[];draw()}
 function move(dir){
 if(walls.includes(pos+dir)){info.textContent='Тут сугроб, Машик! Ход не потрачен.';return}
 history.push([pos,goal,left]);left--;
 while(!walls.includes(pos+dir))pos+=dir;
 if(pos===route[goal]){goal++;sound('success')}else sound('tap');
 if(goal===4)return end(true,'Домой без единой царапины!',left*50);
 if(!left)return end(false,'Остановок сделано '+(goal-1)+' из 3. Ищи другой подход к сугробу.',(goal-1)*100);
 draw()
 }
 const dirs=[-1,-9,9,1];
 dirs.forEach((v,k)=>button(controls,['←','↑','↓','→'][k],()=>move(v),'arrow'));
 on(document,'keydown',e=>{const k=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].indexOf(e.key);if(k>=0){e.preventDefault();if(!e.repeat)move(dirs[k])}});
 const extra=node('div','f-row','',stage.parentNode);
 button(extra,'Отмена',()=>{if(history.length){[pos,goal,left]=history.pop();draw()}});
 button(extra,'Заново',reset);reset()
});
const bags=[
 ['AABB','ACCB','DCEE','DDDE'],
 ['AABBB','AACBD','ECCCD','EEFFD','EGGFD'],
 ['AABBCD','ABBCCD','AEECDD','FEGGHH','FJGIIH','FJJIIH'],
 ['AAABBCC','ADBBEEC','DDFGEEC','DFFGGGH','IIFJJHH','IKKJLLH','IKKJLLL']
];
// Each map is an exact tiling. The tray hides the original order and orientation.
const things=['🧦','🧸','🧤','🧣','👟','📷','🧢','👕','🪥','📚','🎧','🕶️'];
const colours=['#a83453','#246e72','#8150a0','#b75521','#3659a1','#397148','#873965','#925529','#385780','#82492e','#12787b','#6d458e'];
function turn(shape){
 const h=Math.max(...shape.map(p=>p[1]));
 return shape.map(([x,y])=>[h-y,x])
}
game('pack','Машик, мы опаздываем!','🧳','Уложи всё в чемодан без зазоров',['На выходные','На двоих','Зимний отпуск','Ручная кладь'],
['5 вещей, 8 укладок','7 вещей, 11 укладок','10 вещей, 14 укладок','12 вещей, 14 укладок'],
({i,button,node,stats,stage,info,controls,end,sound})=>{
 const map=bags[i],n=map.length,grid=node('div','f-grid bag','',stage),tray=node('div','f-tray','',stage);
 grid.style.setProperty('--n',n);
 const pieces=[...new Set(map.join(''))].map((letter,k)=>{
 let s=[];map.forEach((row,y)=>[...row].forEach((v,x)=>{if(v===letter)s.push([x,y])}));
 const x0=Math.min(...s.map(p=>p[0])),y0=Math.min(...s.map(p=>p[1]));
 s=s.map(([x,y])=>[x-x0,y-y0]);
 for(let j=0;j<(k*3+i+1)%4;j++)s=turn(s);
 return {s,colour:colours[k],k}
 }).sort((a,b)=>(a.k*7+3)%13-(b.k*7+3)%13);
 let placed,active,left;
 function reset(){placed=Array(n*n).fill(null);active=pieces[0];left=[8,11,14,14][i];draw()}
 function draw(){
 grid.replaceChildren();tray.replaceChildren();
 stats.textContent='Вещь '+things[active.k]+'   ·   '+new Set(placed.filter(Boolean)).size+'/'+pieces.length+'   ·   Укладок '+left;
 info.textContent='Выбери вещь и коснись клетки для звёздочки. Повороты бесплатны. Нажми на уложенную вещь, чтобы достать её.';
 placed.forEach((piece,p)=>{
 const b=button(grid,piece&&placed.indexOf(piece)===p?things[piece.k]:'',()=>place(p),piece?'filled':'');
 b.setAttribute('aria-label','Ячейка '+(p+1));if(piece)b.style.background=piece.colour
 });
 for(const piece of pieces){
 if(placed.includes(piece))continue;
 const b=button(tray,'',()=>{active=piece;draw()},active===piece?'picked':'');
 b.setAttribute('aria-label','Вещь '+(piece.k+1));
 node('span','f-tag',things[piece.k],b);
 const shape=node('span','f-piece','',b);
 const [ax,ay]=anchor(piece);
 for(const [x,y] of piece.s){
 const cell=node('i','',x===ax&&y===ay?'★':'',shape);
 cell.style.cssText='grid-area:'+(y+1)+'/'+(x+1)+';background:'+piece.colour
 }
 }
 }
 function anchor(piece){return piece.s.slice().sort(([x,y],[a,b])=>y-b||x-a)[0]}
 function place(p){
 if(placed[p]){active=placed[p];placed=placed.map(v=>v===active?null:v);return draw()}
 const [ax,ay]=anchor(active),cells=active.s.map(([x,y])=>[p%n+x-ax,(p/n|0)+y-ay]);
 if(cells.some(([x,y])=>x<0||x>=n||y<0||y>=n||placed[y*n+x])){
 sound('wrong');info.textContent='Не помещается. Поверни вещь или выбери другую ячейку для ★.';return
 }
 cells.forEach(([x,y])=>placed[y*n+x]=active);left--;sound('select');
 active=pieces.find(v=>!placed.includes(v));
 if(!active)return end(true,'Даже для сувениров нашёлся кармашек!',left*75);
 if(left<pieces.filter(v=>!placed.includes(v)).length)return end(false,'Не хватило укладок. Начни с самых неудобных вещей.',placed.filter(Boolean).length*4);
 draw()
 }
 button(controls,'↻ Повернуть',()=>{active.s=turn(active.s);draw()});button(controls,'Заново',reset);reset()
});
game('kiss','Укради поцелуй','💋','Целуй Димаса, пока никто не смотрит',['На диване','За шторой','Гости рядом','Без свидетелей'],
['12 секунд из 26, можно ошибиться один раз','16 секунд из 32, одна ошибка','20 секунд из 38 без ошибок','26 секунд из 46 без ошибок'],
({i,button,node,stats,stage,info,controls,end,sound,on,loop})=>{
 const target=[12,16,20,26][i],limit=[26,32,38,46][i];
 const art=node('div','f-hug','',stage),watch=node('strong','f-watch','',art),heart=node('div','f-heart','♥',art);
 const meter=node('progress','f-meter','',stage);meter.max=target;
 let red=1,held=false,playing=false,time=0,total=0,phase=0,remain=0,errors=i<2?1:0,round=0,pointer;
 const warn=[.84,.68,.55,.44][i];
 function interval(){
 const safe=[2.6,2.1,1.8,1.55][i]+Math.random()*1.25;
 red=Math.min(1.38,(safe+warn)*.48);
 remain=safe;phase=0;round++;watch.textContent='♡  Можно целовать';watch.dataset.phase='0'
 }
 function release(){held=false;art.classList.remove('hugging')}
 function caught(){
 release();sound('wrong');
 if(!errors)return end(false,'Вас заметили! Отпускай при жёлтом сигнале. Держались '+total.toFixed(1)+' с.',total*10);
 errors--;total=Math.max(0,total-1);watch.textContent='Заметили! −1 секунда'
 }
 const hold=button(controls,'Начать',()=>{if(!playing){playing=true;interval();hold.textContent='Держи для поцелуя';sound('start')}},'hold');
 info.textContent='Зажми кнопку в зелёные моменты. Жёлтый сигнал — отпускай! Если держать на красный, вас заметят.';
 on(hold,'pointerdown',e=>{if(!playing||pointer!=null)return;
 pointer=e.pointerId;hold.setPointerCapture(pointer);
 if(phase===2)return caught();
 held=true;art.classList.add('hugging')});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])on(hold,type,e=>{if(e.pointerId===pointer){pointer=null;release()}});
 on(document,'visibilitychange',()=>{release();pointer=null});
 on(hold,'contextmenu',e=>e.preventDefault());
 function paint(){
 meter.value=total;stats.textContent=total.toFixed(1)+' / '+target+' с   ·   ⏱ '+Math.ceil(limit-time)+'   ·   Ошибок можно '+errors
 }
 paint();watch.textContent='Китти пока спит';
 loop(dt=>{
 if(!playing)return;
 time+=dt;remain-=dt;
 if(held&&phase!==2)total+=dt;
 if(total>=target)return end(true,'Китти так ничего и не заметил.',(limit-time)*20);
 if(time>=limit)return end(false,'Набрано '+total.toFixed(1)+' с. Старайся начинать сразу после красного.',total*10);
 if(remain<=0){
 if(!phase){phase=1;remain=warn;watch.textContent=round%2?'!  Китти проснулся':'!  Кто-то идёт';sound(490)}
 else if(phase===1){phase=2;remain=red;watch.textContent='⛔  Смотрят!';if(held)caught()}
 else interval();
 watch.dataset.phase=phase;
 }
 paint()
 })
});
game('claw','Хватайка','🧸','Поймай игрушку и удержи её на весу',['Плюшевый ряд','Двойной заказ','Качели','Золотая витрина'],
['2 игрушки за 5 попыток','3 игрушки за 6 попыток','4 игрушки за 7 попыток','5 игрушек за 7 попыток'],
({i,button,node,stats,stage,info,controls,end,sound,loop})=>{
 const toys=['🐻','🐼','🦊','🐰','🐨','🐸'],need=2+i;
 let lives=[5,6,7,7][i],score=0,mode='aim',time=0,t=0,x=0,power=0,hit=false,reason='',aim=0;
 const canvas=node('canvas','f-claw','',stage);canvas.width=960;canvas.height=600;
 const c=canvas.getContext('2d');c.scale(2,2);
 const order=toys.map((_,k)=>k);
 for(let k=5;k;k--){const a=Math.floor(Math.random()*(k+1));[order[k],order[a]]=[order[a],order[k]]}
 const width=[.42,.34,.29,.24][i],speed=[133,166,193,215][i];
 const offset=()=>[0,8,16,23][i]*Math.sin(3.2*time);
 const centre=()=>45+78*order[score];
 const mid=()=>.31+.095*order[score];
 function update(){
 stats.textContent='Достань '+toys[order[score]]+'   ·   '+score+'/'+need+'   ·   Попыток '+lives;
 action.textContent=mode==='aim'?'Опустить клешню':mode==='grip'?'Сжать!':'Поднимаем…';
 action.disabled=mode==='lift';
 info.textContent=mode==='aim'?(reason||'Совмести пунктир с золотым кольцом. Затем сожми клешню, когда метка войдёт в зелёную зону.'):mode==='grip'?'Нажми «Сжать!» в зелёной зоне. Есть один проход.':hit?'Держись, малыш!':reason
 }
 function lift(success,text){
 mode='lift';hit=success;reason=text;t=0;lives--;sound(hit?'catch':'wrong');update()
 }
 const action=button(controls,'',()=>{
 if(mode==='aim'){
 aim=x+offset();t=0;mode='grip';power=0;sound('click');update()
 }else if(mode==='grip'){
 if(Math.abs(aim-centre())>[29,24,21,18][i])lift(false,aim<centre()?'Левее цели. Следи за пунктиром.':'Правее цели. Следи за пунктиром.');
 else if(Math.abs(power-mid())>width/2)lift(false,power<mid()?'Слишком рано сжала!':'Чуть раньше, Машик!');
 else lift(true,'')
 }
 },'hold');
 function rect(x,y,w,h,r,fill){c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 function draw(){
 const grad=c.createLinearGradient(0,0,0,300);grad.addColorStop(0,'#231d46');grad.addColorStop(1,'#774669');
 c.fillStyle=grad;c.fillRect(0,0,480,300);
 for(let k=0;k<15;k++){rect(12+k*32,7,6,6,3,k%2?'#ffcd81':'#ff8297')}
 for(let k=0;k<30;k++){c.fillStyle='#ffedcd55';c.fillRect(k*137%470,45+k*33%145,2,2)}
 rect(17,21,446,7,4,'#c6acce');rect(0,238,480,62,0,'#321f45');
 const down=mode==='aim'?0:mode==='grip'?Math.min(1,t/.35):Math.max(0,1-t/.76);
 const cx=mode==='aim'?x+offset():aim,y=64+down*119;
 c.lineWidth=2;c.strokeStyle='#fff0bb';c.setLineDash([4,5]);c.beginPath();c.moveTo(cx,y);c.lineTo(cx,228);c.stroke();c.setLineDash([]);
 for(let k=0;k<6;k++){
 if(order.slice(0,score).includes(k))continue;
 const tx=45+k*78,ty=k===order[score]&&hit&&mode==='lift'?y+25:208;
 if(k===order[score]){c.strokeStyle='#ffda78';c.lineWidth=3;c.beginPath();c.arc(tx,ty,30,0,7);c.stroke()}
 c.font='39px "Apple Color Emoji","Segoe UI Emoji",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(toys[k],tx,ty)
 }
 c.strokeStyle='#ffdfb4';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(x,25);c.lineTo(cx,y);c.stroke();
 for(const sign of [-1,1]){
 const gap=mode==='lift'?13:27;c.beginPath();c.moveTo(cx,y);c.lineTo(cx+sign*gap,y+16);c.lineTo(cx+sign*(gap-5),y+31);c.stroke()
 }
 rect(x-17,17,34,16,6,'#ed818a');rect(cx-11,y-6,22,12,6,'#ffb25d');
 rect(30,261,420,15,7,'#996482');rect(30+420*(mid()-width/2),261,420*width,15,6,'#6fedbc');
 if(mode==='grip')rect(27+420*power,255,6,27,3,'#fff6db')
 }
 update();x=30;draw();
 loop(dt=>{
 t+=dt;
 if(mode==='aim'){time+=dt;x=30+420-Math.abs(time*speed%840-420)}
 else if(mode==='grip'){power=Math.max(0,(t-.36)/[1.66,1.42,1.23,1.12][i]);if(power>=1)lift(false,'Не успела сжать. Попробуй на следующем проходе.')}
 else if(t>.94){
 if(hit)score++;
 if(score===need)return end(true,'Все игрушки едут с тобой!',lives*80);
 if(!lives)return end(false,'У тебя '+score+' из '+need+'. '+reason,score*80);
 mode='aim';hit=false;update()
 }
 draw()
 })
});
})();
