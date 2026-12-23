(() => {
 'use strict';
 const gift=(x,y,w,h,c)=>`<g transform="translate(${x} ${y})"><rect y="18" width="${w}" height="${h-18}" rx="7" fill="${c}"/><rect x="-4" y="12" width="${w+8}" height="18" rx="5" fill="#ffdfa1"/><path d="M${w/2-5} 12h10v${h-12}h-10z" fill="#d77b7f"/><path d="M${w/2} 12C${w/2-40} 5 ${w/2-19} -22 ${w/2} 9C${w/2+19} -22 ${w/2+40} 5 ${w/2} 12Z" fill="#e89590"/></g>`;
 const star=(x,y,r=17,c='#ffe496')=>`<path d="M${x} ${y-r}l${r*.29} ${r*.71} ${r*.77} ${r*.06} ${-r*.59} ${r*.48} ${r*.18} ${r*.75} ${-r*.65} ${-r*.41} ${-r*.65} ${r*.41} ${r*.18} ${-r*.75} ${-r*.59} ${-r*.48} ${r*.77} ${-r*.06}Z" fill="${c}"/>`;
 const mail=(x,y,c='#ffe4b2')=>`<g transform="translate(${x} ${y})"><rect width="126" height="82" rx="12" fill="${c}"/><path d="M5 5l58 46L121 5M6 76l42-35m73 35L79 41" fill="none" stroke="#ad6b61" stroke-width="2.4"/><path d="M63 63c-29-19-9-33 0-19 9-14 29 0 0 19Z" fill="#db7373"/></g>`;
 const snow=(x,y,r=20)=>`<g transform="translate(${x} ${y})" stroke="#fff4e4" stroke-width="3">${[0,60,120].map(a=>`<g transform="rotate(${a})"><path d="M0 ${-r}V${r}M-5 ${-r+7}l5 4 5-4M-5 ${r-7}l5-4 5 4" fill="none"/></g>`).join('')}</g>`;
 const art={
 defense:'<path d="M160 33Q206 55 245 59v48q-7 54-85 81-78-27-85-81V59q40-5 85-26z" fill="#e7ae65"/><path d="M160 46q43 21 71 23v37q-9 47-71 68-62-21-71-68V69q28-2 71-23z" fill="#fbe4bb"/><path d="M160 145C87 101 133 65 160 105 187 65 233 101 160 145Z" fill="#df7d83"/>'+star(263,62,15)+star(53,141,12),
 boss:'<circle cx="160" cy="106" r="67" fill="#63466d" stroke="#b88bb8" stroke-width="5"/><path d="M160 28l18 37 41 2-29 28 11 40-41-21-41 21 11-40-29-28 41-2z" fill="#b790d0"/><path d="M160 70l12 29 31 2-24 18 9 30-28-17-28 17 9-30-24-18 31-2z" fill="#f9daac"/><path d="M62 112q17-55 61-70M258 112q-17-55-61-70M80 159q60 43 159 0" fill="none" stroke="#d4a9e3" stroke-width="7"/>',
 chase:'<path d="M18 168L106 87H214l88 81" fill="#c4dbe1"/><path d="M128 168l22-88m42 88l-22-88" stroke="#fff1d2" stroke-width="4" stroke-dasharray="12 11"/><g transform="translate(48 64)"><path d="M0 64V26L27 4l29 22v38" fill="#e9b18a"/><path d="M-5 27L27 0l34 27" fill="none" stroke="#ffedce" stroke-width="10"/><rect x="17" y="34" width="21" height="29" fill="#8b6676"/></g><g transform="translate(216 46)"><path d="M0 79V30L29 0l29 30v49" fill="#d99882"/><path d="M-5 31L29 -2l34 33" stroke="#ffedce" stroke-width="10" fill="none"/></g><path d="M113 138q20-48 38-42l26 17-11 16-23-9-14 30z" fill="#da747e"/><path d="M148 110l-15-27m28 44l40 23m-58-20l-28 32" stroke="#ffe0a6" stroke-width="10"/>'+star(177,43,20),
 morning:'<rect x="50" y="114" width="220" height="52" rx="12" fill="#bd826a"/><rect x="62" y="72" width="195" height="73" rx="18" fill="#fce4b8"/><rect x="65" y="73" width="80" height="57" rx="14" fill="#f8c5a5"/><path d="M144 95q90-18 113 31v27H144z" fill="#db8e91"/><path d="M178 38q-12 12 0 25 12-13 0-25M208 47q-12 12 0 25 12-13 0-25" fill="#b6dce5"/>'+star(65,40,15),
 evening:'<rect x="71" y="45" width="178" height="102" rx="13" fill="#50394c"/><rect x="83" y="57" width="154" height="79" rx="7" fill="#829995"/><path d="M146 147v15h28v-15M118 165h84" fill="none" stroke="#ffe0a6" stroke-width="7"/><path d="M123 80l30 19-30 20z" fill="#ffe5b6"/><path d="M180 87l18 11-18 11z" fill="#ffd18d"/>'+star(260,146,18),
 stream:'<rect x="72" y="47" width="176" height="106" rx="12" fill="#f4cf9f"/><rect x="85" y="59" width="150" height="82" rx="8" fill="#605267"/><circle cx="160" cy="89" r="20" fill="#dca684"/><path d="M125 131q8-30 35-30t35 30" fill="#d77c82"/><rect x="94" y="66" width="48" height="14" rx="5" fill="#e07073"/><circle cx="103" cy="73" r="3" fill="#fff"/><path d="M112 73h22M117 153h84" stroke="#fff0c9"/>'+star(257,45,14),
 night:'<circle cx="187" cy="70" r="35" fill="#ffe8b7"/><circle cx="204" cy="55" r="32" fill="#4a3b56" stroke="none"/><rect x="48" y="58" width="92" height="112" rx="8" fill="#a77c82"/><rect x="59" y="70" width="70" height="85" rx="5" fill="#3c354d"/><path d="M94 70v85M59 113h70" stroke="#eac49e" stroke-width="4"/><circle cx="201" cy="123" r="34" fill="#d5dde0" stroke="#f8d69e" stroke-width="7"/><path d="M225 149l35 33" stroke="#e4b47c" stroke-width="13"/>'+star(181,36,9)+star(260,83,10),
 kitchen:'<ellipse cx="160" cy="168" rx="107" ry="20" fill="#a9746b"/><path d="M58 103h204q-8 64-102 64t-102-64z" fill="#edb28a"/><ellipse cx="160" cy="103" rx="102" ry="23" fill="#f8e6ab"/><path d="M96 98l23-43 26 43z" fill="#d77d77"/><rect x="150" y="51" width="48" height="45" rx="6" fill="#b48065"/><path d="M154 65h40M174 53v42" stroke="#f2bc8e"/><path d="M209 99l5-48h18l7 48" fill="#efb95f"/><path d="M222 51V36l17-7" fill="none" stroke="#ffe8ce" stroke-width="5"/>'+star(60,49,15),
 kitty:'<path d="M105 85Q84 47 104 48l36 29q21-7 40 0l36-29q20-1-1 37 27 24 16 59-15 44-71 44t-71-44q-11-35 16-59z" fill="#b8afba"/><path d="M116 88l-16-26 30 25M204 88l16-26-30 25" fill="#e7aeac"/><path d="M143 81l8 24 9-20 9 20 8-24" fill="none" stroke="#797383" stroke-width="5"/><ellipse cx="130" cy="126" rx="9" ry="13" fill="#69576c"/><ellipse cx="190" cy="126" rx="9" ry="13" fill="#69576c"/><circle cx="133" cy="122" r="3" fill="#fff"/><circle cx="193" cy="122" r="3" fill="#fff"/><path d="M154 141q6-5 12 0l-6 7z" fill="#df979c"/><path d="M160 148q-7 10-17 1m17-1q7 10 17 1M105 137l-22-5m25 14-24 3m131-12 22-5m-25 14 24 3" fill="none"/>'+snow(65,51,22)+snow(260,92,18),
 lights:'<path d="M34 57Q160 143 286 57" fill="none" stroke="#f8d18c" stroke-width="5"/><g transform="translate(68 78)"><rect x="-8" y="-6" width="16" height="13" rx="4" fill="#8b6d69"/><circle cy="25" r="20" fill="#e8a4a0"/></g><g transform="translate(126 99)"><rect x="-8" y="-6" width="16" height="13" rx="4" fill="#8b6d69"/><path d="M0 5l20 32H-20z" fill="#efca80"/></g><g transform="translate(194 99)"><rect x="-8" y="-6" width="16" height="13" rx="4" fill="#8b6d69"/><rect x="-17" y="7" width="34" height="34" rx="8" fill="#9bbfaf"/></g><g transform="translate(252 78)"><rect x="-8" y="-6" width="16" height="13" rx="4" fill="#8b6d69"/><path d="M0 6l21 21-21 22-21-22z" fill="#b4a1d3"/></g>',
 snowpost:mail(98,66,'#d7e5df')+snow(65,55,22)+snow(259,65,21)+snow(245,157,15),
 gift:gift(64,92,94,83,'#d98d8a')+gift(163,64,96,109,'#8fb8a5')+star(154,44,18),
 stars:'<path d="M63 137l57-66 63 48 73-64M120 71l5 89 58-41 63 38" stroke="#f0c684" stroke-width="3" fill="none"/>'+star(63,137,17)+star(120,71,20)+star(183,119,22)+star(256,55,16)+star(125,160,14)+star(246,157,14),
 pong:'<rect x="36" y="36" width="248" height="138" rx="16" fill="#8caeaa"/><path d="M160 43v126" fill="none" stroke="#fff2cb" stroke-dasharray="9 10"/><rect x="56" y="75" width="12" height="60" rx="6" fill="#f6c68b"/><rect x="252" y="61" width="12" height="60" rx="6" fill="#e58e97"/><path d="M79 138l48-55 34 31" fill="none" stroke="#fff1cb" stroke-width="3" stroke-dasharray="7 7"/><circle cx="178" cy="112" r="14" fill="#fff1c8"/>'+star(213,52,10),
 hunt:'<path d="M52 161L118 54l66 107z" fill="#8bb39a"/><path d="M70 128l48-96 48 96z" fill="#a4c4a5"/><circle cx="96" cy="102" r="9" fill="#f0b770"/><circle cx="137" cy="125" r="9" fill="#de8a88"/><circle cx="195" cy="100" r="40" fill="#e7ddd0" fill-opacity=".72" stroke="#e9c28b" stroke-width="8"/><path d="M225 129l38 39" stroke="#dfb17d" stroke-width="15"/>'+star(195,100,21),
 mail:mail(52,90,'#e6b794')+mail(141,48,'#ffe7b0')+star(261,158,17),
 stack:gift(100,135,118,54,'#91baa8')+gift(117,84,86,54,'#d38b90')+gift(130,35,60,54,'#edc481')+star(250,61,17)+star(61,89,13),
 dance:'<path d="M96 67v74M96 67l137-28v74" fill="none" stroke="#fce1a6" stroke-width="12"/><ellipse cx="75" cy="146" rx="30" ry="20" transform="rotate(-16 75 146)" fill="#e7a0a4"/><ellipse cx="212" cy="118" rx="30" ry="20" transform="rotate(-16 212 118)" fill="#c4b4d8"/><path d="M96 81l137-28" stroke="#e3b576" stroke-width="10"/>'+star(145,42,18)+star(278,134,18)+star(45,76,15)
 };
 const info={
 defense:['#8e5148','#b77869','Держи оборону','Расставляй защитников и береги дорожки.'],
 boss:['#604467','#846597','Последний рубеж','Следи за предупреждениями и лови момент для атаки.'],
 chase:['#435a6c','#749caa','Машик, беги!','Собирай звёзды и уворачивайся от препятствий.'],
 morning:['#805348','#c39170','Доброе утро, любимэчик!','Пакости незаметно, пока Димас не проснулся.'],
 evening:['#704654','#9e838e','Димас, хватит играть!','Выбирай момент для своей маленькой пакости.'],
 stream:['#57465f','#a089b3','Димас, ты в эфире!','Пусть сюрприз случится в нужный момент.'],
 night:['#37364e','#605879','Это точно Димас?','Внимательно слушай, ищи улики и не спеши с выбором.'],
 kitchen:['#805442','#b98b65','Кухня на двоих','Собирай заказы по порядку и следи за временем.'],
 kitty:['#526877','#87a6b0','Китти ловит снежинки','Лови снежинки, избегай угольков и следи за ветром.'],
 lights:['#6d4b5e','#94769c','Гирлянда на память','Запоминай узор и внимательно читай новое правило.'],
 snowpost:['#4c6875','#84a4b7','Ледяная почта','Доставь письмо, продумывая путь по льду.'],
 gift:['#805254','#ba8a83','Упакуй подарок','Размести все подарки так, чтобы осталось место каждому.'],
 stars:['#464469','#7676a5','Созвездие на двоих','Соедини звёзды, не повторяя уже пройденные линии.'],
 pong:['#44695f','#87a99f','Снежный пинг-понг','Следи за мячом и выбирай направление отскока.'],
 hunt:['#4d6652','#84a17d','Ёлочные секреты','Присмотрись к деталям и найди нужные украшения.'],
 mail:['#89594a','#b48a71','Почта Китти','Сортируй письма и вовремя ставь штампы.'],
 stack:['#765252','#b98688','Башня подарков','Лови момент и аккуратно складывай коробки.'],
 dance:['#654d6e','#aa89b0','Танец под гирляндой','Слушай ритм и нажимай в нужный момент.']
 };
 function illustration(id,colors){
  return `<svg viewBox="0 0 320 210" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="av-ig" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${colors[1]}"/><stop offset="1" stop-color="${colors[0]}"/></linearGradient></defs><rect width="320" height="210" rx="10" fill="url(#av-ig)"/><path d="M0 180Q90 165 160 185t160-5v30H0z" fill="#ffefdb" opacity=".16"/><g fill="#fff1d2" opacity=".58"><circle cx="30" cy="24" r="2"/><circle cx="291" cy="29" r="3"/><circle cx="15" cy="110" r="2"/><circle cx="304" cy="137" r="2"/><circle cx="42" cy="183" r="3"/><circle cx="280" cy="182" r="2"/></g><g class="av-star-dust" fill="#ffe1a0"><path d="M20 62q0 11 11 11-11 0-11 11 0-11-11-11 11 0 11-11z"/><path d="M296 72q0 8 8 8-8 0-8 8 0-8-8-8 8 0 8-8z"/></g><g stroke="#583744" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${art[id]||gift(99,60,122,116,'#e1a09a')}</g></svg>`
 }
 const duration=2600;
 function open(id,options,launch,back=closeModal){
  const card=info[id];if(!card||typeof launch!=='function')return false;
  show('<section class="av-chapter"><div class="av-chapter-art"></div><div class="av-chapter-title"><p class="av-chapter-kicker"></p><h2 id="heading"></h2><i class="av-chapter-rule"></i><p class="av-chapter-tip"></p><div class="av-chapter-meter" role="progressbar" aria-label="Подготовка игры" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><p class="av-chapter-status" role="status">Приготовились…</p><div class="av-chapter-actions"></div></div></section>','av-game-intro');
  modal.style.setProperty('--av-halo',card[0]);
  box.querySelector('.av-chapter-art').innerHTML=illustration(id,card);
  box.querySelector('.av-chapter-kicker').textContent=options?.kicker||'Наше зимнее приключение';
  box.querySelector('#heading').textContent=options?.title||card[2];
  box.querySelector('.av-chapter-tip').textContent=card[3];
  const meter=box.querySelector('.av-chapter-meter'),bar=meter.firstElementChild,status=box.querySelector('.av-chapter-status'),actions=box.querySelector('.av-chapter-actions');
  let active=true,raf=0,elapsed=0,last=null,ready=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function cancel(){
   active=false;cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',visibility)
  }
  function start(){
   if(!active)return;cancel();launch()
  }
  const go=action('Начать сейчас',start,'av-start',actions);
  action('Назад',()=>{if(active){cancel();back()}},'av-back',actions);
  // Prepared art remains readable as long as needed. The explicit tap also
  // preserves iOS user activation for the original voices and soundtrack.
  function tick(now){
   if(!active)return;
   if(document.hidden){last=null;return}
   if(last!==null)elapsed+=Math.max(0,now-last);last=now;
   const fraction=Math.min(1,elapsed/duration);
   bar.style.transform='scaleX('+(reduced?(fraction===1?1:0):fraction)+')';
   const value=String(Math.floor(fraction*100/10)*10);if(meter.getAttribute('aria-valuenow')!==value)meter.setAttribute('aria-valuenow',value);
   if(fraction>=1){ready=true;go.textContent='Начать игру';status.textContent='Всё готово! Вперёд, Машик ♥';return}
   raf=requestAnimationFrame(tick)
  }
  function visibility(){cancelAnimationFrame(raf);last=null;if(active&&!ready&&!document.hidden)raf=requestAnimationFrame(tick)}
  document.addEventListener('visibilitychange',visibility);
  cleanup=cancel;raf=requestAnimationFrame(tick);return true
 }
 window.AdventGameIntro=Object.freeze({open});
})();