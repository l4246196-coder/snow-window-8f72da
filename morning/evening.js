(() => {
  'use strict';
  if (!['2','3'].includes(new URLSearchParams(location.search).get('episode'))) return;
  // Записи эпизода 2. Например, replacement: 'voice2/remix.m4a' для пакости №4.
  window.MorningVoices = {};

  // Screen coordinates, target dimensions, approach point and facing on the shared floor path.
  const layout = {
    bed: ['Кровать', 340, 311, 325, 182, 365, -1],
    phone: ['Телефон', 122, 290, 130, 126, 179, -1],
    drawer: ['Тумбочка', 595, 330, 97, 150, 536, 1],
    wardrobe: ['Шкаф', 735, 232, 165, 310, 668, 1],
    shelf: ['Манга и фигурки', 984, 234, 133, 278, 930, 1],
    chair: ['Кресло Димаса', 1115, 335, 125, 163, 1024, 1],
    desk: ['Компьютер', 1273, 244, 205, 182, 1206, 1],
    power: ['Сетевой фильтр', 1474, 377, 180, 95, 1408, 1],
    fridge: ['Холодильник', 148, 696, 167, 352, 2015, -1],
    cupboard: ['Шкафчик', 379, 754, 176, 202, 2113, 1],
    table: ['Стол', 591, 760, 211, 170, 2317, 1],
    den: ['Домик Китти', 832, 827, 142, 135, 2707, -1],
    sofa: ['Диван', 1150, 757, 370, 183, 2950, 1],
    tv: ['Телевизор', 1431, 684, 155, 162, 3164, 1],
    tree: ['Ёлка', 1586, 681, 144, 326, 3334, 1]
  };
  const items = {
    phone: ['Телефон', 'Можно изобразить звонок от мамы.'],
    usb: ['Флешка', 'Скопирую кое-что из коллекции Димаса.'],
    manga: ['Обои на флешке', 'Идеально для рабочего стола.'],
    tool: ['Съёмник клавиш', 'Что если поменять местами две кнопки?'],
    can: ['Энергетик', 'Сперва хорошенько встряхну за столом.'],
    fizz: ['Банка под давлением', 'Осторожно донеси до компьютера.'],
    food: ['Хрустяшки', 'Китти за ними хоть на клавиатуру залезет.'],
    toy: ['Мышка Китти', 'Пора познакомить её с компьютерной.'],
    remote: ['Пульт', 'Нужна запись звука с телевизора.'],
    track: ['Пульт с записью', 'Подключить к компьютеру.']
  };
  const sources = {phone:'phone', drawer:'usb', wardrobe:'tool', fridge:'can', cupboard:'food', den:'toy', tree:'remote'};
  const recipes = {usb:['shelf','manga'], can:['table','fizz'], remote:['tv','track']};
  const uses = {manga:'anime', tool:'keys', fizz:'spray', track:'sound', food:'keyboard', toy:'mouse'};
  const pranks = {
    anime:'Анимешник', keys:'Где мой ульт?', spray:'Энергетический фонтан',
    sound:'Диджей Маша', keyboard:'Агент Китти', help:'Срочно помоги!',
    flip:'Мир вверх ногами', slap:'Подзатыльник', blackout:'Минус все девайсы',
    mom:'Мама звонит', mouse:'Киберспортсмен Китти', eyes:'Попастый джунгур'
  };
  const combos = {otaku:'Аниме под другим углом', duo:'Китти на миде', silence:'Концерт окончен', bait:'Дважды поверил'};
  const pairs = {otaku:['anime','flip'], duo:['keyboard','mouse'], silence:['sound','blackout'], bait:['mom','help']};
  const cues = {
    intro:[5,'match',1], anime:[3.8,'chime',1], keys:[3.6,'typing',1], spray:[4,'pop',1.2,1],
    sound:[4,'remix',1.6], keyboard:[4,'meow',1.2,2], help:[3.3,'surprise',.6],
    flip:[3.5,'glitch',1], slap:[2.9,'smack',.78,0], blackout:[3.6,'power',.95],
    mom:[3.4,'phone',.9], mouse:[3.7,'squeak',1,2], eyes:[4.6,'laugh',.64],
    otaku:[3,'glitch',.5], duo:[3,'meow',.6], silence:[3,'power',.5], bait:[3,'surprise',.5],
    caught:[3.6,'caught',.4], finale:[6.5,'chime',.7,7], perfect:[7,'win',.6,3]
  };
  Object.assign(MorningLines, {
    intro:['Дима','Любэмчик, одну каточку. Честно, последнюю!'],
    plan:['Маша','Китти, ты слышал? В шестой раз последнюю!'],
    anime:['Дима','Маш, зачем ты мою аватарку на весь экран растянула?!'],
    keys:['Дима','Я ульт нажал! Почему он танцует?!'],
    spray:['Дима','Я хотел выпить энергетик, а не умыться им!'],
    sound:['Дима','Это кто у меня в голосовом?!'],
    keyboard:['Дима','Китти, лапы с клавы! Хотя… ты попал!'],
    call:['Маша','Дииим! Срочно помоги, пожалуйста!'],
    help:['Дима','Маш? Я из замеса вышел! Ты где?!'],
    flip:['Дима','И как мне теперь на нижнюю линию идти?'],
    slap:['Дима','ТЫ ЧЁ ТВОРИШЬ?!'],
    blackout:['Дима','Минус двадцать пять. Спасибо, любимая!'],
    mom:['Дима','Да, мам… Маш, ты хотя бы голос поменяй!'],
    mouse:['Дима','Китти, верни мышку! У тебя своя есть!'],
    eyes:['Маша','Угадай что за попастый джунгур'],
    guessed:['Дима','По рукам узнал. Китти, это ты?'],
    otaku:['Дима','У неё даже вверх ногами глаза красивые…'],
    duo:['Дима','Всё, Китти. Доигрывай сам.'],
    silence:['Дима','Вот теперь тиммейтов вообще не слышно.'],
    bait:['Дима','В следующий раз пусть мама Китти позовёт!'],
    finale:['Дима','Всё, любэмчик, теперь будем играть в обнимашки.'],
    ending:['Маша','Ну давай. Только одну каточку!'],
    perfect:['Дима','Двенадцать раз! Ты у меня просто босс какой-то.'],
    together:['Маша','Подвинься, Димас. Я за тебя рейтинг верну!']
  });
  const hideouts = ['bed','wardrobe','sofa'];
  const room = s => s < 1800 ? Number(s >= 880) : 2 + Number(s >= 2600);
  const visits = ['fridge','sofa','bed','table'];
  const seat = 1120;

  class EveningSim extends MorningSim {
    constructor(spots, dirs, emit) {
      super(spots, dirs, emit);
      this.sleeping = false;
      this.masha.s = 365;
      this.kitty.s = spots.den;
      this.kitty.dir = 1;
      this.dima.s = seat;
      this.taken = new Set();
      this.trip = 0;
      this.hides = {};
      this.lastHide = null;
      this.computer();
    }

    computer() {
      this.intent = 'desk';
      this.dima.action = 'gaming';
      this.dima.dir = 1;
      this.dima.emotion = 'happy';
      this.sitting = true;
      this.round = 0;
      this.departure = 19 - Math.min(7, this.anger / 14);
      this.glance = false;
    }

    get status() {
      if (this.callSpot) return 'Скорее прячься!';
      if (this.checking) return 'Ищет в укрытии!';
      if (this.glance) return 'Обернулся!';
      if (this.sitting) return 'В наушниках · ' + Math.ceil(this.departure - this.round) + ' с';
      if (this.intent === 'desk') return 'Идёт к компу';
      return 'Димас идёт · ' + layout[this.intent][0].toLowerCase();
    }

    available(id) {
      return !sources[id] || !this.taken.has(id);
    }

    interact(id, value) {
      if (this.scene || this.lost || !layout[id]) return;
      if (this.hidden === id) return this.cancel();
      if (this.chasing) {
        if (hideouts.includes(id)) this.plan(id,'hide');
        else this.walk(this.spots[id]);
        return;
      }
      const held = this.selected;
      if (held) {
        if (recipes[held]?.[0] === id) return this.plan(id,'craft');
        if (uses[held] && id === 'desk') return this.plan(id,uses[held]);
        if (held === 'phone' && ['bed','table','sofa'].includes(id)) return this.plan(id,'mom');
        this.emit('sfx','error');
        return this.comment(items[held][1],'confused');
      }

      const options = [];
      const option = (verb,label) => {
        if (!this.prepared(verb)) options.push({value:verb,label});
      };
      if (sources[id] && this.available(id)) option('take','Взять · ' + items[sources[id]][0]);
      if (hideouts.includes(id)) option('hide','Спрятаться');
      if (['bed','table','sofa'].includes(id) && !this.callSpot) option('help','Позвать Диму на помощь');
      if (id === 'chair') {
        option('slap','Дать подзатыльник');
        option('eyes','Закрыть глаза');
      }
      if (id === 'desk') option('flip','Перевернуть изображение');
      if (id === 'power') option('blackout','Отключить питание');
      if (!options.length) return this.comment(this.clue(id));
      if (!value && options.length > 1) return this.emit('choice',{id,options});
      const verb = value || options[0].value;
      if (options.some(o => o.value === verb)) this.plan(id,verb);
    }

    clue(id) {
      if (id === 'shelf') return 'Вот бы переписать его любимую картинку на флешку…';
      if (id === 'tv') return 'Где же пульт? Китти опять утащил его под ёлку?';
      if (id === 'desk') return 'Выбери предмет в кармане и примени к компьютеру.';
      return 'Здесь уже пошалили!';
    }

    startAction() {
      const job = this.activity;
      const verb = job.verb;
      const m = this.masha;
      const near = verb === 'eyes' || verb === 'slap';
      if (near && !this.sitting) {
        this.cancel();
        return this.comment('Дождусь, когда Димас сядет за комп.');
      }
      if (verb === 'help' && (this.dima.stair == null && room(m.s) === room(this.dima.s))) {
        this.cancel();
        return this.comment('Он и так рядом. Позову из другой комнаты!');
      }
      if (verb === 'help' && this.callSpot) return this.cancel();
      m.dir = this.dirs[this.target];
      m.p = 0;
      job.active = true;
      job.duration = {hide:.42, take:1.15, craft:1.65, help:.6, slap:.46, eyes:.78, blackout:1.25, mom:1.1}[verb] || 2.25;
      job.suspicious = !['hide','help'].includes(verb);
      m.action = {hide:'hide',help:'stretch',slap:'idle',eyes:'idle',blackout:'take',
        craft:this.selected === 'can' ? 'shake' : 'tap',take:'open'}[verb] || 'tap';
      this.emit('sfx', {fridge:'fridge',wardrobe:'door',desk:'typing',chair:'tiptoe'}[this.target] || 'rustle');
    }

    applyAction() {
      const id = this.target;
      const verb = this.activity.verb;
      const held = this.selected;
      this.cancel();
      if (verb === 'hide') {
        this.hidden = id;
        this.hides[id] = (this.hides[id] || 0) + 1;
        this.lastHide = id;
        this.emit('sfx','hide');
        return;
      }
      if (verb === 'take') {
        this.taken.add(id);
        this.collect(sources[id]);
        return;
      }
      if (verb === 'craft') {
        this.items.splice(this.items.indexOf(held),1);
        this.collect(recipes[held][1]);
        return;
      }
      if (verb === 'help') {
        this.callSpot = id;
        this.emit('voice','call');
        this.comment(MorningLines.call[1]);
        this.leave(id);
        return;
      }
      if (id === 'chair' && !this.sitting) return this.comment('Уже встал. Попробую ещё раз!');
      if (held) this.items.splice(this.items.indexOf(held),1);
      if (id === 'desk' || id === 'power') {
        this.armed.push(verb);
        this.emit('sfx','chime');
        this.comment('Готово! Сработает, когда он вернётся.');
      } else {
        this.award(verb);
        if (verb === 'slap') this.afterSlap = true;
        if (verb === 'mom') this.leave('phone');
      }
    }

    award(id) {
      if (this.done.includes(id)) return;
      this.armed = this.armed.filter(key => key !== id);
      this.done.push(id);
      this.anger = Math.min(100,this.anger + 8);
      this.scenes.push(id);
      for (const [combo,required] of Object.entries(pairs)) {
        if (!this.combos.includes(combo) && required.every(key => this.done.includes(key))) {
          this.combos.push(combo);
          this.scenes.push(combo);
        }
      }
    }

    resume() {
      if (!this.scene) return;
      this.scene = null;
      if (this.scenes.length) return this.nextScene();
      if (this.afterSlap) {
        this.afterSlap = false;
        this.masha.dir = -1;
        this.walk(this.spots.bed);
        this.pursue('Беги! Скорее в укрытие!');
        return;
      }
      this.checkFinish();
    }

    checkFinish() {
      if (this.chasing || this.scene || this.scenes.length) return;
      if (this.lives === 0) {
        this.lost = true;
        this.emit('lose');
      } else if (this.done.length === 12 || (!this.offeredFinish && this.done.length >= 10)) {
        this.offeredFinish = true;
        this.emit('finish',this.done.length);
      }
    }

    leave(id) {
      this.sitting = this.glance = false;
      this.intent = id;
      this.wait = null;
      this.dima.action = 'walk';
    }

    pursue(text) {
      this.cancelJobOnSight();
      this.anger = Math.min(100,this.anger + 9);
      this.chasing = true;
      this.sitting = this.glance = false;
      this.reaction = .82;
      this.huntTime = 8;
      this.intent = 'chase';
      this.alert = 1;
      this.emit('sfx','surprise');
      this.comment(text,'scared');
    }

    cancelJobOnSight() {
      if (this.activity?.verb !== 'hide' && this.activity) this.cancel();
      this.callSpot = null;
      this.checking = null;
    }

    catchMasha() {
      this.cancel();
      this.chasing = false;
      this.alert = 0;
      this.cooldown = 5;
      this.lives--;
      this.anger = Math.min(100,this.anger + 8);
      this.leave('desk');
      this.scenes.push('caught');
    }

    chase(dt) {
      const d = this.dima;
      const m = this.masha;
      this.huntTime -= dt;
      this.reaction -= dt;
      if (this.reaction > 0) {
        d.action = 'angry';
        d.p = 1-this.reaction/.82;
        return;
      }
      if (this.hidden || this.huntTime <= 0) {
        this.chasing = false;
        this.alert = 0;
        this.cooldown = 1;
        const repeat = this.hidden && this.hides[this.hidden] > 1;
        if (this.hidden && (repeat || this.lives === 1)) this.inspect(this.hidden);
        else this.leave('desk');
        this.checkFinish();
        return;
      }
      d.action = 'run';
      this.path(d,m,dt,261 + this.anger*.29);
      if (d.stair == null && m.stair == null && Math.abs(d.s-m.s) < 59) this.catchMasha();
    }

    inspect(spot) {
      this.checking = spot;
      this.leave(spot);
      this.emit('sfx','warning');
      this.comment('Он проверит ' + layout[spot][0].toLowerCase() + '! Пора выходить!');
    }

    watch(dt) {
      const d = this.dima, m = this.masha;
      const together = d.stair == null && m.stair == null && room(d.s) === room(m.s);
      const distance = Math.abs(d.s-m.s);
      const busy = this.activity?.active && this.activity.suspicious;
      const walking = m.action === 'walk';
      const evidence = this.selected && distance < 260;
      const focused = this.sitting && !this.glance;
      const behind = m.s < seat;
      let noticed = false;
      if (!this.hidden && together && this.cooldown <= 0) {
        if (focused) noticed = (busy && (!behind || !this.sneak)) || (walking && distance < 175);
        else noticed = (busy && (!this.sneak || this.seesMasha())) ||
          (this.seesMasha() && (walking || evidence || (this.glance && m.action === 'tiptoe')));
      }
      if (!noticed) {
        this.alert = Math.max(0,this.alert-dt*1.7);
        return;
      }
      if (!this.alert) this.emit('sfx','warning');
      this.alert = Math.min(1,this.alert+dt / ((busy ? .78 : 1.28) - this.anger*.002));
      if (this.alert >= 1) this.pursue(busy ? 'Застукал! Придётся готовить заново.' : 'Увидел! Беги!');
    }

    errand(dt) {
      const d = this.dima;
      if (this.sitting) {
        this.round += dt;
        const period = this.anger >= 50 ? 5 : 7;
        this.glance = this.round % period > period-1.6;
        d.action = this.glance ? 'sit' : 'gaming';
        d.dir = this.glance ? -1 : 1;
        d.emotion = this.glance ? 'suspicious' : 'happy';
        if (this.round >= this.departure) {
          this.trip++;
          if (this.lives === 1 && this.lastHide && this.trip % 2 === 0) this.inspect(this.lastHide);
          else this.leave(visits[(this.trip-1 + Math.floor(this.anger/35)) % visits.length]);
        }
        return;
      }
      if (this.wait === null) {
        const goal = this.intent === 'desk' ? seat : this.spots[this.intent];
        d.action = 'walk';
        d.emotion = this.checking ? 'suspicious' : 'neutral';
        const speed = this.callSpot ? 216 : 143 + this.anger*.45;
        if (!this.path(d,goal,dt,speed)) return;
        if (this.intent === 'desk') {
          this.computer();
          for (const prank of [...this.armed]) this.award(prank);
          return;
        }
        this.wait = 0;
        if (this.callSpot) {
          this.callSpot = null;
          if (this.hidden) this.award('help');
          else return this.pursue('Не успела спрятаться! Зови ещё раз, когда уйдёт.');
        }
      }
      this.wait += dt;
      d.dir = this.dirs[this.intent];
      d.action = this.checking ? 'search' : {fridge:'open',sofa:'sit',table:'scratch'}[this.intent] || 'search';
      const duration = this.checking ? 2.2 : 5;
      d.p = Math.min(1,this.wait/duration);
      if (this.wait < duration) return;
      if (this.checking && this.hidden === this.checking) {
        this.checking = null;
        return this.catchMasha();
      }
      this.checking = null;
      if (this.lives === 1 && this.hidden && this.intent !== this.hidden) this.inspect(this.hidden);
      else this.leave('desk');
    }

    updateDima(dt) {
      if (!this.chasing) this.watch(dt);
      if (this.chasing) this.chase(dt);
      else this.errand(dt);
    }

    updateCat(dt) {
      const cat = this.kitty;
      const active = this.armed.includes('mouse') || this.armed.includes('keyboard');
      const goal = active ? 1290 : [this.spots.den, this.spots.sofa, 747, this.spots.table][Math.floor(this.catTask/15)%4];
      this.catTask += dt;
      if (!this.path(cat,goal,dt,active?340:133)) {
        cat.action = active ? 'run' : 'walk';
        return;
      }
      cat.action = active ? 'swipe' : 'play';
      cat.p = this.catTask % 2 / 2;
      if (!active && this.hidden && this.lives < 3 && !this.checking && !this.callSpot &&
          !this.chasing && !this.sitting && this.catTask > this.catTime && Math.abs(cat.s-this.masha.s)<230) {
        this.catTime = this.catTask+28;
        this.emit('sfx','meow');
        this.inspect(this.hidden);
      }
    }

    hint() {
      if (this.chasing) return 'Беги! Нажми на шкаф, кровать или диван. Меняй укрытия, Дима их запоминает.';
      if (this.checking) return 'Он вот-вот заглянет в укрытие. Уходи в другую комнату!';
      if (this.callSpot) return 'Спрячься до прихода Димы. Нажми на диван, шкаф или кровать.';
      if (this.hidden) return 'Нажми на пол, чтобы выйти. Повторное укрытие может выдать тебя.';
      if (this.selected) {
        if (recipes[this.selected]) return 'Используй предмет здесь — ' + layout[recipes[this.selected][0]][0].toLowerCase() + '.';
        if (this.selected === 'phone') return 'Выбери телефон, потом кровать, стол или диван для звонка от мамы.';
        return 'Подожди, пока Димас выйдет, и нажми на монитор с выбранным предметом.';
      }
      if (this.items.length) return 'Выбери в кармане предмет «'+items[this.items[0]][0]+'».';
      const source = Object.keys(sources).find(id => this.available(id));
      if (source) return 'Загляни сюда — ' + layout[source][0].toLowerCase() + '.';
      if (!this.prepared('help')) return 'Позови Диму из другой комнаты через кровать, стол или диван. Сразу спрячься!';
      if (!this.prepared('flip')) return 'Оставь карманы без выбора и нажми на монитор, когда Дима уйдёт.';
      if (!this.prepared('blackout')) return 'Выключи сетевой фильтр справа под столом, когда Дима уйдёт.';
      if (!this.prepared('eyes') || !this.prepared('slap')) return 'На цыпочках подкрадись к креслу Димы, пока он в наушниках.';
      return 'Дождись возвращения Димы за компьютер.';
    }
  }

  window.Evening = {Sim:EveningSim,layout,items,pranks,combos,cues};
})();
