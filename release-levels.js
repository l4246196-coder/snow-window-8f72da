/* Separate test progress. No calendar, keys, or coupon awards are written here. */
(() => {
 'use strict';
 const fallback=new Map(),titles=['Разминка','Посложнее','Мастер','Финал'];
 const key=(kind,id)=>saveId+'-difficulty-v1-'+kind+'-'+id;
 function read(k){
  let raw=null;try{raw=localStorage.getItem(k)}catch{}
  return Math.max(fallback.get(k)||0,Number.isFinite(Number(raw))?Math.max(0,Math.trunc(Number(raw))):0)
 }
 function write(k,n){const value=Math.max(n,read(k));fallback.set(k,value);try{localStorage.setItem(k,String(value))}catch{}}
 function levels(g){return Array.from({length:4},(_,i)=>({title:String(g?.levels?.[i]?.title||titles[i]),goal:String(g?.levels?.[i]?.goal||g?.description||g?.subtitle||'Пройди испытание')}))}
 function progress(kind,id){return Math.min(4,read(key(kind,id)))}
 function best(kind,id,n){return read(key(kind,id)+'-score-'+n)}
 function record(kind,id,n,score){if(Number.isInteger(n)&&n>=1&&n<=4&&Number.isFinite(score))write(key(kind,id)+'-score-'+n,Math.max(0,Math.trunc(score)))}
 function win(kind,id,n,practice=false){
  const before=progress(kind,id);
  if(!practice&&Number.isInteger(n)&&n>=1&&n<=4&&n<=before+1)write(key(kind,id),n);
  return progress(kind,id)
 }
 function node(t,cls,text){const e=document.createElement(t);e.className=cls||'';if(text!=null)e.textContent=text;return e}
 function choose(kind,id,g,{play,back,coupon}={}){
  const rows=levels(g),done=progress(kind,id);
  show('<section class="level-shell"><p class="level-kicker"></p><h2 id="heading"></h2><p class="level-explanation"></p><div class="level-grid"></div><div class="level-actions"></div></section>','levels-dialog');
  box.querySelector('.level-kicker').textContent=kind==='coupon'?'Купоны':'Игротека';
  box.querySelector('#heading').textContent=g.title;
  box.querySelector('.level-explanation').textContent=coupon?'Пройди 4 уровня, чтобы открыть купон: '+coupon+'. Уже пройденные уровни можно повторять.':'Пройди уровни по порядку или повторяй открытые. Игротека не выдаёт купоны.';
  const grid=box.querySelector('.level-grid');
  rows.forEach((v,i)=>{
   const n=i+1,locked=n>done+1,practice=locked&&preview;
   const b=node('button','level-card');b.type='button';b.disabled=locked&&!preview;
   b.dataset.level=String(n);
   b.append(node('span','level-number',n<=done?'✓ '+n:String(n)),node('strong','level-title',v.title),node('span','level-goal',v.goal),node('span','level-note',practice?'Проверить без награды':locked?'Пока закрыт':n<=done?'Пройден · рекорд '+best(kind,id,n):'Играть'));
   if(!b.disabled)b.onclick=()=>play(n,practice);grid.append(b)
  });
  action('Назад',back,'soft',box.querySelector('.level-actions'))
 }
 window.AdventLevels=Object.freeze({levels,progress,best,record,win,choose});
})();
