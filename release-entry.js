(() => {
 'use strict';
 const lobby=document.querySelector('#lobby');
 if(!lobby||!window.AdventLabUI)return;
 const dock=document.createElement('div');dock.id='cozy-dock';
 const caption=document.createElement('span');caption.className='cozy-dock-caption';caption.textContent='Наши игры';dock.append(caption);lobby.append(dock);lobby.classList.add('cozy-enabled');
 function button(id,text,fn){const b=document.createElement('button');b.type='button';b.id=id;b.className='cozy-open';b.textContent=text;b.onclick=fn;dock.append(b);return b}
 button('coupon-open','♡ Купоны',()=>AdventLabUI.open());
 button('tree-open','🎄 Ёлка',()=>window.ReleaseTree?.open());
 const scene=document.querySelector('#room');
 if(scene){const garland=document.createElement('button');garland.type='button';garland.id='garland-play';garland.title='Гирлянда на память';garland.setAttribute('aria-label','Играть в купонную игру Гирлянда на память');garland.onclick=()=>window.AdventLabUI.play('lights');scene.append(garland)}
 const quick=document.querySelector('#all-games-open');if(quick){quick.classList.add('cozy-open');dock.append(quick)}
})();
