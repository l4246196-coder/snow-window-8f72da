(() => {
  'use strict';

  const DOWNSTAIRS = 1800;
  const TOP = 634;
  const BOTTOM = 2810;
  const STAIR_LENGTH = 595;
  const upper = s => s < DOWNSTAIRS;
  const landing = s => upper(s) ? TOP : BOTTOM;
  const room = s => upper(s) ? Number(s >= 880) : 2 + Number(s >= 2600);
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  const sources = {
    alarm: 'alarm', phone: 'phone', tree: 'tinsel', toy: 'toy',
    wardrobe: 'slippers', cupboard: 'glass', fridge: 'can'
  };
  const hideouts = ['bed', 'wardrobe', 'sofa'];
  const uses = {
    glass: ['tap', 'sink'], water: ['bed'], tinsel: ['bed'], slippers: ['shoes'],
    alarm: hideouts, can: ['wardrobe', 'tub'], phone: ['den'], toy: ['sofa']
  };
  const combinations = {
    morning: ['slippers', 'phone', 'can'],
    kitty: ['phone', 'toy']
  };
  const alreadyTaken = {
    cupboard: 'Одного стакана вполне хватит.',
    tree: 'Ёлка и так уже похудела.',
    phone: 'Телефон точно был на тумбочке…',
    toy: 'Китти уже ищет свою пищалку!',
    fridge: 'Дальше только вчерашний салат.',
    alarm: 'На тумбочке стало так тихо.',
    tap: 'Вот бы набрать водички во что-нибудь…',
    sink: 'Вода есть. А из чего пить?',
    shoes: 'Такие серьёзные тапки. Ему бы что-нибудь повеселее.',
    den: 'Китти, возьмёшь кое-что на хранение?',
    tub: 'У Димы здесь тайник за полотенцами. Пока пустой!'
  };
  const wrongItem = {
    phone: 'Китти умеет хранить секреты лучше меня.',
    water: 'Пролить здесь? Ещё убирать потом!',
    glass: 'Стакан пустой. Пока что.',
    toy: 'А где тут самое мягкое местечко?',
    can: 'Надо спрятать повыше. Или за полотенцем!',
    slippers: 'Сначала нужно найти вторую пару…',
    tinsel: 'Кого бы нарядить, пока он спит?',
    alarm: 'Здесь его сразу найдут!'
  };
  const itemHints = {
    phone: 'Спрячь телефон в кошачьем домике в гостиной.',
    water: 'Подкрадись со стаканом к спящему Диме и нажми на кровать.',
    glass: 'Выбери пустой стакан и коснись раковины на кухне или в ванной.',
    toy: 'Спрячь пищалку под подушкой дивана.',
    can: 'Спрячь банку в шкафу спальни или за полотенцами у ванны.',
    slippers: 'Подмени обычные тапки у кровати на пушистые.',
    tinsel: 'Выбери мишуру и коснись кровати, пока Дима спит.',
    alarm: 'Спрячь будильник в шкафу, под кроватью или за диваном. Выбери задержку.'
  };
  const jobs = () => [
    {spot: 'shoes', action: 'shoes', time: 2.8},
    {spot: 'phone', action: 'search', time: 3.2},
    {spot: 'tap', action: 'tap', time: 6},
    {spot: 'fridge', action: 'open', time: 4.5},
    {spot: 'sofa', action: 'sit', time: 7},
    {spot: 'bed', action: 'stretch', time: 2.5}
  ];

  function actor(s, dir) {
    return {
      s, dir, stair: null, stride: 0, p: 0,
      action: 'idle', emotion: 'neutral', item: null,
      slippers: false, wet: false, tinsel: false
    };
  }

  class MorningSim {
    constructor(spots, dirs, emit) {
      this.spots = spots;
      this.dirs = dirs;
      this.emit = emit;
      this.masha = actor(TOP + 36, -1);
      this.dima = actor(spots.bed, 1);
      this.kitty = actor(spots.bed + 52, -1);
      this.kitty.action = 'sleep';
      this.catTime = 12;
      this.catTask = 0;
      this.catGoal = null;
      this.items = [];
      this.selected = null;
      this.done = [];
      this.armed = [];
      this.combos = [];
      this.scenes = [];
      this.scene = null;
      this.offeredFinish = false;
      this.lost = false;
      this.sneak = false;
      this.lives = 3;
      this.anger = 0;
      this.hidden = null;
      this.alert = 0;
      this.chasing = false;
      this.cooldown = 0;
      this.doorDelay = 0;
      this.target = null;
      this.destination = null;
      this.activity = null;
      this.alarmTime = null;
      this.alarmSpot = null;
      this.timerChoice = null;
      this.moodTime = 0;
      this.stepNoise = 0;
      this.routine = [];
      this.nap(36);
    }

    get score() {
      return this.done.length * 100 + this.combos.length * 150;
    }

    get sleep() {
      return this.sleeping ? this.sleepLeft / this.sleepLength : 0;
    }

    available(id) {
      if (id === 'bed') return !this.done.includes('blanket');
      if (id === 'shoes') return !this.prepared('slippers');
      const item = sources[id];
      if (item === 'glass') return !this.items.includes('glass') && !this.items.includes('water') && !this.prepared('water');
      return Boolean(item && !this.items.includes(item) && !this.prepared(item));
    }

    prepared(id) {
      return this.armed.includes(id) || this.done.includes(id);
    }

    // Both floors share a single staircase. Reversing on the stairs keeps the current step.
    path(who, goal, dt, speed) {
      const target = typeof goal === 'number' ? goal : goal.s;
      const targetStep = goal.stair ?? null;
      let travel = dt * speed;
      while (travel > 0) {
        if (who.stair !== null) {
          const end = targetStep ?? Number(!upper(target));
          const delta = end - who.stair;
          const length = Math.abs(delta) * STAIR_LENGTH;
          if (delta) who.dir = Math.sign(delta);
          who.stride += Math.min(travel, length);
          if (travel < length) {
            who.stair += who.dir * travel / STAIR_LENGTH;
            return false;
          }
          who.stair = targetStep;
          who.s = end < 0.5 ? TOP : BOTTOM;
          if (targetStep !== null) return true;
          travel -= length;
        }
        const changeFloor = targetStep !== null || upper(who.s) !== upper(target);
        const end = changeFloor ? landing(who.s) : target;
        const delta = end - who.s;
        const length = Math.abs(delta);
        if (delta) who.dir = Math.sign(delta);
        const before = room(who.s);
        who.stride += Math.min(travel, length);
        who.s = travel < length ? who.s + who.dir * travel : end;
        if (before !== room(who.s) && who !== this.kitty && this.doorDelay <= 0) {
          this.emit('sfx', 'door');
          this.doorDelay = 0.7;
        }
        if (travel < length) return false;
        if (!changeFloor) return true;
        who.stair = Number(!upper(who.s));
        travel -= length;
      }
      return false;
    }

    cancel() {
      this.destination = this.target = this.activity = this.selected = null;
      this.timerChoice = null;
      this.masha.item = null;
      this.masha.p = 0;
      this.masha.action = 'idle';
      this.hidden = null;
    }

    select(item) {
      if (this.scene || this.lost || (item && !this.items.includes(item))) return;
      const next = this.selected === item ? null : item;
      if (this.activity) this.cancel();
      this.selected = next;
      this.masha.item = this.selected;
    }

    toggleSneak() {
      this.sneak = !this.sneak;
    }

    walk(s) {
      if (this.scene || this.lost || !Number.isFinite(s)) return;
      const carry = this.selected;
      this.cancel();
      this.selected = this.masha.item = carry;
      this.destination = upper(s) ? clamp(s, 54, 1618) : clamp(s, 1854, 3418);
    }

    interact(id, value) {
      if (this.scene || this.lost || !Number.isFinite(this.spots[id])) return;
      if (this.chasing && hideouts.includes(id)) {
        this.plan(id, 'hide');
        return;
      }
      if (id === this.hidden && !this.selected) {
        this.cancel();
        return;
      }
      const item = this.selected;
      if (item) {
        if (!uses[item].includes(id)) {
          this.comment(wrongItem[item], 'confused');
          this.emit('sfx', 'error');
          return;
        }
        if (item === 'alarm') {
          this.timerChoice = id;
          this.emit('timer', id);
          return;
        }
        this.plan(id, item);
        return;
      }
      if (hideouts.includes(id)) {
        const options = [];
        if (id === 'bed' && this.sleeping && this.available('bed')) {
          options.push({label: 'Стянуть одеяло', value: 'pull'});
        }
        if (id === 'wardrobe' && this.available(id)) {
          options.push({label: 'Взять тапочки', value: 'take'});
        }
        options.push({label: 'Спрятаться', value: 'hide'});
        if (!value && options.length > 1) {
          this.emit('choice', {id, options});
          return;
        }
        if (value && !options.some(option => option.value === value)) return;
        this.plan(id, value || 'hide');
      } else {
        this.plan(id, sources[id] && this.available(id) ? 'take' : 'inspect');
      }
    }

    setAlarm(seconds) {
      if (!this.timerChoice || !this.items.includes('alarm') || !Number.isFinite(seconds)) return;
      this.plan(this.timerChoice, 'alarm', clamp(seconds, 1, 180));
      this.timerChoice = null;
    }

    plan(id, verb, delay) {
      const held = this.selected;
      this.cancel();
      this.selected = this.masha.item = held;
      this.target = id;
      this.destination = this.spots[id] + (verb === 'pull' ? 93 : 0);
      this.activity = {verb, delay, elapsed: 0, active: false};
    }

    comment(text, mood = 'sly') {
      this.emit('say', text);
      this.masha.emotion = mood;
      this.moodTime = 2;
    }

    startAction() {
      const id = this.target;
      const task = this.activity;
      const m = this.masha;
      m.dir = this.dirs[id] || m.dir;
      if (id === 'bed' && ['pull', 'water', 'tinsel'].includes(task.verb) && !this.sleeping) {
        this.cancel();
        this.comment('Дождусь, пока он снова задремлет.', 'confused');
        return;
      }
      const cabinet = ['wardrobe', 'cupboard', 'fridge'].includes(id);
      const actions = {
        pull: ['pull', 2.3, 'creak'], water: ['pour', 1.65], glass: ['tap', 2, 'water'],
        tinsel: ['decorate', 2.2, 'rustle'], hide: ['hide', 0.48, 'hide'],
        inspect: ['scratch', 0.75], slippers: ['take', 1.5, 'rustle']
      };
      const fallback = cabinet ? ['open', 1.65, id === 'fridge' ? 'fridge' : 'door'] : ['take', 1.25, 'rustle'];
      const [action, duration, sound] = actions[task.verb] || fallback;
      task.active = true;
      task.duration = duration;
      task.suspicious = task.verb !== 'inspect' && task.verb !== 'hide';
      m.action = action;
      m.p = 0;
      if (sound) this.emit('sfx', sound);
      if (task.suspicious) this.noise(cabinet ? 10 : 4);
    }

    collect(item) {
      this.items.push(item);
      this.emit('pickup', item);
      this.masha.item = item;
      this.masha.emotion = 'happy';
      this.moodTime = 1.2;
    }

    applyAction() {
      const id = this.target;
      const {verb, delay} = this.activity;
      this.cancel();
      if (verb === 'hide') {
        this.hidden = id;
        this.masha.action = 'hide';
        this.masha.p = 1;
        this.alert = 0;
      } else if (verb === 'inspect') {
        const hiddenCan = this.canSpot === id;
        const message = hiddenCan ? 'Банка на месте. Тихо!' : alreadyTaken[id];
        this.comment(message || 'Надо ещё подумать…', 'confused');
      } else if (verb === 'take') {
        if (this.available(id)) this.collect(sources[id]);
      } else if (verb === 'pull') {
        this.masha.action = 'pull';
        this.masha.p = 1;
        this.award('blanket');
      } else {
        this.items = this.items.filter(item => item !== verb);
        if (verb === 'glass') {
          this.collect('water');
        } else if (verb === 'water') {
          this.masha.action = 'pour';
          this.masha.item = 'water';
          this.masha.p = 1;
          this.wake(true);
        } else {
          this.armed.push(verb);
          this.emit('sfx', 'chime');
          if (verb === 'alarm') {
            this.alarmSpot = id;
            this.alarmTime = delay;
          }
          if (verb === 'tinsel') this.dima.tinsel = true;
          if (verb === 'can') this.canSpot = id;
          this.comment({
            tinsel: 'Теперь осталось его зажечь!',
            alarm: 'Тик-так… Лучше отойти.',
            slippers: 'Идеальный размер!',
            toy: 'Садись поудобнее, Димочка…',
            can: 'Энергетик ушёл в отпуск.',
            phone: 'Китти, охраняй!'
          }[verb]);
        }
      }
    }

    updateMasha(dt) {
      const m = this.masha;
      this.moodTime -= dt;
      if (this.moodTime <= 0) {
        m.emotion = this.chasing ? 'scared' : 'sly';
        m.item = this.selected;
      }
      if (this.destination !== null) {
        const quiet = this.sneak && !this.chasing;
        m.action = this.chasing ? 'run' : quiet ? 'tiptoe' : 'walk';
        const arrived = this.path(m, this.destination, dt, this.chasing ? 295 : quiet ? 106 : 175);
        this.stepNoise -= dt;
        if (!quiet && this.stepNoise <= 0) {
          this.noise(1.6);
          this.stepNoise = 0.72;
        }
        if (arrived) {
          this.destination = null;
          m.action = 'idle';
          if (this.activity) this.startAction();
        }
      } else if (this.activity) {
        const a = this.activity;
        a.elapsed += dt;
        m.p = Math.min(1, a.elapsed / a.duration);
        if (m.p >= 1) this.applyAction();
      }
    }

    nap(seconds) {
      this.sleeping = true;
      this.sleepLength = this.sleepLeft = seconds;
      this.intent = 'sleep';
      this.dima.action = 'sleep';
      this.dima.p = 0;
      this.dima.emotion = 'sleepy';
      this.dima.dir = 1;
      this.dima.wet = false;
      this.alert = 0;
    }

    wake(water) {
      this.sleeping = false;
      this.routine = jobs();
      this.intent = 'shoes';
      this.dima.action = 'wake';
      this.dima.wet = water;
      this.dima.emotion = water ? 'rage' : 'confused';
      this.dima.p = 0;
      const decorated = this.armed.includes('tinsel');
      if (water && decorated && this.done.includes('blanket')) {
        this.award('tinsel', null);
        this.award('water', null);
        this.combos.push('wake');
        this.scenes.push('wake');
      } else {
        if (water) this.award('water');
        if (decorated) this.award('tinsel');
        if (!water && !decorated) this.scenes.push('rise');
      }
      if (this.kitty.action === 'sleep') this.catTime = 0;
    }

    interrupt(...tasks) {
      // A distraction pauses the current errand. Dima must walk back before resuming.
      if (this.routine.length) this.routine[0].elapsed = undefined;
      this.routine.unshift(...tasks);
    }

    ringAlarm() {
      this.alarmTime = null;
      this.emit('sfx', 'alarm');
      if (this.sleeping) this.wake(false);
      this.chasing = false;
      this.alert = 0;
      const decoy = {bed: 'wardrobe', wardrobe: 'bed', sofa: 'den'}[this.alarmSpot];
      this.interrupt(
        {spot: decoy, action: 'search', time: 1.8, kind: 'decoy'},
        {spot: this.alarmSpot, action: 'search', time: 2, kind: 'alarm'}
      );
      this.intent = 'alarm';
    }

    noise(power) {
      const m = this.masha;
      const d = this.dima;
      if (m.stair !== null || d.stair !== null || room(m.s) !== room(d.s)) return;
      const range = Math.abs(m.s - d.s);
      if (this.sleeping) {
        if (range > 350) return;
        const sensitivity = (this.done.includes('blanket') ? 1.9 : 1) * (1 + this.anger / 175);
        this.sleepLeft = Math.max(0, this.sleepLeft - power * sensitivity * (this.sneak ? 0.18 : 1.55));
        return;
      }
      if (this.chasing || this.cooldown > 0 || this.routine[0]?.kind) return;
      const loud = power * (this.sneak ? 0.22 : 1);
      if (range > 70 + loud * 65 + this.anger * 1.5) return;
      if (loud >= 3 || (this.anger >= 30 && loud >= 1.5)) {
        this.interrupt({s: m.s, kind: 'noise', action: 'search', time: 2.2});
        d.dir = Math.sign(m.s - d.s) || d.dir;
      }
    }

    seesMasha() {
      const m = this.masha;
      const d = this.dima;
      if (this.hidden || d.stair !== null || m.stair !== null || room(d.s) !== room(m.s)) return false;
      const ahead = d.dir * (m.s - d.s);
      return ahead > -75 && ahead < 385 + 2.3 * this.anger;
    }

    watch(dt) {
      const m = this.masha;
      const d = this.dima;
      const suspicious = this.activity?.active && this.activity.suspicious;
      const carryingEvidence = Boolean(this.selected) && Math.abs(m.s - d.s) < 225;
      const loudMovement = !this.sneak && m.action === 'walk' && Math.abs(m.s - d.s) < 175;
      const exposed = (suspicious || carryingEvidence || loudMovement) && this.seesMasha();
      if (!exposed || this.cooldown > 0) {
        this.alert = Math.max(0, this.alert - dt * 1.6);
        return;
      }
      if (!this.alert) {
        this.emit('sfx', 'warning');
        this.comment('Он смотрит сюда! Скорее уходи!', 'scared');
      }
      const detectionTime = suspicious ? .85 : this.sneak ? 1.5 : 1.05;
      this.alert = Math.min(1, this.alert + dt / (detectionTime - this.anger * 0.0035));
      if (this.alert >= 1) {
        this.chasing = true;
        this.intent = 'chase';
        this.huntTime = 9 + this.anger / 18;
        this.reaction = 0.65 - this.anger * 0.0025;
        this.lastSeen = this.masha.s;
        this.emit('sfx', 'surprise');
        this.comment('Ой, он меня видел! Бежать!', 'scared');
        if (this.routine.length) this.routine[0].elapsed = undefined;
      }
    }

    chase(dt) {
      const d = this.dima;
      const m = this.masha;
      d.emotion = 'angry';
      this.huntTime -= dt;
      this.reaction -= dt;
      if (this.reaction > 0) {
        d.action = 'angry';
        d.p = 1 - this.reaction / 0.65;
        return;
      }
      const visible = !this.hidden && d.stair === null && m.stair === null && room(d.s) === room(m.s);
      if (visible) this.lastSeen = m.s;
      this.intent = visible ? 'chase' : 'hunt';
      const arrived = this.path(d, this.lastSeen, dt, 268 + this.anger * 0.25);
      d.action = arrived ? 'search' : 'run';
      if (visible && Math.abs(d.s - m.s) <= 68) {
        this.cancel();
        this.chasing = false;
        this.alert = 0;
        this.lives--;
        this.cooldown = 6;
        d.dir = Math.sign(m.s - d.s) || d.dir;
        m.dir = -d.dir;
        d.action = 'hug';
        m.action = 'laugh';
        this.scenes.push('caught');
      } else if (this.huntTime <= 0 || this.hidden || (!visible && arrived)) {
        this.chasing = false;
        this.alert = 0;
        this.cooldown = 3;
        this.interrupt({s: this.lastSeen, action: 'search', time: 2.6, kind: 'noise'});
      }
    }

    beginErrand(task) {
      const d = this.dima;
      const spot = task.spot;
      task.elapsed = 0;
      d.dir = this.dirs[spot] || d.dir;
      d.action = task.action;
      d.p = 0;
      d.emotion = task.kind ? 'suspicious' : 'neutral';
      if (task.kind === 'alarm') {
        this.award('alarm');
      } else if (task.kind === 'call') {
        this.award('phone');
      } else if (task.kind === 'decoy') {
        this.emit('sfx', 'alarm');
      } else if (spot === 'phone' && this.armed.includes('phone') && this.routine[1]?.kind !== 'call') {
        this.emit('sfx', 'phone');
        this.routine.splice(1, 0, {spot: 'den', action: 'pet', time: 1.2, kind: 'call'});
      } else if (spot === 'fridge') {
        if (this.armed.includes('can')) {
          this.award('can');
          task.time = 1;
        } else {
          this.emit('sfx', 'fridge');
        }
      } else if (spot === 'sofa' && this.armed.includes('toy')) {
        this.award('toy');
        task.time = 2;
        task.action = 'scratch';
      } else if (spot === 'tap') {
        this.emit('sfx', 'water');
      }
    }

    errand(dt) {
      const d = this.dima;
      const task = this.routine[0];
      const goal = task.s ?? this.spots[task.spot];
      this.intent = task.kind === 'check' ? 'look' : task.spot || 'look';
      if (task.kind === 'decoy' || task.kind === 'alarm') this.intent = 'alarm';
      if (task.kind === 'call') this.intent = 'phone';
      if (task.elapsed === undefined) {
        const fast = task.kind === 'noise' || task.kind === 'alarm';
        d.action = 'walk';
        d.emotion = task.kind || this.alert ? 'suspicious' : 'neutral';
        const speed = (fast ? 166 : 130) + this.anger * 0.3;
        if (!this.path(d, goal, dt, speed)) return;
        if (d.slippers && this.armed.includes('slippers') && goal !== this.spots.shoes) {
          this.award('slippers');
          return;
        }
        const catSpot = this.catTarget(task);
        if (catSpot !== null && (this.kitty.stair !== null || this.kitty.s !== catSpot)) {
          d.action = 'search';
          d.p = 0.5;
          return;
        }
        this.beginErrand(task);
      }
      task.elapsed += dt;
      d.action = task.action;
      d.p = Math.min(1, task.elapsed / task.time);
      if (task.spot === 'shoes' && d.p >= 0.5 && this.armed.includes('slippers')) d.slippers = true;
      if (this.alert) d.emotion = 'suspicious';
      if (d.p >= 1) {
        this.routine.shift();
        if (task.spot === 'tap') d.wet = false;
        if (task.kind === 'noise') this.cooldown = 2;
        if (task.spot === 'tap' && this.anger >= 60) {
          this.interrupt({spot: 'wardrobe', kind: 'check', action: 'search', time: 2});
        }
        if (task.spot === 'fridge' && this.anger >= 80) {
          this.interrupt({spot: 'cupboard', kind: 'check', action: 'scratch', time: 1.8});
        }
        if (!this.routine.length) this.nap(24);
      }
    }

    updateDima(dt) {
      // Resolve an in-progress bedside action before waking Dima.
      const atBed = this.target === 'bed' && this.activity?.active;
      if (this.alarmTime !== null) {
        this.alarmTime = Math.max(0, this.alarmTime - dt);
        if (!this.alarmTime && !atBed) this.ringAlarm();
      }
      if (this.scenes.length) return;
      if (this.sleeping) {
        const wasDrowsy = this.sleepLeft > 7;
        this.sleepLeft = Math.max(0, this.sleepLeft - dt);
        this.dima.emotion = this.sleepLeft < 7 ? 'confused' : 'sleepy';
        if (wasDrowsy && this.sleepLeft <= 7) {
          this.emit('sfx', 'warning');
          this.comment('Димас ворочается! Сейчас проснётся.', 'scared');
        }
        if (this.sleepLeft <= 0 && !atBed) this.wake(false);
        return;
      }
      if (!this.chasing) this.watch(dt);
      if (this.chasing) this.chase(dt);
      else this.errand(dt);
    }

    catTarget(task) {
      if (task?.kind === 'call') return this.spots.den - 80;
      if (task?.spot === 'sofa' && this.armed.includes('toy')) return this.spots.sofa - 100;
      return null;
    }

    updateCat(dt) {
      const k = this.kitty;
      const task = this.routine[0];
      const priority = this.catTarget(task) ?? (this.armed.includes('phone') ? this.spots.den - 80 : null);
      if (priority !== null) {
        this.catGoal = null;
        k.action = this.path(k, priority, dt, 325) ? 'idle' : 'run';
        if (k.action === 'idle') k.dir = 1;
        this.catTime = 0;
        return;
      }
      if (this.catGoal !== null) {
        if (!this.path(k, this.catGoal, dt, 144)) return;
        this.catGoal = null;
        k.action = this.catTask % 2 ? 'play' : 'sleep';
        this.catTime = this.catLength = k.action === 'play' ? 5 : 14;
      }
      this.catTime -= dt;
      k.p = clamp(1 - this.catTime / (this.catLength || 12), 0, 1);
      if (this.catTime > 0) return;
      if (k.action === 'sleep') {
        k.action = 'stretch';
        this.catTime = this.catLength = 1.5;
      } else {
        const places = ['toy', 'den', 'tree', 'bed'];
        this.catGoal = this.spots[places[this.catTask % places.length]] + 48;
        this.catTask++;
        k.action = 'walk';
      }
    }

    hint() {
      if (this.chasing) return 'Коснись дивана, шкафа или кровати, чтобы спрятаться. Можно убежать в другую комнату!';
      if (this.hidden) return 'Коснись пола, чтобы выйти из укрытия.';
      if (this.selected) {
        if (!this.sleeping && ['water', 'tinsel'].includes(this.selected)) {
          return 'После дивана Дима снова ляжет спать. До тех пор можно подготовить другие сюрпризы.';
        }
        return itemHints[this.selected];
      }
      if (this.sleeping && this.available('bed')) return 'Включи цыпочки, коснись кровати и осторожно потяни одеяло.';
      const order = this.sleeping
        ? ['tinsel', 'slippers', 'phone', 'toy', 'can', 'alarm', 'water']
        : ['toy', 'can', 'phone', 'slippers', 'alarm', 'tinsel', 'water'];
      const ideas = {
        tinsel: 'В гостиной на ёлке есть кое-что блестящее. Примерим на соню?',
        slippers: 'Загляни в шкаф спальни. Там кое-что пушистое для ног.',
        phone: 'На тумбочке лежит телефон Димы. Китти мог бы за ним присмотреть.',
        toy: 'У Китти есть игрушка с пищалкой в гостиной. Поищи рядом с диваном.',
        can: 'Дима мечтает о холодном энергетике. Открой холодильник, пока он далеко.',
        alarm: 'Забери будильник из спальни. Звон может отвлечь Диму.',
        water: 'В кухонном шкафчике найдётся пустой стакан. Набери воды из крана.'
      };
      for (const id of order) {
        if (this.prepared(id)) continue;
        if (id === 'water' && this.items.includes('glass')) return itemHints.glass;
        if (this.items.includes(id)) {
          if (!this.sleeping && (id === 'water' || id === 'tinsel')) continue;
          return itemHints[id];
        }
        return ideas[id];
      }
      if (this.sleeping && this.alarmTime !== null) return 'Таймер идёт. Ступай в укрытие и жди звонка!';
      if (this.sleeping) return 'Дима вот-вот проснётся. Шаги возле кровати помогут его разбудить.';
      return 'Дима пройдёт по дому и снова задремлет. Наблюдай за его планами из укрытия.';
    }

    award(id, scene = id) {
      if (this.done.includes(id)) return;
      this.done.push(id);
      this.armed = this.armed.filter(key => key !== id);
      this.anger = Math.min(100, this.anger + (id === 'water' ? 22 : 14));
      if (scene) this.scenes.push(scene);
      for (const [combo, needed] of Object.entries(combinations)) {
        if (!this.combos.includes(combo) && needed.every(key => this.done.includes(key))) {
          this.combos.push(combo);
          this.scenes.push(combo);
        }
      }
    }

    nextScene() {
      this.scene = this.scenes.shift();
      this.emit('scene', this.scene);
    }

    resume() {
      if (!this.scene) return;
      if (this.scene === 'wake' || this.scene === 'tinsel') this.dima.tinsel = false;
      if (this.scene === 'alarm') this.alarmSpot = null;
      if (['wake', 'water', 'blanket', 'caught'].includes(this.scene)) {
        this.masha.action = 'idle';
        this.masha.item = null;
        this.masha.p = 0;
      }
      this.scene = null;
      this.cooldown = Math.max(this.cooldown, 1.5);
      if (this.scenes.length) return this.nextScene();
      if (!this.lives) {
        this.lost = true;
        this.emit('lose');
      } else if (this.done.length === 8 || (!this.offeredFinish && this.done.length >= 6)) {
        this.offeredFinish = true;
        this.emit('finish', this.done.length === 8 ? 8 : 6);
      }
    }

    update(dt) {
      if (this.scene || this.lost || !(dt > 0) || !Number.isFinite(dt)) return;
      // Small steps keep spotting and collisions stable on slower tablets.
      while (dt > 0 && !this.scene && !this.lost) {
        const tick = Math.min(dt, 1 / 30);
        dt -= tick;
        this.doorDelay -= tick;
        this.cooldown -= tick;
        this.updateMasha(tick);
        if (!this.scenes.length) this.updateDima(tick);
        if (!this.scenes.length) this.updateCat(tick);
        if (this.scenes.length) this.nextScene();
      }
    }
  }

  window.MorningSim = MorningSim;
})();
