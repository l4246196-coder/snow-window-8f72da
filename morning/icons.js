(() => {
  'use strict';

  // Coordinates use a 100 × 100 drawing centred at the origin, including its outline.
  const ink = '#592d24';
  const cream = '#fff2c9';
  const gold = '#ffbd47';
  const red = '#ee5441';
  const pine = '#31776b';

  function draw(c, id, x, y, size) {
    c.save();
    c.translate(x,y);
    c.scale(size / 100, size / 100);
    c.lineCap = c.lineJoin = 'round';
    function paint(fill, stroke=ink, width=4) {
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = width;
        c.stroke();
      }
    }
    function path(d,...colors) {
      const p = new Path2D(d);
      if (colors[0]) {
        c.fillStyle = colors[0];
        c.fill(p);
      }
      if (colors[1] !== null) {
        c.strokeStyle = colors[1] || ink;
        c.lineWidth = colors[2] || 4;
        c.stroke(p);
      }
    }
    function oval(cx,cy,rx,ry,...colors) {
      c.beginPath();
      c.ellipse(cx,cy,rx,ry,0,0,2*Math.PI);
      paint(...colors);
    }
    function box(x0,y0,w,h,r,...colors) {
      c.beginPath();
      c.roundRect(x0,y0,w,h,r);
      paint(...colors);
    }
    function star(cx,cy,r,fill) {
      c.save();
      c.translate(cx,cy);
      c.scale(r,r);
      path('M0 -1Q.1 -.16 1 0Q.1 .12 0 1Q-.16 .1 -1 0Q-.16 -.12 0 -1',fill,null);
      c.restore();
    }
    switch (id) {
      case 'usb':
      case 'manga':
      case 'anime':
        c.rotate(.52);
        box(-15,-42,30,30,2,'#cedce1');
        box(-22,-17,44,59,8,id==='usb'?pine:'#ce569a');
        path('M-6 -33V-27M6 -33V-27',null,ink,5);
        star(0,10,16,cream);
        break;
      case 'tool':
      case 'keys':
        c.rotate(.37);
        path('M-8 9L-17 -32L0 -42L17 -32L8 9',null,ink,6);
        box(-12,-2,24,45,7,red);
        box(-17,-31,34,25,5,cream);
        path('M-7 -26L-4 -13L0 -20L4 -13L7 -26',null,ink,3);
        break;
      case 'remote':
      case 'track':
      case 'sound':
        c.rotate(.26);
        box(-21,-43,42,86,9,'#335469');
        oval(-9,-32,5,5,red,null);
        if(id==='remote'){
          oval(0,-7,11,11,'#91d5cb');
          path('M-9 13H9M-9 25H9',null,cream,6);
        }else{
          path('M-9 14V-9L11 -14V8',null,gold,5);
          oval(-12,15,7,6,gold,null);
          oval(7,9,7,6,gold,null);
        }
        break;
      case 'keyboard':
      case 'food':
        path('M-29 -40H29L35 39H-35Z',gold);
        path('M-28 -29H28M-31 31H31',null,red,7);
        oval(0,9,12,10,pine,null);
        for(let i=-1;i<=1;i++)oval(14*i,-6+4*Math.abs(i),5,6,pine,null);
        break;
      case 'desk':
      case 'flip':
      case 'blackout':
        box(-42,-33,84,55,6,'#28324e');
        box(-36,-27,72,42,3,'#6964c5',null);
        path('M0 22V34M-16 35H16',null,ink,6);
        path('M5 -26L-12 -3H-1L-4 14L14 -9H3Z',gold,null);
        break;
      case 'fizz':
        star(31,-35,13,gold);
        star(-31,-22,10,red);
        draw(c,'can',0,4,91);
        break;
      case 'glass':
      case 'water':
        path('M-31 -32L-23 32Q0 44 23 32L31 -32Z','#e7faffda');
        oval(0,-32,31,7,'#abcad5');
        if (id === 'water') {
          path('M-26 -13Q-18 -21 0 -13T26 -13L21 30Q0 40 -21 30Z','#48b2d8',null);
          oval(0,-13,25,5,'#8de6ed','#347f9b',2);
          oval(10,9,3,3,'#ecffff',null);
          oval(5,19,2,2,'#ecffff',null);
        }
        path('M-19 -22L-15 17M-14 23L-14 25',null,'white',5);
        path('M-19 31Q0 37 19 31',null,'white',3);
        break;
      case 'can':
        c.rotate(.12);
        box(-23,-38,46,76,10,'#154b53');
        box(-23,-42,46,8,4,'#e1e4ce');
        box(-23,33,46,8,4,'#e1e4ce');
        path('M-14 -28V25',null,'#3e897d',6);
        path('M6 -30L-18 5H-3L-9 30L19 -5H4L13 -30Z',gold,cream,2.4);
        break;
      case 'alarm':
        path('M-25 24L-33 41M25 24L33 41M0 -27V-38M-6 -38H6',null,ink,7);
        path('M-40 -17Q-44 -46 -13 -39L-10 -34L-36 -14Z M40 -17Q44 -46 13 -39L10 -34L36 -14Z',red);
        oval(0,4,36,35,red);
        oval(0,4,28,28,cream,ink,3);
        path('M0 -19V-16M-23 4H-20M23 4H20M0 27V24',null,ink,3);
        path('M0 -10V4L13 12',null,ink,5);
        oval(0,4,4,4,red,null);
        break;
      case 'phone':
        c.rotate(-.16);
        box(-25,-43,50,86,9,'#35424a');
        box(-20,-37,40,73,6,'#72bfc7',ink,2);
        path('M-18 3L18 -24V-13L-18 14Z', '#bef8f2',null);
        box(-8,-38,16,5,2,ink,null);
        box(-8,29,16,2,2,cream,null);
        path('M0 15C-28 -4 -6 -12 0 -3C6 -12 28 -4 0 15',red,ink,2);
        break;
      case 'toy':
        path('M-25 5Q-46 -15 -35 19T-46 28',null,ink,5);
        oval(-3,9,31,24,'#c4a0ce');
        oval(-7,-12,16,17,'#e4bfd9');
        oval(-6,-12,9,9,'#f28a99',null);
        path('M6 -10Q23 -20 38 12Q18 34 3 28','#d7b4e1');
        oval(38,12,6,6,red);
        oval(21,3,3,4,ink,null);
        path('M28 17L45 23M26 22L37 31',null,ink,2.5);
        break;
      case 'tinsel':
        for (let i=0;i<32;i++) {
          const a=i/31;
          const tx=-35+a*70, ty=Math.sin(a*6.28)*21;
          c.save();
          c.translate(tx,ty);
          c.rotate(i*2.7);
          path('M-12 -7L12 7M-10 9L10 -9',null,'#8e491b',7);
          path('M-12 -7L12 7M-10 9L10 -9',null,[gold,'#ffec92','#ff9452'][i%3],4);
          c.restore();
        }
        star(-26,-10,13,cream);
        star(18,-22,13,'#fff9e2');
        break;
      case 'slippers':
      case 'shoes':
        for (const sign of [-1,1]) {
          c.save();
          c.translate(21*sign,5);
          c.rotate(sign*.25);
          if (id==='slippers') {
            oval(-10,-25,7,17,'#ffb0ac');
            oval(10,-25,7,17,'#ffb0ac');
          }
          oval(0,6,19,30,id==='slippers'?'#ff9b94':'#72989b');
          oval(0,16,12,16,'#855653',ink,2);
          oval(0,-6,20,19,id==='slippers'?'#ffd4c5':'#88beb7');
          if (id==='slippers') {
            oval(-8,-7,2,3,ink,null);
            oval(8,-7,2,3,ink,null);
            oval(0,-2,3,2,'#bb574b',null);
          } else path('M-15 -1H15',null,cream,5);
          c.restore();
        }
        break;
      case 'blanket':
      case 'bed':
        box(-39,-28,78,64,10,'#c45140');
        for (let i=-30;i<=30;i+=15) path('M'+i+' -22v50',null,'#ffbb86',3);
        path('M-38 6H38M-38 21H38',null,'#ffbb86',3);
        box(-42,-33,84,24,8,cream);
        break;
      case 'fridge':
        box(-29,-42,58,84,12,'#8ebda0');
        path('M-28 -8H28M-19 -16V-29M-19 0V15',null,ink,5);
        star(13,-22,10,cream);
        break;
      case 'sofa':
        box(-34,-29,68,46,12,red);
        box(-42,6,84,22,6,'#ce4533');
        box(-42,-10,19,33,9,'#f68a66');
        box(23,-10,19,33,9,'#f68a66');
        path('M-30 30V35M30 30V35',null,ink,6);
        break;
      case 'tap':
      case 'sink':
      case 'tub':
        path('M0 -42C-12 -24 -30 -5 -30 11A30 30 0 0 0 30 11C30 -5 12 -24 0 -42','#67cadc');
        path('M-16 0Q-25 15 -11 23',null,'#fff',6);
        break;
      case 'sleep':
        path('M-10 -12H-38L-10 -12L-38 25H-10M9 -33H35L9 -4H35',null,pine,9);
        break;
      case 'hunt':
      case 'look':
        oval(-7,-7,24,24,'#aaded6');
        path('M13 13L34 34',null,ink,12);
        path('M-21 -10Q-20 -19 -11 -21',null,cream,5);
        break;
      case 'chase':
      case 'warning':
        path('M-8 9L-14 -30Q0 -46 14 -30L8 9Z',red);
        oval(0,28,9,9,red);
        break;
      default:
        oval(0,13,20,15,pine,null);
        for (let i=-1;i<=1;i++) oval(i*23,-13+Math.abs(i)*7,8,11,pine,null);
    }
    c.restore();
  }

  window.MorningIcon = draw;
})();
