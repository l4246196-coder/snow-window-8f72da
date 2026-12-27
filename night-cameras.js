'use strict';

// Две камеры одного регистратора. Минута 0 — выход на площадку в 22:43.
function nightCameras(canvas, rooms, reducedMotion) {
  const {sin, cos, PI, min, max} = Math;
  const width=1230, height=692;
  // nightCast корректирует рост Димы. Предмет в руке и зрачки движутся с ним.
  const rig=MorningActors.nightReady ? .975 : 1;
  let c=canvas.getContext('2d'), stairwell, door, closedDoor, optics;
  function layer(w,h,paint) {
    const saved=c, sheet=document.createElement('canvas');
    sheet.width=w; sheet.height=h;
    c=sheet.getContext('2d');
    c.lineJoin=c.lineCap='round';
    paint();
    c=saved;
    return sheet;
  }
  function gradient(x,y,u,v,...colors) {
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));
    return g;
  }
  function box(x,y,w,h,color,r=0) {
    c.fillStyle=color;
    if(!r) c.fillRect(x,y,w,h);
    else {c.beginPath(); c.roundRect(x,y,w,h,r); c.fill()}
  }
  function path(d,fill,stroke,line=2) {
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill; c.fill(p)}
    if(stroke){c.lineWidth=line; c.strokeStyle=stroke; c.stroke(p)}
  }
  function oval(x,y,rx,ry,color) {
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,2*PI);
    c.fillStyle=color; c.fill();
  }
  function halo(x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
    box(x-r,y-r,2*r,2*r,g);
  }
  function ease(t) {
    t=max(0,min(1,t));
    return t*t*(3-2*t);
  }
  function paintDoor() {
    box(0,0,300,510,gradient(0,0,300,0,'#2b2737','#61444a','#402f3b','#654448'));
    for(const [y,h] of [[17,275],[311,179]]) {
      box(14,y,271,h,'#201929',9);
      box(20,y+6,260,h-9,'#876058',7);
      box(26,y+11,247,h-24,'#31202a',5);
      box(32,y+16,236,h-31,gradient(72,y,105,y+h,'#52363f','#755354','#493543'),4);
    }
    // Волокна дерева.
    for(let i=0;i<180;i++) {
      const x=5+i*29%288, y=i*73%467;
      box(x,y,1,7+i%36,i%2?'#e1a98919':'#140f221a');
    }
    for(const y of [291,344]) {
      oval(269,y,15,16,'#160d1e'); oval(269,y-2,12,13,'#c89560');
      oval(269,y-2,7,8,'#50363c');
    }
    box(220,288,53,13,'#301923',7);
    box(221,285,53,12,gradient(0,285,0,297,'#ffdea3','#c99153','#83543b'),6);
    oval(151,168,11,11,'#1d1421');oval(151,167,8,7,'#c99762');
    oval(151,167,5,5,'#121529');oval(153,165,1.5,1.5,'white');
    // Хвойный венок и его тень на филёнке.
    c.translate(150,165);
    path('M0 -74 V-147',null,'#b9936e',3);
    for (let i=0;i<38;i++) {
      c.rotate(2*PI/38);
      oval(0,-62,21,21,'#120d1b3d');
    }
    for (let i=0;i<38;i++) {
      c.rotate(2*PI/38);
      path('M-16 -65 L14 -72 L9 -67 L21 -60 L5 -61 L10 -55 L-8 -56Z',
        i%2?'#1d5545':'#234337','#132531');
      path('M-13 -65 L9 -65 M-7 -64 L8 -70 M-6 -65 L6 -59',null,'#63855a',1.8);
    }
    for (let i=0;i<16;i++) {
      c.rotate(PI/8);
      const y=-65+6*sin(3*i);
      oval(0,y,8,8,'#211d28');
      oval(0,y-1,7,7,i%2?'#e9ad50':'#ca3b34');
      oval(-2,y-4,2.5,2,'#ffedb9');
    }
    path('M-5 -64 L-25 -33 L-13 -36 L-8 -29 L1 -57 L15 -29 L18 -38 L28 -37 L7 -69Z M0 -70 Q-41 -113 -34 -64 Q-31 -53 0 -66 Q35 -49 36 -72 Q38 -105 0 -70Z','#b52737','#521835',3);
    oval(0,-68,11,10,'#ed4d3e');
  }
  function paintWindow() {
    // Заснеженная многоэтажка за лестничным окном.
    box(680,16,388,304,'#253040',5);
    box(693,28,360,281,'#8194a0');
    box(704,38,338,254,gradient(0,38,0,292,'#19264e','#416398','#a4c8ed'));
    oval(924,115,41,41,'#c4e6f4');
    halo(924,115,100,'#c5efff88');
    for (let i=0;i<3;i++) {
      const x=704+i*112, y=[144,202,165][i];
      box(x,y,114,292-y,['#273c61','#475e80','#273957'][i]);
      box(x,y-3,114,6,'#acccde');
      box(x+20,y-25,5,23,'#21375b');
      box(x+9,y-20,28,2,'#21375b');
      for (let j=0;j<20;j++) {
        const px=x+12+j%4*25,py=y+11+Math.floor(j/4)*24;
        if(py>279)continue;
        box(px,py,12,15,(i*7+j*3)%11<4?'#efb977':'#182947',1);
        box(px+5,py,2,16,'#22314c');
      }
    }
    for(const x of [710,857,1025]) {
      box(x,36,13,257,'#1b263b');
      box(x+1,36,3,257,'#516079');
    }
    box(705,114,336,13,'#1e2b40');
    box(705,125,336,4,'#afc1cb');
    path('M710 283 Q730 266 765 281 Q806 283 823 273 L864 281 Q875 267 907 284 Q981 269 1034 284 V296 H710Z','#bbd9e8');
    box(661,301,423,23,'#243142',3);
    box(655,293,437,15,'#99acb5',4);
    box(669,306,416,4,'#4e6378');
    halo(908,220,286,'#78c7ff36');
    // Старая чугунная батарея.
    box(739,339,491,13,'#243545'); box(739,403,491,13,'#243545');
    for(let i=0;i<14;i++){
      const x=734+i*20;
      box(x,333,21,92,'#152639',9);
      box(x,332,18,89,gradient(x,0,x+18,0,'#293948','#748897','#38485a'),7);
      box(x+6,340,5,68,'#304456',4);
      box(x+3,334,11,6,'#8fa2a7',3);
    }
  }
  function paintStairwell() {
    box(0,0,width,height,gradient(0,0,0,460,'#29384e','#657482','#414e62'));
    box(0,257,width,204,gradient(0,260,0,460,'#315261','#213743'));
    box(0,254,width,6,'#1d3746');
    box(0,434,width,20,'#142d37');
    path('M0 0 H603 V450 L0 666Z',gradient(0,195,580,80,'#313245','#8a8290','#474d5b'));
    path('M0 246 L603 256 V450 L0 666Z',gradient(0,280,610,320,'#102b38','#416470','#254959'));
    path('M0 246 L603 256 M0 663 L603 449',null,'#102531',7);
    path('M0 247 L603 258',null,'#90adb2',2);
    path('M609 0 V451',null,'#131d32',9);
    // Плитка, в свете оконной рамы.
    path('M0 660 L603 449 H1230 V692 H0Z',gradient(0,440,0,690,'#344858','#586273','#253044'));
    for(let i=0;i<8;i++){
      const x=609+84*i;
      path('M'+x+' 449 L'+(x+(x-1100)*1.3)+' 692',null,'#141e3166',3);
    }
    for(const [x,y] of [[535,471],[440,505],[314,550],[153,608],[0,683]]){
      box(x,y,1230-x,3,'#131e3166');
    }
    path('M734 451 H865 L722 692 H406Z M883 451 H1011 L998 692 H767Z',gradient(0,451,0,692,'#a4d5fb00','#a4d5fb38','#a4d5fb11'));
    paintWindow();
    path('M107 13 L429 66 V519 L107 621Z','#211e2c','#141724',13);
    path('M116 22 L420 71 V509 L116 609Z',gradient(0,80,0,586,'#060716','#172136','#28171e'));
    path('M119 606 L417 508 L533 535 L242 649Z','#211e2b','#11121c',4);
    path('M153 604 L413 518 L502 536 L248 634Z','#543e40','#ad7c55',3);
    // Звонок и провод.
    path('M464 365 V133 Q464 111 481 111 H551 V0',null,'#172334',6);
    path('M465 362 V134 Q465 112 483 112 H550',null,'#7f7975',2);
    for(const y of [148,195,243,296])box(456,y,16,5,'#24333e',2);
    box(440,336,43,59,'#111a25',8);
    box(442,337,38,52,gradient(443,335,463,387,'#dcd0b6','#73635a'),6);
    oval(461,364,14,15,'#342b35');
    oval(461,362,11,11,'#db744a');
    oval(459,358,5,4,'#ffe5aa');
    box(516,79,63,61,'#132137',13);
    box(523,86,49,47,'#d4d0b1',10);
    path('M529 85 V132 M542 86 V132 M555 86 V132 M567 86 V132 M523 106 H572',null,'#39414e',4);
    box(526,144,42,8,'#85fff4',3);
    halo(545,151,108,'#5fe9ff66');
    // Поручни лестницы на первом плане.
    path('M900 693 L1104 458 H1230 V693Z','#182236');
    for(let i=0;i<7;i++){
      const x=1102-i*33, y=459+i*37;
      box(x,y,width-x,16,'#475062');
      box(x,y,width-x,4,'#8997a2');
    }
    for(let i=0;i<6;i++)box(881+i*71,565-i*47,13,210,'#0e1929',5);
    path('M815 612 L1240 326',null,'#11192a',30);
    path('M816 605 L1240 320',null,'#6a4142',16);
    path('M819 600 L1240 316',null,'#c88a65',4);
    box(803,611,31,104,'#0f1825',4);
    oval(819,603,26,25,'#4e3439');
    oval(813,593,13,7,'#b47859');
    // Штукатурка, бетон, патина.
    for(let i=0;i<4200;i++) {
      const x=(i*173.6+161*cos(i*24))%width,y=(i*266.2+18*sin(i))%height;
      box(x,y,1+i%4,1+i%2,(i%3)?'#bacfe115':'#050c2025');
    }
  }
  function flakes(x,y,w,h,t) {
    for(let i=0;i<73;i++) {
      const dx=(i*73+11*sin(i+t)+w)%w, dy=(i*153+t*(12+i%14))%h;
      oval(x+dx,y+dy,1+i%3,.9+i%3,'#e6f8ffd1');
    }
  }
  function dima(x,y,dir,scale,pose) {
    oval(x,y-2,scale*53,scale*9,'#02091aa8');
    c.save(); c.translate(x,y); c.scale(dir*scale,scale);
    MorningActors.draw(c,'dima',{...pose,night:true});
    if(pose.item && !window.MorningIcon) {
      // Точка хвата повторяет движение руки в MorningActors.
      const walk=pose.action==='walk', groove=cos(4*PI*pose.stride/102);
      const lean=(walk?.1:.04)+(pose.lean||0), lift=46-2.2*sin(pose.t*2.65);
      c.scale(rig,rig);
      c.translate(32+lift*sin(lean),-48+(walk?3+2.5*groove:0)-lift*cos(lean)+2*groove);
      c.rotate(.18);
      halo(0,-11,36,'#6ad8ff78');
      box(-8,-27,20,34,'#0c1826',3);
      box(-6,-25,16,30,gradient(0,-25,0,2,'#60a8d7','#c6ffff'),2);
      box(-2,-24,8,2,'#203c55',1);
      box(-4,-19,10,5,'#f1ffff',1.8);
      box(-1,-12,9,5,'#35729a',1.8);
      box(-1,2,7,1,'#275e85',.5);
      box(-9,-5,9,5,'#f3b683',2.5);
    }
    c.restore();
  }
  function drawDoor(shut) {
    // Угол створки меняется, оба края следуют перспективе проёма.
    const span=39+261*shut;
    for(let i=0;i<span;i+=3) {
      const u=i/span, upper=25+u*(79-34*shut), lower=606-u*(136-40*shut);
      c.drawImage(door,300*u,0,900/span,510,119+i,upper,3,lower-upper);
    }
  }
  function lookUp(t) {
    // Глаза в исходном кадре «confused» обращены вбок. В конце записи
    // взгляд поднимается от телефона к объективу вместе с движением головы.
    const breath=sin(t*2.65), gaze=ease((t-.18)*2.1);
    c.save();
    c.translate(632,612);
    c.scale(rig,rig);
    c.translate(-2.52*(95-2.2*breath)*sin(.04),-2.52*(64+(95-2.2*breath)*cos(.04)));
    c.rotate(.01-.015*breath); c.translate(-622.3,-207.8);
    for (const [shape,x,y,r] of [
      ['M529 231 Q529 211 535 209 Q556 211 555 242Z',544,224,8],
      ['M580 248 Q580 215 626 252 Q619 269 580 248Z',606,245,11]
    ]) {
      c.save();
      c.clip(new Path2D(shape));
      box(x-32,y-19,64,41,gradient(0,y-9,0,y+11,'#ebc192','#ffedcf'));
      const u=x+3*gaze-4, v=y+6-9*gaze;
      oval(u,v,r,13,'#321f22');
      oval(u,v+2,r-2,10,'#825033');
      oval(u,v,r*.56,8,'#25151c');
      oval(u-3,v-3,2.4,2.9,'#fff6e2');
      c.restore();
      path(shape,null,'#52211c',1.5);
    }
    c.restore();
  }
  function landing(m,t) {
    stairwell??=layer(width,height,paintStairwell);
    door??=layer(300,510,paintDoor);
    c.drawImage(stairwell,0,0);
    flakes(724,42,294,229,t);
    const leave=m===0?ease(t/1.65):1;
    const shut=m===0?ease((t-1.05)/.93):1;
    if(shut<1)drawDoor(shut);
    else {
      closedDoor??=layer(422,610,()=>drawDoor(1));
      c.drawImage(closedDoor,0,0);
    }
    if(m===3){
      dima(598,523,-1,2,{t,action:'open',p:.29+.04*sin(4*t),emotion:'confused',tilt:-.14});
    }else if(m===17){
      dima(632,612,-1,2.52,{t,emotion:'confused',tilt:-.06,item:'phone',stride:0});
      lookUp(t);
    }else {
      const walk=leave<1;
      const x=m===0?279+289*leave:538+44*cos(m*1.72);
      const y=m===0?542+48*leave:555+18*sin(m*3.4);
      const scale=m===0?1.88+.23*leave:2.08;
      const waiting=[1,4,8,12,15].includes(m);
      dima(x,y,m===0 || [5,9,13].includes(m)?1:-1,scale,{
        t,action:walk?'walk':waiting?'scratch':'idle',
        p:.32+.09*sin(t*2),stride:137*leave,item:waiting?null:'phone',
        emotion:walk?'neutral':waiting?'suspicious':'confused',tilt:waiting?-.1:.16+.06*sin(t*1.5)
      });
    }
  }
  function kitchen(m,t) {
    c.drawImage(rooms,0,481,836,455,0,0,width,height);
    box(0,0,width,height,'#10244560');
    flakes(604,116,286,138,t);
    if(m<3 || m>6)return;
    const approach=m===3?ease(t/.72):1;
    const x=770+17*(m-3);
    oval(x,630,101,12,'#080c24a1');
    c.save(); c.translate(x,628); c.scale(-1.85,1.85);
    MorningKitty(c,{t,action:m===3?'surprised':m===5?'meow':'idle',p:.3*sin(t)+.5});
    c.restore();
    const pet=m===3 || m===4;
    dima(pet?544:515,605,1,2.11,{
      t,action:pet?'pet':'idle',p:approach*(.42+.1*sin(t*2)),
      emotion:m===3?'confused':m===4?'neutral':'suspicious',tilt:pet?-.17:.26
    });
  }
  function paintOptics() {
    const g=c.createRadialGradient(612,339,135,612,339,703);
    g.addColorStop(0,'#01051700'); g.addColorStop(.71,'#02071937'); g.addColorStop(1,'#010511d9');
    box(0,0,width,height,g);
    for(let y=1;y<height;y+=4)box(0,y,width,1,'#08132a25');
    for(let i=0;i<7500;i++)box((127*i+59*sin(i))%width,(76*i+47*cos(i))%height,2,1,'#c5eeff17');
  }
  return function draw(camera,minute,t) {
    if(reducedMotion)t=2.4;
    c.save();
    c.scale(canvas.width/width,canvas.height/height);
    const hall=camera==='landing';
    if(hall)landing(minute,t); else kitchen(minute,t);
    const dip=minute===3?ease((t-.75)/.23)-.44*ease((t-1)/.19)+.44*ease((t-1.22)/.36):Number(minute>3);
    if(hall) {
      c.globalAlpha=1-dip;
      halo(547,107,345,'#ffb7626e'); halo(547,107,89,'#ffdd9ccc');
      c.globalAlpha=1;
    }
    box(0,0,width,height,'rgba(3,14,36,'+(.11+dip*.4)+')');
    if(hall)halo(547,151,56,'#5ff1ff50');
    optics??=layer(width,height,paintOptics);
    c.drawImage(optics,0,0);
    c.restore();
  };
}
