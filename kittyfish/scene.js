// Winter backdrops for Kitty's fish. All measurements are in playfield units.
(()=>{
'use strict';
const themes=[
  ['#51b5a8','#d6f5c5','#91d8b8','#287f79','#fff8c2'],
  ['#4890cd','#c6efff','#80cbe3','#325883','#fbffff'],
  ['#e58697','#ffe5cd','#ffb8bf','#b55471','#fff0ad'],
  ['#544b9f','#ac9be1','#ffc3c1','#4a428a','#ffdabc'],
  ['#f68e66','#ffe2ad','#f4ac73','#af6344','#fff4ba'],
  ['#17798b','#92e0d1','#f7f3b7','#156d76','#ffefb6']
];
let paper;
function texture(c,w,h){
  if(!paper){
    paper=document.createElement('canvas');
    paper.width=paper.height=192;
    const g=paper.getContext('2d'),img=g.createImageData(192,192);
    let seed=684;
    for(let i=0;i<img.data.length;i+=4){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const grey=seed>>31?255:0;
      img.data[i]=img.data[i+1]=img.data[i+2]=grey;
      img.data[i+3]=(seed>>>24)%13;
    }
    g.putImageData(img,0,0);
  }
  c.save();
  c.scale(.72,.72);
  c.fillStyle=c.createPattern(paper,'repeat');
  c.fillRect(-w,-h,2*w,2*h);
  c.restore();
}
window.drawScene=function(c,chapter,w,h){
  const k=chapter%6,A=w/2,B=h/2,[top,mid,bot,ink,glow]=themes[k];
  let seed=57473+k;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const TAU=Math.PI*2;
  const at=(x,y,scale,fn,angle=0)=>{
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);fn();c.restore();
  };
  const rect=(x,y,w,h,f,r=0)=>{
    c.fillStyle=f;
    if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
    else c.fillRect(x,y,w,h);
  };
  const paint=(p,f,s,l=2)=>{
    if(f){c.fillStyle=f;c.fill(p)}
    if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke(p)}
  };
  const path=(d,f,s,l)=>paint(new Path2D(d),f,s,l);
  const dot=(x,y,r,f,ry=r,s,l)=>{
    const p=new Path2D();p.ellipse(x,y,r,ry,0,0,TAU);paint(p,f,s,l)
  };
  const gradient=(g,colors)=>{
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  };
  const lg=(a,b,...colors)=>gradient(c.createLinearGradient(0,a,0,b),colors);
  const rg=(x,y,r,...colors)=>gradient(c.createRadialGradient(x,y,0,x,y,r),colors);
  const halo=(x,y,r,tint)=>dot(x,y,r,rg(x,y,r,tint,tint.slice(0,7)+'00'));
  const spark=(x,y,r,f)=>at(x,y,r,()=>path('M0 -1Q.08 -.08 .72 0Q.08 .08 0 1Q-.08 .08 -.72 0Q-.08 -.08 0 -1',f));
  const flake=(x,y,r,f)=>at(x,y,r*.05,()=>{
    for(let i=0;i<6;i++){
      c.rotate(TAU/6);
      path('M0 0V-19M-5 -14L0 -9L5 -14',null,f,2.4);
    }
    dot(0,0,4,f);
  },rand()*.45);
  function wall(){
    rect(-A,-B,w,h,lg(-B,B,top,mid,bot));
    halo(0,-68,440,glow+'64');
    if(k===3||k===5)return;
    for(let i=-Math.ceil(A/65);i<=A/65;i++){
      const x=i*65;
      if(k===2){
        rect(x-12,-B,24,h,'#fffbe32b');
        rect(x-17,-B,2,h,'#fffbe32e');rect(x+15,-B,2,h,'#fffbe32e');
      }else if(k===4||k===1){
        rect(x-33,-B,3,h,ink+'16');
        rect(x-30,-B,2,h,'#ffffff3e');
        rect(x-28,-B,57,h,i%2?'#ffffff0d':'#652b1405');
        for(let j=0;j<12;j++){
          at(x+rand()*43-23,-B+rand()*h,rand()*.9+.35,()=>path('M0 0Q-3 15 0 31T0 85',null,ink+'0f',1.8));
        }
      }
      for(let j=-Math.ceil(B/65);j<=B/65;j++){
        const y=j*65;
        if(!k){
          rect(x-31,y-31,62,62,ink+'0b',6);
          rect(x-30,y-30,60,59,'#ffffe71b',5);
          path('M'+(x-28)+' '+(y+18)+'v-42q0-5 5-5h41',null,'#ffffff30');
        }
        if((i+j)%2===0)continue;
        if(!k||k===2){
          at(x,y,.74,()=>{
            dot(0,3,7,ink+'16',5.5);
            for(let d=-1;d<=1;d++)dot(d*6,d?-4:-7,2.45,ink+'16',3.3);
          },i%2?.32:-.32);
        }else if(k===1)flake(x,y,10,'#ffffff47');
        else for(let v=-1;v<=1;v+=2)dot(x+v*21,y,2,ink+'20');
      }
    }
    rect(-A,-B,w,h,lg(-B,B,ink+'38',mid+'00',mid+'75',mid+'00',ink+'35'));
  }
  function pine(x,y,s,color,snow){
    at(x,y,s,()=>{
      rect(-6,-45,12,53,color,3);
      for(let i=0;i<4;i++)at(0,-i*29,1-i*.17,()=>{
        path('M0 -92Q-17 -41 -50 -17Q-46 -11 -25 -15L-30 -8Q-4 3 22 -6L17 -14Q32 -8 48 -14Q20 -43 0 -92Z',color);
        if(snow)path('M0 -92Q-16 -46 -48 -18Q-42 -9 -21 -26Q-16 -20 -6 -31Q-2 -26 10 -36Q19 -22 27 -26Q44 -9 48 -14Q18 -49 0 -92Z',snow);
      });
    });
  }
  function landscape(){
    if(k!==3&&k!==5&&k!==1)return;
    if(k===1){
      for(const d of [-1,1]){
        c.save();c.scale(d,1);
        at(132,-B-27,1,()=>{
          wood(-35,-12,A*1.35,35);
          rect(-31,-10,A*1.35,29,'#905d5644',4);
        },.71);
        c.restore();
      }
    }
    if(k===3){
      const x=-Math.max(190,Math.min(A*.50,296)),y=-B*.4;
      halo(x,y,137,'#ffffbb85');
      at(x,y,Math.min(1,A/362),()=>{
        path('M12 -43 A45 45 0 1 0 44 19 A43 43 0 0 1 12 -43',lg(-44,44,'#fffde7','#ffe99c'));
        spark(20,-8,8,'#fff6bc');
      });
      for(let i=0;i<w*.28;i++){
        const x=rand()*w-A,y=rand()*h*.74-B;
        if(i%7)dot(x,y,rand()*1.7+.35,'#fffdeabf');
        else spark(x,y,3+rand()*7,'#fffdea');
      }
    }
    for(let i=0;i<3;i++){
      const y=B-155+i*44;
      const p=new Path2D();
      p.moveTo(-A,B);
      for(let j=-A;j<A+70;j+=55)p.lineTo(j,y+Math.sin(j*.017+i*3)*31+rand()*15);
      p.lineTo(A+70,B);p.closePath();paint(p,i===1?'#fffffb40':ink+'16');
      for(let j=-A;j<A+35;j+=13+rand()*32)pine(j,y+40+rand()*27,(.3+i*.16)*(.5+rand()),ink+'24');
    }
    for(const dir of [-1,1]){
      const x=Math.max(227,Math.min(380,A-24));
      for(let i=x+50;i<A+85;i+=75)pine(dir*i,B-70-rand()*45,1.3+rand()*2,ink+'50','#ffffff55');
    }
  }
  function weather(){
    if(k===1||k===3||k===5){
      for(let i=0;i<w*.19;i++){
        const x=rand()*w-A,y=rand()*h-B,r=rand()*3;
        if(Math.abs(x)>190&&i%8===0)flake(x,y,6+rand()*10,'#ffffffa6');
        else dot(x,y,r,'#ffffff85');
      }
    }
    for(let i=0;i<w*.085;i++){
      const x=rand()*w-A,y=rand()*h-B;
      halo(x,y,rand()*22+6,'#ffffed62');
      if(i%3===0)spark(x,y,rand()*8+3,'#ffffebbb');
    }
  }
  function wood(x,y,len,thick){
    rect(x+2,y+5,len,thick,'#562d3952',6);
    rect(x,y,len,thick,lg(y,y+thick,'#ffe29e','#eea05c','#b86240'),5);
    rect(x+1,y+1,len-2,3,'#fff5b0',3);
    rect(x+2,y+thick-4,len-4,2,'#76383c64',2);
    for(let i=0;i<len/13;i++)rect(x+5+rand()*(len-30),y+5+rand()*(thick-11),rand()*19+3,1.5,'#8e3f3739',2);
  }
  function pane(x,y){
    at(x,y,1,()=>{
      rect(-110,-161,220,322,ink+'6b',100);
      rect(-107,-166,214,318,'#fff8d9',92);
      rect(-100,-157,200,302,'#e1a377',81);
      c.save();c.beginPath();c.roundRect(-93,-149,186,289,76);c.clip();
      rect(-94,-150,188,300,lg(-147,132,'#4779af','#9edff2','#fff7cc'));
      for(let i=0;i<30;i++)dot(rand()*180-90,rand()*196-138,rand()*3,'#ffffffbe');
      for(let i=-95;i<120;i+=17)pine(i,90+rand()*8,rand()*.42+.21,'#72b0cb');
      dot(-64,121,207,'#dcf7ff',60);
      rect(12,46,57,51,'#c87362');rect(45,12,10,30,'#a35853');
      path('M0 49L40 14L78 49Z','#985661');
      path('M-3 49L40 14L77 49',null,'white',10);
      rect(24,60,14,20,'#fff9b4',2);rect(47,60,14,20,'#fff9b4',2);
      halo(42,69,67,'#ffec9593');
      pine(-54,112,1.19,'#38808a','#ddf8ff');
      dot(55,149,189,'#fffef8',53);
      path('M-188 80L-23 -160H40L-121 74M-113 100L58 -163H78L-103 105','#ffffff21');
      rect(-5,-150,11,308,'#fff7dd');rect(-110,-16,220,11,'#fff7dd');
      c.restore();
      wood(-125,118,250,27);
    });
  }
  function cupcake(n){
    const pal=enamel[n];
    path('M-29 -42H29L21 0H-21Z',lg(-42,0,pal[1],pal[2]),'#9f5364',2);
    for(let i=-2;i<=2;i++)path('M'+(i*10)+' -35L'+(i*7)+' -5',null,pal[0]+'c9',4);
    dot(0,-39,31,'#894044',13);
    const icing=n%2?'#fff6ca':'#ffb1c8';
    for(let i=0;i<3;i++){
      const y=-47-12*i;
      dot(i%2?-1:2,y,30-7*i,lg(y-10,y+11,'#fffae9',icing,'#de8791'),11,'#b55c6e',1);
      for(let j=0;j<4;j++)at(-16+i*4+rand()*(32-i*7),y-6+rand()*9,1,()=>{
        rect(-3,0,6,2.4,enamel[j][1],1);
      },rand()*3);
    }
    path('M3 -80Q0 -93 10 -97',null,'#8e6241',3);
    dot(3,-81,7,rg(2,-84,10,...enamel[0]));
    dot(1,-83,2,'#fff6db');
  }
  function spool(n){
    const pal=enamel[n];
    rect(-8,-77,16,75,'#bf7344',4);
    rect(-26,-15,52,15,lg(-15,0,'#ffdaa0','#ad5d31'),5);
    rect(-24,-62,48,50,lg(-63,-10,...pal),8);
    for(let i=0;i<8;i++){
      at(0,-55+i*5.5,1,()=>path('M-21 -2Q-8 -3 20 1',null,pal[0]+'9e',2.2),rand()*.16-.1);
    }
    rect(-26,-70,52,11,lg(-70,-59,'#fff5b5','#d28a43'),4);
    rect(-17,-66,12,2,'#fff6ac',2);
  }
  function wool(x,y,s,n){
    const p=enamel[n];
    at(x,y,s,()=>{
      dot(10,0,45,'#7c413753',6);
      c.save();
      c.beginPath();c.arc(0,-40,41,0,TAU);c.clip();
      dot(0,-40,41,rg(-19,-62,63,...p));
      for(let i=0;i<=7;i++){
        c.translate(0,-40);c.rotate(.61+rand()*.6);
        for(let j=0;j<=4;j++){
          c.translate(0,5);
          path('M-48 -16Q-15 -39 48 -18',null,p[2]+'80',5);
          path('M-48 -17Q-15 -40 48 -19',null,p[0]+'90',2.8);
        }
        c.translate(0,-25);
        c.translate(0,40);
      }
      c.restore();
      dot(0,-40,41,null,41,p[2],2);
      path('M26 -9Q32 6 73 -2T109 7',null,p[1],4);
    });
  }
  function shelves(dir){
    if(A<226||k===3||k===5)return;
    c.save();c.scale(dir,1);
    const x=Math.max(219,Math.min(A*.73,355));
    c.globalAlpha=Math.min(.99,.74+(A-240)/290);
    if((dir<0||k===1)&&k!==4)pane(x+89,0);
    else for(let row=0;row<3;row++){
      const y=206-row*145;
      wood(x-12,y,236,18);
      for(let i=0;i<4;i++)at(x+17+i*56,y,.78+rand()*.17,()=>{
        const color=['#dd675b','#f2bf59','#629c98','#d38198'][(i+row)%4];
        if(k===2)cupcake((row+i)%4);
        else if(k===4&&(i%2===0||row===2))spool((i+row)%4);
        else if(k===4||(row===0&&i%2===0)){
          rect(-24,-59,48,59,'#fff2cb',8);
          rect(-18,-110,7,70,'#bb6450',3);rect(-9,-94,7,53,'#418084',3);
          rect(10,-100,9,65,'#efab52',3);dot(14,-102,11,'#efaa5a',18);
          rect(-24,-57,48,57,color,8);
          rect(-28,-58,56,11,'#fff1c8',5);
          flake(0,-26,13,'#fff3d4');
        }else{
          rect(-24,-83,48,83,'#fff5d5',12);
          rect(-19,-76,38,70,color,9);
          rect(-23,-87,46,16,'#9b6151',5);
          rect(-15,-64,6,25,'#ffffff68',5);
          rect(-21,-47,42,27,'#fff1cf',4);
          dot(0,-34,6,color);
        }
      });
    }
    if(A>x+289)pane(x+383,0);
    c.restore();
  }
  // A spruce branch is made of sprigs, each with a lit and a shaded face.
  const greens=k===1||k===3?['#203e64','#26677c','#45959c','#88ced0','#e6fbff']:
    ['#12504f','#17745b','#37a265','#93cc78','#e6f4bd'];
  function sprig(x,y,size,angle,frost){
    at(x,y,size,()=>{
      path('M-3 -5L-9 -19L4 -16L3 -26L20 -19Q21 -23 15 -31L37 -19L38 -27L54 -13L53 -20L80 0L53 22L57 13L38 23L40 17L26 26L26 19L5 29L12 16L-6 21L-2 9Z',greens[0]);
      path('M-6 0Q31 3 68 -1',null,'#895132',4);
      for(let d=-1;d<=1;d+=2){
        for(let i=0;i<11;i++){
          const a=3+i*5.5;
          const len=21+rand()*12-i*.84;
          at(a,d*2,len/25,()=>{
            path('M-3 3Q-3 -15 5 -25Q8 -26 6 -19Q4 -2 0 3Z',greens[1+(i%2)]);
          },(d>0?Math.PI:0)-d*(.1+rand()*.32+i*.065));
        }
      }
      for(let i=0;i<12;i++){
        const d=i%2?1:-1;
        at(i*5,d*1,.6+rand()*.36,()=>{
          path('M-3 3Q-3 -15 4 -24Q8 -24 6 -18Q4 -2 0 3Z',greens[d===-1?3:2]);
        },(d>0?Math.PI:0)-d*(.56+rand()*.45));
      }
      if(frost)path('M-5 -14Q1 -29 15 -23Q19 -33 32 -23Q47 -25 50 -11Q42 -6 33 -13Q29 -3 20 -14Q11 -6 6 -14Q0 -7 -5 -14','#fffef2');
    },angle);
  }
  function berries(x,y,s){
    at(x,y,s,()=>{
      for(const [a,b] of [[-6,-6],[5,-5],[-2,5]]){
        dot(a,b+2,7,'#3f2a3880');
        dot(a,b,6.6,rg(a-2,b-3,8.5,'#ffb48f','#f4423b','#a82a43'));
        dot(a-2,b-3,1.8,'#fff6d8');
      }
    });
  }
  function bow(x,y,s,angle){
    at(x,y,s,()=>{
      for(let j=0;j<2;j++){
        c.scale(-1,1);
        path('M0 0Q10 10 40 6Q42 29 17 42L16 32L5 34Q14 20 0 0','#8c2546');
        path('M0 0Q10 12 32 8Q28 28 17 38L17 29L8 32Q17 15 0 0',lg(0,43,'#a92138','#ff725a','#ed3d3f'));
        path('M4 0Q40 -33 40 -10Q43 10 35 17Q28 21 4 6Z',lg(-15,19,'#ff9b72','#ef3d37','#8d1d39'),'#991934',1.8);
        path('M4 4Q33 18 35 10Q38 -1 4 4','#7d1d38');
        path('M8 -2Q25 -14 33 -11',null,'#ffbf95',3);
        path('M12 0L26 -4',null,'#ff976c',2);
      }
      rect(-9,-7,18,18,lg(-7,11,'#ffb19b','#ff5247','#b02343'),5);
      rect(-6,-5,9,3,'#ffd3b4',2);
    },angle);
  }
  const enamel=[
    ['#ffb995','#fc4b43','#992342'],
    ['#fff8ae','#ffbf3d','#cb5634'],
    ['#cefff0','#42cfc2','#267496'],
    ['#fff1c8','#f18eb4','#9d3a80']
  ];
  function ornament(x,y,r,num){
    const pal=enamel[num], gold=lg(y-r-13,y-r,'#fff4aa','#d4772e','#fff09e');
    path('M'+x+' '+(-B)+'V'+(y-r-8),null,'#9b6624',2.4);
    path('M'+(x+.5)+' '+(-B)+'V'+(y-r-8),null,'#ffe384',1);
    dot(x,y-r-9,3,null,3,'#bb782f',2.5);
    rect(x-6,y-r-7,12,10,gold,2);
    at(x,y,r/22,()=>{
      dot(1,2.3,22,'#73444847',23);
      dot(0,0,22,rg(-6,-10,32,...pal),22,pal[2],1.2);
      path('M-16 -9Q-14 -14 -8 -15',null,'#fff8de',3.6);
      path('M-16 9Q-9 22 6 18',null,pal[0]+'9c',2);
      if(num%2===0)flake(5,2,11,'#fffad3');
      else{
        path('M-19 -5L-10 4L-1 -5L8 4L19 -5M-19 0L-10 9L-1 0L8 9L19 0',null,'#ffffcd',2);
        dot(-10,-5,2,'#ffffcf');dot(8,-5,2,'#ffffcf');
      }
    });
  }
  function lights(){
    if(k===2){
      const size=60;
      for(let i=-Math.floor(A/size);i<=A/size;i++){
        const x=i*size,y=-B+34;
        rect(x-31,-B,62,38,'#9c2443');
        dot(x,y+3,30,'#b6516f',25);
        const col=i%2===0?'#fff5dc':'#f46c7b';
        rect(x-30,-B,60,35,col);
        dot(x,y,30,col,24);
        path('M'+(x-22)+' '+(y+6)+'q20 23 43 0',null,'#ffffff6b',5);
      }
    }
    const sag=x=>-B+26+Math.min(51,(B-380)*.52)+16*Math.cos(x*.020);
    const p=new Path2D();
    p.moveTo(-A,sag(-A));
    for(let i=-A+1;i<=A+1;i+=2)p.lineTo(i,sag(i));
    paint(p,null,'#234950a6',5);
    const bulbs=['#ffab60','#fffba0','#ff7482','#89ffff','#fff589'];
    for(let i=-Math.ceil(A/38);i<=A/38;i++){
      const x=i*38+6,y=sag(x);
      at(x,y,.9+rand()*.18,()=>{
        const color=bulbs[(i+100+k)%bulbs.length];
        rect(-4,-2,8,11,'#224447',3);
        rect(-3,4,6,2,'#fffabe5e',1);
        halo(0,14,32,color+'ca');
        halo(0,14,17,color);
        dot(0,14,6,color,8);
        dot(-1,13,3.8,'#ffffd8',5.7);
      },rand()*.62-.31);
    }
  }
  function frame(){
    const x=A-19, extra=Math.min(62,(A-240)*.17);
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      const y=-B+115+Math.min(63,(B-380)*.58);
      ornament(x-extra,y+(dir>0?34:9),18+extra*.12,(k+(dir>0?2:1))%4);
      if(A>366)ornament(x-extra-65,y-(dir>0?5:21),20,(k+(dir>0?1:2))%4);
      c.restore();
    }
    lights();
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      at(A,-B,1+extra*.006,()=>{
        for(let i=0;i<6;i++)sprig(-i*19,-11,.92+rand()*.4,2.5+rand()*.52,i%3===0);
        for(let i=0;i<4;i++)sprig(14,i*18,.86+rand()*.3,1.51+rand()*.26,i===1);
        sprig(-9,6,1.3,2.46,true);
        sprig(-20,11,1.06,2.94,false);
        berries(-90,22,1);berries(-4,78,.97);
        bow(-43,28,.94,-.44);
      });
      c.restore();
    }
  }
  function cocoa(x,y,s,pink){
    at(x,y,s,()=>{
      dot(6,1,55,'#522b4d60',8);
      path('M29 -51C71 -62 62 -8 30 -15',null,'#823041',15);
      path('M29 -53C69 -62 63 -11 29 -17',null,pink?'#ef5f67':'#5cafab',12);
      path('M32 -56Q58 -62 55 -41',null,'#fff6ce95',3);
      path('M-37 -65Q-38 -4 -21 -1Q0 5 21 -1Q38 -4 37 -65Z',lg(-63,6,...enamel[pink?0:2]),'#9a3940',1.4);
      path('M-24 -46Q-24 -24 -20 -15',null,'#fff9de5c',6);
      flake(4,-27,15,'#ffffde');
      dot(0,-62,37,'#ffeebe',11);dot(0,-62,33,'#954832',8);
      dot(0,-60,32,'#663038',6);
      for(const [a,b] of [[-5,-65],[8,-62],[-15,-61]])at(a,b,1,()=>{
        rect(-6,-6,12,12,lg(-5,5,'#ffffff','#ffcfbc'),4);
      },rand()*.8);
      path('M22 -61L35 -105C39 -117 54 -112 51 -100',null,'#fff7dd',9);
      path('M20 -69l8 3M23 -79l8 4M26 -90l8 4M29 -100l8 4M36 -112l5 8M52 -109l-6 6',null,'#dc4445',4);
      path('M-13 -87C-43 -112 9 -122 -17 -155M4 -81C-17 -99 20 -107 1 -126',null,'#fffef2a3',5);
    });
  }
  function gift(x,y,s,n,rot){
    at(x,y,s,()=>{
      const ribbon=n===1?'#e34950':'#ffce55',p=enamel[n];
      dot(3,3,52,'#572a4659',6);
      rect(-43,-69,86,69,lg(-69,0,p[2],p[1],p[2]),5);
      for(let i=-3;i<=3;i++)for(let j=1;j<=4;j++)dot(i*12,-j*12,2.4,'#ffffd576');
      rect(-47,-76,94,19,lg(-76,-57,p[0],p[1]),4);
      rect(-9,-76,18,76,ribbon,2);
      rect(-8,-76,3,75,'#ffffff48',1);
      for(let i=0;i<2;i++){
        c.scale(-1,1);
        path('M0 -77C35 -75 27 -116 0 -77',null,ribbon,6);
      }
      dot(0,-77,7,ribbon,6);
    },rot);
  }
  function foreground(){
    const out=k===3||k===5;
    const floor=B-42-Math.min(69,(B-380)*.3), wide=Math.min(1,(A-240)/168);
    if(out){
      dot(0,floor+65,A*1.6,'#a1cce3',80);
      dot(-A*.53,floor+66,A,'#fffcf4',100);
      dot(A*.66,floor+95,A,'#f1f8ff',125);
      dot(0,floor+90,A*1.34,'#bbdbec',90);
    }else{
      rect(-A,floor,w,B-floor,'#bc6a43');
      wood(-A-7,floor-3,w+14,B-floor+10);
      rect(-A,floor,w,16,lg(floor,floor+16,'#ffeac1','#fdbd76'));
      rect(-A,floor+16,w,4,'#853b3355');
      rect(-A,floor+20,w,2,'#fff7c761');
    }
    const scale=.75+wide*.46;
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      const x=Math.min(A-31-45*wide,525);
      if(k===5||k===3){
        const tx=Math.max(318+wide*65,Math.min(A*.82,590));
        at(tx,floor,.88+wide*.38,()=>{
          pine(0,0,3.92,k===5?'#165e5d':'#3e5b7c','#dcfcfe');
          for(let j=0;j<4;j++)for(let i=-j-1;i<=j+1;i++){
            const px=i*27,py=-444+j*94+Math.cos(i/(j+1)*1.62)*35;
            halo(px,py,22,'#fff473a3');dot(px,py,5,'#fff4ae');
            if(i%2===0&&k===5)dot(px+9,py+19,10,rg(px+6,py+12,15,...enamel[Math.abs(i+j)%3]));
          }
        });
      }
      if(wide>.33)gift(x-63*wide,floor,.74*scale,dir<0?3:0,-.08);
      if(k===4)wool(x,floor+10,scale,dir>0?0:2);
      else if(k===2&&dir>0)at(x,floor+6,scale,()=>cupcake(0));
      else if(dir<0&&(k===0||k===1||k===2))cocoa(x,floor+6,scale,k!==2);
      else gift(x,floor+9,scale,dir<0?2:1,.09);
      at(A,B,.93+wide*.42,()=>{
        for(let i=0;i<5;i++)sprig(-i*20,13,1.12-i*.08,3.68-i*.1,i===3);
        sprig(14,-7,1.15,4.35,true);
        berries(-42,-15,1.1);berries(-91,-7,.83);
      });
      c.restore();
    }
  }
  c.save();
  c.translate(A,B);
  c.lineCap=c.lineJoin='round';
  wall();
  landscape();
  shelves(-1);shelves(1);
  weather();
  // Keep the focus in the centre of the puzzle even in landscape mode.
  c.save();c.scale(A,B);
  rect(-1,-1,2,2,rg(0,0,1.35,ink+'00',ink+'00',ink+'57'));
  c.restore();
  foreground();
  frame();
  texture(c,w,h);
  c.restore();
};
})();

