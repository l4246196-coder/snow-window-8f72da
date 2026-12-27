'use strict';

// Один снимок с тремя увеличениями. Время, позы и освещение при кадрировании
// остаются неизменными. Маленькие детали рисуем в разрешении выбранного плана.
function nightPhoto(canvas, rooms) {
  const views={
    wide:[0,0,1230],
    clock:[72,213,330],
    screen:[741,224,242],
    window:[296,42,455]
  };
  const frame=document.createElement('canvas');
  const out=canvas.getContext('2d'), c=frame.getContext('2d');
  let last;
  function rect(x,y,w,h,fill,r=0) {
    c.beginPath(); c.roundRect(x,y,w,h,r);
    c.fillStyle=fill; c.fill();
  }
  function glow(x,y,r,color) {
    const grad=c.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,color); grad.addColorStop(1,color.slice(0,7)+'00');
    rect(x-r,y-r,2*r,2*r,grad);
  }
  function oval(x,y,rx,ry,color) {
    c.fillStyle=color; c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fill();
  }
  function shape(d,fill) {
    c.fillStyle=fill; c.fill(new Path2D(d));
  }
  function person(who,x,y,scale,dir,pose) {
    c.save();
    c.translate(x,y); c.scale(dir*scale,scale);
    MorningActors.draw(c,who,{...pose,t:0,night:true});
    c.restore();
  }
  function outside() {
    c.save();
    // За переплётом и слоем инея, в снегу.
    c.clip(new Path2D('M430 137 H483 V211 H430Z M489 137 H536 V211 H489Z M431 221 H483 V297 H431Z M489 221 H536 V299 H489Z M430 53 H483 V128 H430Z M489 53 H536 V128 H489Z'));
    glow(488,182,89,'#8dcfff55');
    c.globalAlpha=.78;
    person('masha',489,318,.99,1,{tilt:-.14,emotion:'neutral'});
    c.globalAlpha=1;
    rect(423,110,120,190,'#10245759');
    for(let i=0;i<60;i++) {
      const r=.45+.37*(i%4);
      oval(431+(i*29+Math.sin(i)*4)%105,112+(i*37)%175,r,r,'#d7f0ffbd');
    }
    glow(499,290,61,'#b1ceff98');
    c.restore();
  }
  function clock() {
    c.save(); c.translate(173,272);
    rect(-4,3,121,59,'#140c1c71',10);
    rect(-2,-2,118,57,'#24151b',9);
    rect(0,0,114,52,'#96523e',7);
    rect(1,1,112,47,'#d49259',6);
    rect(4,4,106,43,'#3b2425',5);
    rect(7,7,100,36,'#190e19',4);
    rect(9,8,96,12,'#bbc7db12',3);
    const red='#ffd797';
    glow(57,24,51,'#ce453237');
    for(const x of [15,35,66,86]) {
      if(x!==66) {
        rect(x,12,14,3,red,1);
        rect(x+11,13,3,11,red,1);
        rect(x,25,3,12,red,1);
        rect(x,35,14,3,red,1);
      }else {
        rect(x,12,3,12,red,1);
        rect(x+11,12,3,26,red,1);
      }
      rect(x,23,14,3,red,1);
    }
    oval(57,20,2,2,red); oval(57,30,2,2,red);
    c.restore();
  }
  function greeting() {
    // Детали лица и кисти в координатах увеличенного стекла.
    c.save();
    c.translate(views.screen[0],views.screen[1]); c.scale(242/1230,242/1230);
    for (const [d,x,y,r] of [
      ['M651 355 Q682 347 686 381 Q650 380 651 355Z',670,367,9],
      ['M717 384 Q717 354 770 383 Q758 400 717 384Z',744,377,12]
    ]) {
      c.save();
      c.clip(new Path2D(d));
      rect(x-30,y-18,62,40,'#ffecdb');
      oval(x,y,r,13,'#39211b'); oval(x,y+3,r-2,9,'#744225');
      oval(x,y,.5*r,8,'#25151c'); oval(x-2,y-3,2.2,3,'#fff6e2');
      c.restore();
    }
    // Поднятая ладонь у самого стекла.
    const cloth=c.createLinearGradient(826,480,895,506);
    cloth.addColorStop(0,'#0c2436'); cloth.addColorStop(.5,'#27617a'); cloth.addColorStop(1,'#0c2436');
    shape('M792 583 Q785 555 817 511 L850 452 L908 473 L874 554 Q842 607 792 583','#11182c');
    shape('M799 577 Q789 559 819 516 L852 458 L904 474 L869 552 Q840 600 799 577',cloth);
    shape('M850 454 Q829 443 828 410 Q826 399 833 399 Q840 398 847 414 L844 378 Q843 361 854 364 Q859 365 862 393 L867 360 Q869 349 878 354 Q883 357 880 395 L895 364 Q902 352 910 361 Q916 365 899 402 L917 382 Q927 376 931 385 Q934 389 908 429 Q905 460 899 468 L894 477 L849 462Z','#52251d');
    shape('M853 451 Q835 439 832 412 Q830 402 835 403 Q840 407 851 426 L848 380 Q847 365 853 369 Q857 374 859 403 L865 404 L871 361 Q875 351 878 361 L875 405 L881 407 L899 365 Q908 353 907 368 L893 410 L897 414 L921 386 Q929 380 925 391 L904 427 Q902 450 893 471 L853 458Z','#ffbf89');
    shape('M851 426 Q870 426 868 443 Q862 429 851 426 M843 456 L852 443 L907 463 L904 478Z','#172f40');
    c.restore();
  }
  function television() {
    c.save();
    c.clip(new Path2D('M795 245 H929 V316 L920 331 L900 341 H795Z'));
    rect(793,244,140,100,'#070d1d');
    // Холодное отражение дальней стены и просвета коридора.
    rect(840,246,61,97,'#344151');
    rect(844,246,55,97,'#142335');
    rect(847,246,3,97,'#405162');
    glow(893,272,46,'#91baee70');
    const near={emotion:'confused',tilt:.09};
    person('dima',825,396,.69,-1,near);
    person('dima',889,381,.59,-1,{emotion:'neutral',lean:-.04,tilt:.11});
    greeting();
    rect(794,244,140,102,'#08193162');
    shape('M789 238 H832 L776 335Z M851 244 H860 L806 341 H797Z M918 244 H930 L877 342 H868Z','#b2cdee10');
    glow(926,295,30,'#ffd7a337');
    c.restore();
  }
  function paint() {
    c.drawImage(rooms,836,481,835,460,0,0,1230,692);
    outside();
    clock();
    rect(0,0,1230,692,'#040f254c');
    oval(655,605,104,17,'#170f1d7f');
    person('dima',655,609,2.1,-1,{emotion:'confused',tilt:.09});
    rect(0,0,1230,692,'#1016321c');
    glow(1042,260,480,'#ffb34e33');
    television();
  }
  return function draw(detail='wide') {
    if(last!==detail || frame.width!==canvas.width || frame.height!==canvas.height) {
      frame.width=canvas.width; frame.height=canvas.height;
      const [x,y,w]=views[detail]||views.wide;
      c.save();
      c.scale(frame.width/w,frame.height*1230/(692*w));
      c.translate(-x,-y);
      paint();
      c.restore();
      const g=c.createRadialGradient(frame.width/2,frame.height/2,0,frame.width/2,frame.height/2,frame.width*.57);
      g.addColorStop(0,'#00051500'); g.addColorStop(.64,'#00051014'); g.addColorStop(1,'#000418be');
      rect(0,0,frame.width,frame.height,g);
      for(let y=0;y<frame.height;y+=4)rect(0,y,frame.width,1,'#08111b17');
      last=detail;
    }
    out.drawImage(frame,0,0);
  };
}
