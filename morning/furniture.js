// All hinges and taps sit in flat.webp's own 1672 × 941 coordinate system.
(() => {
  'use strict';
  const wood = '#65331b';
  const aqua = '#526966';
  const brass = '#ffc66a';
  const {sin, cos, PI, abs} = Math;
  const paths = new Map();
  function path(c, data, fill, stroke, weight = 1.4) {
    if (!paths.has(data)) paths.set(data, new Path2D(data));
    const region = paths.get(data);
    if (fill) {
      c.fillStyle = fill;
      c.fill(region);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = weight;
      c.stroke(region);
    }
  }
  function box(c, x, y, w, h, radius, color, outline, weight = 1.2) {
    c.beginPath();
    c.roundRect(x, y, w, h, radius);
    c.fillStyle = color;
    c.fill();
    if (outline) {
      c.strokeStyle = outline;
      c.lineWidth = weight;
      c.stroke();
    }
  }
  function oval(c, x, y, rx, ry, color) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, PI * 2);
    c.fillStyle = color;
    c.fill();
  }
  function gradient(c, x1, y1, x2, y2, ...stops) {
    const g = c.createLinearGradient(x1, y1, x2, y2);
    stops.forEach((value,i) => g.addColorStop(i / (stops.length - 1), value));
    return g;
  }
  function jar(c, x, y, w, h, color, lid) {
    const r = w * .17;
    box(c, x, y, w, h, r, gradient(c, x, y, x + w, y, color, '#fff3bb', color, color), wood, 1);
    box(c, x - .5, y - 1, w + 1, 4, 1.5, lid, wood, .9);
    box(c, x + 3, y + h * .37, w - 6, h * .38, 2, '#fff1c8');
    oval(c, x + w * .5, y + h * .53, 2.4, 2.4, color);
    box(c, x + 2, y + 4, 1.7, h - 7, .8, '#fff9df94');
  }
  function fridgeInside(c, can, glow) {
    c.save();
    c.translate(78, 686);
    const surround = gradient(c, 0, 0, 0, 169, '#9ba076', '#d2cea2', '#a8a16c');
    box(c, 0, 0, 137, 169, 7, surround, '#413825', 2);
    box(c, 5, 5, 127, 159, 6, '#66786f', '#fdf9cc');
    box(c, 9, 8, 119, 152, 4, gradient(c, 9, 8, 128, 8, '#a7ccc2', '#e1faf0', '#f7fff0', '#c5dcd2'));
    box(c, 12, 12, 113, 141, 4, gradient(c, 0, 12, 0, 153, '#fff7b2', '#e9fcfa', '#96b5ae'));
    box(c, 49, 9, 42, 7, 3, '#ffffed', '#dfc97a');
    for (let i = 0; i < 6; i++) box(c, 15 + i * 5, 16, 2.5, 8, 1.2, '#7b948b8e');
    jar(c, 21, 28, 26, 22, '#bf4a2d', '#a93129');
    jar(c, 54, 25, 21, 25, '#dc9a2c', '#ffc64a');
    path(c, 'M82 37 Q87 54 100 50 Q112 51 115 37Z', '#c5e0dc', aqua);
    for (let i = 0; i < 3; i++) {
      oval(c, 88 + i * 10, 34, 5.3, 5, '#d65527');
      oval(c, 87 + i * 10, 32, 1.6, 1.8, '#ffd397');
      oval(c, 89 + i * 10, 29, 2.5, 1.5, '#648746');
    }
    path(c, 'M19 97 L19 68 L24 58 H37 L43 68 V97Z', '#fdf3cb', aqua);
    path(c, 'M35 97 V68 L28 59 H37 L43 68 V97Z', '#8eb8ad', aqua, .9);
    path(c, 'M19 68 H35 M20 88 H35 M24 58 H37', null, '#609598', 2);
    path(c, 'M27 72 Q19 83 27 84 Q34 83 27 72Z', '#69a3af');
    jar(c, 93, 70, 21, 27, '#77a048', '#daac56');
    if (can) {
      oval(c, 69, 97, 16, 2.2, '#41595855');
      window.MorningIcon(c, 'can', 68, 77, 45);
    }
    for (const y of [51, 98]) {
      box(c, 9, y, 119, 4, 1, '#a3c2b9', aqua, 1);
      box(c, 10, y, 117, 1.7, 1, '#ffffe4');
      box(c, 12, y + 4, 113, 7, 1, gradient(c, 0, y + 4, 0, y + 11, '#47675d55', '#49666d00'));
    }
    for (let i = 0; i < 5; i++) {
      const x = 26 + i * 21;
      const y = 124 - (i % 2) * 4;
      oval(c, x, y, 12, 11, ['#c5bf4a','#da7233','#c24625','#7fa44e','#e19732'][i]);
      oval(c, x - 3, y - 4, 4, 2.6, '#fffec689');
      oval(c, x + 2, y - 11, 5.2, 2.5, '#528042');
    }
    box(c, 12, 119, 113, 33, 3, gradient(c, 0, 119, 0, 152, '#d8fffb85','#abcac8de'), aqua, 1);
    box(c, 14, 120, 109, 2, 1, '#fffdeb');
    box(c, 51, 125, 35, 4, 2, '#738e89');
    c.fillStyle = 'rgba(27,39,23,' + (1 - glow) * .68 + ')';
    c.fillRect(6, 5, 125, 158);
    c.restore();
  }
  function sweater(c, x, y, color, dark, width) {
    c.save();
    c.translate(x, y);
    c.scale(width, 1);
    path(c, 'M-3 -8 C-6 -15 5 -19 5 -11 C5 -7 0 -7 0 -3 V2 L-23 16 H22 L0 2', null, brass, 2);
    path(c, 'M-10 5 L-22 13 Q-27 21 -31 60 L-19 64 L-14 40 L-18 83 Q0 87 18 83 L15 41 L22 64 L32 60 L23 15 L11 5 Q0 14 -10 5Z',
      gradient(c, -31, 0, 31, 0, dark, color, dark, color, color, dark), '#46221d');
    path(c, 'M-16 11 Q-2 32 16 11 M-15 76 Q1 79 16 76 M-28 55 L-20 58 M21 57 L30 55', null, '#ffe4b2', 2.2);
    path(c, 'M-13 30 L-7 35 L0 30 L7 35 L13 30 M0 40 V59 M-8 44 L8 55 M-8 55 L8 44', null, '#fff1c8', 1.7);
    path(c, 'M-15 22 L-12 40 M13 19 L12 33 M-12 55 L-13 67', null, dark, 2.2);
    c.restore();
  }
  function wardrobeInside(c, image, slippers) {
    c.save();
    c.translate(661, 118);
    c.drawImage(image, 680, 153, 32, 219, 0, 0, 145, 268);
    box(c, 0, 0, 145, 268, 0, gradient(c, 0, 0, 0, 268, '#261517e6','#552414ae','#381619ee','#9948268e'), wood, 2);
    box(c, 5, 4, 135, 258, 2, '#542b1c42', '#a76332', 1);
    for (let i = 0; i < 3; i++) {
      box(c, 17 + i * 2, 42 - i * 10, 46, 10, 4, ['#ab4030','#9e9a74','#ffda90'][i], wood);
      box(c, 22 + i * 2, 44 - i * 10, 26, 1.6, 1, '#ffefc281');
    }
    box(c, 79, 17, 47, 35, 2, '#d6914e', wood);
    box(c, 77, 13, 51, 9, 2, '#edb76b', wood);
    box(c, 94, 29, 14, 6, 1, '#51331d', brass);
    box(c, 5, 52, 135, 7, 0, '#ae5a2a', wood);
    box(c, 5, 52, 135, 1.5, 0, '#f4ad5e');
    box(c, 4, 71, 137, 4, 2, '#b88652', '#4b2419');
    box(c, 4, 71, 137, 1, 0, '#ffe28b');
    sweater(c, 104, 85, '#719287', '#354c4b', .93);
    sweater(c, 70, 85, '#f7dfb3', '#ac7545', .99);
    sweater(c, 33, 85, '#dd4730', '#812525', .91);
    box(c, 5, 186, 135, 6, 0, '#aa592c', wood);
    box(c, 5, 186, 135, 1.4, 0, '#f2ac5d');
    path(c, 'M6 262 L17 242 H126 L139 262Z', '#b56837', wood);
    if (slippers) {
      oval(c, 75, 248, 39, 5, '#5c2018a3');
      window.MorningIcon(c, 'slippers', 73, 230, 65);
    }
    c.restore();
  }

  // The door's local x axis starts at its hinge. Thin strips let its free edge
  // move towards the viewer while keeping the original painted front and handle.
  function door(c, image, x, y, w, h, side, fraction, fridge) {
    const angle = fraction * (fridge ? 2.09 : 2);
    const front = cos(angle);
    const depth = sin(angle);
    const width = w * front;
    const edge = (fridge ? 12 : 7) * depth;
    c.save();
    c.translate(x, y + h / 2);
    c.scale(side, 1);
    const projection = .065 * depth;
    const bottom = h * (.5 + projection);
    const top = -h * (.5 + projection * .48);
    box(c, width, top, edge + .5, bottom - top, fridge ? 4 : 1,
      gradient(c, width, 0, width + edge + .5, 0, ...(fridge ? ['#808760','#c0b889','#9daf7b'] : ['#7b371f','#c77c3b','#88481f'])), wood, 1.5);
    if (front > .005) {
      const bands = 20;
      for (let i = 0; i < bands; i++) {
        const progress = i / bands;
        const source = x + w * (side > 0 ? progress : -progress - 1 / bands);
        const u = progress * projection;
        const band = width / bands;
        c.save();
        c.translate(progress * width + (side < 0 ? band : 0), 0);
        c.scale(side, 1);
        c.drawImage(image, source, y, w / bands, h, -.26, -h * (.5 + u * .48), band + .52, h * (1 + u * 1.48));
        c.restore();
      }
    } else if (front < -.005) {
      c.transform(width / w, 0, 0, 1 + .044 * depth, edge, depth * 1.8);
      c.translate(0, -h / 2);
      if (fridge) {
        box(c, 0, 0, w, h, 5, '#c7cfab', '#4e4b33', 2);
        box(c, 8, 9, w - 16, h - 18, 5, gradient(c, 0, 0, w, 0, '#70988a', '#b6cdc0', '#e3ead3'), aqua, 1);
        for (let i = 0; i < 3; i++) {
          jar(c, 20 + i * 31, 34 - i * 2, 23, 28 + i * 2, ['#c03b24','#ca8434','#c5a527'][i], '#fff0cc');
          jar(c, 20 + i * 31, 96 - i * 5, 23, 42 + i * 5, ['#5b954b','#fbce6c','#b85837'][i], '#9b4726');
        }
        for (const v of [56, 130]) {
          box(c, 8, v, w - 16, 13, 2, '#effffeaa', aqua);
          box(c, 8, v, w - 16, 2, 1, '#fffad4');
        }
      } else {
        c.drawImage(image, 673, 153, 45, 217, 0, 0, w, h);
        box(c, 0, 0, w, h, 1, '#54251075', wood, 2);
        box(c, 9, 10, w - 18, h - 20, 1, '#81331251', '#562713', 2);
      }
    }
    c.restore();
  }

  function faucet(c, x, y, h, amount, t) {
    c.save();
    c.translate(x, y);
    const stream = h * amount;
    const flow = 2.6 + .4 * sin(t * 36);
    box(c, -flow, 0, flow * 2, stream, 1, '#8cd7edca', '#4c91a3', .85);
    box(c, -1.6, 0, 1.3, stream, .5, '#fffffd');
    for (let i = 0; i < 3; i++) {
      const p = (t * 3.2 + i / 3) % 1;
      oval(c, .9, stream * p, .83, 2, '#fffef5');
    }
    if (amount > .8) {
      oval(c, 0, h, 8, 2.3, '#aee6f3');
      oval(c, 0, h, 5, 1.6, '#ffffff');
      for (let i = 0; i < 9; i++) {
        const p = (t * 3.6 + i * .38) % 1;
        const offset = (i % 2 ? -1 : 1) * (9 + i * 1.7);
        const height = sin(PI * p) * (7 + i % 4 * 3);
        oval(c, offset * p, h - height, 1.6, 2.1, '#5eafc6');
        oval(c, offset * p - .4, h - height - .6, 1.02, 1.35, '#f8ffff');
      }
    }
    c.restore();
  }

  function liftCushion(c, image, amount) {
    c.save();
    c.translate(1145, 807);
    box(c, -113, -38, 114, 39, 5, gradient(c, 0, -36, 0, 0, '#792319', '#44120e', '#a63224'), '#711914', 1.5);
    oval(c, -71, -3, 24, 2.7, '#20090791');
    window.MorningIcon(c, 'toy', -71, -15, 44);
    c.rotate(amount * .59);
    const panel = new Path2D('M-112 -27 Q-107 -42 -73 -40 L-17 -40 Q1 -38 1 -21 L1 -7 Q0 1 -9 1 H-104 Q-114 1 -114 -9Z');
    c.clip(panel);
    c.drawImage(image, 1030, 766, 117, 43, -115, -41, 117, 43);
    c.strokeStyle = '#7b2113';
    c.lineWidth = 2;
    c.stroke(panel);
    c.restore();
  }

  window.MorningFurniture = function furniture(c, image, state) {
    const {fridge, wardrobe, sofa, tap, sink, slippers, can, t = 0} = state;
    if (fridge > 0) {
      fridgeInside(c, can, Math.min(1, fridge * 3));
      door(c, image, 215, 686, 137, 169, -1, fridge, true);
    }
    if (wardrobe > 0) {
      wardrobeInside(c, image, slippers);
      door(c, image, 661, 118, 72.5, 268, 1, wardrobe, false);
      door(c, image, 806, 118, 72.5, 268, -1, wardrobe, false);
    }
    if (tap > 0) faucet(c, 1061, 253, 22, tap, t);
    if (sink > 0) faucet(c, 293, 695, 30, sink, t);
    if (sofa > 0) liftCushion(c, image, sofa);
  };
})();
