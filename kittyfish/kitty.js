// Китти. Точка привязки — рот. Размеры в единицах игрового поля.
(() => {
  'use strict';
  const {sin, cos, PI, hypot, min, max} = Math;
  const ink = '#382939', fur = '#575269', cream = '#fff5db', trim = '#fff6db';
  const paths = new Map();
  function path(d){
    if (typeof d !== 'string') return d;
    if (!paths.has(d)) paths.set(d,new Path2D(d));
    return paths.get(d);
  }
  function draw(c,d,fill,outline,weight=2) {
    d=path(d);
    if(fill){c.fillStyle=fill;c.fill(d)}
    if(outline){c.strokeStyle=outline;c.lineWidth=weight;c.stroke(d)}
  }
  function border(c,d,fill,weight=2.6){
    draw(c,d,null,trim,weight+4.4);
    draw(c,d,fill,ink,weight);
  }
  function dot(c,x,y,rx,ry,col,rotation=0){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,rotation,0,2*PI);c.fill();
  }
  function shade(c,y0,y1,...colors){
    const gradient=c.createLinearGradient(0,y0,0,y1);
    colors.forEach((value,i)=>gradient.addColorStop(i/(colors.length-1),value));
    return gradient;
  }
  function clipped(c,d,fn){
    c.save();c.clip(path(d));fn();c.restore();
  }
  function pair(c,fn){
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);fn(dir);c.restore();
    }
  }
  function smooth(a,b,t){
    const s=min(1,max(0,(t-a)/(b-a)));
    return s*s*(3-2*s);
  }
  const pulse=(a,b,t)=>sin(PI*max(0,min(1,(t-a)/(b-a))));
  function heart(c,x,y,s,r){
    c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);
    draw(c,'M0 9 C-3 6 -14 -1 -8 -7 Q-4 -11 0 -6 Q5 -11 9 -6 C13 0 4 6 0 9Z',shade(c,-9,9,'#ff838a','#fd2454'),cream,1.7);
    dot(c,-5,-4,2,1.1,'#ffdfce',-.68);
    c.restore();
  }
  function tail(c,t,sad,joy) {
    c.save();
    c.translate(23,48);
    c.rotate(min(.21,.045+.112*sin(t*3.2)+.115*sad+.10*joy*sin(t*14)));
    const d='M-5 7 C11 18 40 14 52 -3 L51 1 Q62 -11 59 -25 L62 -21 Q62 -37 53 -42 C43 -48 32 -39 35 -27 C40 -10 23 0 3 -8Z';
    border(c,d,shade(c,-43,12,'#d7cabe','#a1a1b3','#827d93','#70647c'));
    clipped(c,d,()=>{
      draw(c,'M1 0 Q13 1 11 19 L19 18 Q24 4 14 -2 M23 -8 Q36 -4 30 16 L42 12 Q43 -7 33 -12 M30 -20 Q49 -5 68 -14 L63 -3 Q47 2 28 -12',fur);
      draw(c,'M28 -22 Q46 -16 65 -22 L64 -45 L30 -50',fur);
      draw(c,'M32 -27 Q41 -22 44 -26 L45 -24 Q53 -24 61 -30 L57 -50 L31 -47',cream);
      draw(c,'M38 -34 Q40 -42 48 -40',null,'#fff',3);
    });
    c.restore();
  }
  function torso(c,breath){
    c.save();
    c.translate(0,66);c.scale(1-.015*breath,1+.025*breath);c.translate(0,-66);
    const body='M-29 1 Q-40 19 -38 33 C-53 34 -58 62 -37 65 Q0 68 37 65 C58 62 53 34 38 33 Q40 17 29 1Z';
    border(c,body,shade(c,15,66,'#66576d','#a7a5b2','#7a6c85'));
    clipped(c,body,()=>{
      pair(c,()=>{
        draw(c,'M35 42 Q46 35 53 42 L54 49 Q47 44 35 42M34 50 Q42 47 54 54 L51 61 Q48 53 34 50',fur);
      });
      dot(c,0,44,22,22,'#f8e3c9');
      dot(c,0,37,18,23,cream);
    });
    c.restore();
  }
  function scarf(c,t,b){
    c.save();c.translate(0,-b);
    c.save();c.translate(29,20);c.rotate(.17*sin(3*t)-.21);
    draw(c,'M-7 0 Q3 17 -8 26 L-5 29 L-5 26 L1 30 L2 27 L6 30 Q13 11 5 -1Z',shade(c,0,30,'#ae1740','#ed3045','#ce203c'),ink,2.4);
    draw(c,'M-2 17 L8 20 M-4 22 L6 25',null,'#ffb268',2.4);
    c.restore();
    const d='M-34 2 C-49 14 -42 25 -26 28 Q1 35 29 27 C45 24 48 10 34 1Z';
    border(c,d,shade(c,10,31,'#951742','#e42140','#ff5946'),2.3);
    clipped(c,d,()=>{
      for(let i=-4;i<=4;i++){
        c.save();c.translate(i*10,26-i*i*.45);c.rotate(-i*.09);
        draw(c,'M-2 -3 L-1 0 L2 -2',null,'#ff9b746e',1.8);
        c.restore();
      }
    });
    c.save();c.translate(0,28);c.rotate(.14*sin(3.2*t));
    dot(c,0,5,9.7,9.4,ink);dot(c,0,5,7.8,7.6,shade(c,-3,13,'#fff59b','#ffc23b','#e57a09'));
    draw(c,'M-7 7 Q0 4 7 7',null,'#9b4806',1.5);
    dot(c,0,7,2,2.3,'#793516');dot(c,-3,1,2.4,1.2,'#fffce9',-.55);
    c.restore();c.restore();
  }
  function ear(c,flop) {
    c.save();c.translate(34,-47);c.rotate(flop);
    const outer='M-21 -10 C-17 -20 9 -42 17 -37 Q25 -32 18 7 L14 16Z';
    border(c,outer,shade(c,-38,0,'#a79eaa','#747083','#635a72'));
    draw(c,'M-10 -13 C-3 -21 11 -33 14 -31 Q19 -26 13 0 Z',shade(c,-34,-6,'#ffad94','#ec747a','#c75366'),ink,1.7);
    draw(c,'M-4 -12 L-5 -19 L2 -14 L0 -22 L7 -16 L9 -21 L12 -8 L15 -11 L13 -3Z',cream);
    draw(c,'M6 -30 Q11 -35 15 -35',null,'#fff4d6',1.9);
    c.restore();
  }
  function eyes(c,dx,dy,blink,sad,close,smile,age){
    pair(c,dir=>{
      c.translate(22,-24);
      c.rotate(.045);
      c.save();c.translate(0,-21+2*sad);c.rotate(.45*sad);
      draw(c,'M-6 0 Q-1 -5 6 -2',null,ink,2.55);
      c.restore();
      if(blink<.15){
        draw(c,smile?'M-12 0 Q0 -15 13 0':'M-12 -1 Q0 8 13 -2',null,ink,3.8);
        if(smile)draw(c,'M-10 5 Q0 -4 10 5',null,'#6d4e4b7f',1.3);
      }else{
        c.save();c.scale(1,blink);
        const white='M-16 0 C-16 -23 15 -25 16 -1 C17 19 -15 20 -16 0Z';
        draw(c,white,shade(c,-16,11,'#e0c3ad','#fffdf1','#fffdf2'),ink,2.6);
        clipped(c,white,()=>{
          c.translate(-2+dir*dx,dy);
          dot(c,0,0,13.2,15,'#2d2532');
          dot(c,0,0,12,14,shade(c,-15,14,'#003b42','#14845a','#72d34d','#d8fa54'));
          draw(c,'M-9 7 Q-4 15 6 11',null,'#ddff79',1.6);
          dot(c,0,-1,8.4+close,11.3,'#19152a');
          dot(c,0,-6,8,4,'#593e673a');
          dot(c,-dir*4,-6,4.2,4.2,'#fffef1');
          dot(c,dir*5,4,1.9,1.9,'#fffef1');
          dot(c,dir*8,-7,1.3,1.3,'#fffef1');
        });
        draw(c,'M-15 -4 C-13 -21 8 -23 15 -9 Q17 -8 20 -12 Q20 -7 16 -6 L16 -2 Q10 -23 -11 -11Z',ink,ink,1);
        c.restore();
      }
      if(sad>.25){
        dot(c,3,11,9,2.5*sad,'#b8edf4d6');
        const a=(age*1.1+(dir>0?.6:0))%1;
        c.save();c.translate(10,12+a*a*18);c.scale(1-a*a,1-a*a);
        draw(c,'M0 -4 C-10 7 10 7 0 -4Z','#93deff','#fff',1.3);
        dot(c,-1,1,1,1,'#fff');c.restore();
      }
    });
  }
  function face(c){
    const outline='M-53 -24 Q-52 -56 -20 -61 Q-16 -63 -10 -63 L-16 -69 Q-8 -69 -2 -66 L-4 -72 Q6 -70 9 -64 L16 -67 L15 -62 Q48 -58 53 -24 L59 -26 Q58 -19 54 -16 L61 -17 Q59 -11 54 -8 L59 -8 C47 12 23 15 0 16 C-23 15 -47 12 -59 -8 L-54 -8 Q-59 -11 -61 -17 L-54 -16 Q-58 -19 -59 -26Z';
    draw(c,outline,null,trim,6.6);
    draw(c,outline,shade(c,-70,18,'#dcd3c6','#a5a3b2','#9894a8','#d2c2bb','#ffe6c5'),ink,2.7);
    clipped(c,outline,()=>{
      draw(c,'M-24 -69 Q-25 -53 -13 -50 Q-15 -54 -14 -69 M-6 -73 Q-8 -56 0 -41 Q7 -54 6 -73 M15 -68 Q15 -53 12 -49 Q25 -55 24 -64',fur);
      draw(c,'M-5 -59 L0 -47 L0 -53 L3 -54 L4 -63', '#423d5177');
      pair(c,()=>{
        draw(c,'M68 -45 Q54 -46 41 -31 Q48 -35 64 -33 M65 -35 Q50 -29 43 -22 Q57 -25 65 -22 M66 -22 Q53 -20 45 -14 Q55 -12 66 -10',fur);
        draw(c,'M0 -26 C-2 -15 5 -11 15 -9 Q28 -7 33 -13 L31 -9 L43 -13 L38 -9 L55 -10 L50 -7 L60 -7 L59 18 H-2Z',shade(c,-10,17,'#fff9e6','#ffe9c9'));
        dot(c,38,-6,9,5,'#ff838299',-.2);
        draw(c,'M34 -7 L35 -5 M39 -8 L40 -6 M44 -9 L45 -7',null,'#f9757a',1.45);
      });
      draw(c,'M-48 -39 Q-39 -56 -19 -59 M-15 -60 L-11 -60',null,'#ffe7c0b3',2.2);
    });
  }
  function muzzle(c,open,sad,lick,near){
    c.save();
    c.translate(0,-2.5);
    if(sad>.25){
      draw(c,'M-8 7 Q0 -3 8 7',null,ink,2.7);
    }else{
      if(open>.06){
        c.save();c.scale(.79+.33*open+.1*near,open);
        const d='M-11 0 Q0 -2 11 0 Q8 15 0 15 Q-8 15 -11 0Z';
        draw(c,d,shade(c,0,15,'#47182e','#ab3341'),ink,2.5);
        clipped(c,d,()=>{
          dot(c,0,13,9,6,'#ff7991');
          draw(c,'M-5 11 Q-2 8 2 9',null,'#ffb4a2',1.6);
          draw(c,'M-9 0 L-7 5 L-4 0 M9 0 L7 5 L4 0',cream);
        });
        c.restore();
      }
      draw(c,'M-13 -2 Q-10 5 0 -1 Q10 5 13 -2',null,ink,2.25);
    }
    draw(c,'M0 -1 L0 -4',null,ink,1.9);
    draw(c,'M-5 -6 C-5 -10 5 -10 5 -6 Q4 -4 0 -3 Q-4 -4 -5 -6Z','#f48583',ink,1.9);
    dot(c,-1.7,-7,1.7,.8,'#ffdfc8');
    if(lick>.03){
      c.save();c.translate(2,1);c.rotate(.66*sin(PI*lick));c.scale(1,lick);
      draw(c,'M-4 0 C-9 -16 7 -15 4 0','#ff8994','#922745',1.3);
      c.restore();
    }
    c.restore();
    pair(c,()=>{
      dot(c,18,-4,1,1,'#886563');dot(c,22,-2,1,1,'#886563');dot(c,18,0,1,1,'#886563');
      const whiskers='M24 -5 Q49 -12 72 -8 M26 -1 Q49 -3 68 7 M23 3 Q42 5 54 15';
      draw(c,whiskers,null,'#4e32427f',2.6);
      draw(c,whiskers,null,'#fff8df',1.7);
    });
  }
  function paw(c,lift,targetX,targetY,point){
    const ax=23,ay=34;
    const px=16+(targetX-16)*lift+12*sin(PI*lift);
    const py=56+(targetY-56)*lift;
    const arm=new Path2D();
    const mx=ax+8*lift,my=ay+14-15*lift;
    arm.moveTo(ax,ay);arm.quadraticCurveTo(mx,my,px,py);
    draw(c,arm,null,ink,23);
    draw(c,arm,null,shade(c,ay-8,ay+20,'#a8a6b8','#9791a8','#7d768b'),18);
    c.save();
    c.translate((ax+2*mx+px)/4,(ay+2*my+py)/4);
    c.rotate(Math.atan2(py-ay,px-ax)-PI/2);
    draw(c,'M9 -7 Q3 -4 -2 -5 Q3 -1 9 -2 M9 0 Q4 3 2 3 Q6 5 9 4',fur);
    c.restore();
    c.save();c.translate(px,py);
    c.rotate(lift*(-.26+(point?-.42:0)));
    if(point&&lift>.35){
      draw(c,'M-10 0 C-16 -9 -12 -18 -7 -17 Q-2 -17 -2 -10 C16 -13 17 10 4 11 Q-8 13 -10 0Z',shade(c,-14,10,'#fff','#ffefcf','#ecc4ad'),ink,2.1);
      draw(c,'M-2 -10 Q-1 -8 -2 -6 M5 -9 L5 -6',null,'#b58679',1.3);
      dot(c,-8,-12,2.9,3.3,'#ff9295');
      dot(c,0,1,5,4,'#ff9b94');
    }else{
      draw(c,'M-13 2 C-13 -10 3 -14 10 -6 Q16 -1 13 6 Q10 12 -3 11 Q-14 11 -13 2Z',shade(c,-8,11,'#fff','#fff2da','#ebc1ac'),ink,2.4);
      if(lift>.52){
        dot(c,0,4,5.7,4.1,'#fd9394');
        for(let i=-1;i<=1;i++)dot(c,i*6,-4+i*i*2,2,2.4,'#f68788');
      }else{
        draw(c,'M-5 10 Q-6 7 -5 5 M3 10 Q2 7 3 6',null,'#9b7270',1.6);
      }
    }
    c.restore();
  }
  window.drawKitty=function drawKitty(c,x,y,t,emotion='idle',age=0,fishX=x,fishY=y-150){
    c.save();
    c.lineJoin=c.lineCap='round';c.translate(x,y);
    const win=emotion==='win', pet=emotion==='pet', lose=emotion==='lose';
    const happy=win||pet;
    const sad=lose?smooth(0,.27,age):0;
    const dx=Number.isFinite(fishX)?fishX-x:0,dy=Number.isFinite(fishY)?fishY-y:-150;
    const dist=hypot(dx,dy),near=happy||lose?0:1-smooth(48,170,dist);
    const breath=sin(t*3.35);
    const gazeX=dx/max(40,dist),gazeY=dy/max(40,dist);
    const p=t%5.3;
    const point=happy||lose?0:(1-near)*(smooth(.45,.82,p)-smooth(1.95,2.36,p));
    const nibble=win?(1-smooth(.48,.8,age))*(.5+.5*cos(age*31)):0;
    const joy=win?smooth(.14,.37,age):pet?1:0;
    const hop=win?pulse(.25,.72,age)+.63*pulse(.74,1.1,age):0;
    const excited=win?joy*(1-smooth(1.05,1.41,age)):0;
    const b=1.35*breath+near*2+2*nibble-6*sad+(pet?1.4*sin(t*24):0);
    const tilt=(pet?.13*sin(age*7):win?.1*cos(age*10):.048*gazeX+.021*sin(t*2.7)+.073*point);
    const blink=happy?0:1-max(pulse(2.42,2.63,t%4.36),pulse(4.21,4.36,t%6.45));
    const beg=point*(.6+.4*sin(11*p));
    const opening=win?nibble:pet?.34:near+beg*.84;
    const hx=happy?0:gazeX*3;
    const hy=-b;
    dot(c,0,65,56-8*hop,4,'#45213340');dot(c,0,66,42-8*hop,2.6,'#4022334f');
    c.translate(0,-9*hop);
    tail(c,t,sad,joy);
    torso(c,breath);
    scarf(c,t,b);
    c.save();c.translate(hx,hy);c.rotate(tilt);
    c.scale(1+.025*hop,.985-.06*hop);
    pair(c,dir=>{
      const flick=pulse(.15,.43,(t+(dir>0?0:1.75))%3.1);
      ear(c,.77*sad+.19*flick+.07*breath+.12*hop+.11*joy);
    });
    face(c);
    eyes(c,3.7*gazeX,3.5*gazeY+5*sad,blink,sad,near,happy,age);
    muzzle(c,opening,sad,win?pulse(.70,1.07,age):0,near);
    c.restore();
    pair(c,dir=>{
      if(dir<0&&point>.01)paw(c,point,25-hx-3*beg,hy+14-3*beg,true);
      else paw(c,max(excited,pet?.93:0),pet?45:61,pet?7:-5-5*sin(age*15)*dir,false);
    });
    if(happy)for(let i=0;i<3;i++){
      const phase=(age*1.17+i*.38)%1;
      const side=i===1?-1:1;
      heart(c,side*(61+11*sin(phase*3+i*1.5)),-26-53*phase,(i===2?.62:1)*sin(phase*PI),.35*side);
    }
    c.restore();
  };
})();

