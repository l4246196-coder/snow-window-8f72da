(() => {
 'use strict';
 const stages = [
  {title:'Первый замок', size:4, moves:9, switches:[0,2,5,7,9,12,15]},
  {title:'Двойной замок', size:5, moves:12, switches:[0,3,6,8,10,12,14,17,20,23]},
  {title:'Секретный отсек', size:6, moves:17, switches:[1,3,5,7,10,13,16,18,20,23,25,27,30,32,35]},
  {title:'Сейф Димы', size:6, moves:20, switches:[0,2,3,5,6,9,11,13,14,16,18,19,21,23,24,26,28,31,33,35]}
 ];
 function neighbors(index,size){
  const cells=[index];
  if(index>=size)cells.push(index-size);
  if(index<size*size-size)cells.push(index+size);
  if(index%size!==0)cells.push(index-1);
  if(index%size!==size-1)cells.push(index+1);
  return cells;
 }
 (window.AdventLabGames ??= {}).vault={
  title:'Сейф Димы',
  icon:'🔐',
  subtitle:'Открой все замки за ограниченное число ходов.',
  levels:stages.map(({title,size,moves})=>({title,goal:size+' × '+size+' · до '+moves+' ходов'})),
  start(host,{level,signal,sound,finish}){
   const {size,moves,switches}=stages[level-1];
   const locks=Array(size*size).fill(false);
   const adjacent=locks.map((_,index)=>neighbors(index,size));
   const history=[];
   function toggle(index){
    for(const cell of adjacent[index])locks[cell]=!locks[cell];
   }
   switches.forEach(toggle);
   const initial=locks.slice();
   host.innerHTML='<section class="vault"><p>Нажми на замок, чтобы переключить его и соседей сверху, снизу и по бокам. Открой все замки.</p><strong role="status"></strong><div class="vault-board"></div><div class="vault-controls"><button class="soft">Отменить ход</button><button class="soft">Начать заново</button></div></section>';
   const board=host.querySelector('.vault-board');
   board.style.setProperty('--size',size);
   const status=host.querySelector('[role=status]');
   const [undo,restart]=host.querySelectorAll('.vault-controls button');
   const buttons=locks.map((_,index)=>{
    const button=document.createElement('button');
    button.type='button';
    button.addEventListener('click',()=>{
     if(history.length>=moves||signal.aborted)return;
     history.push(index);
     toggle(index);
     paint();
     sound('click');
     if(!locks.some(Boolean)){
      finish({won:true,score:100+10*(moves-history.length),label:'Сейф открыт!',details:'Ходов использовано '+history.length+' из '+moves});
     }
    },{signal});
    board.append(button);
    return button;
   });
   function paint(){
    const remaining=moves-history.length;
    const closed=locks.filter(Boolean).length;
    status.textContent=remaining?'Ходов осталось '+remaining+' · Закрыто '+closed:'Ходы закончились. Отмени ход или начни заново.';
    undo.disabled=!history.length;
    buttons.forEach((button,index)=>{
     const locked=locks[index];
     button.textContent=locked?'🔒':'🔓';
     button.dataset.locked=String(locked);
     button.disabled=remaining===0;
     button.setAttribute('aria-label','Ряд '+(Math.floor(index/size)+1)+', место '+(index%size+1)+'. '+(locked?'Закрыт':'Открыт'));
    });
   }
   undo.addEventListener('click',()=>{
    if(history.length)toggle(history.pop());
    paint();
   },{signal});
   restart.addEventListener('click',()=>{
    history.length=0;
    locks.splice(0,locks.length,...initial);
    paint();
   },{signal});
   paint();
  }
 };
})();
