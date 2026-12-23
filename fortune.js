(()=>{
 const key=saveId+'-wheel', numbers=[1,3,4,6,7,8,9,10,11,12,13,14];
 function today(){
  const d=new Date();
  return preview?24:d.getFullYear()===2026&&d.getMonth()===11?d.getDate():d<new Date(2026,11,24)?0:32;
 }
 const date=d=>d===32?'1 января':d+' декабря';
 const button=document.createElement('button');
 button.className='cozy-open';button.id='wheel-open';button.textContent='🎁 Подарки';
 document.querySelector('#cozy-dock').append(button);
 button.onclick=()=>open();
 function read(){
  const h=JSON.parse(localStorage.getItem(key)||'{}');
  if(!h||Array.isArray(h)||typeof h!=='object'||Object.entries(h).some(([d,n])=>! /^(2[4-9]|3[01])$/.test(d)||!(Array.isArray(n)?n:[n]).every(v=>numbers.includes(v)||v===5)||(Array.isArray(n)&&n.length>2)))throw Error();
  return Object.fromEntries(Object.entries(h).map(([d,n])=>[d,Array.isArray(n)?n:[n]]));
 }
 function open(reward){
  let h;
  try{h=read()}catch{return show('<h2 id="heading">Колесо фортуны</h2><p>Не удалось открыть историю подарков. Проверь доступ к памяти браузера.</p>')}
  const day=today(), won=h[day]||[], active=day>=24&&day<=31;
  const used=Object.values(h).flat();
  const available=numbers.filter(n=>!used.includes(n));
  const canSpin=active&&won.length<2&&available.length>0;
  const pool=canSpin?available:(won.length?[...won,...available]:available.length?available:numbers);
  const step=360/pool.length;
  const colors=['#932942','#10534e','#bc493b','#183e47'];
  show(`<section class="fortune"><small>✦ &nbsp; ОТ ДИМЫ &nbsp; ✦</small>
  <h2 id="heading">Колесо фортуны</h2>
  <div class="fw-frame"><div class="fw-disc"></div><span>🎁</span></div>
  <p role="status"></p><div class="fw-reward" hidden aria-hidden="true"><span class="fw-reward-gift">🎁</span><strong></strong><div class="fw-confetti"></div></div><button class="primary fw-spin">Крутить колесо</button>
  <details><summary>Мои подарки · ${used.length}</summary>
  ${Object.entries(h).reverse().flatMap(([d,ns])=>ns.map(n=>'<p>'+date(+d+1)+' · подарок № '+n+'</p>')).join('')||'Пока пусто'}</details>
  ${preview?'<button class="soft fw-reset">Сбросить тестовое вращение</button>':''}</section>`,'fw-modal');
  const timer=setInterval(()=>{if(day!==today())refresh()},1000);cleanup=()=>clearInterval(timer);
  const disc=box.querySelector('.fw-disc'), msg=box.querySelector('[role=status]'), spin=box.querySelector('.fw-spin');
  disc.style.background='conic-gradient(from '+(-step/2)+'deg,'+pool.map((n,i)=>(i===pool.length-1&&i%4===0?'#183e47':colors[i%4])+' '+i*step+'deg '+(i+1)*step+'deg').join(',')+')';
  disc.innerHTML=pool.map((n,i)=>'<b style="transform:rotate('+i*step+'deg)">'+n+'</b>').join('');
  if(!canSpin&&won.length)disc.style.transform='rotate('+(-pool.indexOf(won.at(-1))*step)+'deg)';
  const result=won.length?'На '+date(day+1)+' — подарок № '+won.join(' и № ')+' ♥. ':'';
  msg.textContent=result+(canSpin?'Осталось вращений сегодня: '+(2-won.length):!available.length?'Все подарки выбраны ♥':active?'Сегодня все вращения использованы.':day<24?'Первое вращение откроется 24 декабря.':'Все вращения закончились ♥');
  if(!canSpin)spin.remove();
  if(numbers.includes(reward)){
   const reveal=box.querySelector('.fw-reward');
   reveal.hidden=false;
   reveal.querySelector('strong').textContent='Подарок № '+reward;
   const confetti=reveal.querySelector('.fw-confetti');
   for(let j=0;j<20;j++){
    const particle=document.createElement('i');
    particle.style.setProperty('--x',Math.round(Math.cos(j*2.4)*115)+'px');
    particle.style.setProperty('--y',Math.round(Math.sin(j*2.4)*65-12)+'px');
    particle.style.setProperty('--r',(j*53)+'deg');
    particle.style.setProperty('--c',['#e8ae3b','#b83756','#26877b','#eecde0'][j%4]);
    confetti.append(particle);
   }
   if(canSpin)spin.textContent='Крутить ещё раз';
  }
  const reset=box.querySelector('.fw-reset');
  if(reset)reset.onclick=()=>{try{localStorage.removeItem(key);open()}catch{msg.textContent='Сброс не удался'}};
  spin.onclick=async()=>{
   if(spin.disabled)return;
   spin.disabled=true;
   if(reset)reset.disabled=true;
   function draw(){
    if(day!==today()||JSON.stringify(read())!==JSON.stringify(h))return;
    const i=Math.floor(Math.random()*pool.length);
    localStorage.setItem(key,JSON.stringify({...h,[day]:[...won,pool[i]]}));
    return i;
   }
   let i;
   try{i=navigator.locks?await navigator.locks.request(key,draw):draw()}
   catch{msg.textContent='Не удалось сохранить номер. Проверь память браузера и попробуй снова.';spin.disabled=false;if(reset)reset.disabled=false;return}
   if(!disc.isConnected||!modal.open)return;
   if(i===undefined)return open();
   box.querySelector('.fw-reward').hidden=true;
   disc.parentElement.classList.add('fw-spinning');
   spin.textContent='Крутим…';msg.textContent='Какой же свёрток Диме приготовить?';
   const turn=disc.animate([{transform:'rotate(0deg)'},{transform:'rotate('+(1800-i*step)+'deg)'}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:3900,easing:'cubic-bezier(.15,.64,.12,1)',fill:'forwards'});
   turn.onfinish=()=>{
    if(!disc.isConnected)return;
    open(pool[i]);
   };
  };
 }
 function refresh(){if(modal.open&&box.querySelector('.fortune'))open()}
 window.addEventListener('storage',e=>{if(e.key===key)refresh()});
 window.addEventListener('focus',refresh);
})();
