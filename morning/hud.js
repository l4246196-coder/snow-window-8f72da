(() => {
  'use strict';
  const night = window.Evening;
  const items = night?.items || {
    glass: ['Стакан', 'Пока пустой. Где тут кран?'],
    water: ['Стакан воды', 'Холодненькая. Бодрит лучше кофе!'],
    phone: ['Телефон', 'Даже в беззвучном режиме жужжит.'],
    toy: ['Мышка Китти', 'Пищит, стоит только придавить.'],
    alarm: ['Будильник', 'Спрячу и заведу на нужное время.'],
    tinsel: ['Мишура', 'Любой соня сразу станет ёлочкой.'],
    slippers: ['Тапочки', 'У этих зайцев идеальный размер.'],
    can: ['Энергетик', 'Последняя банка. Куда её припрятать?']
  };
  const pranks = night?.pranks || {
    blanket: 'Мне тоже холодно',
    tinsel: 'Новогодняя ёлочка',
    alarm: 'Пять минуточек',
    water: 'Водные процедуры',
    can: 'Где мой энергетик?',
    phone: 'Абонент временно недоступен',
    toy: 'Музыкальный диван',
    slippers: 'Модный приговор'
  };
  const combos = night?.combos || {
    wake: 'Идеальное пробуждение',
    morning: 'Утро не задалось',
    kitty: 'Предательство Китти'
  };
  const total = Object.keys(pranks).length;
  const moods = [
    ['sleepy', 'Сонный Димочка'],
    ['confused', 'Ничего не понимаю'],
    ['suspicious', 'Что-то здесь не так'],
    ['angry', 'Маша, я всё знаю'],
    ['scared', 'Димочка на грани'],
    ['rage', 'МААААШАААА!']
  ];
  const get = id => document.getElementById(id);
  const face = get('portrait').getContext('2d');
  const lives = get('lives');
  lives.innerHTML = '<svg aria-hidden="true"><use href="#heart"/></svg>'.repeat(3);
  const slots = Array.from({length: 8}, () => {
    const button = document.createElement('button');
    button.className = 'slot';
    button.disabled = true;
    button.setAttribute('aria-label', 'Пустой карман');
    get('bag').append(button);
    return button;
  });
  function icon(id) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 120;
    canvas.setAttribute('aria-hidden', 'true');
    window.MorningIcon(canvas.getContext('2d'), id, 60, 60, 115);
    return canvas;
  }
  function list(sim) {
    const result = document.createElement('div');
    result.className = 'list';
    for (const [id, name] of Object.entries(pranks)) {
      const row = document.createElement('div');
      const done = sim.done.includes(id);
      const ready = sim.armed.includes(id);
      row.className = done ? 'ok' : ready ? 'ready' : '';
      row.append(icon(done || ready ? id : 'look'));
      const label = document.createElement('span');
      label.textContent = done || ready ? name : 'Секретная пакость';
      const status = document.createElement('small');
      status.textContent = done ? 'Готово ✓' : ready ? 'Подготовлено' : 'Пока загадка';
      label.append(document.createElement('br'), status);
      row.append(label);
      result.append(row);
    }
    return result;
  }
  function inventory(sim) {
    const previous = slots.map(button => button.dataset.item);
    slots.forEach((button, index) => {
      const id = sim.items[index];
      button.setAttribute('aria-pressed', String(Boolean(id && sim.selected === id)));
      if (previous[index] === id) return;
      button.disabled = !id;
      button.classList.toggle('new', Boolean(id && !previous.includes(id)));
      if (id) {
        const [name, description] = items[id];
        button.dataset.item = id;
        button.title = name + ' · ' + description;
        button.setAttribute('aria-label', button.title);
        button.replaceChildren(icon(id));
      } else {
        delete button.dataset.item;
        button.removeAttribute('title');
        button.setAttribute('aria-label', 'Пустой карман');
        button.replaceChildren();
      }
    });
  }
  let lastState;
  function draw(sim, t) {
    const [emotion, label] = moods[Math.floor(sim.anger / 20)];
    const waking = sim.sleeping && sim.sleepLeft <= 7;
    const status = sim.chasing ? 'БЕГИ! Он гонится!' : sim.alert > 0 ? 'Димас тебя заметил!' :
      sim.status || (sim.sleeping ? waking ? 'Вот-вот проснётся!' : 'Димас спит' : sim.anger < 20 ? 'Димас проснулся' : label);
    face.setTransform(1, 0, 0, 1, 0, 0);
    face.clearRect(0, 0, 160, 160);
    face.setTransform(1.69, 0, 0, 1.69, 80, 77);
    window.MorningActors.portrait(face, 'dima', sim.chasing ? 'rage' : sim.sleeping && !waking ? 'sleepy' : sim.alert > 0 ? 'suspicious' : sim.anger < 20 ? 'neutral' : emotion, t);
    const cancelable = Boolean(sim.selected || sim.target || sim.activity || sim.hidden || sim.destination != null);
    const state = [status, sim.anger, sim.done.length, sim.lives, sim.sneak, cancelable, sim.selected, ...sim.items].join('|');
    if (state === lastState) return;
    lastState = state;
    get('temper').textContent = status;
    get('stage').classList.toggle('danger', sim.chasing);
    get('fill').style.width = sim.anger + '%';
    get('percent').textContent = sim.anger + '%';
    get('count').textContent = sim.done.length + '/' + total;
    get('journal').setAttribute('aria-label', 'Блокнот пакостей. Выполнено ' + sim.done.length + ' из ' + total);
    lives.setAttribute('aria-label', 'Осталось попыток ' + sim.lives + ' из 3');
    for (let i = 0; i < 3; i++) lives.children[i].classList.toggle('spent', i >= sim.lives);
    get('quiet').setAttribute('aria-pressed', String(sim.sneak));
    get('cancel').disabled = !cancelable;
    inventory(sim);
  }
  window.MorningHUD = {draw, items, pranks, combos, list};
})();
