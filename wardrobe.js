(() => {
  'use strict';
  // Lobby-only costumes. Existing game renderers deliberately retain their original outfits.
  window.Wardrobe={id:'classic',palette:['Домашний','#ffe4ba','#754933'],hat(){},badge(){},defender(){}};
  const room=document.querySelector('#room');
  if(!room)return;
  const outfits={
    classic:{name:'Домашний',color:'#ffe4ba',dark:'#754933',mark:'♡',desc:'Наши любимые пижамки'},
    snow:{name:'Снежное утро',color:'#c7e9f8',dark:'#7ba7c7',mark:'❄',desc:'Голубой уют и снежинки'},
    berry:{name:'Ягодный уют',color:'#f9a2c1',dark:'#bb567f',mark:'♥',desc:'Розовый свитер с сердечком'},
    tree:{name:'Ёлочный наряд',color:'#b3d991',dark:'#588a54',mark:'✦',desc:'Мягкий зелёный и золотая звезда'},
    bunny:{name:'Зайчики',color:'#e4c9f8',dark:'#9c79bf',mark:'✿',desc:'Лавандовый костюм и ушки'},
    royal:{name:'Королевская пара',color:'#ffdc87',dark:'#b5833e',mark:'♛',desc:'Золотые короны и тёплые тона'}
  };
  const names={masha:'Машик',dima:'Димас'};
  const key=saveId+'-wardrobe-v2';
  const empty=()=>({masha:'classic',dima:'classic'});
  function valid(id){return Object.prototype.hasOwnProperty.call(outfits,id)}
  let current=empty(),sessionOnly=false;
  function read(){
    if(sessionOnly)return {...current};
    let raw;
    try{raw=localStorage.getItem(key)}catch{sessionOnly=true;return {...current}}
    const result=empty();
    try{
      const data=JSON.parse(raw||'null');
      for(const who of Object.keys(names))if(valid(data?.[who]))result[who]=data[who];
    }catch{}
    return result;
  }
  current=read();
  const original=new Image();
  const layer=document.createElement('canvas');
  layer.width=1536;layer.height=1024; layer.id='wardrobe-layer';layer.setAttribute('aria-hidden','true');
  room.prepend(layer);
  // Hand-traced fabric contours on the exact room26 illustration, excluding face, hands,
  // hair, skin, gifts, Kitty, and rug. Repainting only these masks preserves original knit detail.
  const masks={
    dima:'M994 591Q969 592 953 606Q935 616 917 652Q896 693 886 747Q884 766 897 780Q923 789 954 795L1000 805Q990 774 1016 754Q1041 743 1067 745Q1081 741 1094 747L1117 756Q1127 721 1152 718Q1175 718 1195 743L1210 762Q1224 754 1228 739Q1222 715 1209 697Q1192 676 1181 650Q1165 618 1136 606Q1111 600 1100 594L1084 632Q1069 642 1052 637Q1036 630 1026 608L1017 591Z',
    masha:'M399 638Q383 645 369 674Q361 702 352 725Q342 750 326 768Q312 782 295 797Q275 815 265 841Q254 868 264 888L276 897Q269 917 279 941Q293 959 319 962Q368 969 409 959Q435 955 443 931L441 911Q445 907 473 905L489 909Q505 907 510 918Q520 920 535 932Q549 935 556 922Q565 899 549 878Q534 861 503 848Q503 819 509 786L512 745Q523 703 521 677Q519 651 501 634L482 637Q491 659 483 676L472 695Q459 682 449 660L440 633Q416 631 399 638Z'
  };
  function path(c,d,fill,stroke='#603728',width=3){
    c.fillStyle=fill;c.strokeStyle=stroke;c.lineWidth=width;
    const p=new Path2D(d);c.fill(p);if(width)c.stroke(p);
  }
  function dot(c,x,y,r,fill,stroke='#603728',width=2){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();
    if(width){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function bow(c,color,dark){
    path(c,'M-4 -5C-21 -23 -40 -22 -39 -9Q-36 12 -5 5Q-39 16 -28 31Q-17 26 0 8Q14 30 25 32Q39 16 6 6Q36 12 39 -8Q39 -25 4 -5Z',color);
    dot(c,0,0,9,dark);dot(c,-2,-3,3,'#fff7dd','#fff7dd',0);
  }
  function heart(c,color){
    path(c,'M0 13C-42 -12 -16 -35 0 -12C16 -35 42 -12 0 13Z',color);
    path(c,'M-12 -13Q-18 -9 -12 -4Q-9 -10 -12 -13Z','#fff7e2','#fff7e2',0);
  }
  function star(c,color){
    path(c,'M0 -23L7 -7 25 -6 11 5 15 24 0 15 -15 24 -11 5 -25 -6 -7 -7Z',color);
    dot(c,0,-5,4,'#ffeeb8','#ffeeb8',0);
  }
  function snow(c,color){
    dot(c,0,0,24,color);
    c.strokeStyle='#fff9eb';c.lineWidth=4;c.lineCap='round';
    for(let i=0;i<6;i++){c.save();c.rotate(i*Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,17);c.moveTo(-7,9);c.lineTo(0,15);c.lineTo(7,9);c.stroke();c.restore()}
  }
  function ornament(c,id,who){
    const o=outfits[id],m=who==='masha',x=m?407:1067,y=m?444:405;
    c.save();c.translate(x,y);c.rotate(m?-.12:.12);c.scale(1.25,1.25);c.lineCap=c.lineJoin='round';
    if(id==='bunny'){
      for(const side of [-1,1]){
        c.save();c.scale(side,1);path(c,'M8 11Q-2 -56 29 -66Q59 -60 34 -2L23 14Z',o.color);
        path(c,'M15 -2Q14 -48 29 -52Q39 -49 27 -3Z','#f1a7be','#603728',1.8);c.restore();
      }
      path(c,'M-31 13Q0 -7 31 13L30 21Q0 3 -30 20Z',o.dark);
    }else if(id==='royal'){
      path(c,'M-35 15L-42 -22L-18 -7L0 -47 18 -7 42 -22 35 15Q0 3 -35 15Z','#ffc957');
      path(c,'M-35 15Q0 4 35 15L35 23Q0 11 -35 23Z','#ffe4a0');
      for(const [a,b] of [[-42,-22],[0,-47],[42,-22]])dot(c,a,b,4,'#fff0c1');
      dot(c,0,4,7,'#cb6868');
    }else{
      // Fabric clip at the side of the hair; the illustration's face remains unobscured.
      c.translate(m?-40:54,m?30:24);c.rotate(m?-.22:.35);
      if(id==='berry')bow(c,o.color,o.dark);
      if(id==='snow')snow(c,o.dark);
      if(id==='tree')star(c,'#f8cb70');
    }
    c.restore();
    // Small hand-drawn fabric pin on the sweater/pajama; not on the original hands.
    c.save();c.translate(m?405:955,m?693:675);c.rotate(m?.12:-.15);c.scale(.65,.65);
    if(id==='tree'||id==='royal')star(c,'#ffcb71');
    else if(id==='snow')snow(c,o.dark);
    else heart(c,id==='berry'?'#d65382':'#aa83cf');
    c.restore();
  }
  function drawCostume(c,who,id,base=original){
    if(id==='classic')return;
    c.save();c.clip(new Path2D(masks[who]));
    c.drawImage(base,0,0,1536,1024);
    c.globalCompositeOperation='multiply';
    c.globalAlpha=.72;c.fillStyle=outfits[id].color;c.fillRect(0,0,1536,1024);
    c.restore();
    ornament(c,id,who);
  }
  function renderCostumes(c,looks){
    for(const who of ['masha','dima'])drawCostume(c,who,looks[who]);
  }
  // An origin-clean copy of the exact room art lets local-file PNG keepsakes retain the selected looks.
  // Read only: no preference, DOM layer, game state or preview state is changed.
  window.Wardrobe.paintPhoto=(context,roomArt)=>{
    if(!context||!roomArt)return;
    for(const who of ['masha','dima'])drawCostume(context,who,current[who],roomArt);
  };
  function paint(){
    if(!original.naturalWidth)return;
    const c=layer.getContext('2d');c.clearRect(0,0,1536,1024);renderCostumes(c,current);
  }
  original.onload=paint;
  original.src='assets/room26.png';
  const button=document.createElement('button');
  button.id='closet';button.setAttribute('aria-label','Гардероб Маши и Димы');
  button.innerHTML='<svg viewBox="0 0 48 40" aria-hidden="true"><path d="M18 10a6 6 0 1 1 8 6q-2 1-2 5M24 21L4 32q-3 4 2 4h36q5 0 2-4Z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>Гардероб';
  room.append(button);
  button.onclick=()=>{
    if(!original.naturalWidth){toast('Гардероб ещё загружается');return}
    const selected={...current};
    let who='masha';
    show('<h2 id="heading">Наш гардероб</h2><p class="wardrobe-kicker">Нарядимся вместе? ♡</p><div class="wardrobe-fit"><div class="wardrobe-stage"><canvas width="1200" height="710" role="img" aria-label="Предпросмотр нарядов Маши и Димы"></canvas><div class="wardrobe-stage-names"><span>Машик</span><span>Димас</span></div></div><div class="wardrobe-controls"><div class="wardrobe-tabs"></div><div class="wardrobe-looks"></div><div class="wardrobe-match"></div></div></div><div class="wardrobe-actions"></div>','wardrobe');
    const c=box.querySelector('canvas').getContext('2d'),tabs=box.querySelector('.wardrobe-tabs'),looks=box.querySelector('.wardrobe-looks'),match=box.querySelector('.wardrobe-match'),actions=box.querySelector('.wardrobe-actions');
    const lookButtons={},tabButtons={};
    function paintPreview(){
      c.setTransform(1,0,0,1,-160,-285);
      c.drawImage(original,0,0,1536,1024);renderCostumes(c,selected);
      for(const id of Object.keys(names))tabButtons[id].setAttribute('aria-pressed',String(who===id));
      for(const id of Object.keys(outfits))lookButtons[id].setAttribute('aria-pressed',String(selected[who]===id));
    }
    for(const id of Object.keys(names)){
      const b=action(names[id],()=>{who=id;paintPreview()},'wardrobe-tab',tabs);
      tabButtons[id]=b;
    }
    for(const [id,o] of Object.entries(outfits)){
      const b=action(o.name,()=>{selected[who]=id;paintPreview();sound(630,.09)},'wardrobe-look',looks);
      b.style.setProperty('--swatch',o.color);
      b.innerHTML='<span class="wardrobe-swatch" aria-hidden="true">'+o.mark+'</span><span>'+o.name+'<small>'+o.desc+'</small></span><i aria-hidden="true">✓</i>';
      lookButtons[id]=b;
    }
    action('Одинаковые наряды',()=>{selected.masha=selected.dima=selected[who];paintPreview();sound(720,.09)},'wardrobe-pair',match);
    action('Домашние',()=>{Object.assign(selected,empty());paintPreview()},'soft',actions);
    action('Отмена',closeModal,'soft',actions);
    action('Надеть ♡',()=>{
      current={...selected};
      try{localStorage.setItem(key,JSON.stringify(current));sessionOnly=false}catch{sessionOnly=true;toast('Наряды сохранены до закрытия игры')}
      paint();closeModal();chime();
    },'primary',actions);
    paintPreview();
  };
  window.addEventListener('focus',()=>{current=read();paint()});
  window.addEventListener('storage',e=>{if(e.key===key){current=read();paint()}});
})();
