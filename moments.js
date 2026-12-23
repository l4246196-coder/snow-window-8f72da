'use strict';
const awards={
 duet:["ПОПИ ПОПИ ПО ПОПИ ПО",'Найди на стене нас двоих.'],
 paws:['Усы на пределе','У Китти есть лимит на поглаживания.'],
 quarrel:['Кто кого больше?','Дай нам высказаться по очереди.'],
 rare:['Один шанс из пятидесяти','Иногда мы говорим что-то необычное.'],
 combo:['Сладкая очередь','Одолей двух гостей за 2,6 секунды.'],
 rescue:['Девять жизней','Позволь Китти спасти дорожку.'],
 boss:['А обложку покажешь?','Останови Артёма.'],
 run:['Звёздная дорожка','Собери 6 звёзд подряд.'],
 win:['Шапка-невидимка','Оторвись от погони.']
};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function award(id){
 const list=state.badges??=[];
 if(list.includes(id))return;
 list.push(id);save();
 const badge=document.createElement('div');badge.className='ribbon';badge.setAttribute('role','status');
 badge.textContent='★ '+awards[id][0];(modal.open?modal:document.body).append(badge);
 setTimeout(()=>badge.remove(),2450);
}
function trophies(){
 show('<h2 id="heading">Малышковские достижения</h2><p>Открыто '+(state.badges?.length||0)+' из '+Object.keys(awards).length+'</p>');
 for(const [id,[title,hint]] of Object.entries(awards)){
  const got=state.badges?.includes(id);
  box.insertAdjacentHTML('beforeend','<div class="prize '+(got?'gold':'')+'"><b>'+(got?'★ '+title:'✧  ???')+'</b><small>'+hint+'</small></div>')
 }
 action('К окошкам',()=>$('#collection').click(),'soft')
}
// Private local slots, separate from the save data and the preview mode.
function memoryFile(i,file){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('malysh-local-album',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('pictures');
  req.onerror=()=>reject(req.error);
  req.onsuccess=()=>{
   const db=req.result,tx=db.transaction('pictures',file===undefined?'readonly':'readwrite'),s=tx.objectStore('pictures');
   const op=file===undefined?s.get(i):file===null?s.delete(i):s.put(file,i);
   tx.oncomplete=()=>{db.close();resolve(op.result)};
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
function memories(){
 show('<h2 id="heading">Только мы</h2><div class="pictures"></div><small>Снимки хранятся только в этом браузере на этом устройстве.</small>');
 const urls=new Set();let live=true;
 const drop=url=>{if(url&&urls.delete(url))URL.revokeObjectURL(url)};
 cleanup=()=>{live=false;urls.forEach(drop)};
 for(let i=1;i<=3;i++){
  const slot=document.createElement('article');$('.pictures').append(slot);
  const input=document.createElement('input');input.type='file';input.accept='image/*';input.hidden=true;slot.append(input);
  const label='＋ Снимок '+i;
  const pic=action(label,()=>input.click(),'photo',slot);
  const note=document.createElement('small');note.setAttribute('role','status');
  let seq=0,displayURL='';
  const active=n=>live&&slot.isConnected&&n===seq;
  function showPhoto(data){
   const old=displayURL;displayURL='';
   if(data){
    const img=new Image();img.alt='Снимок '+i;displayURL=URL.createObjectURL(data);urls.add(displayURL);img.src=displayURL;
    pic.replaceChildren(img);
   }else pic.textContent=label;
   drop(old);remove.hidden=!data;
  }
  function busy(value){pic.disabled=value;remove.disabled=value;input.disabled=value}
  const remove=action('Убрать',async()=>{
   if(!confirm('Убрать фото из альбома?'))return;
   const n=++seq;busy(true);
   try{await memoryFile(i,null);if(active(n)){showPhoto(null);note.textContent='Снимок убран.'}}
   catch{if(active(n))note.textContent='Не удалось удалить снимок.'}
   finally{if(active(n))busy(false)}
  },'erase',slot);remove.hidden=true;slot.append(note);
  async function load(file){
   const n=++seq;
   if(file){busy(true);note.textContent='Проверяю снимок…'}
   try{
    if(file){
     const probe=new Image(),src=URL.createObjectURL(file);
     try{probe.src=src;await probe.decode()}finally{URL.revokeObjectURL(src)}
     if(!active(n))return;
     await memoryFile(i,file);
    }
    const data=file||await memoryFile(i);
    if(active(n)){showPhoto(data);note.textContent=file?'Снимок сохранён.':''}
   }catch{if(active(n))note.textContent=file?'Не удалось сохранить снимок. Попробуй другое изображение.':'Фото недоступно. Можно выбрать другое.'}
   finally{if(file&&active(n))busy(false)}
  }
  input.onchange=()=>{const file=input.files[0];input.value='';if(file)load(file)};load()
 }
 action('В комнату',closeModal,'soft')
}
const room=$('#room');
room.insertAdjacentHTML('afterbegin','<canvas id="living" aria-hidden="true" width="1536" height="1024"></canvas><button class="hot" id="secret" aria-label="Сердечко на стене"></button>');
const art=$('#living').getContext('2d');
$('#secret').onclick=memories;
let lastTap=-5000,previous='',alternating=0,pets=0,fury=-5,expression='',untilFace=0,dialogue=[];
function react(who,index=0){
 const now=performance.now(),fast=now-lastTap<2100;
 pets=who==='kitty'?(fast?pets+1:1):0;
 alternating=pets?0:fast&&previous!==who&&previous!=='kitty'?alternating+1:1;
 if(pets&&now/1000-tapTime>.85)tapTime=now/1000;
 lastTap=now;previous=who;
 expression=who+index;untilFace=now+1650;
 dialogue.forEach(clearTimeout);dialogue=[];
 function say(text){$('#speech').textContent=text;$('#speech').hidden=false}
 if(pets>=5){
  pets=0;fury=now/1000;award('paws');say('МЯУ! Теперь моя очередь!');sfx('claw')
 }else if(alternating>=4){
  alternating=0;stopLobbyVoice();award('quarrel');
  const lines=['Маша · Я тебя больше люблю!','Дима · Вообще-то я!','Маша · А я на одну чебупиццу больше!','Дима · Ладно, это аргумент ♥'];
  lines.forEach((line,i)=>dialogue.push(setTimeout(()=>{say(line);expression=i%2?'dima1':'masha1';untilFace=performance.now()+1550},i*1700)));
  dialogue.push(setTimeout(stopLobbyVoice,7000))
 }else if(!pets&&Math.random()<.02){
  award('rare');say(who==='masha'?'Ты мой любимый человек. Даже когда съел последний пончик.':'Маш, я бы и гору в селе ради тебя нашёл.')
 }
}
const kittyPlate=new Image();
kittyPlate.src='assets/kitty-room.png';
const kittyArea=new Path2D('M563 693H652L655 754L683 792L738 797L779 739L850 735L847 854L885 921L904 973H564Z');
const tailFront=new Path2D('M570 650H675V810Q613 791 585 871L565 898H525V650Z');
let tapTime=-10;
function playKitty(c,t){
 if(!kittyPlate.naturalWidth)return;
 const ink='#48251a',age=t-fury,angry=age>=0&&age<2&&t>0;
 // Fixed strand positions keep the tabby markings stable through the swing.
 function fur(point,count,radius){
  c.save();c.lineWidth=1.35;
  for(let i=1;i<count;i++){
   const v=i/count,[x,y]=point(v),[px,py]=point(v-.035);
   const a=Math.atan2(y-py,x-px),s=Math.sin(i*42.73),d=radius*s;
   const nx=Math.sin(a)*d,ny=-Math.cos(a)*d;
   c.strokeStyle=s<-.6?'#321c1980':i%3?'#462a1c54':'#fff0c990';
   c.beginPath();c.moveTo(px+nx*.8,py+ny*.8);c.lineTo(x+nx,y+ny);c.stroke()
  }
  c.restore()
 }
 const cycle=angry?age%.64:t-tapTime<2.1&&t>=tapTime?t-tapTime:t%4.6;
 const u=angry?cycle*1.98:cycle;
 const ease=v=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,v)));
 function oval(x,y,w,h,fill,edge=0){
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
  if(edge){c.strokeStyle=ink;c.lineWidth=edge;c.stroke()}
 }
 function stroke(path,col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke(path)}
 function shade(x,y,r,colors){
  const g=c.createRadialGradient(x,y,1,x,y,r);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
 }
 c.save();c.clip(kittyArea);c.drawImage(kittyPlate,520,650,400,340,520,650,400,340);c.restore();
 // Anchor the tail behind the haunch. The curve lags progressively toward the tip.
 c.save();c.clip(tailFront);
 const wave=Math.sin(t*2.35)+(angry?.3*Math.sin(age*15):0);
 const tip=618+32*wave,ty=721+10*Math.sin(t*4.7);
 const tail=new Path2D();tail.moveTo(615,880);
 tail.bezierCurveTo(580,835,548+19*Math.sin(t*2.35+.65),ty+7,tip,ty);
 stroke(tail,ink,43);stroke(tail,'#98765b',39);
 c.save();c.translate(-3,-2);stroke(tail,'#d2ad83',31);
 c.setLineDash([17,19]);c.lineCap='butt';stroke(tail,'#614330',34);
 c.restore();
 oval(tip,ty,19,19,shade(tip-7,ty-7,27,['#93735a','#543b2c','#38241e']));
 fur(v=>{
  const a=1-v;
  return [615*a**3+3*580*a*a*v+3*(548+19*Math.sin(t*2.35+.65))*a*v*v+tip*v**3,
          880*a**3+3*835*a*a*v+3*(ty+7)*a*v*v+ty*v**3]
 },420,20);
 c.restore();
 // Contact is at .42 s. The ball rolls away then swings back under the paw.
 const travel=ease((u-.42)/.26)-ease((u-.68)/.62),bx=817+27*travel,by=920;
 oval(bx,954,44,7,'#63221166');
 c.save();c.translate(bx,by);c.rotate(-.27+travel*.78);
 oval(0,-45,5,6,'#ffe8a6',2);
 c.fillStyle='#ffbc48';c.fillRect(-9,-42,18,12);c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(-9,-42,18,12);
 oval(0,0,36,36,shade(-12,-16,52,['#ffab60','#f64423','#8b0d1b']),3);
 for(let i=0;i<6;i++){
  c.rotate(Math.PI/3);stroke(new Path2D('M0 0V-21M-6 -15L0 -10L6 -15'),'#ffefcc',2.4)
 }
 c.restore();oval(bx-19,by-19,5,4,'#fff5ce');
 // Shoulder, elbow and toes follow separate arcs. Paint the toes last.
 const lift=ease(u/.26)-ease((u-.26)/.17),reach=ease((u-.25)/.29)-ease((u-.68)/.48);
 const x=797+5*lift+48*reach,y=857-14*lift+34*reach+5*Math.sin(Math.PI*reach);
 const arm=new Path2D();arm.moveTo(746,879);arm.quadraticCurveTo(766+13*reach,893-11*lift,x,y);
 stroke(arm,ink,33);stroke(arm,'#b68b65',28);
 c.save();c.translate(0,-3);stroke(arm,'#ebc69b',22);c.setLineDash([7,13]);c.lineCap='butt';stroke(arm,'#76513e',23);c.restore();
 oval(744,879,19,18,shade(744,879,18,['#ffdeb4','#f4c996dd','#f4c99600']));
 fur(v=>[746*(1-v)**2+2*(766+13*reach)*v*(1-v)+x*v*v,
         879*(1-v)**2+2*(893-11*lift)*v*(1-v)+y*v*v],185,15);
 c.save();c.translate(x,y);c.rotate(-.45+.89*reach);
 oval(0,0,21,16,shade(2,-7,26,['#ffe8bb','#e7c194','#986744']),2.8);
 for(const a of [-7,1]){const toe=new Path2D();toe.moveTo(19,a);toe.quadraticCurveTo(14,a-3,10,a);stroke(toe,'#6a432d',1.8)}
 c.restore();
}

let lastStillRoom='';
function roomArt(){
 if(modal.open||document.hidden)return;
 const now=performance.now(),calm=reduced.matches||document.documentElement?.dataset?.releaseRoomMotion==='still',t=calm?0:now/1000,c=art;
 const active=now<untilFace?expression:'';
 if(calm){
  // A static canvas needn't paint hundreds of fur strokes 30 times a second.
  // Repaint when a reaction, loaded picture, or earned gift changes.
  const signature=JSON.stringify([active,kittyPlate.naturalWidth,state.keys,state.opened]);
  if(signature===lastStillRoom)return;
  lastStillRoom=signature;
 }else lastStillRoom='';
 c.clearRect(0,0,1536,1024);c.save();c.lineCap='round';c.lineJoin='round';
 function oval(x,y,w,h,color,angle=0){c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fillStyle=color;c.fill()}
 function line(d,color,width){c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d))}
 // Faces are part of the room illustration. Keep reactions outside their contours.
 const ink='#49241e';
 if(active){c.font='bold 43px Pangolin';c.fillStyle='#dd4039';c.fillText(active==='masha3'?'?!':'♥',active.startsWith('dima')?946:active==='kitty0'?803:327,active==='kitty0'?744:435+6*Math.sin(t*5))}
 playKitty(c,t);
 const car=(t%17-8)/4;
 if(car>0&&car<1){
  const x=570+360*car;c.save();c.clip(new Path2D('M619 342H698V368H619ZM719 342H809V368H719Z'));
  oval(x,358,22,7,'#723b47');oval(x,353,13,7,'#824d56');oval(x+19,356,4,3,'#fff5b0');oval(x-13,364,4,4,ink);oval(x+12,364,4,4,ink);c.restore()
 }
 const colors=['#d84541','#398478','#c65479','#768aca'];
 for(const day of new Set([...state.keys,...state.opened])){
  const n=day-24,x=1335+46*(n%4),y=723-46*Math.floor(n/4);
  c.fillStyle=colors[n%4];c.fillRect(x,y,42,40);c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(x,y,42,40);
  c.fillStyle='#ffdc7f';c.fillRect(x+17,y,8,40);c.fillRect(x,y+7,42,6);
  for(const s of [-1,1])oval(x+21+8*s,y-4,10,5,'#ffd472',s*-.45)
 }
 c.restore()
}
setInterval(roomArt,33);roomArt();

// A small articulated scene on the result card.
function celebration(won){
 const cv=document.createElement('canvas');cv.width=660;cv.height=332;cv.className='curtain';
 $('.big').replaceWith(cv);const c=cv.getContext('2d'),start=performance.now();
 function frame(now){
  if(!cv.isConnected)return;
  const t=reduced.matches?3:Math.min(3,(now-start)/1000);
  const ease=x=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,x)));
  const run=ease(t/1.1),lift=won?ease((t-1.25)/.55):0,step=Math.sin(23*t)*(1-run);
  const ink='#502922',cream='#ffdfb6',red='#d34645';
  c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,330,166);c.lineCap='round';
  function disk(x,y,w,h,color,stroke=true){
   c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill();if(stroke){c.lineWidth=2;c.strokeStyle=ink;c.stroke()}
  }
  function limb(x,y,a,b,color,width=11){
   c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=ink;c.lineWidth=width+4;c.stroke();c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function actor(girl,x,y){
   c.save();c.translate(x,y);if(!girl)c.scale(-1,1);
   const fabric=girl?'#ffe4be':'#ffefd2',hair=girl?'#a57a51':'#18151b';
   if(girl)disk(-9,-12,28,40,hair);
   for(const s of [-1,1]){
    const stride=girl?-lift*23:step*19*s;
    limb(8*s,18,8*s+stride,44-(girl?lift*9:Math.max(0,-stride*.5)),girl?fabric:'#735143',14)
   }
   disk(0,2,20,26,fabric);
   if(girl){c.fillStyle=red;c.font='14px Pangolin';c.fillText('♥',-9,11)}
   else limb(-13,6,13,6,'#906248',3);
   c.save();c.translate(0,-31+(won?0:6*ease(t)));c.rotate(won?lift*.15:.22*ease(t));
   disk(0,0,30,29,'#ffc399');
   disk(-6,-18,27,13,hair);disk(-22,-7,11,22,hair);
   for(const s of [-1,1]){
    const a=9+s*11;
    disk(a,7,5,3,'#f28a78',false);
    c.beginPath();c.moveTo(a-4,2);c.quadraticCurveTo(a,won?-6:6,a+4,2);c.stroke()
   }
   c.beginPath();c.moveTo(6,11);c.quadraticCurveTo(10,won?17:6,14,11);c.stroke();c.restore();
   limb(-10,-5,won?(-18+52*run):-14,won?(13-22*run+(girl?12:-22)*lift):-19,fabric);
   c.restore()
  }
  disk(165,148,85,7,'#c773423b',false);
  if(won)actor(false,305-115*run,101-5*Math.abs(step)+7*Math.sin(Math.PI*lift));
  actor(true,won?126+10*lift:165,101-36*lift);
  if(won&&lift){
   limb(202,98,148,85,cream,12);
   c.fillStyle=red;c.font='bold 22px Pangolin';
   for(let i=0;i<5;i++){const u=(t-1.25+i*.27)%1.25;c.globalAlpha=lift*(1-u/1.25);c.fillText('♥',155+Math.sin(i*4)*(48+26*u),63-u*48)}
   c.globalAlpha=1
  }else if(!won){c.fillStyle='#6eb5da';disk(185,75+26*ease(t),3,5,'#6eb5da',false)}
  if(t<3)requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
function snackReaction(c,id,m,t,size){
 const age=t-m.splat,shout=t-m.strike;
 c.save();c.scale(size/100,size/100);
 if(id===5&&m.kind==='shout'&&shout<.68){
  c.globalAlpha*=Math.sin(Math.PI*shout/.68)*.58;c.fillStyle='#ff4131';
  c.beginPath();c.ellipse(-4,-20,19,15,0,0,7);c.fill()
 }
 if(age<1.32){
  c.globalAlpha*=Math.min(1,(1.32-age)*3);
  const color=['#753821','#ff9331','#f5a347','#fff6e2','#f47390'][m.snack];
  for(let i=0;i<9;i++){
   const k=Math.min(1,age*4),x=-14+Math.cos(i*7)*k*(i+4),y=-10+Math.sin(i*7)*k*9+age*(i%3)*3;
   c.fillStyle=color;c.beginPath();c.arc(x,y,m.snack===3?4.7:1.6+i%3,0,7);c.fill()
  }
  if(id===4&&m.snack===3){
   c.strokeStyle='#e53427';c.lineWidth=3;c.beginPath();
   for(let j=0;j<4;j++){const a=j*Math.PI/2;c.moveTo(20+3*Math.cos(a),-40+3*Math.sin(a));c.lineTo(20+9*Math.cos(a+.48),-40+9*Math.sin(a+.48))}
   c.stroke()
  }
 }
 c.restore()
}

