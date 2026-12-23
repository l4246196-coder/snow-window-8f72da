(()=>{
 const cache=new WeakMap();
 // Clip the shading to the hairline of each expression, in atlas coordinates.
 window.dimaShade=(img,kind)=>{
  if(cache.has(img))return cache.get(img);
  if(!img.naturalWidth)return img;
  const tile=document.createElement('canvas');
  tile.width=tile.naturalWidth=img.naturalWidth;tile.height=tile.naturalHeight=img.naturalHeight;
  const c=tile.getContext('2d');
  c.drawImage(img,0,0);
  c.save();
  const scale=tile.width/({heads:900,heroes:750,dialog:650,room:1536}[kind]);
  c.scale(scale,scale);
  c.globalCompositeOperation='multiply';
  c.fillStyle=kind==='heads'&&document.querySelector('dialog.night')?'#131a29':'#414f68';
  const fill=d=>c.fill(new Path2D(d));
  if(kind==='heads'){
   for(let i=0;i<9;i++){
    c.save();c.translate([0,290,582][i%3],[0,300,597][Math.floor(i/3)]);
    fill('M10 0H305V198L277 191Q269 169 264 145C262 111 228 115 222 85Q211 70 183 84Q163 85 155 94Q172 143 147 171Q130 206 151 221Q130 221 119 207L106 205Q83 192 79 218Q77 243 117 243L126 235L150 267L76 273L11 211Z');
    c.restore();
   }
  }else if(kind==='heroes'){
   fill('M117 0H247V133L203 126L181 119Q216 121 205 104L186 99Q170 82 180 56Q150 32 146 63L132 71L130 82L119 57Z');
   fill('M29 250H195V365L146 361Q158 341 158 311Q151 300 125 298Q122 324 92 332L90 345L77 330Q53 327 68 350L80 356L46 356Z');
   fill('M277 250H436V352L408 351L405 309Q396 295 373 305L374 330Q351 325 339 343L344 354L323 340Q305 355 337 362L300 361Z');
  }else if(kind==='dialog'){
   fill('M350 0H590V144L520 137L523 114Q555 106 533 92L515 99L504 112L505 98Q458 93 452 66Q420 62 412 85L423 112L433 151L359 156Z');
  }else{
   c.translate(850,350);
   fill('M108 94Q125 54 178 40Q228 27 245 61Q310 56 330 139L326 158Q346 182 302 214L282 225L255 244L243 231Q297 203 274 194L255 209Q260 189 231 182Q201 151 219 104Q171 72 163 112L137 137L126 181Q111 180 107 146Q83 121 108 94Z');
  }
  c.restore();
  c.globalCompositeOperation='destination-in';c.drawImage(img,0,0);
  cache.set(img,tile);return tile;
 };
 const room=document.querySelector('#room');
 if(room){
  const bg=new Image();
  bg.onload=()=>{
   const layer=dimaShade(bg,'room');
   layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
   room.prepend(layer);
  };
  bg.src='assets/room26.png';
 }
})();
