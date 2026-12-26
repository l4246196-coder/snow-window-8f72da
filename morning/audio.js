// All score and foley voices use the audio clock so pausing also freezes queued notes.
(() => {
  'use strict';
  let context, output, noiseBuffer, noteBus, oldVoice, lastStep = 0;
  let enabled = true, paused = false, started = false, parked = false;
  const sources = new Set();
  const random = (lo, hi) => lo + Math.random() * (hi - lo);
  const audible = () => enabled && !paused && started && !parked && !document.hidden && context;

  function connect() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    context = new Audio();
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -12;
    limiter.knee.value = 9;
    limiter.ratio.value = 5;
    limiter.connect(context.destination);
    output = context.createGain();
    output.gain.value = .78;
    output.connect(limiter);
    // A very small room echo, only for the music box.
    noteBus = context.createGain();
    noteBus.connect(output);
    const echo = context.createDelay();
    echo.delayTime.value = .177;
    const returnGain = context.createGain();
    returnGain.gain.value = .12;
    noteBus.connect(echo).connect(returnGain).connect(output);
    noiseBuffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const samples = noiseBuffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = random(-1, 1);
  }

  function source(node, start, duration, done) {
    sources.add(node);
    node.onended = () => {
      if (sources.delete(node)) done?.();
    };
    node.start(start);
    node.stop(start + duration);
  }

  function curve(param, start, duration, values) {
    if (typeof values === 'number') {
      param.setValueAtTime(values, start);
      return;
    }
    param.setValueAtTime(values[0], start);
    for (let i = 1; i < values.length; i++) {
      param.exponentialRampToValueAtTime(values[i], start + duration * i / (values.length - 1));
    }
  }

  function envelope(start, duration, volume, attack, hold, bus) {
    const env = context.createGain();
    const peak = start + Math.min(duration * .35, attack);
    env.gain.setValueAtTime(0, start);
    env.gain.linearRampToValueAtTime(volume, peak);
    if (hold) env.gain.linearRampToValueAtTime(volume * .84, start + duration * hold);
    env.gain.exponentialRampToValueAtTime(.00001, start + duration);
    env.connect(bus);
    return env;
  }

  function note(start, pitch, duration, gain, wave = 'sine', attack = .009, hold = 0, bus = output) {
    const oscillator = context.createOscillator();
    oscillator.type = wave;
    curve(oscillator.frequency, start, duration, pitch);
    oscillator.connect(envelope(start, duration, gain, attack, hold, bus));
    source(oscillator, start, duration);
  }

  function noise(start, band, duration, gain, attack = .004, hold = 0, q = .85) {
    const sound = context.createBufferSource();
    sound.buffer = noiseBuffer;
    sound.playbackRate.value = random(.86, 1.09);
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = q;
    curve(filter.frequency, start, duration, band);
    sound.connect(filter).connect(envelope(start, duration, gain, attack, hold, output));
    source(sound, start, duration);
  }

  function bell(start, pitch, duration, gain) {
    note(start, pitch, duration, gain, 'sine', .007, 0, noteBus);
    note(start, pitch * 2.013, duration * .63, gain * .26, 'sine', .003, 0, noteBus);
    note(start, pitch * 3.06, duration * .31, gain * .11, 'sine', .002, 0, noteBus);
  }
  function flourish(start, pitches, gain, interval = .103) {
    pitches.forEach((f, index) => bell(start + interval * index, f, .68, gain));
  }

  // Soft piano arpeggios with rests between the upper notes.
  const chords = [
    [147, 220, 277, 370], [123, 220, 294, 370],
    [98, 196, 247, 330], [110, 196, 277, 330],
    [147, 185, 294, 440], [92, 185, 247, 370],
    [98, 196, 247, 294], [110, 220, 277, 330]
  ];
  const melody = [740, 659, 494, 0, 587, 554, 494, 440, 0, 440, 494, 554, 659, 0, 494, 0];
  function measure(time, bar) {
    const chord = chords[bar % chords.length];
    for (const [step, index] of [0, 1, 2, 3, 1, 2].entries()) {
      const pitch = chord[index];
      note(time + step * .55, pitch, 1.95, index ? .024 : .033, 'triangle', .054, 0, noteBus);
    }
    const high = melody[bar % melody.length];
    if (high) bell(time + 1.67, high, 1.94, .017);
    if (bar % 4 === 2) bell(time + 2.46, 440, 1.3, .012);
    const cue = context.createBufferSource();
    cue.buffer = noiseBuffer;
    cue.loop = true;
    const quiet = context.createGain();
    quiet.gain.value = 0;
    cue.connect(quiet).connect(noteBus);
    source(cue, time, 2.96, () => {
      if (started) measure(Math.max(context.currentTime + .01, time + 3.3), bar + 1);
    });
  }

  function footsteps(time, gain, id) {
    const fast = id === 'run';
    const soft = id === 'tiptoe';
    const level = gain * (soft ? .23 : fast ? 1.18 : .86);
    const pitch = random(.92, 1.05) * (++lastStep % 2 ? 1 : .86);
    noise(time, 400 * pitch, .12, .23 * level);
    note(time, [132 * pitch, 56], fast ? .138 : .17, .092 * level);
    noise(time + .026, [2100, 760], .126, .058 * level, .014);
  }
  function latch(time, gain, fridge) {
    const speed = fridge ? .38 : .25;
    noise(time, 480, .16, gain * .4);
    note(time, [210, 80], .115, gain * .14);
    noise(time + .045, [1350, 430], speed, gain * .11, .047);
    if (fridge) {
      note(time + .046, [140, 99, 60], speed, gain * .08, 'triangle', .03, .38);
      noise(time + .046, [440, 620], .73, gain * .125, .07, .42);
    } else {
      note(time + .062, [322, 453, 451, 480, 268], .26, gain * .043, 'triangle', .024, .67);
    }
    noise(time + speed, 630, .102, gain * .15);
  }
  function water(time, gain, splash) {
    const duration = splash ? .51 : 1.1;
    const count = splash ? 13 : 21;
    noise(time, [600, 1470, 2140], duration, .22 * gain, .035, splash ? .23 : .87);
    noise(time + .025, 4800, duration, .086 * gain, .047, splash ? .16 : .86);
    if (splash) noise(time + .017, [620, 280], .32, gain * .37);
    for (let i = 0; i < count; i++) {
      const at = time + duration * (i + Math.random()) / count;
      const f = random(560, 2160);
      note(at, [f, f * 1.68], random(.03, .1), .035 * gain);
    }
    if (!splash) bell(time + 1.06, 1109, .29, gain * .038);
  }
  function trill(time, gain, id) {
    const alarm = id === 'alarm';
    for (let burst = 0; burst < 3; burst++) {
      const at = time + burst * .5;
      if (alarm) {
        for (let i = 0; i < 5; i++) {
          bell(at + i * .071, i % 2 ? 1410 : 1280, .185, gain * .082);
          noise(at + i * .071, 1870, .055, gain * .097);
        }
      } else {
        flourish(at, [739.99, 987.77, 1174.66], gain * .056, .087);
        note(at, [145, 172, 120], .34, .051 * gain, 'triangle', .04, .62);
      }
    }
  }

  function play(id, volume = 1) {
    if (!audible() || volume <= 0) return;
    const time = context.currentTime + .005;
    const v = Math.min(1.3, volume);
    switch (id) {
      case 'match':
        flourish(time,[330,494,660,988],.09*v,.12);
        note(time,[140,65],.45,.11*v);
        break;
      case 'typing':
        for(let i=0;i<8;i++)noise(time+i*.083,2400+i%3*440,.054,.14*v);
        break;
      case 'smack':
        noise(time,[3200,670],.17,.42*v);
        note(time,[450,75],.14,.3*v,'triangle');
        bell(time+.13,1480,.56,.11*v);
        break;
      case 'pop':
        note(time,[180,760],.075,.18*v);
        noise(time+.05,[1400,5400,2300],1.18,.27*v,.012,.36);
        break;
      case 'power':
        note(time,[780,600,92,42],.89,.16*v,'triangle');
        noise(time,170,.11,.21*v);
        break;
      case 'remix':
        flourish(time,[440,554,659,440,880,659,554,330],.12*v,.135);
        break;
      case 'glitch':
        for(let i=0;i<6;i++)note(time+i*.13,[310+i*60,1060-i*140],.102,.08*v,'square');
        break;
      case 'step':
      case 'tiptoe':
      case 'run':
        footsteps(time, v, id);
        break;
      case 'fridge':
      case 'door':
        latch(time, v, id === 'fridge');
        break;
      case 'water':
      case 'splash':
        water(time, v, id === 'splash');
        break;
      case 'alarm':
      case 'phone':
        trill(time, v, id);
        break;
      case 'creak':
        noise(time, [450, 1250], .51, .084 * v, .016, .32);
        for (let i = 0; i < 5; i++) {
          const f = 208 + 43 * i;
          note(time + i * .05, [f, f * 1.1, f * .95], .18, .056 * v, 'triangle');
        }
        break;
      case 'snore':
        noise(time, [210, 415, 257], .85, .26 * v, .24, .69);
        for (let i = 0; i < 12; i++) {
          note(time + .054 * i, [88 + i * 4, 75], .116, v * .064, 'triangle', .028);
        }
        noise(time + .9, [850, 1240, 540], .71, .082 * v, .125, .59);
        note(time + .98, [510, 645, 547], .51, .022 * v, 'sine', .13);
        break;
      case 'meow': {
        const pitch = random(.9, 1.08);
        const arc = [375, 482, 613, 624, 640, 581, 477, 364, 350].map(f => f * pitch);
        note(time, arc, .58, .139 * v, 'triangle', .06, .74);
        note(time + .01, arc.map(f => f * 2), .51, .051 * v, 'sine', .097, .62);
        noise(time + .03, [1340, 1850, 890], .55, .061 * v, .087, .58, 4);
        break;
      }
      case 'squeak':
        note(time, [740, 1720, 1590, 935], .188, .097 * v, 'triangle', .007, .66);
        note(time + .168, [806, 1450, 1180], .142, .072 * v, 'triangle', .008, .62);
        noise(time, 2100, .32, v * .081);
        break;
      case 'pickup':
        flourish(time, [740, 1109], .075 * v, .077);
        break;
      case 'success':
        flourish(time, [587, 740, 880, 1175], .082 * v);
        break;
      case 'combo':
        flourish(time, [494, 587, 740, 988, 1175, 1480], .081 * v, .071);
        note(time, [160, 90], .42, .15 * v);
        break;
      case 'error':
        note(time, [380, 200], .201, .083 * v, 'triangle');
        note(time + .094, [230, 160], .201, .093 * v, 'triangle');
        break;
      case 'laugh':
        for (let i = 0; i < 4; i++) {
          const at = time + .115 * i;
          const f = random(505, 640);
          note(at, [f * .6, f, f * .78], .125, .075 * v, 'triangle', .029, .4);
          noise(at, 920, .145, .077 * v);
        }
        break;
      case 'surprise':
        note(time, [340, 900, 785], .215, v * .089, 'triangle', .018, .64);
        bell(time + .14, 1479, .48, .069 * v);
        break;
      case 'caught':
        note(time, [270, 131, 325, 210], .412, .133 * v, 'triangle', .024, .63);
        flourish(time + .36, [587, 554, 440], .068 * v);
        break;
      case 'win':
        flourish(time, [440, 494, 587, 740, 880, 1175], .097 * v, .119);
        [147, 220, 370, 587].forEach(f => note(time + .595, f, 2.2, .073 * v, 'triangle', .021));
        flourish(time + .82, [1480, 1760, 2349], .041 * v);
        break;
      case 'lose':
        [294, 277, 247, 165].forEach((f, i) => {
          note(time + i * .213, [f, f, f * .9], i === 3 ? 1 : .29, v * .102, 'triangle', .021, .44);
        });
        break;
      case 'click':
        note(time, [1010, 550], .076, .071 * v);
        noise(time, 1410, .047, .056 * v);
        break;
      case 'hide':
        noise(time, [500, 1980, 435], .45, v * .148, .04, .52);
        note(time + .16, [420, 120], .187, .057 * v);
        break;
      case 'warning':
        note(time, 494, .22, .087 * v, 'triangle');
        note(time + .117, 523.25, .31, .092 * v, 'triangle');
        break;
      case 'tick':
        noise(time, 1060, .052, .155 * v);
        note(time, 920, .035, .043 * v);
        break;
      case 'chime':
        flourish(time, [880, 1109, 1319], .063 * v, .164);
        break;
      case 'rustle':
        noise(time, [390, 1810, 660], .41, .113 * v, .056, .38);
        noise(time + .19, [960, 2470, 1670], .25, .055 * v, .053);
        break;
    }
  }

  // Decode the episode once, then use the same audio clock as the effects on iOS.
  const recordings = new Map();
  function preloadVoices() {
    if (location.protocol === 'file:') return;
    for (const url of Object.values(window.MorningVoices)) {
      if (recordings.has(url)) continue;
      const ready = fetch(url).then(response => {
        if (!response.ok) throw Error(url);
        return response.arrayBuffer();
      }).then(bytes => context.decodeAudioData(bytes)).catch(() => null);
      recordings.set(url, ready);
    }
  }
  function stopVoice() {
    if (!oldVoice) return;
    const clip = oldVoice;
    oldVoice = null;
    if (clip.node) {
      clip.node.onended = null;
      clip.node.stop();
    }
    if (clip.file) {
      const file = clip.file;
      file.onended = file.onerror = null;
      file.pause();
      file.removeAttribute('src');
      file.load();
    }

    if (context) output.gain.setTargetAtTime(.78, context.currentTime, .09);
  }
  function speak(file) {
    file.play().catch(() => {
      if (file === oldVoice?.file) stopVoice();
    });
  }
  function voice(id) {
    stopVoice();
    const url = window.MorningVoices?.[id];
    if (!audible() || !url) return false;
    const clip = {};
    oldVoice = clip;
    const finish = () => {
      if (oldVoice === clip) stopVoice();
    };
    output.gain.setTargetAtTime(.32, context.currentTime, .034);
    const ready = recordings.get(url);
    if (ready) {
      ready.then(buffer => {
        if (clip !== oldVoice) return;
        if (!buffer) return finish();
        const node = clip.node = context.createBufferSource();
        node.buffer = buffer;
        node.connect(context.destination);
        node.onended = finish;
        node.start();
      });
    } else {
      const file = clip.file = new Audio(url);
      file.onended = file.onerror = finish;
      speak(file);
    }
    return true;
  }
  function update() {
    if (!context) return;
    if (audible()) {
      context.resume().catch(() => {});
      if (oldVoice?.file?.paused) speak(oldVoice.file);
    } else {
      context.suspend().catch(() => {});
      oldVoice?.file?.pause();
    }
  }
  function unlock() {
    if (!context) {try {connect()} catch {context=null;return}}
    if (!context) return;
    preloadVoices();
    if (!started) {
      started = true;
      measure(context.currentTime + .1, 0);
    }
    update();
  }
  function stop() {
    started = false;
    paused = false;
    stopVoice();
    for (const node of sources) {try {node.stop()} catch {}}
    sources.clear();
    update();
  }
  function pause(value) {
    paused = Boolean(value);
    update();
  }
  function setEnabled(value) {
    enabled = Boolean(value);
    if (!enabled) stopVoice();
    update();
  }
  // A result sheet may have an active jingle despite the simulation being paused.
  // Stop it on bfcache/iframe navigation as well as ordinary tab hiding.
  document.addEventListener('visibilitychange',update);
  window.addEventListener('pagehide',e=>{parked=true;if(e.persisted)update();else stop()});
  window.addEventListener('pageshow',()=>{parked=false;update()});
  window.MorningAudio = {unlock, setEnabled, pause, play, voice, speaking: () => Boolean(oldVoice), stopVoice, stop};
})();
