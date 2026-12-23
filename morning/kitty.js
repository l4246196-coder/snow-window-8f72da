// Китти. Координаты в пикселях квартиры, начало в точке опоры между лапами.
(() => {
  'use strict';
  const {sin, cos, PI, max, min} = Math;
  const tau = PI * 2;
  const ink = '#39231f';
  const stripe = '#51433e';
  const cream = '#fff1d9';
  const lines = new Map();
  function path(data) {
    if (!lines.has(data)) lines.set(data, new Path2D(data));
    return lines.get(data);
  }
  function shape(c, data, fill, stroke = ink, width = 1.65) {
    const outline = path(data);
    if (fill) {
      c.fillStyle = fill;
      c.fill(outline);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke(outline);
    }
  }
  function oval(c, x, y, w, h, color, angle = 0) {
    c.beginPath();
    c.ellipse(x, y, w, h, angle, 0, tau);
    c.fillStyle = color;
    c.fill();
  }
  function shade(c, x, y, dx, dy, ...colors) {
    const g = c.createLinearGradient(x, y, dx, dy);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function pulse(p, start, end) {
    const phase = min(1, max(0, (p - start) / (end - start)));
    return sin(phase * PI) ** 2;
  }
  function sweep(c, line, thickness, color) {
    c.strokeStyle = color;
    c.lineWidth = thickness;
    c.stroke(line);
  }

  function tail(c, hip, t, speed, lifted, sleep) {
    const motion = sin(t * (sleep ? 1.7 : 2.95));
    const line = new Path2D();
    line.moveTo(hip.x - 6, hip.y + 2);
    if (sleep) {
      line.bezierCurveTo(-52, -19, -36, -4, -9, -8.5);
      line.quadraticCurveTo(2, -8, 12 + motion * 2, -10 + motion * 2);
    } else {
      const height = 37 - speed * 12 + lifted * 7;
      const x = hip.x - 28 - speed * 12;
      const y = hip.y - height;
      line.bezierCurveTo(x - 4, hip.y + motion * 8, x - 11, y + 9, x, y);
      line.quadraticCurveTo(x + 9 + motion * 9, y - 11, x + 17 + motion * 10, y - motion * 6);
    }
    c.save();
    sweep(c, line, 16, ink);
    sweep(c, line, 13, '#85766d');
    sweep(c, line, 10.5, shade(c, -58, -30, -16, -24, '#d6bc9e', '#917969'));
    c.lineCap = 'butt';
    c.setLineDash([6, 6.8]);
    sweep(c, line, 13.2, stripe);
    c.setLineDash([]);
    c.translate(-1.5, -4.4);
    sweep(c, line, 1.9, '#ffe4ba65');
    c.restore();
  }

  // The paw plants in world space while the shoulder slides over it.
  function leg(c, root, target, rear, far, raised) {
    const dx = target.x - root.x;
    const dy = target.y - root.y;
    const length = Math.hypot(dx, dy) || 1;
    const bend = min(11, max(2, (35 - length) * .52 + 2) + raised * 9) * (rear ? 1 : -1);
    const jointX = (root.x + target.x) / 2 + bend * dy / length;
    const jointY = (root.y + target.y) / 2 - bend * dx / length;
    const limb = new Path2D();
    limb.moveTo(root.x, root.y);
    limb.quadraticCurveTo(jointX, jointY, target.x, target.y);
    c.save();
    const fur = shade(c, root.x - 7, root.y, root.x + 7, root.y + 4, '#a08a7a', '#d2bda6', '#e3ceb5');
    sweep(c, limb, 15, far ? ink : shade(c, root.x, root.y, target.x, target.y, '#39231f00', ink, ink));
    sweep(c, limb, 12.1, far ? '#9a7e6c' : fur);
    c.lineCap = 'butt';
    c.setLineDash([3.8, 5]);
    sweep(c, limb, 12.2, far ? '#635048' : '#66554c');
    c.restore();
    c.save();
    c.translate(target.x, target.y);
    c.rotate(raised * -.72);
    const sock = shade(c, 0, -6, 0, 5, far ? '#c1a28e' : '#e5cbb4', far ? '#ddc8a9' : cream);
    shape(c, 'M-6 -4 Q-4 -8 3 -6 C9 -6 12 3 6 4 Q2 6 -4 4 Q-8 2 -6 -4Z', sock, ink, 1.45);
    shape(c, 'M1 4 Q2 1 0 0 M5 4 Q7 2 4 -1', null, '#937568', .95);
    if (raised > .5) {
      oval(c, 0, -1.4, 3.2, 2.45, '#ec9b90');
      for (let i = 0; i < 3; i++) oval(c, -4 + i * 4, 1.8, 1.15, 1.35, '#ea9a89');
    }
    c.restore();
  }
  function torso(c, hip, shoulder, breath) {
    const body = 'M-37 0 C-39 -21 -20 -24 -2 -21 Q8 -18 20 -22 L30 -12 Q35 5 24 13 Q13 22 -6 17 Q-20 23 -31 14 L-34 16 L-33 10 L-38 11 L-36 5 L-39 6Z';
    c.save();
    c.translate((hip.x + shoulder.x) / 2, (hip.y + shoulder.y) / 2);
    c.rotate(Math.atan2(shoulder.y - hip.y, shoulder.x - hip.x));
    c.scale(Math.hypot(shoulder.x - hip.x, shoulder.y - hip.y) / 40, 1 + .026 * breath);
    const coat = shade(c, -2, -23, 3, 17, '#ffdfa8', '#c4aa90', '#938273', '#e4c9a9');
    shape(c, body, coat);
    c.clip(path(body));
    shape(c, 'M-34 -15 Q-39 -3 -28 6 Q-36 -9 -27 -20 M-25 -22 Q-34 -8 -20 11 L-21 6 L-17 10 Q-26 -10 -16 -22 M-11 -24 Q-24 -7 -8 12 L-10 5 L-6 10 Q-13 -6 -1 -26 M4 -24 Q-8 -11 4 9 L3 2 L7 6 Q2 -9 14 -24 M16 -24 Q3 -10 18 2 L23 -22Z', stripe, null);
    shape(c, 'M-30 -16 Q-36 -5 -25 6 M-15 -19 Q-23 -4 -13 8 M-1 -17 Q-8 -7 -3 3 M11 -17 Q6 -10 10 -2', null, '#ffe5c392', 1.4);
    shape(c, 'M-34 -12 Q-24 -24 -7 -20 L13 -18', null, '#ffe1a580', 3.1);
    c.restore();
    c.save();
    c.translate(shoulder.x, shoulder.y);
    const chest = shade(c, 0, -14, 0, 14, '#826451', '#ffe4bd', cream);
    shape(c, 'M-8 -13 L15 -18 Q21 -9 18 -1 L20 -3 L17 5 L18 3 Q15 11 8 14 L9 11 L2 16 Q-6 13 -7 8 L-10 10 L-9 5 L-13 6 Q-12 -1 -8 -13', chest, '#725144', 1);
    shape(c, 'M-4 -3 L-1 6 L0 2 L3 9 L9 4 L8 8 L15 0', null, '#cc9d7c8a', 1.3);
    c.restore();
  }

  function ear(c, x, y, flip, tilt) {
    c.save();
    c.translate(x, y);
    c.scale(flip, 1);
    c.rotate(tilt);
    shape(c, 'M-7 6 Q-14 -7 -11 -19 Q-10 -23 -6 -20 Q6 -14 11 -2Z',
      shade(c, -11, -16, 5, 0, '#fce4b5', '#938178', '#706058'));
    shape(c, 'M-5 0 Q-10 -9 -9 -17 Q-4 -13 4 -4Z',
      shade(c, -6, -17, -4, 0, '#df8677', '#ffbc9b', '#a16b61'), '#704737', 1);
    shape(c, 'M-8 -11 L-4 -7 L-5 -12 L-1 -6 L2 -8 L4 -3 L-3 0Z', '#ffead2', null);
    c.restore();
  }
  function eye(c, x, y, far, open, focus, amazed) {
    c.save();
    c.translate(x, y);
    c.scale(far ? -.79 : 1, 1);
    c.rotate(far ? .15 : .04);
    if (open < .1) {
      shape(c, 'M-8 0 Q-2 5 6 0', null, ink, 2);
      c.restore();
      return;
    }
    c.scale(1, open);
    const outer = 'M-8 -1 C-5 -9 6 -10 7 0 C6 9 -5 8 -8 -1Z';
    shape(c, outer, '#fff0d4', ink, 1.4);
    c.save();
    c.clip(path(outer));
    const shift = (far ? -1 : 1) * focus;
    oval(c, shift, -.65, 6.9, 7.8, shade(c, 0, -6, 0, 6, '#2f3725', '#99ad44', '#e3dc66'));
    oval(c, shift + .2, -1.2, amazed ? 5.3 : 3.9, 6.1, '#281e15');
    oval(c, far ? 1.85 : -1.5, -3.2, 1.95, 2.05, '#fffdf2');
    oval(c, shift + (far ? -2.95 : 2.95), 1.95, 1, .9, '#fffcdd');
    oval(c, -2, 4.1, 1.6, .69, '#ffe77b', .32);
    c.restore();
    shape(c, 'M-10 -4 L-8 -2 Q-1 -12 6 -4 Q-2 -10 -7 0Z', ink, ink, .72);
    c.restore();
  }
  function head(c, pose) {
    const {x, y, angle, t, sleep, open, raised, mouth, surprised, wink} = pose;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    const flick = pulse(t % 3.2, 1, 1.34);
    ear(c, 14, -11, -1, .07 - .24 * flick - .52 * sleep + .19 * surprised);
    ear(c, -14, -10, 1, -.15 - .39 * pulse(t % 3.2, 1.2, 1.48) - .56 * raised - .35 * sleep);
    const fur = 'M-24 -2 Q-23 -13 -14 -16 Q-9 -19 -5 -18 L-8 -21 Q-1 -20 3 -18 L2 -21 Q7 -20 9 -17 Q22 -15 23 -1 L26 0 L23 3 L26 4 Q23 8 20 9 L22 10 Q14 18 5 18 Q-7 18 -16 13 L-14 15 Q-21 13 -24 9 L-21 9 L-27 4 L-23 4 L-27 0Z';
    shape(c, fur, shade(c, -9, -21, 3, 16, '#ebcc9d', '#a59483', '#d2b595', '#f7d8b7'));
    c.save();
    c.clip(path(fur));
    shape(c, 'M-24 -12 Q-15 -8 -9 -10 Q-14 -6 -23 -8 M-25 -5 L-16 -2 L-25 0 M-26 3 L-12 5 L-23 8 M-21 10 L-9 8 L-17 13 M26 -6 L21 -4 L26 -2 M25 3 L20 5 L26 7 M-17 -20 Q-14 -11 -5 -10 Q-11 -16 -8 -21 M-4 -22 Q-5 -12 2 -7 L1 -15 L6 -9 L8 -17 L12 -11 L13 -19 M16 -18 L13 -10 L20 -16', stripe, null);
    shape(c, 'M-16 -18 Q-12 -15 -10 -14 M-2 -17 L1 -11 M5 -17 L6 -13 M11 -17 L12 -14 M-24 0 L-17 2 M-21 9 L-15 7', null, '#fbe0bc', 1);
    shape(c, 'M-17 15 Q-13 9 -5 8 Q4 8 6 -3 Q9 5 14 6 Q22 7 23 12 L14 19 L-6 19Z', cream, null);
    c.restore();
    const focus = sleep ? 0 : 1.65 + sin(t * 2.3) * .65;
    eye(c, -5, -.8, false, open, focus, surprised);
    eye(c, 15, -1.8, true, wink ? .05 : open, focus, surprised);
    if (raised) {
      shape(c, 'M-13 -10 Q-7 -8 2 -5 M12 -6 L19 -11', null, ink, 1.65 * raised + .3);
    }
    oval(c, -13, 6.5, 4.6, 2.3, '#ed807571', -.12);
    oval(c, 20, 5.3, 2.4, 1.9, '#ed80756a');
    for (let side of [-1, 1]) {
      c.save();
      c.translate(8, 8);
      c.scale(side > 0 ? .8 : -1, 1);
      shape(c, 'M8 0 Q20 -4 32 -1 M8 1 Q23 1 30 6 M7 2 Q20 6 23 11', null, '#fff4dc', .89);
      oval(c, 6, .7, .67, .65, '#77534a');
      oval(c, 8, -1, .55, .55, '#77534a');
      c.restore();
    }
    if (mouth > .08) {
      c.save();
      c.translate(8, 10);
      c.scale(1, mouth);
      shape(c, 'M-4 0 Q0 -3 4 0 Q4 8 0 8 Q-4 8 -4 0Z', '#792f2d', ink, 1.3);
      oval(c, 0, 5.2, 2.8, 1.95, '#ff9c89');
      c.restore();
    }
    shape(c, 'M3 9 Q5 12 8 8 Q10 11 13 8 M8 8 L8 6', null, ink, 1.32);
    shape(c, 'M5 4 Q8 2 11 4 Q11 5 8 7 Q5 6 5 4Z', '#bb6b61', ink, 1.15);
    oval(c, 7.35, 4.35, 1, .46, '#ffceb2');
    c.restore();
  }

  window.MorningKitty = function drawKitty(c, pose = {}) {
    const {action = 'idle', t = 0, p = 0, stride = 0} = pose;
    const run = action === 'run';
    const sleep = Number(action === 'sleep');
    const surprised = Number(action === 'surprised' || pose.emotion === 'scared');
    const meow = action === 'meow';
    const walking = action === 'walk' || run;
    const phase = tau * stride / (run ? 102 : 66);
    const bounce = walking ? sin(phase * 2) * (run ? 3.2 : 1.4) : 0;
    const breath = sin(t * (sleep ? 2.9 : 3.7));
    const stretch = action === 'stretch' ? sin(PI * p) : 0;
    const jump = action === 'jump' ? sin(PI * p) : 0;
    const play = action === 'play' ? .5 - .5 * cos(p * tau * 3) : 0;
    const swipe = action === 'swipe' ? pulse(p, .06, .52) + pulse(p, .52, .9) : 0;
    const hip = {x:-21 - stretch * 4, y:-31 + sleep * 10 - stretch * 7 + bounce};
    const shoulder = {x: 19 + stretch * 3 + swipe * 6, y:-33 + sleep * 16 + stretch * 18
      + play * 9 + breath - bounce - surprised * 4 - swipe * 7};
    function foot(rear, far) {
      const reach = rear ? -23 : 21;
      const cycle = phase + (far ? PI : 0) + (rear ? (run ? 2.7 : 1.8) : 0);
      const swing = walking ? -cos(cycle) * (run ? 20 : 12) : 0;
      const lift = walking ? max(0, sin(cycle)) * (run ? 14 : 9) : 0;
      const stretchStep = rear ? -7 : 23;
      const x = reach + swing + (far ? -4 : 4) + stretchStep * stretch;
      const y = -5 - lift - (far ? 3 : 0);
      if (rear || far) return {x, y};
      return {x:x + play * 32 + swipe * 42, y:y - swipe * 40 - 9 * sin(play * PI)};
    }
    const blink = 1 - pulse(t % 4.15, 2.1, 2.32);
    const lift = meow ? .4 + .6 * sin(PI * p) : 0;
    c.save();
    c.lineJoin = c.lineCap = 'round';
    c.translate(0, -jump * 32);
    c.rotate(-jump * cos(PI * p) * .4);
    if (!sleep) {
      tail(c, hip, t, run ? 1 : 0, stretch + surprised, false);
      leg(c, hip, foot(true, true), true, true, 0);
      leg(c, shoulder, foot(false, true), false, true, 0);
    }
    torso(c, hip, shoulder, breath);
    if (!sleep) {
      leg(c, hip, foot(true, false), true, false, 0);
      leg(c, shoulder, foot(false, false), false, false, swipe);
    }
    head(c, {
      x: shoulder.x + 8 + stretch * 7 - sleep * 6,
      y: shoulder.y - 20 - lift * 4 + sleep * 16 + stretch * 11 + play * 7,
      angle: -.11 + .045 * sin(t * 2) + .42 * stretch + .19 * sleep + play * .25 - lift * .21,
      t, sleep, raised: swipe, open: sleep ? 0 : surprised ? 1.22 : blink * (1 - stretch * .93),
      mouth: lift + surprised * .56 + swipe * .78, surprised, wink: play > .89
    });
    if (sleep) tail(c, hip, t, 0, 0, true);
    c.restore();
  };
})();
