// The blanket follows the lower hand while Dima holds on, then drops onto the rug.
(() => {
  'use strict';
  const top = new Path2D('M26 7 Q54 -7 81 5 C118 -2 142 6 154 33 Q165 53 161 76 Q168 95 161 111 Q147 118 130 111 Q111 119 95 109 Q71 117 54 110 Q26 119 4 111 Q-3 100 2 82 L5 49 Q3 19 26 7Z');
  const cuff = new Path2D('M24 7 Q37 2 52 3 C31 20 25 36 25 56 L23 106 Q20 118 3 114 Q-5 106 -1 86 L2 49 Q2 18 24 7Z');
  const folds = new Path2D('M25 57 Q52 38 57 16 Q55 37 25 70 M48 117 Q59 104 53 70 Q67 102 66 117 M86 116 Q101 75 84 54 Q106 64 101 111 M145 119 Q142 94 151 66 Q148 93 161 114 M115 6 Q137 11 147 47 Q129 13 106 9');
  const star = new Path2D('M0 -1 V-8 M-3 -6 L0 -3 L3 -6');
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function stitch(c, x, y, size) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    c.lineWidth = 1.4;
    for (let i = 0; i < 6; i++) {
      c.rotate(Math.PI / 3);
      c.stroke(star);
    }
    c.restore();
  }
  window.MorningBlanket = function blanket(c, t = 0, p = 0) {
    const pull = ease(p, .24, .84) + .11 * Math.sin(p * 19) * ease(p, .25, .34) * (1 - ease(p, .65, .82));
    const fall = ease(p, .7, .99);
    const bounce = Math.sin(t * 2.35) * (1 - pull) * 1.35;
    c.save();
    c.translate(244 + 46 * pull + 10 * fall, 252 + 41 * pull + 91 * fall - bounce);
    c.scale(1 - .12 * fall, 1 + bounce / 112 - .43 * pull - .21 * fall);
    c.lineCap = c.lineJoin = 'round';
    const cloth = c.createLinearGradient(0, 0, 5, 115);
    cloth.addColorStop(0, '#ff9261');
    cloth.addColorStop(.21, '#e44b3b');
    cloth.addColorStop(.52, '#bc3428');
    cloth.addColorStop(1, '#952d24');
    c.fillStyle = cloth;
    c.strokeStyle = '#6e2d23';
    c.lineWidth = 2;
    c.fill(top);
    c.stroke(top);
    c.save();
    c.clip(top);
    c.strokeStyle = '#ffeac5';
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 5; i++) {
        const x = 33 + i * 31 + (row % 2) * 15;
        const y = 18 + row * 30 + 4 * Math.sin(x * .053 + row);
        stitch(c, x, y, .96 + .14 * Math.sin(x));
        c.fillStyle = '#ffcb81';
        c.fillRect(x + 13, y, 2.8, 2.8);
      }
    }
    c.setLineDash([3, 3]);
    c.stroke(new Path2D('M1 97 Q42 104 86 98 Q142 104 166 98 M1 102 Q42 109 86 103 Q142 109 166 103'));
    c.fillStyle = '#6d111738';
    c.fill(folds);
    c.restore();
    c.fillStyle = '#ffe1af';
    c.fill(cuff);
    c.lineWidth = 1.6;
    c.stroke(cuff);
    c.strokeStyle = '#c9734e';
    c.lineWidth = 2.6;
    c.stroke(new Path2D('M39 7 Q15 25 14 49 L10 105'));
    c.restore();
  };
})();
