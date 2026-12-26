// All dimensions are in board units. t is a monotonic time in seconds.
(()=>{
  'use strict';
  const {sin,cos,PI}=Math, TAU=2*PI;
  const paths=new Map();
  let c;
  function paint(fill,edge,l,path){
    if(fill){
      c.fillStyle=fill;
      if(path)c.fill(path);else c.fill();
    }
    if(edge){
      c.strokeStyle=edge;c.lineWidth=l;
      if(path)c.stroke(path);else c.stroke();
    }
  }
  function shape(d,fill,edge,l=1.5){
    if(!paths.has(d))paths.set(d,new Path2D(d));
    paint(fill,edge,l,paths.get(d));
  }
  function oval(x,y,rx,ry,fill,edge,l=1.5,a=0){
    c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);paint(fill,edge,l);
  }
  const dot=(x,y,r,f,s,l)=>oval(x,y,r,r,f,s,l);
  function shade(g,colors){
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  const vertical=(y,h,...colors)=>shade(c.createLinearGradient(0,y,0,h),colors);
  const ball=(x,y,r,...colors)=>shade(c.createRadialGradient(x,y,0,x,y,r),colors);
  function pose(x=0,y=0,rotation=0,sx=1,sy=sx){
    c.save();c.translate(x,y);
    if(rotation)c.rotate(rotation);
    if(sx!==1||sy!==1)c.scale(sx,sy);
  }
  const pop=()=>c.restore();
  function glint(x,y,r,color='#fffef5',angle=0){
    pose(x,y,angle,r);
    shape('M0-1Q.1-.1.83 0Q.1.1 0 1Q-.1.1-.83 0Q-.1-.1 0-1',color);
    pop();
  }

  function fish(t){
    const swish=sin(7*t), flap=sin(10*t+.8), outline='#8d3222';
    const fin=(a,b)=>vertical(a,b,'#ffec78','#ff8432','#ea3932');
    // Forked tail.
    pose(-17,2,swish*.17,1-.09*flap,.96-.06*swish);
    shape('M4 0C-4-7-13-17-23-15C-28-14-23-5-20-2Q-18 0-21 4C-28 15-24 19-17 16Q-6 12 4 0Z',fin(-15,16),outline,2.7);
    shape('M-21-10Q-14-9-6-2M-19 11L-8 5',null,'#ffe87f',2.4);
    shape('M-19-3L-10 0M-16 5L-9 3',null,'#e9562e');
    pop();
    // Two flame-coloured dorsal lobes.
    pose(-4,-15,swish*.075);
    shape('M-12 5Q-10-6-17-9C-21-14-6-14-1-8C-5-14 8-11 13 3Z',fin(-12,4),outline,2.6);
    shape('M-12-9Q-6-9-3-4M2-7L5-4',null,'#fff6a3',1.8);
    pop();
    pose(-1,15,flap*.12);
    shape('M-9-3Q-6 3-10 9C-11 17 9 10 10-1Z',fin(0,12),outline,2.3);
    shape('M-4 8L1 4',null,'#ffcb47',2.4);
    pop();
    // Body, scalloped scales, creamy belly.
    const body='M-23 2C-16-16-2-22 11-22C29-22 37-8 36 4C34 18 21 24 6 22Q-11 20-23 2Z';
    shape(body,ball(4,-11,35,'#ffd44a','#ff9319','#ff6320','#e83223'),outline,3);
    shape('M-16 8Q1 14 14 8T34 6C31 18 16 22 7 21Q-6 19-16 8',vertical(7,22,'#fff7b2','#ffce50','#ff7e34'));
    for(let i=0;i<6;i++){
      pose([-13,-6,-6,1,1,1][i],[0,-4,4,-8,0,8][i],-.15);
      shape('M2-3C-3-3-3 3 2 3',null,'#cf361a66',1.4);
      c.globalAlpha*=.46+.33*sin(t*4-i);
      shape('M2-2Q-3-1 0 2',null,'#fff897',1.8);
      pop();
    }
    shape('M-7-14Q1-20 11-19',null,'#fff598',2.4);
    oval(-9,-12,1.8,1.2,'#fffbe6',null,0,-.55);
    // Fluttering pectoral fin.
    pose(4,6,.22+flap*.22);
    shape('M1 0C-2-6-15-5-17-2C-18 2-16 5-12 5C-11 12-1 8 1 0Z',fin(-4,8),outline,2.2);
    shape('M-13 0L-6 0M-9 5L-5 3',null,'#ffe572',1.65);
    pop();
    // Eye and a quick blink.
    const blink=Math.exp(-((t%3.81-3.45)**2)*330);
    pose(18,-5,0,1,1-.96*blink);
    dot(0,0,11.9,vertical(-9,12,'#fff','#fff','#ffd8bd'),'#88341d',2.2);
    dot(2.2+sin(t*1.9),.5,8,vertical(-4,10,'#261630','#342243','#508399'));
    dot(0,-3,3.3,'#fff');
    dot(5.5,2.4,1.6,'#fffeef');
    pop();
    oval(14,9,5,2.7,'#ff7965',null,0,-.13);
    dot(12,8,.95,'#ffd1a4');dot(15,8.5,.75,'#ffd1a4');
    pose(33,6,-.2,1,1+sin(5*t)*.1);
    oval(0,0,4.7,5.2,'#ffab3a',outline,2);
    oval(.4,0,2.7,3.5,'#722534');
    oval(.6,1.8,2,1.15,'#ff7b71');
    pop();
    glint(-5,-9,2.8+2.7*sin(4*t),'#fff');
  }

  function star(t){
    const d='M-4.9-10Q0-22 4.9-10L6-7.5L13-6.8Q21-6 15 .5L10 5L11.4 12Q12.4 20 5.2 16L0 13L-5.2 16Q-12.4 20-11.4 12L-10 5L-15 .5Q-21-6-13-6.8L-6-7.5Z';
    pose(0,0,.085*sin(2*t));
    dot(0,0,26,ball(0,0,26,'#fff9a4cd','#ffed7700'));
    shape(d,vertical(-16,18,'#fffba1','#ffd51c','#ffab0c','#f57b0e'),'#fffddf',4.4);
    shape(d,null,'#af5a0b',2.1);
    shape('M-14-3L-5-4L-1-12Q0-14 1-12L4-5L13-4L4 0L0 9L-4 .2Z',vertical(-10,6,'#fff','#fff363','#ffd21b'));
    shape('M-12-4L-5-5L-2-10',null,'#fff',1.9);
    glint(6,-6,4+3.8*sin(3*t),'#fff',.25);
    pop();
  }
  function bubble(t){
    pose(0,0,.08*sin(t*2),1+.018*sin(3*t),1-.018*sin(3*t));
    dot(0,0,43,ball(-2,-4,49,'#b3edff04','#e4fdff12','#c9fbff20','#45ceff37','#96bcffab'),'#267cb9',1.8);
    dot(0,0,41,undefined,vertical(-42,42,'#fff','#71f6ff','#e5f7ff','#b3acff','#fff3ff'),2.7);
    shape('M-38 10A39 39 0 0 0 34 19Q-1 45-38 10',vertical(11,39,'#ffedfd22','#ffc2efad','#fbebff'));
    shape('M-33-19C-28-33-5-44 12-36C-5-35-16-28-22-20Q-35-8-33-19',vertical(-37,-13,'#fff','#dcffff','#fff8'));
    shape('M25-29Q36-20 37-10M-35-8L-36 0M30 22Q27 26 24 27',null,'#fff',3.3);
    dot(-29,21,2.9,'#feffffa0');dot(17,-32,1.9,'#ffffffe5');
    glint(33,-26,5+2*sin(4*t));glint(-31,29,3.9-2*sin(4*t));
    pop();
  }
  function arrow(x,y,r,angle,fill,edge){
    pose(x,y,angle,r);
    shape('M-1-.35H-.18V-.8Q-.18-1.11 .12-.88L1-.13Q1.18 0 1 .13L.12 .88Q-.18 1.11-.18 .8V.35H-1Z',fill,edge,.19);
    pop();
  }

  function fan(t){
    // Accordion air pump with a brass nozzle.
    const pulse=.5+.5*cos(t*4);
    const metal=vertical(-14,14,'#ffc946','#ffffad','#ffc53e','#c86125','#ffb433');
    const ink='#613327';
    shape('M4-15Q13-13 22-9H29V9H22Q11 12 4 15Z',metal,ink,2.4);
    shape('M26-11Q29-14 32-9L32 10Q29 14 26 11Z',metal,ink,2.2);
    oval(32,0,2.6,10.5,'#4e2f2c',ink,2);
    pose(5,0,0,.92+.08*pulse,1);
    shape('M-33-24Q-43 0-33 24L-1 20V-20Z','#2e829a',ink,3.8);
    for(let i=0;i<3;i++){
      pose(-31+i*11,0,0,1.15,.98-i*.045);
      shape('M-5-21C-5-32 6-32 6-21V21C6 32-5 32-5 21Z',vertical(-26,27,'#55f9eb','#1cbfce','#0996af','#15608b','#39a6c2'),'#244060',2.2);
      shape('M-1-20V-13',null,'#b4ffff',2.1);
      pop();
    }
    shape('M-4-20Q0-25 5-20V20Q1 25-4 20Z',metal,ink,2.5);
    arrow(-13+2*pulse,1,13,0,'#fffceb','#125274');
    pop();
    pose(35,0,0,.7+1.5*pulse,1);
    shape('M3-5L8-7M3 0H12M3 5L8 7',null,'#3294b4ac',3.2);
    shape('M3-5L8-7M3 0H12M3 5L8 7',null,'#fff',1.8);
    pop();
  }

  function portal(t,exit){
    const dark=exit?'#0c4967':'#6c2c75';
    const pale=exit?'#b8ffff':'#ffd7fa';
    const bright=exit?'#11deda':'#fb5cb5';
    dot(0,0,39.5,vertical(-35,36,'#ffec88','#ffba49','#c15f16'),'#713322',2.6);
    // Flowing glaze, with irregular scallops.
    pose(0,-1);
    c.beginPath();
    for(let i=0;i<=120;i++){
      const a=i/120*TAU,r=34+1.7*sin(a*8)+1.4*cos(a*7);
      c.lineTo(cos(a)*r,sin(a)*r);
    }
    c.closePath();
    paint(vertical(-35,36,pale,bright,bright,exit?'#168ab6':'#b3339a'),dark,1.8);
    shape('M-31-9Q-25-25-11-29M-6-30L-3-31',null,'#fffb',2.8);
    for(let i=0;i<19;i++){
      const a=i*TAU/19,r=27+2*sin(133*i);
      pose(r*cos(a),r*sin(a),a+i*1.17);
      const f=['#fffad7','#ffcf22',exit?'#f24267':'#5cf5eb','#fff'];
      shape('M-1.7 0H1.7',null,'#4c1f5455',4.2);
      shape('M-1.7-.5H1.7',null,f[i%4],3);
      pop();
    }
    pop();
    dot(0,0,20,ball(1,2,20,'#1c113d',dark,bright),dark,2.6);
    pose(0,0,t*(exit?1:-1)*1.8);
    for(let i=0;i<3;i++){
      c.rotate(TAU/3);
      shape('M0-17Q-14-16-13-3Q-10-14 0-17',pale);
      glint(6,-13,2.4,pale);
    }
    pop();
    if(exit)arrow(1.7*sin(4*t),0,11.8,0,'#fffcec','#083962');
    else glint(0,0,6+2*sin(4*t),pale,-.18*t);
    glint(22,-23,5.2+1.9*sin(4*t));glint(-30,20,3.8-2.2*sin(4*t));
  }

  function spring(t){
    const ink='#763229';
    for(let i=-1;i<=1;i+=2){
      pose(i*32,7);
      shape('M-7-2L7 1L-7 5L7 8',null,'#113e53',5);
      shape('M-7-2L7 1L-7 5L7 8',null,'#83ecf7',2);
      pop();
    }
    const pad='M-42-9Q-52-9-52 0T-42 9H42Q52 9 52 0T42-9Z';
    pose(0,-4);
    shape(pad,vertical(-9,9,'#ffadb2','#fb2753','#bd0f45'),ink,3);
    c.save();c.clip(paths.get(pad));
    const cream=vertical(-9,9,'#fff','#ffefcc','#ffb6a2');
    for(let i=-53;i<50;i+=17){
      pose(i,0);
      shape('M-5-9H4L13 9H4Z',cream);
      pop();
    }
    pop();
    shape('M-45-5H44',null,'#fff9',2.6);
    pop();
    dot(0,-1,14.4,vertical(-16,14,'#a5fff2','#12c9cc','#0981ad'),'#143d60',2.4);
    arrow(0,-1+1.5*sin(t*5),9,-PI/2,'#fff','#025984');
  }

  function spike(t){
    const ink='#701b32';
    pose(0,0,.11*sin(t*3));
    const thorn=vertical(-31,-14,'#fff1a7','#ff5e4d','#d72244');
    for(let i=0;i<10;i++){
      c.rotate(PI/5);
      shape('M-6-17L-1-29Q0-31 1-29L6-17Z',thorn,ink,2.4);
    }
    pop();
    dot(0,0,20.8,ball(-5,-10,31,'#ff8173','#ff3845','#d51637','#a30c36'),ink,2.6);
    shape('M-15-9Q-10-17-1-17',null,'#ffaaa2',2);
    for(const dir of [-1,1]){
      pose(0,0,0,dir,1);
      shape('M2-1L14-7C17 8 3 10 2-1Z','#fff2c3','#580e20',2);
      oval(6,1,2.8,3.8,'#461627');
      shape('M2-1L15-8',null,'#49172a',3);
      pop();
    }
    shape('M-6 10L-2 8L0 10L3 8L6 10',null,'#70112e',2.3);
    oval(0,16,5.6,1.4,'#ff5362ac');
  }
  function pin(){
    dot(0,3,15.5,'#4f200d44');
    dot(0,0,15,vertical(-15,15,'#ffbb6d','#f83d3e','#970d32'),'#6a2726',2.5);
    dot(0,-1.3,11.4,ball(-3,-8,17,'#ffac72','#ff4945','#d31937','#ff4858'),'#aa1634',1.6);
    oval(-3,-7,4.7,2.2,'#fff3ba',null,0,-.45);
    dot(-8,-3,1.5,'#fffad2');
    shape('M3 7Q7 6 8 3',null,'#ff8391',1.7);
  }

  function flip(t){
    dot(0,0,29,vertical(-27,29,'#ffe9a7','#fcc44f','#da7827'),'#702742',2.4);
    dot(0,0,24,ball(-4,-15,37,'#ee94ff','#af53da','#652aa8','#8739d1'),'#693384',2.1);
    shape('M-16-13Q-9-21-2-20M3-20L7-19',null,'#ffd7fa',2.2);
    const lift=2*sin(t*4);
    arrow(0,lift-2,12,-PI/2,'#fffae5','#512076');
    shape('M-4 14V17M4 14V17',null,'#ffd5fc',2.2);
    glint(-15,6,3.8+1.5*sin(t*4));glint(18,-6,3.4-1.6*sin(t*4));
  }
  const sprites={fish,star,bubble,fan,gate:t=>portal(t,false),exit:t=>portal(t,true),spring,spike,pin,flip};
  window.prop=function(ctx,type,x,y,t=0,angle=0,scale=1){
    const draw=sprites[type];
    if(!draw||!scale)return;
    c=ctx;
    pose(x,y,angle,scale);
    c.lineCap=c.lineJoin='round';
    draw(t);
    pop();
  };
})();

