(() => {
 'use strict';
 const boot=document.getElementById('av-boot');
 const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const began=performance.now();
 const appReady=()=>new Promise(resolve=>document.readyState==='loading'?document.addEventListener('DOMContentLoaded',resolve,{once:true}):resolve());
 const timeout=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 let finished=false,watchdog;
 function step(n,label){if(!boot||finished)return;const meter=boot.querySelector('.av-progress');meter.dataset.step=String(n);meter.setAttribute('aria-valuenow',String(n));boot.querySelector('.av-status').textContent=label}
 function dismiss(immediate=false){
  if(finished||!boot)return;finished=true;clearTimeout(watchdog);
  if(immediate||reduce()){boot.hidden=true;return}
  boot.classList.add('av-out');setTimeout(()=>{boot.hidden=true},350)
 }
 if(boot){
  // Existing deep-link test entry points may open a native modal immediately.
  if(new URLSearchParams(location.search).has('day'))dismiss(true);
  else{
   watchdog=setTimeout(()=>dismiss(true),10000);
   appReady().then(async()=>{
    step(1,'Зажигаем огоньки…');
    const art=boot.querySelector('img');
    await Promise.race([art.decode?art.decode().catch(()=>{}):Promise.resolve(),timeout(1800)]);
    step(2,'Готовим нашу комнату…');
    await Promise.race([document.fonts?.ready||Promise.resolve(),timeout(850)]);
    step(3,'Всё готово. Заходи, Машик!');
    const minimum=reduce()?2000:2450;
    await timeout(Math.max(0,minimum-(performance.now()-began)));dismiss()
   }).catch(()=>dismiss(true))
  }
 }
 // Visual only: game code, modal cleanup, audio and timers still run synchronously.
 const running=new WeakMap();
 function animate(el,frames,duration){
  if(!el)return;running.get(el)?.cancel();running.delete(el);
  if(reduce()||document.hidden||typeof el.animate!=='function')return;
  try{
   const a=el.animate(frames,{duration,easing:'cubic-bezier(.16,1,.3,1)',fill:'none'});
   running.set(el,a);a.onfinish=a.oncancel=()=>{if(running.get(el)===a)running.delete(el)}
  }catch{}
 }
 const isGame=cls=>/(^|\s)(playing|chasing|episode|night)(\s|$)/.test(cls);
 window.AdventMotion=Object.freeze({
  enter(modal,content,cls='',alreadyOpen=false){
   // Fade only during live games: never scale or translate target geometry.
   if(isGame(cls)){animate(content,[{opacity:.80},{opacity:1}],160);return}
   animate(content,[{opacity:.42,translate:'0 5px'},{opacity:1,translate:'0 0'}],alreadyOpen?200:250)
  },
  room(){
   const modal=document.getElementById('modal'),box=document.getElementById('content');
   if(box){running.get(box)?.cancel();running.delete(box)}
   if(!modal?.open)animate(document.getElementById('lobby'),[{opacity:.83},{opacity:1}],240)
  }
 });
})();