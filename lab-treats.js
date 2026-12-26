(() => {
 'use strict';
 const games = window.AdventLabGames ??= {};
 const pick = count => Math.floor(Math.random() * count);

 function board(host, theme, count, signal) {
  host.innerHTML = '<section class="treats '+theme+'"><output aria-live="polite"></output><div class="treat-grid"></div><button class="primary treat-start">Начать</button></section>';
  const grid = host.querySelector('.treat-grid');
  const cells = Array.from({length:count}, () => {
   const cell = document.createElement('button');
   cell.type = 'button';
   cell.disabled = true;
   grid.append(cell);
   return cell;
  });
  const start = host.querySelector('.treat-start');
  let timer;
  signal.addEventListener('abort', () => clearTimeout(timer), {once:true});
  function later(fn, ms) {
   clearTimeout(timer);
   timer = setTimeout(() => {
    if (signal.aborted) return;
    if (document.hidden) later(fn, 200);
    else fn();
   }, ms);
  }
  return {cells, start, later, status:host.querySelector('output')};
 }

 const bites = [
  ['К чаю', 7, 1800, 1], ['С перчинкой', 10, 1450, 2],
  ['Горячая партия', 13, 1150, 3], ['Последний противень', 16, 920, 4]
 ];
 games.bites = {
  title:'Кусь за кусь', icon:'🍪', subtitle:'Лови печеньки, пока Димас подкидывает перцы.',
  levels:bites.map(([title, goal]) => ({title,goal:'Поймай '+goal+' печенек. Перец или пропуск забирает сердечко.'})),
  start(host,{level,signal,sound,finish}) {
   const [,goal,delay,peppers] = bites[level-1];
   const {cells,start,later,status} = board(host,'bites',9,signal);
   let count = 0, lives = 3, target = -1;
   function update() {
    status.textContent = '🍪 '+count+' / '+goal+'   '+ '♥'.repeat(lives)+'♡'.repeat(3-lives);
   }
   function resolve(hit) {
    if (hit) count++;
    else lives--;
    sound(hit ? 'catch' : 'miss');
    cells.forEach(cell => cell.disabled = true);
    cells[target].textContent = hit ? '😋' : '💨';
    update();
    later(() => {
     if (lives && count < goal) return next();
     finish({won:count===goal, score:count*level*10+lives*5,
      label:lives ? 'Ни крошки Димасу!' : 'Печеньки ускользнули',
      details:'Поймано печенек — '+count+' из '+goal});
    },220);
   }
   function next() {
    const free = cells.map((_,i)=>i);
    if (target>=0) free.splice(target,1);
    target = free.splice(pick(free.length),1)[0];
    const hot = new Set();
    while (hot.size < peppers) hot.add(free.splice(pick(free.length),1)[0]);
    cells.forEach((cell,i) => {
     cell.textContent = i===target ? '🍪' : hot.has(i) ? '🌶️' : '';
     cell.disabled = !cell.textContent;
     cell.setAttribute('aria-label',i===target ? 'Печенье' : hot.has(i) ? 'Перец' : 'Пусто');
    });
    later(()=>resolve(false),delay);
   }
   update();
   cells.forEach((cell,i)=>{
    cell.textContent=['🍪','','🌶️','','🍪','','🌶️','','🍪'][i];
    cell.onclick=()=>resolve(i===target);
   });
   start.onclick=()=>{start.hidden=true; next()};
  }
 };

 const bubbles = [
  ['Капельки',3,4,620], ['Пена',4,5,540],
  ['Водоворот',5,6,460], ['Блюм-блюм!',6,7,410]
 ];
 games.blooms = {
  title:'Блюм за блюмом', icon:'🫧', subtitle:'Запомни, в каком порядке загораются пузыри, и повтори за ними.',
  levels:bubbles.map(([title,size,goal])=>({title,goal:'Повторяй цепочку до '+goal+' касаний. Две ошибки — конец раунда.'})),
  start(host,{level,signal,sound,finish}) {
   const [,size,goal,pace] = bubbles[level-1];
   const {cells,start,later,status} = board(host,'blooms',size,signal);
   const sequence = [pick(size),pick(size)];
   let cursor=0, lives=2;
   function highlight(index) {
    cells.forEach((cell,i)=>cell.classList.toggle('glow',i===index));
    if (index>=0) sound([392,466,523,587,698,784][index]);
   }
   function lock(value) { cells.forEach(cell=>cell.disabled=value) }
   function showStep(pos) {
    if (pos===sequence.length) {
     cursor=0;
     status.textContent='Твой ход · 0 / '+sequence.length+'   '+'♥'.repeat(lives);
     lock(false);
     return;
    }
    status.textContent='Запоминай · '+sequence.length+' из '+goal;
    highlight(sequence[pos]);
    later(()=>{highlight(-1);later(()=>showStep(pos+1),160)},pace);
   }
   function tap(index) {
    if (sequence[cursor]!==index) {
     lock(true);
     lives--;
     sound('wrong');
     status.textContent='Ой! Посмотри ещё раз ♥';
     if (!lives) return finish({won:false,score:(sequence.length-2)*level*20,label:'Пузырьки перепутались',details:'Длина цепочки — '+sequence.length});
     later(()=>showStep(0),950);
     return;
    }
    highlight(index);
    cursor++;
    status.textContent='Твой ход · '+cursor+' / '+sequence.length+'   '+'♥'.repeat(lives);
    if (cursor<sequence.length) return later(()=>highlight(-1),180);
    lock(true);
    status.textContent='Точно! ♥';
    later(()=>{
     highlight(-1);
     if (sequence.length===goal) return finish({won:true,score:goal*level*20+lives*10,label:'Блюм! Всё верно!',details:'Повторено касаний подряд — '+goal});
     sequence.push(pick(size));
     later(()=>showStep(0),520);
    },350);
   }
   cells.forEach((cell,i)=>{
    cell.textContent=['★','♥','☀','☾','❄','✿'][i];
    cell.setAttribute('aria-label',['Звезда','Сердце','Солнце','Луна','Снежинка','Цветок'][i]);
    cell.onclick=()=>tap(i);
   });
   status.textContent='Смотри на вспышки и жди своего хода';
   start.onclick=()=>{start.hidden=true;later(()=>showStep(0),450)};
  }
 };
})();
