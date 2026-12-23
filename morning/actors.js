// Coordinates are in apartment pixels. The origin is between the feet, facing right.
(() => {
  'use strict';

  const base = document.currentScript.src;
  const ink = '#542719';
  const piping = '#c4473e';
  const skin = '#ffbc87';
  const tau = Math.PI * 2;
  const { sin, cos, abs } = Math;
  const clamp = x => Math.max(0, Math.min(1, x));
  const mix = (a, b, p) => a + (b - a) * p;
  const point = (a, b, p) => [mix(a[0], b[0], p), mix(a[1], b[1], p)];
  function ease(t, from, to) {
    const u = clamp((t - from) / (to - from));
    return u * u * (3 - 2 * u);
  }
  function phase(t, start = 0, peak = .32, release = .74, end = 1) {
    return ease(t, start, peak) * (1 - ease(t, release, end));
  }
  function offset([x, y], dx, dy, angle) {
    return [x + dx * cos(angle) - dy * sin(angle), y + dy * cos(angle) + dx * sin(angle)];
  }

  const paths = new Map();
  function path(ctx, commands, fill, width = 0, edge = ink) {
    if (!paths.has(commands)) paths.set(commands, new Path2D(commands));
    const geometry = paths.get(commands);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(geometry);
    }
    if (width) {
      ctx.lineWidth = width;
      ctx.strokeStyle = edge;
      ctx.stroke(geometry);
    }
    return geometry;
  }
  function oval(ctx, x, y, rx, ry, fill, width = 0, edge = ink) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, tau);
    ctx.fillStyle = fill;
    ctx.fill();
    if (width) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
  function shade(ctx, r, dark, light, mid) {
    const fill = ctx.createLinearGradient(-r, 0, r, 0);
    fill.addColorStop(0, dark);
    fill.addColorStop(.58, light);
    fill.addColorStop(1, mid);
    return fill;
  }
  function art(file) {
    const image = new Image();
    image.src = new URL(file, base).href;
    return image;
  }
  const dima = art('art/heads.png');
  const masha = art('../assets/masha-moods.png');
  const ready = Promise.all([dima.decode(), masha.decode()]);
  const expressions = {
    sleep: 0, sleepy: 1, neutral: 2, happy: 2, sly: 2, confused: 3, suspicious: 4,
    scared: 5, sad: 6, angry: 6, rage: 7, laugh: 8
  };
  function drawDimaFace(ctx, emotion, t) {
    const blink = (t + .6) % 4.93 < .115;
    const frame = blink && (emotion === 'neutral' || emotion === 'happy') ? 0 : expressions[emotion] ?? 2;
    const col = frame % 3, row = Math.floor(frame / 3);
    const left = [8, 419, 824][col], top = [3, 416, 823][row];
    ctx.drawImage(dimaShade(dima,'heads'), left, top, 410, 410, -52, -49, 104, 104);
  }

  // The original Masha atlas includes her shoulders. Separate the hair at the
  // neckline so her cardigan can move independently of the face and curls.
  const hair = new Path2D('M0 0 H598 V605 H528 Q542 563 490 492 L394 417 L267 434 Q178 468 145 604 H0Z');
  const face = new Path2D('M0 0 H598 V346 L548 357 L520 327 Q504 428 431 451 Q342 464 251 400 Q185 424 159 323 L0 342Z');
  function drawMashaFace(ctx, emotion, back = false, sway = 0) {
    const anxious = emotion === 'scared' || emotion === 'confused';
    const grumpy = ['angry', 'rage', 'suspicious', 'sad'].includes(emotion);
    const cheerful = emotion === 'laugh' || emotion === 'happy';
    const row = cheerful || grumpy;
    const column = cheerful || anxious;
    ctx.save();
    ctx.scale(.195, .195);
    ctx.translate(-320, -235);
    if (back) {
      ctx.transform(1, 0, sway, 1, -325 * sway, 0);
      path(ctx, 'M87 308 Q167 190 400 300 L528 360 C473 435 552 539 529 564 Q525 568 517 574 Q523 543 495 526 Q509 548 492 563 C498 480 378 409 338 451 Q206 496 164 563 Q146 565 103 470Z', '#784127', 6, '#572b1a');
      path(ctx, 'M435 430 Q520 481 521 546 Q501 492 435 430Z', '#b87442');
      path(ctx, 'M420 420 C478 480 510 488 520 545 M450 420 C462 461 532 469 530 549 M269 421 Q167 442 153 547 M277 427 Q181 465 161 536', null, 3.2, '#c78d59');
      ctx.clip(hair);
    } else {
      ctx.clip(face);
    }
    ctx.drawImage(masha, column ? 596 : 0, row ? 633 : 0, 599, 603, 0, 0, 599, 603);
    ctx.restore();
  }
  function portrait(ctx, who, emotion = 'neutral', t = 0) {
    if (!masha.naturalWidth || !dima.naturalWidth) return;
    ctx.save();
    ctx.rotate(.042 * sin(t * 2.8));
    ctx.scale(.9, .9);
    if (who === 'masha') {
      ctx.beginPath();
      ctx.arc(0, 0, 55, 0, tau);
      ctx.clip();
      drawMashaFace(ctx, emotion, true);
      drawMashaFace(ctx, emotion);
    } else {
      drawDimaFace(ctx, emotion, t);
    }
    ctx.restore();
  }

  function heart(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    path(ctx, 'M0 4 C-10-2-4-7 0-3 C4-7 10-2 0 4', '#d94a3f', .52, '#a5362b');
    ctx.restore();
  }
  function snowflake(ctx, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    for (let i = 0; i < 8; i++) {
      path(ctx, 'M0 -1 L-1.6 -5 L0 -9 L1.6 -5Z', '#76452d');
      ctx.rotate(tau / 8);
    }
    ctx.restore();
  }

  // Bake the weave and repeated fabric details once, then articulate the pieces.
  function garment(paint, x, y, width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width * 3;
    canvas.height = height * 3;
    const ctx = canvas.getContext('2d');
    ctx.scale(3, 3);
    ctx.translate(-x, -y);
    ctx.lineJoin = ctx.lineCap = 'round';
    paint(ctx);
    ctx.globalCompositeOperation = 'source-atop';
    for (let j = y; j < y + height; j += 1.5) {
      for (let i = x; i < x + width; i += 1.5) {
        const n = sin(i * 42.24 + j * 157.64);
        ctx.fillStyle = n > 0 ? '#fff6db43' : '#74160713';
        ctx.fillRect(i + n, j, .55, 1.3);
      }
    }
    return context => context.drawImage(canvas, x, y, width, height);
  }
  function torso(ctx, girl) {
    const shape = 'M-12 -54 Q-28 -49 -24 -28 L-26 -1 Q-30 6 -23 10 Q0 16 24 10 Q29 9 25 1 L23 -33 Q25 -52 10 -54Z';
    const fabric = !girl && Wardrobe.id!=='classic' ? shade(ctx,26,Wardrobe.palette[2],Wardrobe.palette[1],Wardrobe.palette[2]) : shade(ctx, 26, '#c27750', girl ? '#ffe4b9' : '#ffebc5', '#e3a673');
    const outline = path(ctx, shape, fabric, 1.9);
    ctx.save();
    ctx.clip(outline);
    if (girl) {
      for (const [x, y] of [[-13,-28], [0,-15], [19,-24], [17,-4], [-17,-8], [-7,6]]) heart(ctx, x, y, .83);
      path(ctx, 'M-24 5 Q-12 11 7 6 L8 -28 L12 6 Q22 9 26 6', null, 2.1, piping);
      path(ctx, 'M-16 -46 L-23 -37 L-12 -34 L-16 -31 L7 -21 L8 -41 L19 -51 L21 -40 L17 -38 L20 -33 L7 -21Z', '#ffedca', 1.7);
      path(ctx, 'M-17 -45 L-19 -39 L-8 -36 L-12 -32 L5 -24 M17 -48 L19 -42 L14 -38 L17 -34 L10 -25', null, 1.45, piping);
      for (const y of [-17, -6, 4]) oval(ctx, 10, y, 1.6, 1.6, '#fff0d6', .9, piping);
    } else {
      path(ctx, 'M-25 -37 Q0 -29 25 -37 M-25 -12 Q0 -4 25 -12', null, 1.35, '#a96544');
      if(Wardrobe.id!=='classic') Wardrobe.badge(ctx,Wardrobe.id,2,-20,.52); else for (let x = -26; x <= 26; x += 16) snowflake(ctx, x, -21 - .006 * x * x, .84);
      for (let x = -27; x < 28; x += 5) {
        oval(ctx, x, -29 - .006 * x * x, 1.2, 1.2, '#76452d');
        oval(ctx, x, -12 - .006 * x * x, 1.2, 1.2, '#76452d');
      }
      path(ctx, 'M-26 1 Q0 8 27 1 L26 13 H-26Z', '#edb988', 1.25, '#a36341');
      for (let i = -22; i < 25; i += 3) {
        ctx.fillStyle = '#b066443e';
        ctx.fillRect(i, 5 - .006 * i * i, 1.3, 9);
      }
    }
    path(ctx, 'M-28 -5 L-12 -1 L-20 -6 L-9 -4 Q-16 -9 -27 -14 M26 1 L17 -3 L26 -3Z', '#73361a35');
    ctx.restore();
    path(ctx, girl ? 'M-12 -62 L10 -62 L14 -48 Q14 -41 7 -32 L-12 -49Z' :
      'M-12 -62 L10 -62 L14 -48 Q1 -40 -12 -49Z', '#eea56f', 1.5);
    if (!girl) {
      path(ctx, 'M-15 -54 Q4 -43 17 -54 L18 -45 Q5 -33 -16 -46Z', '#ffe4b9', 1.6);
      path(ctx, 'M-12 -50 L-12 -46 M-8 -48 L-8 -44 M-4 -46 L-4 -42 M1 -45 L1 -41 M6 -45 L7 -41 M11 -46 L12 -43 M15 -47 L15 -45', null, 1.1, '#bb7651');
    }
  }
  function fabricLimb(ctx, girl, arm, end) {
    const tartan = !girl && !arm;
    const fill = !girl && arm && Wardrobe.id!=='classic' ? shade(ctx,11,Wardrobe.palette[2],Wardrobe.palette[1],Wardrobe.palette[2]) : tartan ? shade(ctx, 11, '#512a26', '#935339', '#663124') : shade(ctx, 11, '#d28859', '#ffedc8', '#e9b484');
    const upper = 'M-10 1 Q-10 -10 0 -10 Q10 -9 10 0 Q11 9 10 25 Q8 38 0 38 Q-10 38 -10 25Z';
    const lower = 'M-10 0 Q-12 14 -10 22 Q-12 28 -9 30 L9 30 Q12 27 10 22 L10 0';
    const outline = path(ctx, end ? lower : upper, fill, 1.85);
    ctx.save();
    ctx.clip(outline);
    if (tartan) {
      path(ctx, 'M-6 -15 V42 M6 -15 V42 M-13 5 H14 M-13 21 H14', null, 3.2, '#efac684d');
      path(ctx, 'M-4 -15 V42 M4 -15 V42 M-13 7 H14 M-13 19 H14 M-13 32 H14', null, .68, '#f4bd86bd');
    } else if (girl) {
      heart(ctx, 1, 7, .83);
      heart(ctx, -5, end ? 18 : 24, .74);
    } else {
      if (!end) snowflake(ctx, 0, 7, .83);
      path(ctx, 'M-8 15 L-5 18 L-2 15 L1 18 L4 15 L7 18 L10 15', null, 1.3, '#ae7046');
    }
    path(ctx, 'M-10 22 L-1 23 L-10 18 M11 17 L3 20 L11 22', '#5b221b38');
    if (end) {
      path(ctx, 'M-11 23 Q0 26 11 23 L11 31 H-12Z', tartan ? '#552819' : '#ffdeb0', 1.4, girl ? piping : '#9a5736');
      if (girl) path(ctx, 'M-10 26 Q0 29 10 26', null, 1, piping);
      else path(ctx, 'M-7 25 V30 M-3 26 V30 M1 26 V30 M5 26 V30 M8 25 V30', null, .95, '#be774a');
    }
    ctx.restore();
  }
  function nightOutfit(girl) {
    const color=girl?'#a699d9':'#23617a';
    const dark=girl?'#51496f':'#0e293d';
    const piece=arm=>garment(ctx=>{
      const cloth=arm?shade(ctx,11,dark,color,dark):shade(ctx,11,'#14182b','#424966','#20243a');
      path(ctx,'M-11 0 Q-10 -12 0 -10 Q11 -10 11 0 L10 29 Q0 36 -10 29Z',cloth,1.4,'#13152a');
      path(ctx,'M-9 24 Q0 28 9 24',null,2,arm?dark:'#242338');
    },-14,-12,28,54);
    return {
      body:garment(ctx=>{
        path(ctx,'M-24 -42 Q-10 -59 21 -45 L28 5 Q6 14 -27 6Z',shade(ctx,26,dark,color,dark),2,'#14182b');
        if(girl){
          path(ctx,'M-25 0 Q0 6 26 0 M-19 -41 Q0 -26 18 -43',null,3,dark);
          path(ctx,'M6 -24 L8 -19 L13 -18 L8 -16 L6 -11 L4 -16 L0 -18 L4 -19Z','#f7dfb0');
        }else{
          path(ctx,'M-10 -48 L15 -46 L12 7 H-5Z','#111420');
          path(ctx,'M-25 -37 Q-33 -66 -7 -55 L3 -28 L21 -52 Q34 -44 21 -31 L4 -22Z',color,2,dark);
          path(ctx,'M4 -22 L4 7 M-6 -33 V-13 M14 -33 V-16',null,1.4,'#84aab4');
        }
      },-36,-68,72,86),
      arm:[piece(true),piece(true)],leg:[piece(false),piece(false)]
    };
  }
  let nightClothes;
  function outfit(girl) {
    const piece = (arm, end) => garment(ctx => fabricLimb(ctx, girl, arm, end), -14, -12, 28, 54);
    return {
      body: garment(ctx => torso(ctx, girl), -34, -67, 68, 87),
      arm: [piece(true, false), piece(true, true)],
      leg: [piece(false, false), piece(false, true)]
    };
  }
  let lastLook=Wardrobe.id; const clothes = { masha: outfit(true), dima: outfit(false) };

  function shoe(ctx, fluffy) {
    path(ctx, 'M-8 -5 Q-12 1 -8 6 Q-3 8 15 7 Q24 7 22 2 Q21 -4 11 -3 L7 -8Z', '#ffeed3', 1.8);
    path(ctx, 'M-6 -2 L-6 2 M-2 -2 L-2 3 M2 -2 L2 2 M6 -2 L6 2', null, .84, '#df9d67');
    if (fluffy) {
      path(ctx, 'M-9 1 Q-13 3 -8 6 Q-1 10 20 7 Q27 5 21 -3 L14 -6 L7 1Z', '#ff8b89', 1.8);
      path(ctx, 'M11 -8 C-3 -19 6 -25 14 -11 C17 -26 26 -18 19 -9', '#ffc2b4', 1.5);
      oval(ctx, 16, -3, 10, 8, '#ffd9c7', 1.5);
      oval(ctx, 15, -5, 1.1, 1.5, ink);
      oval(ctx, 23, -5, 1, 1.4, ink);
      oval(ctx, 20, -2, 1.6, 1.1, piping);
    }
  }
  function hand(ctx, spread, squeeze, hug) {
    if (hug) {
      path(ctx, 'M-5 -6 Q2 -13 7 -10 Q10 -9 5 -6 Q17 -8 13 -3 Q17 1 13 3 Q13 7 9 7 Q0 11 -6 5Z', skin, 1.5);
      path(ctx, 'M6 -2 L13 -3 M6 2 L13 3', null, 1, '#a35b36');
    } else if (spread) {
      path(ctx, 'M-4 -4 Q-9 -12 -5 -12 L-1 -7 Q3 -16 6 -11 L4 -6 Q13 -13 12 -7 L8 -3 Q18 -6 15 -1 L9 2 Q15 3 12 6 Q4 10 -5 5Z', skin, 1.4);
    } else {
      path(ctx, 'M-5 -6 Q4 -10 8 -4 Q12 2 8 5 C5 9 -3 8 -6 5Z', skin, 1.6);
      path(ctx, 'M1 0 Q6 0 7 5 M-2 3 Q2 4 2 7', null, 1, '#9d4c32');
      if (squeeze) path(ctx, 'M-2 -4 Q6 -11 8 -5 Q9 -2 5 -1', skin, 1.4);
    }
    path(ctx, 'M-4 3 Q-1 7 6 6 Q0 10 -4 6Z', '#e68b5e');
  }

  // Two-link joints. A foot or a hand stays pinned to its target at full reach.
  function joint([x, y], [tx, ty], length, bend) {
    const dx = tx - x, dy = ty - y;
    const d = Math.max(.1, Math.hypot(dx, dy));
    const lift = bend * Math.sqrt(Math.max(length * length - d * d * .25, 0)) / d;
    return [x + dx * .5 + dy * lift, y + dy * .5 - dx * lift];
  }
  function limb(ctx, start, middle, end, pieces, radius) {
    function segment(a, b, part) {
      ctx.save();
      ctx.translate(...a);
      const dx = b[0] - a[0], dy = b[1] - a[1];
      ctx.rotate(Math.atan2(-dx, dy));
      ctx.scale(radius, Math.hypot(dx, dy) / (part ? 30 : 28));
      pieces[part](ctx);
      ctx.restore();
    }
    segment(start, middle, 0);
    segment(middle, end, 1);
  }

  function motion(who, pose) {
    const { action = 'idle', t = 0, p = 0 } = pose;
    const girl = who === 'masha';
    const breath = sin(t * 2.65 + (girl ? .4 : 0));
    const reach = phase(p);
    const running = action === 'run', creeping = action === 'tiptoe';
    const moving = running || creeping || action === 'walk';
    const pace = running ? 138 : creeping ? 70 : 102;
    const stride = pose.stride ?? t * (running ? 216 : creeping ? 62 : 108);
    const step = (stride / pace % 1 + 1) % 1;
    const groove = cos(tau * step * 2);
    const body = {
      hip: [0, girl ? -59 : -64], lean: .04, nod: .015 * breath, bounce: breath,
      emotion: pose.emotion || 'neutral', arm: [], legs: [], sway: .035 * breath,
      grip: 0, spread: false, girl, t, action, p
    };
    const { hip } = body;
    if (moving) {
      body.lean = running ? .29 : creeping ? .25 : .1;
      body.sway = .066 * sin(tau * step) - body.lean * .32;
      body.nod += .039 * groove - body.lean * .46;
      hip[1] += running ? -6 + 7 * groove : creeping ? 11 + 2.2 * groove : 3 + 2.5 * groove;
    }
    for (let i = 0; i < 2; ++i) {
      const side = i ? -1 : 1;
      const cycle = (step + i * .5) % 1;
      const swing = clamp(cycle * 2 - 1);
      const u = cycle < .5 ? 1 - 4 * cycle : 2 * ease(swing, 0, 1) - 1;
      const lift = sin(swing * Math.PI);
      const pitch = (creeping ? .38 : 0) + lift * (running ? 1.1 : .47) * (1 - swing) - .12 * u;
      const foot = moving ? [
        u * pace / 4 + 4 * side - (running ? 12 * lift : 0),
        -8 - lift * (running ? 23 : creeping ? 14 : 11) - Math.max(19 * sin(pitch), -8 * sin(pitch)),
        pitch
      ] : [12 * side, -8, 0];
      body.legs.push(foot);
    }

    switch (action) {
      case 'gaming':
        hip[1] = -38;
        body.nod = .06 * sin(t*6);
        body.legs = [[53,-8,0],[25,-8,0]];
        body.arm = [[74,-84+4*sin(t*22)],[56,-78+3*sin(t*17)]];
        break;
      case 'shake':
        body.arm = [[35,-77+16*sin(t*24)],[36,-90+16*sin(t*24)]];
        body.nod = .09*sin(t*24);
        body.grip = .37*sin(t*24);
        break;
      case 'pat':
        body.lean = .23*reach;
        body.arm[1] = [58,-151+29*ease(p,.31,.44)];
        body.spread = true;
        break;
      case 'guess':
        body.lean = .12*reach;
        body.arm = [[77,-126],[91,-123]];
        body.spread = true;
        break;
      case 'take':
      case 'pet':
        hip[0] -= 7 * reach;
        hip[1] += 18 * reach;
        body.lean += .64 * reach;
        body.nod += .06 * reach;
        body.arm[1] = [58, -26 + (action === 'pet' ? 5 * sin(p * 21) : 0)];
        break;
      case 'open':
      case 'tap':
        body.lean += .23 * reach;
        body.arm[1] = [69 - (action === 'open' ? 29 * ease(p, .34, .84) : 0), -80 + 4 * sin(13 * p)];
        if (action === 'tap') body.arm[0] = [55, -65];
        break;
      case 'pour':
        body.lean += .13 * reach;
        body.arm[1] = point([22, -80], [72, -114], ease(p, .02, .38) * (1 - ease(p, .7, .98)));
        body.grip = 2.04 * phase(p, .3, .46, .7, .92);
        body.nod += .04 * reach;
        break;
      case 'pull': {
        const tug = ease(p, .24, .84) + .11 * sin(p * 19) * phase(p, .25, .34, .65, .82);
        body.lean += (.53 - .6 * tug) * reach;
        hip[0] -= 9 * tug * reach;
        hip[1] += 7 * reach;
        body.arm[1] = [72 - 46 * tug, -55 - 9 * tug];
        body.arm[0] = [75 - 38 * tug, -60 - 9 * tug];
        break;
      }
      case 'decorate':
        body.lean += .33 * reach;
        body.arm[1] = [54 + 13 * sin(p * 11), -67 + 13 * cos(p * 11)];
        body.arm[0] = [63 + 9 * cos(p * 10), -78 + 7 * sin(p * 10)];
        break;
      case 'laugh':
        body.lean = -.13 + .046 * sin(t * 17);
        body.nod -= .09;
        body.bounce += 3 * sin(t * 18);
        body.arm = [[17, -77], [8, -110]];
        body.emotion = 'laugh';
        break;
      case 'hide':
        hip[1] += 34 * ease(p, 0, .7);
        body.lean += .48 * ease(p, 0, .7);
        body.arm = [[41, -48], [27, -39]];
        break;
      case 'wake':
      case 'jump':
      case 'scared': {
        const lift = sin(Math.PI * clamp((p - .14) / .56)) * (action === 'scared' ? 15 : 43);
        hip[1] += 10 * phase(p, 0, .09, .12, .23) - lift;
        body.legs[0] = [26, -8 - lift * 1.27, -.12];
        body.legs[1] = [-26, -8 - lift * 1.44, .016 * lift];
        body.lean = -.13 * reach;
        body.arm = [[59, hip[1] - 71], [-61, hip[1] - 65]];
        body.spread = true;
        body.emotion = p < .8 ? 'scared' : pose.emotion || 'angry';
        break;
      }
      case 'shiver':
        hip[0] += 2.2 * sin(t * 37);
        hip[1] += 5 + 2 * sin(t * 41);
        body.lean = .21;
        body.arm = [[-18, -87], [22, -92]];
        body.nod = .06 * sin(t * 36);
        break;
      case 'stretch':
        body.lean -= .14 * reach;
        body.nod -= .12 * reach;
        body.arm = [[53, -147], [-57, -146]];
        body.spread = true;
        break;
      case 'angry':
        body.lean += .22 * reach;
        body.nod -= .1 + .055 * sin(t * 19);
        body.bounce += 3.7 * sin(t * 15);
        body.arm = [[64, -114 + 10 * sin(t * 16)], [-46, -80 - 12 * cos(t * 16)]];
        body.emotion = pose.emotion === 'rage' ? 'rage' : 'angry';
        break;
      case 'search':
        body.lean += .42 * reach;
        hip[1] += 10 * reach;
        body.nod += -.23 + .16 * sin(10 * p);
        body.arm = [[75, -74], [44 + 19 * sin(12 * p), -62 + 20 * cos(12 * p)]];
        break;
      case 'scratch':
        body.nod = -.17 + .03 * sin(t * 17);
        body.arm[1] = [-42 + 3 * sin(t * 25), -137 + 6 * cos(t * 25)];
        break;
      case 'sit':
        hip[1] = -38;
        body.lean = -.13;
        body.legs = [[53, -8, 0], [25, -8, 0]];
        body.arm = [[37, -49], [21, -42]];
        break;
      case 'shoes': {
        hip[1] += 7 * reach;
        body.lean += .21 * reach;
        body.nod = .38 * reach;
        const front = phase(p, 0, .14, .31, .46), back = phase(p, .49, .63, .82, 1);
        body.legs = [[13 + front * 35, -8 - front * 26, -.28 * front], [-13 + back * 51, -8 - back * 29, -.25 * back]];
        body.arm = [[55, -73], [-51, -72]];
        body.spread = true;
        break;
      }
      case 'tickle':
      case 'hug':
        body.lean = -.17 + .026 * breath;
        hip[0] += 10;
        body.nod = .29;
        body.arm = [[35, -85], [59, girl ? -95 : -70]];
        if (action === 'tickle') {
          body.arm[1][1] += 7 * sin(t * 27);
          body.arm[0][0] += 7 * cos(t * 27);
          body.spread = true;
        }
        break;
    }
    if(pose.night){
      body.nod+=pose.tilt||0;
      body.lean+=pose.lean||0;
      body.bounce+=1.2*breath;
    }
    body.neck = offset(hip, 0, -46 + body.bounce, body.lean);
    body.head = offset(hip, 0, (girl ? -94 : -95) + body.bounce, body.lean);
    body.headTilt = body.lean + body.nod;
    body.shoulder = [offset(body.neck, 14, 4, body.lean), offset(body.neck, -16, 4, body.lean)];
    for (let i = 0; i < 2; ++i) {
      const side = i ? -1 : 1;
      const swing = moving ? -side * cos(step * tau) : .06 * breath;
      const upper = swing * (running ? 1.03 : .58) - (running ? .42 : .18);
      const lower = swing * (running ? .8 : .5) + (running || creeping ? 1.16 : .40);
      const relaxed = offset(body.shoulder[i],
        26 * sin(upper) + 22 * sin(lower) + 4 * side,
        26 * cos(upper) + 22 * cos(lower), 0);
      if (i === 1 && pose.item) {
        relaxed[0] = body.neck[0] + 30;
        relaxed[1] = body.neck[1] + 16 + 2 * groove;
      }
      const actionArm = body.arm[i];
      if (!actionArm) body.arm[i] = relaxed;
      else if (!['pour','laugh','sit','shiver','tickle','hug','gaming'].includes(action)) {
        body.arm[i] = point(relaxed, actionArm, phase(p, 0, .25, .83, 1));
      }
    }
    if(pose.lamp!=null){
      body.arm[1]=offset(body.shoulder[1],43,4+Math.sin(pose.lamp)*25,0);
      body.grip=pose.lamp;
      body.lamp=true;
    }
    return body;
  }

  function drawLeg(ctx, body, outfit, fluffy, side) {
    const foot = body.legs[side];
    const start = offset(body.hip, side ? -10 : 10, 2, body.lean * .2);
    const knee = joint(start, foot, body.girl ? 25 : 28, .83);
    ctx.save();
    ctx.translate(foot[0], foot[1]);
    ctx.rotate(foot[2]);
    shoe(ctx, fluffy);
    ctx.restore();
    limb(ctx, start, knee, foot, outfit.leg, body.girl ? 1.05 : 1.14);
  }
  function drawArm(ctx, body, outfit, i, item) {
    const a = body.shoulder[i], b = body.arm[i];
    const reach = body.action === 'scratch' ? -1 : 1;
    const elbow = joint(a, b, 27, -reach);
    const forearm = Math.hypot(b[0] - elbow[0], b[1] - elbow[1]);
    const wrist = point(elbow, b, Math.max(.74, 1 - 4.5 / Math.max(1, forearm)));
    limb(ctx, a, elbow, wrist, outfit.arm, body.girl ? .89 : .97);
    ctx.save();
    ctx.translate(...b);
    ctx.rotate(body.grip);
    if (item) window.MorningIcon?.(ctx, item, 0, 0, 31);
    if (item) ctx.translate(-5, 2);
    if(body.lamp&&i===1){
      path(ctx,'M-12 -4 H9 L14 -7 H22 V7 H14 L9 4 H-12Z','#1d2937',1.3,'#060915');
      oval(ctx,22,0,2,6,'#fff8e0');
    }
    hand(ctx, body.spread, !!item, body.action === 'hug');
    ctx.restore();
  }

  function garland(ctx, t) {
    for (let i = 0; i < 28; i++) {
      const p = i / 27;
      const x = mix(-24, 24, p);
      const y = -44 + 23 * sin(Math.PI * p) + 2 * sin(t * 6 + p * 4);
      oval(ctx, x, y, 4.5, 5 + sin(i * 5), i % 2 ? '#c13935' : '#48805a', 1.1);
      oval(ctx, x - 1, y - 2, 1.8, 1.9, '#ffe69a');
    }
    for (const x of [-10, 10, 19]) {
      ctx.save();
      ctx.translate(x, -18 + sin(x + t * 5));
      ctx.rotate(.3 * sin(t * 4 + x));
      path(ctx, 'M0 -6 L2 -2 L6 -2 L3 1 L4 6 L0 3 L-4 6 L-3 1 L-6 -2 L-2 -2Z', '#ffdb62', 1.1);
      ctx.restore();
    }
  }
  function wetHair(ctx, t) {
    for (const [x, offset] of [[-37,0], [10,.34], [39,.76]]) {
      const u = (t + offset) % 1;
      ctx.save();
      ctx.globalAlpha *= 1 - u * u;
      ctx.translate(x, -12 + u * u * 91);
      path(ctx, 'M0 -7 C-1 -4 -7 4 0 4 C7 4 1 -4 0 -7Z', '#6dd9ef', .9, '#2f767d');
      oval(ctx, -1.2, .8, .9, 1.4, '#eaffff');
      ctx.restore();
    }
  }
  function head(ctx, body, back, wet) {
    ctx.save();
    ctx.translate(...body.head);
    ctx.rotate(body.headTilt);
    if (['tickle', 'hug', 'laugh'].includes(body.action)) ctx.scale(.95, .95);
    if (body.girl) drawMashaFace(ctx, body.emotion, back, body.sway);
    else {drawDimaFace(ctx, body.emotion, body.t);Wardrobe.hat(ctx,Wardrobe.id,0,-39,.85)}
    if (wet) wetHair(ctx, body.t);
    ctx.restore();
  }
  function sleep(ctx, pose) {
    const t = pose.t || 0;
    const roll = phase(t % 12, 8.5, 9.4, 10.1, 11.6);
    const shiver = pose.cold ? sin(31 * t) * 1.6 : 0;
    const curled = pose.cold ? 1 : roll;
    const breath = sin(t * 2.35);
    ctx.save();
    ctx.translate(33 + shiver, 2);
    ctx.rotate(-Math.PI / 2);
    const sleeper = {
      hip: [0, 0], lean: 0, legs: [[11,53,0],[-13,49 - 22 * curled,.21]],
      shoulder: [[13, -39],[-14,-39]], arm: [[4,-64],[-10 - 13 * curled,-9 - 34 * curled]],
      grip: 0, girl: false, action: 'sleep'
    };
    drawArm(ctx, sleeper, clothes.dima, 0);
    drawLeg(ctx, sleeper, clothes.dima, pose.slippers, 0);
    drawLeg(ctx, sleeper, clothes.dima, pose.slippers, 1);
    ctx.save();
    ctx.scale(1 + .054 * breath, 1);
    clothes.dima.body(ctx);
    if (pose.tinsel) garland(ctx, t);
    ctx.restore();
    drawArm(ctx, sleeper, clothes.dima, 1);
    ctx.restore();
    ctx.save();
    ctx.translate(-61 + 5 * roll + shiver, -12 + 1.6 * breath);
    ctx.rotate(-.8 + .3 * roll + .034 * breath);
    drawDimaFace(ctx, 'sleep', t);Wardrobe.hat(ctx,Wardrobe.id,0,-39,.85);
    if (pose.wet) wetHair(ctx, t);
    ctx.restore();
  }
  function draw(ctx, who, pose = {}) { if(lastLook!==Wardrobe.id){lastLook=Wardrobe.id;clothes.dima=outfit(false)}
    if (!masha.naturalWidth || !dima.naturalWidth) return;
    ctx.save();
    ctx.lineJoin = ctx.lineCap = 'round';
    if (pose.action === 'sleep' && who === 'dima') {
      sleep(ctx, pose);
      ctx.restore();
      return;
    }
    const body = motion(who, pose);
    if(pose.night)nightClothes??={masha:nightOutfit(true),dima:nightOutfit(false)};
    const outfit = pose.night?nightClothes[who]:clothes[who];
    if (body.girl) head(ctx, body, true, false);
    drawArm(ctx, body, outfit, 0);
    drawLeg(ctx, body, outfit, pose.slippers, 0);
    drawLeg(ctx, body, outfit, pose.slippers, 1);
    ctx.save();
    ctx.translate(...body.hip);
    ctx.rotate(body.lean);
    outfit.body(ctx);
    if (pose.tinsel) garland(ctx, body.t);
    ctx.restore();
    head(ctx, body, false, pose.wet);
    drawArm(ctx, body, outfit, 1, pose.item);
    ctx.restore();
  }
  window.MorningActors = { draw, portrait, ready };
})();
