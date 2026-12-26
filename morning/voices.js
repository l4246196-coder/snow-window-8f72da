(() => {
  const evening = new URLSearchParams(location.search).get('episode') === '2';
  const morning = {
    intro: 3.323,
    alarm: 4.329,
    blanket: 3.833,
    can: 2.614,
    caught: 3.331,
    ending: 3.2,
    finale: 3.063,
    kitty: 3.013,
    laugh: 4.526,
    morning: 5.825,
    phone: 3.919,
    rise: 3.205,
    slippers: 2.732,
    tinsel: 2.259,
    toy: 2.043,
    wake: 3.754,
    water: 2.286
  };
  window.MorningDurations = evening ? {
    intro: 4.677,
    anime: 3.104,
    bait: 2.601,
    blackout: 2.931,
    call: 3.905,
    duo: 1.895,
    ending: 2.832,
    eyes: 2.362,
    finale: 3.061,
    flip: 2.29,
    guessed: 2.2,
    help: 2.494,
    keyboard: 4.417,
    keys: 2.516,
    mom: 4.336,
    mouse: 2.288,
    otaku: 3.414,
    perfect: 4.609,
    plan: 4.04,
    silence: 2.665,
    slap: 1.774,
    sound: 2.542,
    spray: 3.602,
    together: 2.341,
    caught: morning.caught,
    laugh: morning.laugh
  } : morning;
  window.MorningVoices = {};
  for (const id of Object.keys(MorningDurations)) {
    const episode = evening && id !== 'caught' && id !== 'laugh' ? 2 : 1;
    MorningVoices[id] = 'voice26/' + episode + '-' + id + '.wav';
  }
  window.MorningLines = {
    intro: ['Маша','Ну что, Китти… устроим ему незабываемое утро?'],
    blanket: ['Дима','М-м… Маш, мне тоже холодно…'],
    tinsel: ['Дима','Я что, теперь ёлка?!'],
    rise: ['Дима','Ещё пять минуточек…'],
    water: ['Дима','МААААШАААА!'],
    wake: ['Дима','Холодно, мокро… А почему я ещё и блестю?!'],
    alarm: ['Дима','Кто прячет будильник в семь утра?!'],
    slippers: ['Дима','Ну вообще-то они удобные…'],
    phone: ['Дима','Китти, ну ты-то чего? Мы же с тобой дружили!'],
    can: ['Дима','А энергетик-то мой где?!'],
    toy: ['Дима','Это сейчас я так пискнул?!'],
    morning: ['Дима','Ни телефона, ни энергетика. Зато у меня два зайца!'],
    kitty: ['Дима','Так… Китти. Сколько она тебе заплатила?'],
    caught: ['Дима','Попалась! Сейчас защекочу!'],
    laugh: ['Маша','Дииим! Ха-ха, ну всё, сдаюсь!'],
    finale: ['Дима','Ну и что мне с тобой делать, маленькая вредина?'],
    ending: ['Дима','Ладно, заслужила. Но энергетик верни!']
  };
})();
