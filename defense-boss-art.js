'use strict';
// A separate little paper theatre for day 24. No network, timers or RNG:
// every motion is a function of battle time, so pausing also pauses the art.
globalThis.DimaArt=(()=>{
 const pi=Math.PI,tau=2*pi,{sin,cos,abs,min,max}=Math;
 const ink='#30223e',milk='#fff8e1',skin='#ffce9c',gold='#ffd263';
 const unit=n=>min(1,max(0,Number(n)||0)), paths=new Map();
 function path(d){
  let p=paths.get(d);
  if(!p){p=new Path2D(d);paths.set(d,p)}
  return p
 }
 function shape(c,d,fill,edge=ink,w=2){
  const p=path(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(edge&&w){c.lineWidth=w;c.strokeStyle=edge;c.stroke(p)}
 }
 function oval(c,x,y,u,v,col,edge='',w=2){
  c.beginPath();c.ellipse(x,y,u,v,0,0,tau);
  if(col){c.fillStyle=col;c.fill()}
  if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
 }
 function curve(c,x,y,m,n,a,b,col,w){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(m,n,a,b);
  c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 function limb(c,x,y,m,n,a,b,col,w){
  curve(c,x,y,m,n,a,b,ink,w+3.4);curve(c,x,y,m,n,a,b,col,w)
 }
 function spot(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  oval(c,x,y,r,r,g)
 }
 function star(c,x,y,size,color,ang=0){
  if(size<=0)return;
  c.save();c.translate(x,y);c.rotate(ang);c.scale(size,size);
  shape(c,'M0 -1Q.1 -.13 .8 0Q.12 .08 0 1Q-.09 .11 -.8 0Q-.11 -.13 0 -1Z',color,null);c.restore()
 }
 function ring(c,x,y,r,col,angle,bits=8){
  c.save();c.translate(x,y);c.rotate(angle);
  for(let i=0;i<bits;i++){
   c.beginPath();c.arc(0,0,r,0,tau/bits*.76);
   c.lineWidth=1.5;c.strokeStyle=col;c.stroke();c.rotate(tau/bits)
  }
  c.restore()
 }
 function begin(c,x,y,size){
  c.save();c.translate(x,y);c.scale(size/100,size/100);c.lineJoin=c.lineCap='round'
 }
 // Isolate only the original angry face, not the sweater, fists or emoji.
 // Keep the unmodified illustration for Dima and ink a separate spectral copy.
 let heads=null;
 function headTiles(){
  if(heads)return heads;
  if(typeof heroes==='undefined'||!heroes.naturalWidth)return null;
  heads=[0,1].map(shadow=>{
   const tile=document.createElement('canvas');tile.width=338;tile.height=266;
   const g=tile.getContext('2d');g.translate(-53,-3);
   g.clip(path('M52 5H332L343 69L373 119L383 154L368 196L347 220Q347 234 324 247Q300 269 247 258L211 246L184 232L145 226L90 214L55 162Z'));
   g.drawImage(dimaShade(heroes,'heroes'),heroes.naturalWidth/3,heroes.naturalHeight/2,heroes.naturalWidth/3,heroes.naturalHeight/2,0,0,512,512);
   if(shadow){
    g.globalCompositeOperation='source-atop';g.fillStyle='#3c2973aa';g.fillRect(50,0,352,275);
    shape(g,'M198 185L252 195Q217 222 198 185ZM294 191L326 172Q326 210 294 207Z','#b5ffff',null);
   }
   return tile
  });
  return heads
 }
 function dimaHead(c,clone,bob,tilt,accent){
  c.save();c.translate(-1,-18+bob);c.rotate(tilt);
  const h=headTiles();
  if(h){c.scale(-1,1);c.drawImage(h[+clone],-34,-27,68,54)}
  else{
   oval(c,0,1,25,22,clone?'#6452ac':skin,ink);
   shape(c,'M-24 8Q-44 -20 -10 -23Q20 -34 26 -20Q36 -10 23 7Q16 -3 13 -15L5 -6L7 -17Q-5 -6 -21 -7Z',clone?'#382554':'#6d3834');
   for(const s of [-1,1])oval(c,10*s-4,4,3.8,5.6,clone?accent:ink);
   shape(c,'M-10 14Q-7 9 2 14',null,ink,1.8)
  }
  c.restore()
 }
 const colors=[
  null,
  {a:'#f05b78',b:'#ff9872',c:'#ffdabb',dark:'#921c48',cloak:'#35243e'},
  {a:'#83c7fa',b:'#a0c9ff',c:'#e9faff',dark:'#4d568b',cloak:'#294566'},
  {a:'#bb89fb',b:'#9266d7',c:'#f0c5ff',dark:'#5a379d',cloak:'#27203e'}
 ];
 function throne(c,t,p,open){
  oval(c,0,43,44,10,'#13234c4f');
  shape(c,'M-44 37L-30 30H30L44 37L34 47L0 53L-34 47Z',p.cloak,'#271b43',2.4);
  shape(c,'M-43 37L-25 43L0 46L25 43L43 37L33 44L0 50L-33 44Z',p.a,null);
  oval(c,0,36,43,8,p.dark,p.b,1.6);oval(c,0,36,35,5,'#473364',p.c,1.1);
  c.save();c.translate(0,36);c.scale(1,.17);ring(c,0,0,32,p.a,t*1.6,10);c.restore();
  for(let i=-1;i<2;i++)star(c,i*19,i?45:48,3.7,open?'#ffedef':p.c)
 }
  function boot(c,x,y,shade,trim,turn=0){
  c.save();c.translate(x,y);c.rotate(turn);
  shape(c,'M-6 -5L5 -6L8 4Q6 8 -9 7Q-15 6 -11 1L-6 0Z',shade,ink,1.9);
  shape(c,'M-11 4Q-4 5 7 3L6 6Q-4 8 -11 6Z',trim,null);c.restore()
 }
 function palm(c,x,y){
  c.save();c.translate(x,y);c.rotate(-.08);
  shape(c,'M6 4Q-2 8 -7 2L-10 -3Q-10 -6 -6 -4L-3 -1Q-1 0 -2 -5Q0 -7 3 -3L7 1Z',skin,ink,1.55);
  curve(c,-9,-2,-4,4,0,2,'#b65549',.9);
  c.restore()
 }

 // One silhouette and movement grammar per form. Hands are drawn as
 // articulated shapes with the same forearm pivot, not detached stickers.
 function clawPose(c,t,p,kick,hit){
  const swing=.12*sin(t*4.1)+kick*.31;
  c.save();c.translate(1,-2);c.scale(.79,.81);
  for(const [angle,stretch] of [[-.67,1],[-.23,.9],[.7,1.08],[1.28,.91]]){
   c.save();c.rotate(angle+swing*(angle<0?-1:1));c.scale(1,stretch);
   shape(c,'M-2 26Q19 22 17 4Q13 -16 29 -26Q40 -34 39 -45Q47 -33 32 -21Q28 -15 32 1Q36 24 13 31Z','#942b61','#2c1833',2.4);
   shape(c,'M10 28Q31 20 24 6Q16 -16 33 -28L39 -36Q35 -25 28 -21Q24 -10 26 1Q29 20 18 27Z','#ef486b',null);
   shape(c,'M24 -15Q27 -22 33 -27',null,'#ffe5be',1.45);
   c.restore()
  }
  c.restore();
  const push=kick*7-hit*2,slide=hit*5,low=sin(t*3)*1.6+hit*2;
  c.save();c.translate(slide-push,10+low);
  // Deep asymmetric stance. The front foot extends on the attack.
  limb(c,-11,11,-19,8,-28,20,'#3f2a47',13);
  boot(c,-29,22,'#251d34','#ffc6a5',.01);
  limb(c,6,12,24,10,19,21,'#49233e',14);
  boot(c,19,23,'#251d34','#ffc6a5',-.11);
  shape(c,'M-17 -12Q-2 -18 13 -7Q22 4 14 17L-8 15L-19 9Z','#392236');
  shape(c,'M-15 -8Q-4 -1 9 -3L13 5L-7 12L-17 5Z','#ac325c','#362138',1.35);
  shape(c,'M-8 7L7 1L12 3L-6 10Z','#ffba7b',null);
  limb(c,4,-5,19,0,14,9,'#43283b',10);
  oval(c,13,9,5.8,4.7,skin,ink,1.6);
  limb(c,-10,-6,-16,3,-23-7*kick,8-5*kick,'#512942',11.5);
  palm(c,-25-7*kick,9-5*kick);
  c.save();c.translate(-11,-2);c.rotate(-.11-.08*kick+.11*hit);c.scale(.79,.79);dimaHead(c,false,1,0,p.a);
  shape(c,'M-27 3Q-15 9 -3 8L6 1L11 7Q5 20 -10 19Q-23 17 -27 8Z','#322237','#25192a',1.75);
  shape(c,'M-23 11Q-19 16 -12 16Q-2 16 4 10Q-4 14 -11 12Z','#ffd4b8',null);c.restore();
  c.restore()
 }
 function calmPose(c,t,p,power,hit,kind){
  const sx=sin(t*2.7),pull=unit(power),rise=2.2*pull+.9*sx;
  // Upright, long, tower-like coat. Only the raised hands, collar and hem breathe.
  for(const s of [-1,1]){
   limb(c,s*7,18,s*11,25,s*11,32,'#252849',10);
   boot(c,s*11,33,'#161b35','#9fd9f5',s*.06)
  }
  c.save();c.translate(1+hit*4,-rise);
  shape(c,'M-12 -6Q-23 -1 -26 11L-28 33L-14 35L0 29L15 34L29 32L24 15L21 1L13 -5Z','#26294b','#20203b',2.3);
  shape(c,'M-21 7L-19 22L-22 33L-12 33L-4 30L-8 12Z','#3e497c',null);
  shape(c,'M21 7L23 24L27 32L19 33L8 27L8 12Z','#4a4678',null);
  shape(c,'M-8 13L-3 29L1 30L-2 12ZM9 13L4 29L8 29L13 11Z','#799ec7',null);
  limb(c,12,1,30,7,23,17,'#414670',12.5);
  oval(c,23,17,5.6,4.5,skin,ink,1.65);
  c.save();c.translate(0,-6+sx*.7);c.scale(.91,.91);
  dimaHead(c,false,0,.03+.035*hit,p.a);c.restore();
  shape(c,'M-22 -8L-11 -5L-2 -3L10 -5L19 -11L21 5L14 12L-1 13L-17 9Z','#242946','#1c1935',2);
  shape(c,'M-17 4L-14 10L0 14L18 9L18 6L1 9Z','#3f5886',null);
  // The two upright fingers sit beside the nose and below the visible eyes.
  const x=-21-(kind==='vortex'?5*pull:0),y=-6-2.4*pull;
  limb(c,-14,8,-26,20,x,y+7,'#474e7a',11.5);
  c.save();c.translate(x,y);c.rotate(-.18+sx*.07-.26*pull);
  shape(c,'M-6 8Q-9 4 -8 -1L-7 -4L-4 -2L-4 -13Q-4 -16 -2.4 -16.3Q-.3 -17 0 -13.1L.3 -5L1.7 -13.1Q2.2 -15.5 4 -14.8Q5.5 -14.8 5.2 -12L4.6 -2L7 0L6 7L2 10Z',skin,ink,1.65);
  shape(c,'M-4 4L0 6L3 5L5 2L5 6L2 9L-3 9Z','#df8d92',null);
  c.restore();
  if(pull>.13){
   const elx=x-8,ely=y-14,r=5+pull*8;
   if(kind==='vortex'){
    for(let i=0;i<3;i++){
     c.save();c.translate(elx,ely);c.rotate((i*.67+t)*3);shape(c,'M-16 0Q-10 -10 1 -11Q11 -11 14 -3Q5 -10 -4 -6Q-10 -3 -12 2Z',p.a,null);c.restore()
    }
   }else{oval(c,elx,ely,r,p.a+'99',p.c,1.6);star(c,elx,ely,r*1.1,p.c,t)}
  }
  c.restore()
 }
 function ritualHand(c,x,y,angle,p,s,which,kick){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(s,1);
  shape(c,which===1
   ?'M-4 7L-7 4L-10 -1Q-10 -4 -7 -3L-4 -1L-5 -7Q-5 -10 -2 -8L0 -5L2 -8Q4 -9 5 -5L6 1Q11 -1 11 2L7 7L2 10Z'
   :'M-5 8Q-10 5 -9 1Q-8 -1 -5 1L-5 -6Q-5 -10 -3 -9L-1 -3L1 -8Q2 -11 4 -8L4 -1L6 -6Q8 -8 9 -5L7 4L4 9Z',
   which===2?'#b980ed':'#8160b4','#1d1530',1.55);
  oval(c,1,3,2.4,1.8,p.c);
  if(kick>.22)ring(c,1,3,5.5+2*kick,p.b,angle,4);
  c.restore()
 }
 function shadowFace(c,t,p,hit){
  c.save();c.translate(1,-13);c.rotate(hit*.085);
  // Use Dima's existing strands, but never let the face become a flat mask.
  c.save();c.filter='grayscale(.85) brightness(.53)';dimaHead(c,false,10,0,p.a);c.restore();
  shape(c,'M-22 -5Q-13 3 -2 1Q6 1 11 -7L16 -9L18 4Q20 9 10 16L-6 18L-21 10Z','#39284d','#20172d',1.8);
  shape(c,'M-20 1Q-13 3 -6 2Q-9 7 -14 7Q-18 6 -20 1ZM1 1L12 -3Q11 5 6 6Q3 6 1 1Z','#f3beff','#b34eec',1.6);
  for(const e of [[-13,4],[7,2]])spot(c,e[0],e[1],7,'#dc77f4b0');
  shape(c,'M-10 10Q-5 14 4 9Q1 13 -2 14Q-7 14 -10 10Z','#d4b8f5',null);
  c.restore()
 }
 function voidPose(c,t,p,power,hit,kind){
  const lift=4+sin(t*2.3)*2.1,push=unit(power);
  c.save();c.translate(hit*2,-lift);
  ring(c,0,-12,43,p.a,t*.31,8);
  ring(c,0,-12,38,p.b,-t*.47,12);
  for(let i=0;i<6;i++)star(c,cos(i*pi/3+t*.38)*45,-12+sin(i*pi/3+t*.38)*44,3.8,p.a,t);
  shape(c,'M-11 -2L-15 -19L-5 -15L0 -26L6 -16L14 -23L14 -6Z','#1d1430',p.a,1.7);
  for(let i=0;i<3;i++){
   for(const s of [-1,1]){
    const n=i*1.09+s*.68,wave=sin(t*2.9+n)*1.95;
    const px=s*[29,42,37][i],py=[-31,-10,12][i]+wave;
    const reach=kind==='fall'?s*push*[1,3,-3][i]:s*push*2;
    limb(c,s*(11+i*2),i*4,s*(28+i*2),i*3,px+reach,py,'#66508c',9);
    limb(c,px+reach-s*3,py+4,px+reach-s*1.6,py+2,px+reach,py+1,p.b,8);
    ritualHand(c,px+reach,py,s*[.32,1.12,-.57][i]+.07*wave,p,s,i,push)
   }
  }
  shape(c,'M-16 -1Q0 -11 14 -2L21 20L13 30L-15 27L-20 19Z','#241b3d','#ab84d4',1.65);
  shape(c,'M-14 -1L8 19L18 17L-6 -5Z','#8763cb','#43265c',1.55);
  shape(c,'M12 0L-11 20L-18 19L6 -5Z','#b285e2',null);
  // Interlocked folds read as folded legs with no possible walking stance.
  shape(c,'M-19 12Q-33 10 -36 21Q-37 30 -28 32H11L20 26L16 21L-10 22Z','#4d3e6e','#9374b5',1.65);
  shape(c,'M18 10Q33 10 35 21Q36 31 25 32L-12 33L-22 27L-17 21L11 23Z','#3a2a57','#9374b5',1.65);
  shape(c,'M21 27Q16 32 -5 32L-17 30L-18 26L-8 24Z','#9a7fd7','#170f27',1.2);
  shape(c,'M-27 24L-16 26L-20 21L-29 19Z','#ba86e0',null);
  star(c,0,14,5.5,p.c,t*.24);
  shadowFace(c,t,p,hit);c.restore();
  oval(c,0,33,27,4,'#1b102c60');
  for(let i=0;i<5;i++){
   const shift=sin(t*2+i*1.12);
   star(c,-29+13*i,37-6*shift,2.7,p.a,.3*t+i)
  }
 }
 function boss(c,x,y,size,q={}){
  const k=colors[q.stage]?+q.stage:1,p=colors[k],portrait=!!q.portrait,open=!!q.open;
  const t=q.still?0:Number(q.time)||0,hit=q.still?0:unit(q.hit),fx=unit(q.transform),power=unit(q.casting);
  const amplify=q.still?power:Math.sin(power*pi*.79);
  begin(c,x,y,size);
  if(!portrait)throne(c,t,p,open);
  if(q.casting||fx||portrait){
   c.save();c.globalAlpha*=k===3?.24:.5;spot(c,0,-9,portrait?59:47,p.a+'cf');c.restore()
  }
  if(k===1)clawPose(c,t,p,amplify,hit);
  if(k===2)calmPose(c,t,p,power,hit,q.castKind);
  if(k===3)voidPose(c,t,p,power,hit,q.castKind);
  if(open&&!portrait&&hit)star(c,-14,-2,12*hit,milk,t*3);
  if(!portrait){
   if(!open){
    shape(c,'M0 -56L28 -48L45 -30L50 -8L46 16L35 33L0 46L-35 33L-46 16L-50 -8L-45 -30L-28 -48Z','#b6ddff11','#271c45',2.8);
    shape(c,'M0 -56L28 -48L45 -30L50 -8L46 16L35 33L0 46L-35 33L-46 16L-50 -8L-45 -30L-28 -48Z',null,'#9de2ff',1.7);
    shape(c,'M-41 -27L-45 -8L-42 9M24 -44L36 -33',null,'#ffffff',1.9);
    star(c,-46,-13+13*sin(t*3),3.7,milk)
   }else{
    for(const s of [-1,1]){
     c.save();c.scale(s,1);c.translate(1,-29+2*sin(4*t));
     shape(c,'M45 -8L36 0L45 8L49 3L45 0L49 -3Z','#ff5253',milk,1.6);c.restore()
    }
   }
  }
  c.restore()
 }
 // Vibrant silhouettes: skater, headphone guard, duellist, brass brawler and
 // bellflower mage. A separate pose rig keeps hands attached to each prop.
 const dyes={
  clone:['#3b285e','#45dffc','#7156c2','#caffff'],
  fast:['#ae1a6a','#fc4589','#3a2552','#fff15c'],
  tank:['#125674','#17cebf','#21315c','#ffbe43'],
  sword:['#1b4573','#6debfc','#153a61','#e2ffff'],
  heavy:['#8c3936','#e96931','#53334d','#ffcb59'],
  mage:['#753b9c','#c89aff','#4c306e','#ffd490']
 };
 function face(c,kind,d,z,hurt,strike){
  const [dark,tint,suit,light]=d,heavy=kind==='heavy',mag=kind==='mage',tank=kind==='tank';
  const pink=kind==='fast',sword=kind==='sword',cheek=heavy?'#da865f':'#ffaf8a';
  c.save();
  if(heavy)c.scale(1.05,.95);
  if(mag)c.scale(.9,.91);
  oval(c,0,1,25,22,dark,ink,2.4);
  oval(c,0,3,22.9,19.5,heavy?'#efa779':skin,ink);
  for(const s of [-1,1]){
   const x=s*10-4,y=5.5;
   oval(c,s*15-3,11,4.6,2.4,cheek);
   if(hurt>.5||(!heavy&&sin(z*.72)>.992)){
    curve(c,x-4,y+1,x,y-3,x+4,y,ink,2)
   }else{
    oval(c,x,y,4.5,5.8,'#fff6df');
    oval(c,x-1,y,3.8,5.8,ink);oval(c,x-1,y+2,2.75,2.6,dark);
    oval(c,x-2,y-2,1.4,1.65,milk);
    curve(c,x-5,y-3,x+.6,y-7,x+4,y-4,ink,1.5)
   }
   curve(c,x-4*s,y-5,x,y-6,x+s*6,y-7-strike*4-(heavy?3:0),ink,2);
  }
  if(strike>.4||hurt>.6){
   oval(c,-4,15,4.4,2.7,'#8e3b4d',ink,1.4);
   oval(c,-4,16,2,1,'#ffb582')
  }else if(pink||mag)curve(c,-8,14,-4,18,0,13,ink,1.7);
  else curve(c,-9,16,-7,13,0,15,ink,1.8);
  shape(c,'M-23 5Q-28 -18 -14 -21Q11 -34 22 -13L26 0L21 12L15 -1L8 -10L6 -3L-2 -10L-7 -4L-6 -13L-16 -4L-19 -9Z',tint,ink,2.2);
  shape(c,'M-24 0Q-25 -14 -15 -19Q-20 -13 -18 -9L-16 -12L-17 -5L-20 -8ZM4 -20Q19 -18 22 -5L21 5L15 -6L11 -14Z',dark,null);
  shape(c,'M-17 -14Q-14 -20 -6 -20L-9 -16ZM-5 -18L-1 -21L3 -19L-2 -16Z','#ffffff9c',null);
  if(pink){
   // Fast runner's paired lightning barrettes.
   shape(c,'M13 -14L24 -20L20 -11L26 -13L14 0L17 -8L11 -5Z',light,ink,1.55);
   oval(c,23,9,3.2,3.2,light,ink,1.3)
  }else if(tank){
   curve(c,-24,-4,-1,-43,25,-1,ink,6);
   curve(c,-24,-4,-1,-43,25,-1,light,3);
   oval(c,21,6,8,11,suit,ink);oval(c,22,6,6,8.5,light,ink,1.5);
   shape(c,'M19 5L25 1L25 11L19 8Z',suit,null)
  }else if(sword){
   shape(c,'M-24 -7Q-5 -14 24 -9L24 -4Q-4 -9 -24 -2Z',suit,ink,1.6);
   star(c,-2,-8,6,light,pi*.23);
   shape(c,'M-20 11L-6 14L18 9L12 21L-9 24L-16 21Z',suit,ink,1.5);
   shape(c,'M-13 18L-5 19L10 15',null,tint,1.25)
  }else if(heavy){
   shape(c,'M-24 -5L-20 -19L-25 -26L-8 -21L0 -29L6 -23L19 -27L17 -18L25 -10L12 -7L7 -15L3 -8L-5 -14L-14 -6L-12 -14Z',tint,ink);
   shape(c,'M-25 1L-16 11L-15 17L-8 20L5 19L16 10L19 1L26 5L21 17L8 25L-9 25L-22 18Z',dark,ink,1.8);
   shape(c,'M-8 20L-1 18L4 20L0 23Z',light,null)
  }else if(mag){
   shape(c,'M-22 -8Q-12 -31 8 -31L29 -16L17 -19L21 -6Z',suit,ink,2.2);
   shape(c,'M-16 -14Q-2 -19 20 -13L23 -7L-21 -6Z',light,ink,1.3);
   shape(c,'M-31 -5Q-15 -15 20 -11Q36 -10 32 -4Q24 -2 9 -5Q-3 -7 -28 -2Z',dark,ink,2);
   star(c,4,-17,6,light);star(c,29,-15,4,milk)
  }
  c.restore()
 }
 function accessory(c,kind,d,x,y,z,hit){
  const [dark,tint,suit,light]=d;
  c.save();c.translate(x,y);
  if(kind==='heavy'){
   c.rotate(-.05-hit*.24);
   shape(c,'M-11 -7L-5 -13L8 -11L12 -4L11 7L4 11L-9 9L-13 0Z',dark,ink,2);
   shape(c,'M-11 -6L-4 -11L6 -9L7 -2L-5 2L-11 0Z',light,ink,1.6);
   shape(c,'M-6 0L6 -3L6 5L-5 7Z',tint,ink,1.45);
   shape(c,'M-5 -9L-5 -2M0 -9L0 -3',null,dark,1.4)
  }else if(kind==='tank'){
   c.rotate(-.09+hit*.3);
   shape(c,'M-14 -12L0 -16L12 -11L12 2Q10 11 0 17Q-14 11 -14 1Z',light,ink,2.25);
   shape(c,'M-10 -9L0 -12L8 -8L8 1Q7 7 0 12Q-10 8 -10 1Z',suit,ink,1.4);
   shape(c,'M-6 -4L-1 -6L4 -4L1 -1L5 3L0 6L-5 3L-2 0Z',tint,null)
  }else if(kind==='mage'){
   c.rotate(.1*sin(z*.44)-hit*.45);
   limb(c,0,-12,1,3,0,24,light,2.5);
   oval(c,0,-16,8,8,light,ink,1.6);
   oval(c,0,-16,5.8,5.8,'#4b67c1',ink,1.3);star(c,0,-16,5.4,'#a4fffc',z*.5);
   oval(c,0,0,5,4,skin,ink,1.5)
  }else if(kind==='sword'){
   c.rotate(-.25-hit*.75);
   shape(c,'M-3 -4L-2 -23L3 -33L3 -5Z',milk,ink,1.7);
   shape(c,'M0 -7L0 -22L2 -27L2 -7Z',tint,null);
   shape(c,'M-7 -7H6V-3H2V10H-2V-3H-7Z',gold,ink,1.7);
   oval(c,1,1,5,4,suit,ink,1.7)
  }else{
   oval(c,0,0,5.5,5,kind==='clone'?dark:skin,ink);
   curve(c,-3,-1,0,1,3,-2,tint,1.45)
  }
  c.restore()
 }


 const variants={
  fast:[null,['#464995','#989bfc','#302747','#b3fefe'],['#356036','#9cdb59','#253c4a','#fffcb2'],['#98361d','#fda047','#4a3041','#fff2ab']],
  tank:[null,['#573363','#a572dc','#252741','#ffdda3'],['#674048','#d98195','#333148','#ffd29c'],['#224963','#5aa9de','#293c50','#c2fef7']]
 };
 function guardianEffects(c,k,d,a,z,pose){
  const [,tint,,light]=d;
  if(k==='sword'&&(pose.dash||a>.7)){
   c.save();c.globalAlpha*=pose.dash?.8:a*.53;
   for(let i=0;i<3;i++){
    const y=13+i*5+sin(i+z)*3;
    c.save();c.translate(20-i*6,y);
    shape(c,'M-23 0Q-1 -5 22 -2L31 1L12 3L-23 2Z',i===1?light:tint,null);
    c.restore()
   }
   c.restore()
  }
  if(k==='heavy'&&pose.guard){
   c.save();c.translate(-31,12);
   shape(c,'M-12 -17L1 -20L11 -13L12 4Q10 14 0 19Q-13 13 -14 3Z','#68253a',ink,2.1);
   shape(c,'M-9 -14L1 -16L8 -10L8 4Q5 10 0 13Q-9 10 -9 3Z','#ffd362',ink,1.5);
   shape(c,'M-6 -10L-2 -12L-4 0L5 -6L4 -1L-7 11Z','#73313b',null);
   star(c,-2,2,4.2,milk);
   c.restore()
  }
  if(k==='mage'&&pose.support){
   c.save();c.translate(-27,-3);
   ring(c,0,0,13,light,z*.4,5);oval(c,0,0,8,8,'#a2e3ff57');
   for(let i=0;i<5;i++)star(c,cos(i*tau/5+z*.3)*15,sin(i*tau/5+z*.3)*15,2.8,'#d7f8ff');
   c.restore()
  }
  if(pose.boost){
   c.save();c.translate(25,-29);c.rotate(.2);
   shape(c,'M-6 -6L0 -8L6 -6L6 0Q4 5 0 6Q-5 5 -6 0Z','#295e7d','#ccffff',1.45);
   star(c,0,-1,4.3,'#cfffff');c.restore()
  }
 }
 function minion(c,x,y,size,q={}){
  const k=q.kind,variant=variants[k]?.[Math.floor(abs(Number(q.variant)||0))%4],d=variant||dyes[k];if(!d)return false;
  const [dark,tint,suit,light]=d,t=q.still?0:+q.time||0;
  const fast=k==='fast',tank=k==='tank',sword=k==='sword',heavy=k==='heavy',mage=k==='mage',clone=k==='clone',big=tank||heavy;
  const dash=q.dash?1:0,guard=q.guard?1:0;
  const z=q.still?0:(Number.isFinite(q.phase)?q.phase:t*(big?5:fast?12:8))+dash*t*13;
  const a=q.still?0:unit(q.attack),h=q.still?0:unit(q.hit),dead=unit(q.dead);
  const walk=q.still?0:unit(q.walk??1),s=walk*sin(z),step=walk*cos(z);
  const bx=2*h-(sword?6:3)*a-3*dash, by=walk*abs(sin(z))*-2+h*2+dead*5+3*guard, width=big?15:10;
  begin(c,x,y,size);
  if(dead){c.rotate(.55*dead);c.globalAlpha*=1-dead*.9}
  if(clone)c.globalAlpha*=.88;
  // Planted foot, opposite heel lifted; knee arcs link the hip to the boot.
  for(const side of [1,-1]){
   const flank=side*width, stride=side*s*(big?7:12),lift=max(0,side*step)*(fast?9:6);
   const foot=flank+stride;
   limb(c,side*7+bx,20+by,flank-2+stride*.6,29-lift,foot,36-lift,suit,big?11:8);
   boot(c,foot,37-lift,dark,light,-lift*.03);
   if(fast){oval(c,foot-7,44-lift,2.7,2.7,light,ink,1.3);oval(c,foot+4,44-lift,2.7,2.7,light,ink,1.3)}
  }
  c.save();c.translate(bx,by);
  // Hair, mantles, ribbons and scarf take a delayed secondary sway.
  c.save();c.translate(11,-12);c.rotate(-.12+.09*sin(z-.6));
  if(fast||tank){
   shape(c,'M-12 -14Q17 -32 23 -4Q21 17 30 23L24 25L32 32Q8 38 6 22L2 28L-7 11Z',dark,ink,2.2);
   shape(c,'M8 -19Q22 -11 18 2Q19 22 24 24L16 20L20 27Q7 22 9 10Z',tint,null);
   shape(c,'M13 1Q11 17 16 21',null,'#ffffff8e',1.8);
   if(fast){
    shape(c,'M8 -13Q13 -34 26 -26Q31 -23 30 -9L32 -3L19 -11L17 3Z',tint,ink);
    shape(c,'M10 -20L20 -14L23 -21L13 -26Z',light,ink,1.4)
   }
  }else if(sword){
   shape(c,'M2 -17Q24 -35 29 -21L34 -18L27 -16L31 -9L19 -15L21 -9L3 -12Z',dark,ink);
   shape(c,'M5 5Q15 16 33 11L23 18L32 20Q11 26 2 17Z',tint,ink,1.6)
  }else if(mage||clone){
   shape(c,'M-16 5Q10 1 11 12L27 32L18 30L23 41L-17 42L-31 34L-24 19Z',dark,ink);
   shape(c,'M5 10Q7 20 21 29L15 27L18 35L1 32Z',suit,null)
  }
  c.restore();
  const backX=(big?23:19)+s*6,backY=(big?19:18)-step*4;
  limb(c,9,7,23,9,backX,backY,suit,big?11:8);
  if(heavy)accessory(c,k,d,backX+3,backY,z,0);
  else oval(c,backX,backY,5,5,clone?dark:skin,ink,1.65);
  c.save();if(big)c.scale(1.26,1);
  shape(c,'M-14 3Q0 -7 14 2L17 19L22 27L7 29L3 25L-12 28L-18 25L-16 15Z',suit,ink,2.35);
  shape(c,'M-14 20L-12 27L5 23L9 28L20 26L16 20Z',dark,null);
  shape(c,'M-15 6L1 15L13 5L12 12L2 18L-12 12Z',tint,ink,1.45);
  if(mage||clone||heavy)star(c,-1,16,5.4,light);
  else shape(c,'M-4 13L3 12L0 17L4 16L-4 23L-2 18L-5 18Z',light,null);
  c.restore();
  const lean=(fast||sword?-3:0)+h*2-.6*step-a*2;
  c.save();c.translate(lean,-14.5+sin(z*2-.7)*walk*.82+h*1.2);
  c.rotate(.044*s-.12*h-.07*a);
  if(clone){
   c.translate(0,1);c.scale(.93,.93);dimaHead(c,true,15,0,tint);
   shape(c,'M-17 13Q-5 9 15 12L9 20L-8 22Z',suit,ink,1.6);
   shape(c,'M-11 17L-3 15L9 16',null,tint,1.4)
  }else face(c,k,d,z,h,a);
  c.restore();
  const handX=mage?-30:sword?-23+3*a:heavy?-23-9*a+3*guard:tank?-23-8*a:-21-s*5-9*a;
  const handY=mage?15:sword?19:heavy?20-9*a:tank?20:21+step*4-10*a;
  limb(c,-11,13,-15-a*6,24,handX,handY,suit,big?10.5:8);
  accessory(c,k,d,handX,handY,z,a);
  if(clone){
   star(c,24+2*sin(2*t),-28,3.8,light,t);
   star(c,31,9+4*sin(3*t),3,tint,-t);
  }
  guardianEffects(c,k,d,a,z,q);
  if(h>.2)star(c,-26,-9,7*h,milk,z*.3);
  c.restore();c.restore();return true
 }
 return Object.freeze({boss,minion});
})();
