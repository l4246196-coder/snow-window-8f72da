'use strict';
// Сюда можно добавить свои портреты в формате PNG с прозрачным фоном.
// Квадратная картинка целиком заменяет временного персонажа.
const defenders=[
 {name:"Любэмчики",tip:'Каждый поцелуй приносит 25 ♥ раз в 7 секунд.'},
 {name:"Машик",tip:"Бросает вкусняшки и хуйнюшки по своей дорожке."},
 {name:'Китти',tip:'Царапает вблизи. Поставь перед Машей.'},
 {name:"Димас-растяпа",tip:'Дима замораживает весь ряд на 4,5 секунды.'},
 {name:'Ревную!',tip:'Дима сильно бьёт врагов рядом с Машей. Поставь его рядом с ней.'},
 {name:"Сони-мини",tip:'Разбудили Машу? Взрыв на 3 × 3 клетки. Срабатывает один раз.'}
];
const heroes=new Image();heroes.src='assets/heroes26.png';
const cast=[...defenders.slice(0,4),

 {name:"Миша-село",image:'assets/misha.png'},{name:'Богдик',image:'assets/duo.png',lines:['ДЖЕДИ ПОООООСТ','ПЕНИС 18.4 СМ']},{name:'Здоровяк',image:''},{name:'Даша',image:'assets/dasha.png',lines:['Я хочу вкусно и точка','ПАХПХАВПХАВПХАПХПХА']}
];
cast.push({name:'Артём',image:'assets/troll.png',lines:['Я вообще-то с Медкидом знаком!','Обложку Heavy metall 2 я делал!']});
const portraits=cast.map(p=>{if(p.image){const img=new Image();img.src=p.image;return img}});
function sprite(c,id,x,y,size,phase=0,attack=false,pose=null){
 if(pose&&globalThis.drawDefenseEnemy?.(c,id,x,y,size,phase,attack,pose))return;
 if(pose&&fieldPuppets(c,id,x,y,size,phase,attack,pose))return;
 c.save();c.translate(x,y);c.scale(size/100,size/100);
 c.lineWidth=3.3;c.lineJoin=c.lineCap='round';c.strokeStyle='#552c2a';
 const ink='#552c2a',milk='#fff2d6';
 function oval(x,y,w,h,fill,stroke=true){
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke)c.stroke()
 }
 function path(d,fill,stroke=true){
  const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(stroke)c.stroke(p)
 }
 function eyes(dx,dy,evil=false){
  c.save();c.translate(dx,dy);
  for(const s of [-1,1]){
   oval(s*15,0,4.4,6.7,ink,false);oval(s*15-1,-3,1.5,2,'white',false);
   oval(s*23,8,6,3.8,evil?'#f68e92':'#fc8d6e',false)
  }
  path(evil?'M-6 7Q0 14 7 6M-21 -10L-10 -6M21 -10L10 -6':'M-6 6Q0 14 6 6');
  c.restore()
 }
 oval(0,39,35,6,'#3325403b',false);
 const bob=Math.sin(phase),enemy=id>=4;
 c.translate(0,bob*(enemy?3:1.55));
 if(enemy)c.rotate(bob*.065-(attack?.12:0));
 if((id>=0&&id<4)||id>=9){
  const n=id>=9?id-5:id;
  if(heroes.naturalWidth){
   c.imageSmoothingQuality="high";const w=heroes.naturalWidth/3,h=heroes.naturalHeight/2;
   const l=n===5?-22:0;
   c.drawImage(dimaShade(heroes,'heroes'),n%3*w+l,Math.floor(n/3)*h,w+(n===4?-22:-l),h,-50,-51,100,100)
  }
  c.restore();return
 }
 if(portraits[id]?.naturalWidth){
  if(id===5){
   const img=portraits[id],w=img.naturalWidth/2;
   c.drawImage(img,id===5?0:w,0,w,img.naturalHeight,id===5?-43:-54,-52,100,98);
   c.restore();return
  }
  if(id===7)c.scale(-1,1);c.drawImage(portraits[id],-49,-52,98,98);c.restore();return
 }
 if(id===-1){
  path('M-28 25L19 -27Q27 -34 32 -27Q35 -23 30 -18L-18 33Z','#da8250');
  path('M-22 8Q-15 17 -6 21L-20 41Q-43 47 -43 21Z','#9cbabe');
  path('M14 -28L24 -41Q32 -42 43 -29L32 -16Z','#ff725f');c.restore();return
 }
 if(!enemy){
  oval(-17,34,11,7,'#a25a39');oval(17,34,11,7,'#a25a39');
  if(id===0){
   path('M0 -43L13 -20L42 -17L24 5L27 35L0 23L-27 35L-24 5L-42 -17L-13 -20Z','#ffc83d');
   path('M0 -33L9 -13L32 -12L16 0L17 23L0 14L-17 23L-16 0L-32 -12L-9 -13Z','#ffe992',false);
   eyes(0,0);oval(-6,-19,3,5,'white',false)
  }else if(id===1){
   path('M0 37C-76 -7 -28 -55 0 -25C28 -55 76 -7 0 37Z','#f55652');
   path('M-33 -5C-40 -30 -13 -39 0 -19C20 -42 47 -18 28 -2Q0 21 -33 -5','#ff7970',false);
   oval(-22,-23,8,4,milk,false);eyes(4,-3)
  }else if(id===2){
   path('M-30 -30Q-51 -45 -36 -14L-36 17Q-50 47 -25 32L25 32Q53 45 37 17V-14Q51 -45 27 -30Z','#dd905c');
   path('M-30 -24Q0 -30 30 -24Q36 0 30 25Q0 32 -30 25Q-36 0 -30 -24','#ffe0a2',false);
   c.save();c.setLineDash([4,5]);c.strokeStyle='#b36548';c.lineWidth=2;path('M-27 -20H27V20H-27Z');c.restore();
   eyes(0,0)
  }else{
   path('M0 -44L34 -19L39 9L0 39L-39 9L-34 -19Z','#70c6e7');
   path('M0 -43L-14 -14L-38 8L0 35L-9 5L18 -13L33 -18Z','#b6f1ff',false);
   path('M-29 -17L-17 -27L-20 -17L-28 -10Z','white',false);
   eyes(1,1)
  }
 }else{
  const fur=['#aa81b8','#f29552','#6578ac'][id-4];
  oval(-17,33+bob*5,12,8,'#513448');oval(17,33-bob*5,12,8,'#513448');
  path('M-36 21Q-46 15 -38 4L-45 -4L-36 -6Q-33 -30 -12 -30L-14 -40L1 -34L13 -40L12 -30Q37 -25 36 -7L45 2L38 5Q47 15 36 23L42 30L23 28Q-4 42 -26 30L-42 33Z',fur);
  oval(-5,9,29,21,'#ffe3bd',false);
  if(id===4){
   path('M-29 -18Q-25 -45 -4 -43Q17 -43 30 -20Z','#ec5d57');
   oval(2,-43,8,7,milk);path('M-32 -19Q-7 -26 31 -21L34 -10Q0 -14 -33 -8Z',milk)
  }else if(id===5){
   path('M22 18Q38 22 49 9L45 24L52 28Q34 34 22 26Z','#ef4841');
   path('M-36 -17Q0 -22 38 -17L39 -6L-36 -7Z','#824c35');
   for(const a of [-19,9]){oval(a,-16,13,11,'#ffcb64');oval(a,-16,8,7,'#86d8e6');oval(a-2,-18,3,2,'white',false)}
  }else{
   path('M-40 -9Q-41 -46 -3 -46Q38 -47 39 -8Z','#a9b5c8');
   path('M-9 -44V-14H5V-44Z','#e7e9ef');path('M-42 -15H43V-5H-42Z','#c8d2e3');
   for(const a of [-33,31])oval(a,-10,2,2,ink,false)
  }
  eyes(-6,7,true);
  if(attack)oval(-6,17,7,5,'#e55853')
 }
 c.restore()
}


// The field uses cut-paper puppets. All parts are cut once from the game's own
// transparent atlas; there is no per-frame pixel readback or network dependency.
// Coordinates: 512 x 512 for the six defenders, 300 x 300 for the guests.
const fieldPuppets=(()=>{
 const tau=2*Math.PI, sin=Math.sin, cos=Math.cos, max=Math.max,min=Math.min;
 const ink='#421f1d',cache=[],shapes=new Map();
 function curve(d){
  let p=shapes.get(d);if(!p){p=new Path2D(d);shapes.set(d,p)}return p
 }
 function paint(c,d,color,outline=0,stroke=ink){
  const p=curve(d);c.fillStyle=color;c.fill(p);
  if(outline){c.strokeStyle=stroke;c.lineWidth=outline;c.stroke(p)}
 }
 function oval(c,x,y,rx,ry,col,edge=0,line=ink){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=col;c.fill();
  if(edge){c.lineWidth=edge;c.strokeStyle=line;c.stroke()}
 }
 function tile(n){const cv=document.createElement('canvas');cv.width=cv.height=n;return cv}
 function cut(id,img){
  const ally=id<4||id>8,sz=ally?512:300,px=id===8?480:256;
  const n=id>8?id-5:id,w=ally?img.naturalWidth/3:id===5?img.naturalWidth/2:img.naturalWidth;
  const h=ally?img.naturalHeight/2:img.naturalHeight;
  const offset=n===5&&ally?Math.round(w*22/512):0;
  const body=tile(px),b=body.getContext('2d'),parts={sz,body};
  b.imageSmoothingQuality='high';
  b.drawImage(img,ally?n%3*w-offset:0,ally?Math.floor(n/3)*h:0,
              w+(ally&&n===4?-Math.round(w*22/512):offset),h,0,0,px,px);
  b.scale(px/sz,px/sz);if(ally)window.Wardrobe?.defender(b,id);
  // A layer is cut from what remains. This keeps a crossed leg, an album or
  // a fringe in front of the layer behind it, without a second ghost outline.
  function layer(k,d){
   const outline=curve(d);
   if(k){
    const piece=tile(px),p=piece.getContext('2d');
    p.scale(px/sz,px/sz);p.clip(outline);p.drawImage(body,0,0,sz,sz);parts[k]=piece
   }
   b.save();b.clip(outline);b.clearRect(0,0,sz,sz);b.restore()
  }
  switch(id){
   case 0:{
    // Always retain a complete seated pair, even while the heads move.
    layer('kiss','M149 10H259V71L224 73L145 64Z');
    function copy(name,d){
     const cv=tile(px),g=cv.getContext('2d');g.scale(px/sz,px/sz);
     g.clip(curve(d));g.drawImage(body,0,0,sz,sz);parts[name]=cv
    }
    copy('masha','M0 74L154 66L216 78L245 109L258 161L263 183L276 221Q277 247 249 259L190 266L142 280L100 321L0 327Z');
    copy('dima','M247 110L244 81L283 9H512V265L393 260L358 245L322 243Q273 251 263 194L266 163Z');
    copy('arms','M134 363L152 315L179 313Q173 274 210 267L317 239L375 242L397 272L334 288L281 316L307 357L193 369Z');
    break
   }
   case 1:
    layer(null,'M0 146H47V276H0Z');
    layer('hand','M40 190L57 144L114 89L156 130L137 190Q157 211 183 225L213 248L239 278L213 302Q141 278 106 233L97 225L43 219Z');
    layer('face','M99 142L143 60L220 2H442V247L380 255L311 258L279 269L243 249L197 252L184 270L166 235L126 226Z');
    layer('fist','M321 256L405 250L470 299L440 349L385 337L350 301L316 305Z');break;
   case 2:
    layer('slashes','M414 269H512V369L455 357L448 329L416 303Z');
    layer('tail','M4 13H202V147L114 160L82 218L65 246L49 267L2 238Z');
    layer('face','M181 209L269 229L350 164L425 239L431 295L387 317L374 326Q366 365 334 372L282 363L229 346L196 303Z');
    layer('hand','M272 363L343 323L384 317L466 296L471 410L309 404L248 393Z');break;
   case 3:
    layer('snow','M355 270L466 250L471 357L390 379L363 330L355 326Z');
    layer(null,'M340 315Q389 327 384 380L379 399L356 399L347 361L342 352Z');
    layer('hand','M80 285L157 288Q189 251 227 260L298 252L330 260L361 309L339 380L215 379L197 337Q127 382 94 331Z');
    layer('face','M30 0H422V251L292 266L232 263Q178 260 155 223L67 218Z');break;
   case 9:
    layer('flare','M365 20H489V123L403 131L375 96Z');
    layer('hand','M295 263L324 239L377 236L378 348L310 373L279 351L289 295Z');
    layer('fist','M76 315L100 297L168 276L182 243L229 243L234 287L204 324L152 350L104 359L80 341Z');
    layer('face','M20 0H422L403 181L351 214L353 264L247 262L197 242L136 228L50 221Z');break;
   case 10:
    layer('sleep','M426 47H506V185L421 183L400 145Z');
    layer('face','M0 0H415V185L400 211L346 263L313 294L265 289L227 247L174 255L122 246L66 268L13 307L0 287Z');break;
   case 4:
    layer('front','M19 219H95L114 210Q137 202 156 224L135 246L99 304H19Z');
    layer('back','M94 222L177 222L231 268V302H95Z');
    layer('hand','M210 59H300V224L180 207L177 155L196 150L195 129L194 98L199 88L203 78Z');
    layer('fist','M19 140L63 131L87 160L100 155L101 192L88 208L42 212Z');
    layer('face','M20 0H225L190 86L194 130L158 135L146 144L121 145L97 141L48 132Z');break;
   case 5:
    layer('front','M24 223H109L126 226L155 231L147 259L122 277L98 306H24Z');
    layer('back','M117 221L188 223L255 225V301H113Z');
    layer('hand','M32 147L62 159L91 184L103 183L118 207L84 228L17 218Z');
    layer('fist','M178 157L214 155L242 211L211 227L190 205L186 191L165 195Z');
    layer('face','M0 0H240L206 147L158 151L116 172L81 178L45 151Z');break;
   case 7:
    layer('front','M24 246H92L117 236L147 244L126 278L116 308H24Z');
    layer('back','M33 251L142 245L196 240L233 260L224 306H29Z');
    layer('ponytail','M43 154L89 154L101 163L102 168L102 195L89 204L89 235H37Z');
    layer('hand','M97 162L127 154L154 158L153 178L173 171L199 191L198 214L183 226L141 224L105 212L94 185Z');
    layer('face','M0 0H276V152L196 150L158 163L137 160L103 165L45 155Z');break;
   case 8:
    layer('front','M0 207Q36 214 66 205L124 215L143 245L92 309H0Z');
    layer('back','M98 247Q154 253 241 232L300 248V300H89Z');
    layer('hand','M0 9H82L80 96L78 114L84 128L70 157L39 204H0Z');
    layer('fist','M188 166L224 118L285 125L272 158L302 169V242L213 232L190 204Z');
    layer('face','M78 -2H291L264 88L228 109L213 139L184 154L139 150L103 154L84 119Z');break
  }
  return parts
 }
 // Each sprite keeps the old public atlas index, including the two extra cards.
 function draw(c,id,x,y,size,phase,bite,pose){
  const ally=id<4||id>8,img=ally?dimaShade(heroes,'heroes'):portraits[id];
  if(id===-1||id!==6&&!img?.naturalWidth)return false;
  const still=!!pose.still,p=still?0:phase||0;
  const t=still?0:(pose.time??pose.t??0),seed=pose.seed||0;
  const a=still?0:(pose.action??pose.attack??+bite),w=still?0:(pose.wind??pose.windup??0);
  const hit=still?0:pose.hit||0,dead=still?0:pose.dead||0;
  const walk=still?0:(pose.walk??+!!pose.moving),shout=still?0:pose.shout||0;
  const s=still?0:sin(p),q=still?0:sin(p-1.1),f=still?0:sin(t*3.9+seed);
  const blinkTime=(t+.197*seed)%(3.35+.19*(id%4));
  const blink=!still&&(blinkTime>3.1&&blinkTime<3.23||hit>.55||dead>.25);
  c.save();c.translate(x,y);c.scale(size/100,size/100);c.lineJoin=c.lineCap='round';
  if(id===6){
   helmet(c,s,q,walk,w,a,hit,dead,blink);c.restore();return true
  }
  const lookKey=ally?id+'-'+window.Wardrobe?.id:id;const parts=cache[lookKey]??(cache[lookKey]=cut(id,img)),N=parts.sz;
  if(id===7||((id===2||id===9)&&pose.direction<0&&(a>0||pose.kind==='claw'||pose.kind==='punch')))c.scale(-1,1);
  c.translate(ally?-50:id===5?-43:-49,ally?-51:-52);
  c.scale((ally||id===5?100:98)/N,(ally?100:98)/N);
  const stamp=key=>c.drawImage(parts[key],0,0,N,N);
  function pivot(u,v,r,dx=0,dy=0,sx=1,sy=sx){
   c.translate(u+dx,v+dy);c.rotate(r);c.scale(sx,sy);c.translate(-u,-v)
  }
  function part(k,u,v,r,dx=0,dy=0,sx=1,sy=sx){
   c.save();pivot(u,v,r,dx,dy,sx,sy);stamp(k);c.restore()
  }
  function shut(u,v,rx,ry,r,skin='#ffbe8e',eyelash='#361619'){
   c.save();c.translate(u,v);c.rotate(r);
   oval(c,0,0,rx,ry,skin);
   c.beginPath();c.moveTo(-rx,0);c.quadraticCurveTo(0,.98*ry,rx,-.12*ry);
   c.strokeStyle=eyelash;c.lineWidth=max(2.5,rx*.19);c.stroke();c.restore()
  }
  // The toe advances on the return stroke and stays low for the planted half.
  // The two legs have independent pivots so the hips don't skate with the feet.
  function step(k,hx,hy,back,width,lift,roll,dy=0){
   const side=back?-1:1,up=max(0,side*cos(p))*walk;
   const stride=(.52+.48*side*s)*walk,tempo=sin(p*2)*walk;
   part(k,hx,hy,side*roll*stride*(id===7?-1:1),side*width*stride,
        -lift*up+dy*walk,1+.03*tempo,1-.085*up)
  }
  function pulse(x,y,scale,color){
   if(scale<=.01)return;
   c.save();c.translate(x,y);c.scale(scale,scale);
   paint(c,'M0 -16L3 -4L13 0L3 4L0 16L-3 4L-13 0L-3 -4Z',color,1.3,'#fff8de');c.restore()
  }
  switch(id){
   case 0:{
    const k=still?0:(pose.progress??0);
    const smooth=u=>{u=min(1,max(0,u));return u*u*(3-2*u)};
    const squeeze=smooth((k-.09)/.35)*(1-smooth((k-.60)/.4));
    const blush=smooth((k-.26)/.17)*(1-smooth((k-.6)/.22));
    const breathe=still?0:sin(t*2.35+seed);
    const sway=still?0:sin(t*1.63+seed)*.022;
    c.save();pivot(255,468,sway,0,0,1,1+.012*breathe-.018*squeeze);
    stamp('body');
    // Both cheeks lean in; the sweater and sleeves cover the neck joints.
    c.save();pivot(330,247,-.058*squeeze-.008*breathe,-5*squeeze,3*squeeze);
    stamp('dima');
    if(blush>0){
     c.save();c.globalAlpha*=blush;
     oval(c,310,215,23,10,'#ffc397');
     c.strokeStyle='#713227';c.lineWidth=4;c.stroke(curve('M306 207Q292 210 303 214Q290 216 304 220'));
     oval(c,345,212,15,7,'#ef605069');c.restore()
    }
    c.restore();
    c.save();pivot(187,267,.044*squeeze+.009*breathe,3*squeeze,-4*squeeze);
    stamp('masha');
    if(blush>0){
     c.save();c.globalAlpha*=blush;
     oval(c,238,231,20,20,'#ffc195');
     c.strokeStyle='#733225';c.lineWidth=4;c.stroke(curve('M242 220Q257 220 246 227Q260 228 245 234'));
     oval(c,191,230,18,8,'#ef605066');c.restore()
    }
    c.restore();
    part('arms',248,308,-.026*squeeze,0,-4*squeeze+.9*breathe);
    const lift=smooth((k-.32)/.43)*(1-smooth((k-.75)/.25));
    part('kiss',222,45,-sway*3,3*q,-8*lift+3*breathe,1+.36*squeeze+.05*breathe);
    if(lift>.01){pulse(293,40,1.3*lift,'#fff075');pulse(137,53,lift,'#fff4ad')}
    c.restore();break
   }
   case 1:{
    // The chocolate in the atlas was baked into the old wrist layer. Draw
    // this throwing sleeve from two moving joints instead. The live board
    // paints one shared food at the wrist, then continues its world flight.
    const hand=pose.throwHand??{shx:211,shy:266,ex:160,ey:284,hx:124,hy:220,twist:-1.95,open:0};
    const {shx,shy,ex,hx,hy,twist,open}=hand;
    const ey=hand.ey+(hx>298?14*open:0);
    const ease=(pose.progress??0), recovery=still?0:sin(Math.PI*min(1,max(0,(ease-.32)/.4)));
    // Only the hidden shoulder seam receives an extra hair layer. Use a copy
    // of the intact lower curls, silhouetted by the same outline (no flat wedge).
    const hairTile=parts.hairSeam??(parts.hairSeam=(()=>{
     const cv=tile(256),g=cv.getContext('2d');g.scale(256/N,256/N);
     g.clip(curve('M99 243Q98 218 122 210Q136 201 156 203Q179 212 201 230Q220 246 230 265L238 291Q222 309 200 300Q165 285 132 279Q111 273 97 268Q91 255 99 243Z'));
     g.drawImage(heroes,607,298,78,43,91,199,151,110);return cv
    })());
    c.drawImage(hairTile,0,0,N,N);
    paint(c,'M219 252Q276 237 317 249L345 268Q337 294 318 303L232 295Z','#ffb984');
    stamp('body');
    part('fist',321,276,.066*q-.35*w+.42*recovery,2*s+9*w-32*recovery,2*s-17*w+13*recovery,1+.06*w);
    c.save();pivot(264,253,.025*s-.12*w+.11*recovery-.1*hit,3*f+4*recovery,4*q+5*w);
    stamp('face');
    // Keep both original illustrated eyes; the recoil is played through the head and shoulders.
    c.restore();

    const hx0=hx-15*cos(twist),hy0=hy-15*sin(twist);
    const mx=(ex+hx0)*.5,my=(ey+hy0)*.5;
    c.lineCap=c.lineJoin='round';
    c.beginPath();c.moveTo(shx,shy);c.quadraticCurveTo(ex,ey,mx,my);c.quadraticCurveTo(mx+(hx0-mx)*.58,my+(hy0-my)*.69,hx0,hy0);
    for(const [color,width] of [['#452117',48],['#bc704a',42],['#ffd6a2',35]]){
     c.strokeStyle=color;c.lineWidth=width;c.stroke()
    }
    c.beginPath();c.moveTo(shx+4,shy-6);c.quadraticCurveTo(ex+4,ey-6,mx+5,my-5);c.lineTo(hx0+4,hy0-6);
    c.strokeStyle='#ffebc5';c.lineWidth=7;c.stroke();
    function seamHeart(t,d){
     const x=(1-t)*(1-t)*shx+2*t*(1-t)*ex+t*t*hx0, y=(1-t)*(1-t)*shy+2*t*(1-t)*ey+t*t*hy0;
     c.save();c.translate(x,y);c.rotate(d);
     paint(c,'M0 5C-11 -1 -6 -10 0 -4C8 -10 11 0 0 5Z','#b44535',.9,'#984231');c.restore()
    }
    seamHeart(.17,.61);seamHeart(.42,-.19);seamHeart(.72,.35);
    c.save();c.translate(hx0,hy0);c.rotate(twist);
    paint(c,'M-12 -20L6 -16L7 15L-11 20Q-15 17 -16 0Z','#ffe4b9',3.3,'#52261b');
    paint(c,'M-8 -14L-7 14L-2 12L-3 -13Z','#dc9866');
    c.restore();
    c.save();c.translate(hx,hy);c.rotate(twist);
    const fingers=15+11*open;
    c.beginPath();c.moveTo(-17,-8);
    c.quadraticCurveTo(-15,-18,-4,-15);
    c.quadraticCurveTo(2,-18-open*9,8,-14-open*6);
    c.quadraticCurveTo(fingers-2,-14,fingers,-9);
    c.quadraticCurveTo(fingers+2,-2,fingers-4,2);
    c.quadraticCurveTo(fingers-3,14,1,14);
    c.quadraticCurveTo(-12,14,-17,8);c.closePath();
    c.fillStyle='#ffbb90';c.fill();c.strokeStyle='#5e3020';c.lineWidth=3.5;c.stroke();
    c.beginPath();c.moveTo(-5,-13);c.quadraticCurveTo(2,-6,9,-7);
    c.moveTo(fingers-4,2);c.quadraticCurveTo(8+open*4,2,6,6);
    c.strokeStyle='#ac6142';c.lineWidth=2.2;c.stroke();
    c.restore();
    if(ease>.42&&ease<.56)pulse(hx+22,hy-8,1-Math.abs(ease-.48)*13,'#ffde82');
    break
   }
   case 2:{
    const clock=still?-1:(pose.progress??(w>0?.44*w:a>0?.44+.56*(1-a):-1));
    const alt=pose.alternate===1?1:0;
    const K=[
     // time, elbow, paw pivot, paw angle, torso tuck, tail turn.
     [0,279,377,328,427,.40,0,0],
     [.14,264,369,306,354,-.40,6,.05],
     [.33,184,257,156,163,-2.14,17,-.22],
     [.38,181,244,163,158,-2.03,13,-.24],
     [.44,335,405,455,344,-.27,-5,.13],
     [.54,342,409,466,354,-.14,-8,.29],
     [.64,336,402,426,385,.05,-1,.18],
     [.77,320,400,361,413,.42,3,-.08],
     [.90,283,386,329,422,.35,0,-.08],
     [1,279,377,328,427,.40,0,0]
    ];
    let i=1,P=K[0];
    if(clock>=0){
     while(i<K.length-1&&clock>K[i][0])i++;


     P=sampleMotion(K,i-1,clock)
    }
    const [,ex,ey,px0,py0,angle,tuck,tail]=P;
    const px=px0+(alt&&clock>.4&&clock<.8?-14*sin((clock-.4)/.4*Math.PI):0);
    const py=py0+(alt&&clock>.17&&clock<.77?-19*sin((clock-.17)/.6*Math.PI):0);
    const pad=still?0:q*4;
    paint(c,'M40 195Q60 234 109 197L94 241L54 263Z','#6a4b3b');
    part('tail',59,243,.22*q+tail+.09*hit,0,0,1,1+.028*s);
    // Behind the reaching shoulder, fill only the hidden tie-in underneath the fur.
    paint(c,'M158 217Q224 201 276 244L344 306L337 371Q296 393 220 362L143 294Z','#906345');
    paint(c,'M192 204Q227 219 234 258L245 242L244 221L209 200Z','#422521');
    stamp('body');
    // Two joints drive a silhouette-changing sweep. Draw the elbows and wrist
    // above the painted guide mark; never show the still atlas' second claw.
    const sx=245+q*2,sy=354+pad,ax=px-ex,ay=py-ey;
    const C=[sx,sy,ex,ey,px,py],edge=new Path2D(),rim=[[],[]];
    for(let i=0;i<=12;i++){
     const u=i/12,v=1-u,x=v*v*C[0]+2*v*u*C[2]+u*u*C[4],y=v*v*C[1]+2*v*u*C[3]+u*u*C[5];
     const dx=v*(ex-sx)+u*ax,dy=v*(ey-sy)+u*ay,inv=1/max(.01,Math.hypot(dx,dy));
     const r=31-18*u+5*sin(u*Math.PI)+((i%2)?2.4:-.72);
     rim[0].push([x-dy*inv*r,y+dx*inv*r]);rim[1].push([x+dy*inv*r,y-dx*inv*r])
    }
    const contour=rim[0].concat(rim[1].reverse());
    edge.moveTo(...contour[0]);for(const pt of contour.slice(1))edge.lineTo(...pt);edge.closePath();
    const coat=c.createLinearGradient(0,min(sy,py)-28,0,max(sy,py)+28);
    coat.addColorStop(0,'#70503a');coat.addColorStop(.47,'#af875e');coat.addColorStop(1,'#e1ba80');
    c.fillStyle=coat;c.fill(edge);c.strokeStyle='#432821';c.lineWidth=4;c.stroke(edge);
    c.save();c.clip(edge);
    for(let j=0;j<7;j++){
     const u=(j+.2)/7,v=1-u,x=v*v*sx+2*v*u*ex+u*u*px,y=v*v*sy+2*v*u*ey+u*u*py;
     c.save();c.translate(x,y);c.rotate(Math.atan2(v*(ey-sy)+u*ay,v*(ex-sx)+u*ax));
     paint(c,'M-12 -35L5 -33Q0 -13 7 -4L13 28L4 33L-3 15L-6 7Z','#694935');
     c.beginPath();c.moveTo(5,-26);c.quadraticCurveTo(3,-14,11,11);c.strokeStyle='#d2a778';c.lineWidth=2.2;c.stroke();
     c.restore()
    }
    c.restore();
    c.save();c.translate(px,py);c.rotate(angle);
    const flex=clock>.15&&clock<.70,open=clock>.34&&clock<.64;
    c.scale(open?1.13:1,flex?1.22:1);
    paint(c,open?
     'M-19 -15Q-6 -23 10 -16Q17 -26 26 -22Q34 -19 29 -12Q42 -13 41 -4Q41 4 32 5Q42 11 35 17Q31 20 24 16Q30 26 19 29Q13 30 9 23Q-6 28 -19 16Q-24 0 -19 -15Z':
     'M-16 -18Q-1 -24 17 -18Q28 -13 26 -6Q35 1 28 8Q28 19 13 22Q-7 22 -17 13Q-25 -5 -16 -18Z','#cfa776',5,'#4e3025');
    paint(c,'M-13 -18L-6 -18L4 -10L0 -4L-8 -7Z','#694933');
    c.lineWidth=2.8;c.strokeStyle='#684333';c.stroke(curve('M12 -15Q19 -11 16 -5M17 -5Q25 0 20 7M17 7Q21 12 16 17'));
    if(flex&&clock<.413){
     oval(c,5,4,8.5,10,'#956b54',2.2,'#69473d');for(const y of [-10,2,13])oval(c,18,y,4.2,3.8,'#956b54',1.8,'#69473d')
    }
    if(open&&clock>.41){
     for(const j of [-1,0,1]){
      c.save();c.translate(28+(j===0?6:1),j*12);
      paint(c,'M-5 -6Q11 -7 17 4Q10 1 5 4L-4 3Z','#fff2c8',2.8,'#5b3325');c.restore()
     }
    }
    c.restore();
    // Chest and cheek sit in front of the upper arm, not behind a floating rod.
    c.save();pivot(245,311,.025*s-.004*tuck-.07*hit,2*f-.28*tuck,2*q+.31*tuck);
    stamp('face');
    // Preserve the yellow illustrated eyes instead of painting circles over the pupils.
    c.restore();
    if(clock>=.44&&clock<=.63){
     const u=(clock-.44)/.19;
     c.save();c.globalAlpha*=(1-u)*.74;
     part('slashes',453,323,.18*u,31+29*u,2+14*u,1+.14*u);c.restore();
    }
    break
   }
   case 3:{
    const active=pose.kind==='freeze'||w>0;
    const k=still?0:(pose.progress??(w>0?.46*w:a>0?.46+.54*(1-a):-1));
    const pour=(!still&&active&&k>=.29&&k<.94)?min(1,(k-.29)*8,(.94-k)*7):0;
    const grip=still?0:active?pour:0;
    const cup=parts.cup??(parts.cup=(()=>{
     const cv=tile(256),g=cv.getContext('2d');g.scale(256/N,256/N);
     g.clip(curve('M311 378L362 374L401 373L432 378L431 510H312Z'));g.drawImage(parts.body,0,0,N,N);
     return cv
    })());
    const torso=parts.juiceBody??(parts.juiceBody=(()=>{
     const cv=tile(256),g=cv.getContext('2d');g.drawImage(parts.body,0,0,256,256);g.scale(256/N,256/N);
     g.clip(curve('M311 378L362 374L401 373L432 378L431 510H312Z'));g.clearRect(0,0,N,N);return cv
    })());
    const knit=parts.shoulderKnit??(parts.shoulderKnit=(()=>{
     const cv=tile(256),g=cv.getContext('2d');g.scale(256/N,256/N);
     g.clip(curve('M53 300Q80 258 117 254Q147 250 168 270Q174 286 158 305L142 335Q103 365 61 345Z'));
     g.fillStyle='#bc8b66';g.fillRect(48,250,124,109);g.drawImage(heroes,85,768,83,60,48,250,124,109);return cv
    })());
    // Overlapping upper sleeve, not a flapping skin patch. It also masks the
    // antialias fringe exposed when the carton leaves the idle pose.
    c.drawImage(torso,0,0,N,N);
    c.drawImage(knit,0,0,N,N);
    paint(c,'M152 221Q172 217 201 229L248 252L256 271Q211 281 183 263Z','#c68c68',2.5,'#784830');
    c.save();pivot(179,229,.034*s-.09*w+.16*pour,1.5*q,4*s-6*pour);
    stamp('face');
    // Keep the illustrated pupil direction constant as he looks at the cup.
    c.restore();
    const dip=-.15+.30*grip+.018*q;
    const spoutX=143+204*cos(dip)-13*sin(dip),spoutY=311+204*sin(dip)+13*cos(dip);
    const cupTurn=.013*s-.075*pour,cupUp=0;
    const cupX=369+4*pour;
    if(pour>.01){
     c.beginPath();c.moveTo(spoutX,spoutY);
     c.bezierCurveTo(spoutX+18,spoutY+3,cupX+14+5*f,365+19*a,cupX+2*f,402+cupUp);
     for(const [color,width] of [['#bc4a09',20],['#ff9406',16],['#ffd12c',5]]){
      c.strokeStyle=color;c.lineWidth=max(.2,width*(.4+.68*pour));c.stroke()
     }
    }
    c.save();pivot(369,485,cupTurn,0,cupUp,1+.035*pour,1);
    c.drawImage(cup,0,0,N,N);c.restore();
    part('hand',143,311,dip);
    if(pour>.01){
     c.save();c.globalAlpha*=pour;part('snow',411,311,.12*f,4*s+37*pour,5*q-39*pour,1+.25*pour);c.restore();
     pulse(cupX,365,.65*pour,'#8ce9ff');
     for(let j=0;j<3;j++)oval(c,cupX+sin(j*3+t*10)*pour*(16+j*11),374-17*pour-(j+1)*8*pour,5,7,'#ffb131',1.3,'#b76826')
    }
    break
   }
   case 9:{
    const tick=still?-1:(pose.progress??(w>0?.44*w:a>0?.44+.56*(1-a):-1));
    const cock=tick>=0&&tick<.45?sin(Math.PI*min(1,tick/.45)**1.65):0;
    const jab=tick<.34||tick>=.96?0:tick<.46?min(1,(tick-.34)/.12)**2:sin((1-(tick-.46)/.50)*Math.PI*.5)**1.4;
    const reach=7*q+125*jab-50*cock,elbowY=305+18*cock-32*jab,armX=318+reach;
    paint(c,'M118 264Q154 213 226 222L266 240L278 278Q264 319 207 342L130 331Z','#d2926e');
    const stitch=parts.punchShoulder??(parts.punchShoulder=(()=>{
     const cv=tile(256),g=cv.getContext('2d');g.scale(256/N,256/N);
     g.clip(curve('M194 273Q240 239 274 265Q317 286 313 330L283 354Q252 367 217 350L197 319Z'));
     g.drawImage(heroes,729,804,56,55,194,249,121,114);return cv
    })());
    paint(c,'M89 315Q121 281 158 286L205 321L199 339Q167 367 102 358Z','#c18a5d',2.3,'#633728');
    stamp('body');
    c.drawImage(stitch,0,0,N,N);
    c.save();pivot(232,252,.025*s-.12*cock+.12*jab-.083*hit,2*q+18*jab-13*cock,2*f-6*cock);
    stamp('face');
    // Original angry eyes stay visible throughout the windup and contact.
    c.restore();
    if(jab>.04||cock>.05){
     const x0=270,y0=306;
     const sleeve=new Path2D();sleeve.moveTo(x0,y0);
     sleeve.quadraticCurveTo(x0+(armX-x0)*.62,y0+(elbowY-y0)*.22,armX,elbowY);
     c.strokeStyle='#53271b';c.lineWidth=59;c.stroke(sleeve);
     const knitShade=c.createLinearGradient(0,elbowY-24,0,max(elbowY+22,306));
     knitShade.addColorStop(0,'#ffdea8');knitShade.addColorStop(.54,'#ecbc85');knitShade.addColorStop(1,'#b57649');
     c.strokeStyle=knitShade;c.lineWidth=48;c.stroke(sleeve);
     c.save();c.translate((x0+armX)/2,(y0+elbowY)/2);c.rotate(Math.atan2(elbowY-y0,armX-x0));
     const knitSpan=min(64,Math.hypot(armX-x0,elbowY-y0)*.43);
     for(const u of [-knitSpan*.62,0,knitSpan*.58]){if(knitSpan<13)break;c.save();c.translate(u,0);
      paint(c,'M-9 0L0 -16L9 0L0 16Z','#775038');paint(c,'M-3 -5L0 -10L3 -5L0 5Z','#efcca2');c.restore()}
     c.restore()
    }
    part('hand',316,307,.054*s-.52*cock+.81*jab,reach,elbowY-307,1+.19*jab);
    part('fist',121,323,.07*q-.33*cock+.27*jab,3*f-21*jab,-4*s+9*jab);
    part('flare',412,86,.12*q-.13*cock+.22*jab,2*f-12*cock+16*jab,5*s,1+.09*s+.29*cock+.22*jab);
    break
   }
   case 10:{
    const tick=still?-1:(pose.progress??(w>0?.44*w:a>0?.44+.56*(1-a):-1));
    const rouse=tick>0?min(1,tick/.45):0;
    const burst=tick>=.44?max(0,sin(min(1,(tick-.44)/.56)*Math.PI)):0;
    // The blanket and cushion are foreground occluders. Move the child
    // behind them with a shared vertical lift so the face never separates.
    const lift=still?0:-16*rouse-25*burst;
    c.save();c.translate(0,lift);
    paint(c,'M87 220Q115 184 173 173Q227 167 274 194L328 238L324 280L250 299L171 268L86 259Z','#874728');c.restore();
    c.save();pivot(313,288,.009*q-.044*rouse-.086*burst,2*s,-3*s+lift,1+.012*s,1+.018*s);
    stamp('face');
    if(rouse>.2){
     const wide=min(1,max(.03,(rouse-.2)*1.26));
     for(const [xx,yy,rot,ew] of [[277,225,.40,24],[336,252,.57,13]]){
      c.save();c.translate(xx,yy);c.rotate(rot);c.scale(ew/24,.47+.50*wide);
      paint(c,'M-23 4Q-4 -18 21 -3Q18 7 11 11Q-6 14 -23 4Z','#fff2dd',2.8,'#55271d');
      oval(c,4,0,9,10,'#7e492f');oval(c,4,0,5,8,'#4e2d23');oval(c,7,-4,3,3,'#fff8e4');
      c.beginPath();c.moveTo(-25,3);c.quadraticCurveTo(-3,-21,21,-4);c.strokeStyle='#4b241b';c.lineWidth=4;c.stroke();
      c.restore()
     }
     oval(c,298,270,5.5+2*rouse,1.5+6*rouse,'#784333',2.1,'#56281f')
    }
    c.restore();
    part('body',260,447,.008*s-.038*rouse+.052*burst,4*burst,lift+5*burst,1+.07*burst,1-.055*rouse+.13*burst);
    if(rouse<.25){
     c.save();c.globalAlpha*=max(0,.82+.18*s-rouse*4);
     part('sleep',422,149,.06*q,6*f,-10*s,1+.09*q);c.restore()
    }else if(!still)pulse(398,100,.42+.45*rouse,'#fff099')
    break
   }
   case 4:{
    const drive=a,load=w, sway=walk*(1-.82*max(drive,load)), stride=cos(p);
    part('back',142,227,.38*stride*sway,23*stride*sway,-17*max(0,-stride)*sway);
    paint(c,'M101 200L161 201Q179 226 153 240L130 245Q99 246 100 221Z','#5a6270',2.4);
    part('front',134,220,-.44*stride*sway,-26*stride*sway,-13*max(0,stride)*sway);
    const pitch=.057*q*sway-.17*load+.28*drive+.12*hit;
    c.save();pivot(136,216,pitch,8*load-12*drive,-3*sway*Math.abs(stride)-4*drive);
    paint(c,'M72 157Q91 141 111 158L119 178L100 192L72 187Z','#b52d22',3.3);
    paint(c,'M153 156L185 153L189 189L157 191Z','#992b23',3.0);
    part('hand',181,173,.34*q*sway-.41*load+.52*drive-.27*hit,6*load+11*drive,6*load-25*drive);
    stamp('body');
    const punchX=22*load-32*drive, punchY=-12*load-19*drive+10*s*sway;
    if(load+drive>.02){
     c.beginPath();c.moveTo(98,175);c.quadraticCurveTo(87-10*drive,192-8*load,69+punchX,173+punchY);
     c.strokeStyle='#5e251a';c.lineWidth=28;c.stroke();c.strokeStyle='#b63226';c.lineWidth=22;c.stroke();
     c.strokeStyle='#813620';c.lineWidth=4;c.beginPath();c.moveTo(96,169);c.quadraticCurveTo(86,180,69+punchX,168+punchY);c.stroke()
    }
    part('fist',94,168,.32*s*sway+.47*load-.44*drive,punchX,punchY);
    c.save();pivot(132,137,.075*q*sway-.14*load+.17*drive+.12*hit,-11*drive+8*load,-6*drive+4*load);
    stamp('face');if(blink||load>.78){shut(107,83,12,7,.1);shut(144,87,14,7,.2)}
    c.restore();c.restore();break
   }
   case 5:{
    const launch=pose.kind==='bump'?a:0, call=max(shout,pose.kind==='shout'?a:0),punch=pose.kind==='bite'?a:0;
    const effort=max(launch,punch,.72*call), crouch=w*(1-.64*call), sway=walk*(1-.78*effort);
    const st=cos(p);
    part('back',153,242,.5*st*sway,26*st*sway,-19*max(0,-st)*sway);
    paint(c,'M120 217L169 214Q183 253 155 255Q114 257 118 238Z','#372126',2.3);
    part('front',148,241,-.49*st*sway,-24*st*sway,-17*max(0,st)*sway);
    c.save();pivot(151,222,.055*s*sway-.29*crouch+.33*launch+.09*punch,15*crouch-22*launch,6*crouch-6*launch-.5*call,1+.07*call,1-.085*crouch+.07*call);
    paint(c,'M92 180Q126 151 151 140L186 164L174 192L117 207Z','#f3d9cd');
    part('fist',179,176,-.49*s*sway-.62*crouch+.94*launch+.64*call,14*launch+5*call,4*crouch-17*call);
    stamp('body');
    part('hand',103,196,.46*s*sway+.67*crouch-.82*launch-.32*call,11*crouch-24*launch-7*call,-9*crouch-9*launch-17*call,1+.06*call);
    if(launch+crouch+call>.04){
     c.beginPath();c.moveTo(132,168);c.quadraticCurveTo(133-9*launch,154-2*call,120+6*crouch-23*launch-7*call,146+5*crouch-6*launch-9*call);
     c.strokeStyle='#4b2720';c.lineWidth=22;c.stroke();c.strokeStyle='#eca678';c.lineWidth=16;c.stroke()
    }
    c.save();pivot(123,158,.105*s*sway-.26*crouch+.32*launch+.12*punch+.20*hit,9*crouch-25*launch-8*call,6*crouch-7*launch-10*call,1+.035*call,1-.04*crouch+.08*call);
    stamp('face');
    if(blink||crouch>.7||launch>.35){shut(102,90,21,9,-.15);shut(59,99,10,7,-.32)}
    if(call>.06){
     oval(c,84,139,15+call*8,13+call*14,'#54191c',2.1);
     oval(c,88,149+call*6,11+call*4,4+call*4,'#ee735c')
    }
    c.restore();c.restore();break
   }
   case 7:{
    const throwAction=pose.kind==='toss'?a:0,brace=w*(throwAction<.4?1:.4),st=cos(p),sway=walk*(1-.75*max(throwAction,brace));
    part('back',155,245,.45*st*sway,25*st*sway,-13*max(0,-st)*sway);
    paint(c,'M116 222L181 233Q191 260 155 258Q111 264 114 242Z','#422937',1.5);
    part('front',134,246,-.44*st*sway,-21*st*sway,-15*max(0,st)*sway);
    c.save();pivot(142,227,.048*q*sway+.16*brace-.23*throwAction-.10*hit,-9*brace+10*throwAction,6*brace-3*throwAction);
    paint(c,'M81 134Q116 108 161 143L169 182L89 179Z','#773723');
    oval(c,88,158,12,17,'#7c3d24',1.8);
    part('ponytail',94,162,.28*q*sway-.40*brace+.51*throwAction+.28*hit,-3*brace,2*throwAction);
    paint(c,'M89 142L161 135L190 184Q192 216 163 226L101 216Z','#b7bdcd');
    stamp('body');
    c.save();pivot(139,154,.055*s*sway+.15*brace-.15*throwAction-.11*hit,3*throwAction,-4*throwAction);
    stamp('face');if(blink){shut(141,113,18,8,-.4,'#ffb485');shut(200,100,14,8,-.52,'#ffb485')}
    c.restore();
    part('hand',175,203,.08*q*sway+.19*brace-.12*throwAction,-5*brace-6*throwAction,2*q*sway-3*brace,1+.04*brace);
    const swing=max(brace,throwAction);
    if(swing>.02){
     const x=151-28*brace+74*throwAction,y=184-42*brace-28*throwAction,elbowX=187-51*brace+21*throwAction,elbowY=209-44*brace-27*throwAction;
     c.save();c.globalAlpha*=min(1,swing*7);
     c.beginPath();c.moveTo(184,198);c.quadraticCurveTo(elbowX,elbowY,x,y);
     c.strokeStyle='#434a63';c.lineWidth=20;c.stroke();c.strokeStyle='#bac9dc';c.lineWidth=15;c.stroke();
     oval(c,x,y,10,8,'#ffc091',2.2);oval(c,x+3,y-3,3.8,4.7,'#ffdbb0');
     if(brace>.12&&throwAction<.23){
      const theta=-.5+brace*.89;c.save();c.translate(x+5,y-6);c.rotate(theta);
      {c.fillStyle='#bd551b';c.fillRect(-3,-17,6,17);c.fillStyle='#f9b743';c.fillRect(-2,-16,3,14)}
      c.restore()
     }
     c.restore()
    }
    c.restore();break
   }
   case 8:{
    const read=pose.kind==='story'?a:0,guard=pose.shield ? .42 : 0,story=max(read,guard),st=cos(p),sway=walk*(1-.65*story);
    part('back',211,241,.39*st*sway,19*st*sway,-12*max(0,-st)*sway);
    paint(c,'M45 178L227 206L221 251Q173 261 117 253Q54 245 39 223Z','#39202a',1.3);
    part('front',100,232,-.37*st*sway,-21*st*sway,-14*max(0,st)*sway);
    c.beginPath();c.ellipse(158,220,72,37,0,0,tau);c.fillStyle='#56302c';c.fill();
    c.save();pivot(173,243,.048*q*sway-.11*w+.14*story+.13*hit,8*w-7*story,-4*story,1+.045*story,1-.05*w+.06*story);
    paint(c,'M32 167Q78 96 141 104L199 74Q280 92 294 145L293 196Q262 234 165 225Q59 233 35 205Z','#5d271e');
    stamp('body');
    part('hand',63,160,.12*q*sway-.39*w+.48*story-.18*hit,5*w-10*story,5*w-25*story,1+.13*story);
    c.save();pivot(160,139,.065*q*sway-.16*w+.16*story+.12*hit,-5*story,-6*story);
    stamp('face');c.restore();
    c.save();pivot(241,194,.06*s*sway-.26*w+.60*story,-12*story,-37*story,1+.2*story);
    stamp('fist');c.restore();
    if(story>.12){
     const x=202-16*story,y=178-17*story,z=story*12;c.save();c.globalAlpha*=min(1,(story-.12)*8);
     c.beginPath();c.moveTo(x-25-z,y-20);c.quadraticCurveTo(x-13,y-25,x,y-10);
     c.quadraticCurveTo(x+14,y-25,x+25+z,y-20);c.lineTo(x+27+z,y+16);
     c.quadraticCurveTo(x+14,y+16,x,y+21);c.quadraticCurveTo(x-13,y+15,x-27-z,y+16);c.closePath();
     c.fillStyle=pose.story?'#9c60bd':'#f1d2e8';c.fill();c.strokeStyle='#48294f';c.lineWidth=3.5;c.stroke();
     c.beginPath();c.moveTo(x,y-10);c.lineTo(x,y+21);c.strokeStyle='#803d7e';c.lineWidth=2;c.stroke();
     if(!pose.story){
      for(const side of [-1,1])for(let i=0;i<3;i++){c.beginPath();c.moveTo(x+side*6,y-3+i*5);c.lineTo(x+side*(21+z*.7),y-6+i*5);c.stroke()}
     }else{
      c.beginPath();c.moveTo(x+14,y-10);c.lineTo(x+5,y+4);c.lineTo(x+13,y+4);c.lineTo(x+8,y+13);c.strokeStyle='#fff0fb';c.lineWidth=3;c.stroke()
     }
     c.restore()
    }
    c.restore();break
   }
  }
  c.restore();return true
 }
 // Original vector guest. The boots transfer weight; the helmet settles after
 // the face instead of rolling on the exact same frame.
 function helmet(c,s,q,walk,w,a,hit,dead,blink){
  const stroke='#482b30';
  const shuffle=walk*(1-.65*a),lean=.06*q*walk+.115*w-.17*a+.11*hit;
  const front=32-8*a+4*w,arms=8+14*a-9*w,upper=-8*a+5*w;
  function color(x,y,x1,y1,v){
   const g=c.createLinearGradient(x,y,x1,y1);for(let n=0;n<v.length;n++)g.addColorStop(n/(v.length-1),v[n]);return g
  }
  for(const side of [1,-1]){
   const z=s*side,up=max(0,z)*shuffle,knee=side*17+side*7*q*shuffle;
   c.save();c.translate(knee,28-4*up);c.rotate(side*.17*q*shuffle);
   paint(c,'M-9 -16Q-2 -18 7 -16L7 9L-8 9Z','#57636e',2.2,stroke);
   paint(c,'M-8 5Q-13 6 -14 11Q-14 16 -7 17L11 17Q18 12 11 8L5 5Z',color(0,5,0,17,['#7a5361','#372d3e']),3,stroke);
   paint(c,'M-10 13Q-9 14 -5 14H11L10 15H-8Z','#bf9382');c.restore()
  }
  c.save();
  c.translate(2*s+4*w-6*a,1.4*q+4*a);c.translate(0,22);c.rotate(lean);
  c.scale(1+.11*w-.04*hit,1-.09*w+.08*a);c.translate(0,-22);
  paint(c,'M-35 22Q-42 17 -38 4L-44 -4L-36 -6Q-33 -31 -12 -30L-14 -39L1 -33L13 -39L12 -30Q37 -25 36 -7L43 1L38 5Q44 15 35 23L40 30L23 28Q-4 42 -26 30L-40 32Z',
        color(-25,-40,24,32,['#adb6d8','#6578ac','#465787']),3,stroke);
  oval(c,-5,9,29,21,color(-4,-13,-5,30,['#fff0c8','#f0b78c']));
  for(const side of [-1,1]){
   const x=-6+side*15;
   oval(c,x,7,4.2,blink?1.1:6.2,stroke);
   if(!blink)oval(c,x-1,4,1.5,2,'#fff');
   oval(c,-6+side*23,15,5,3.8,'#f68e92')
  }
  c.beginPath();c.moveTo(-27,-2-2*w);c.lineTo(-15,2+2*a);c.moveTo(15,-2-2*w);c.lineTo(3,2+2*a);
  c.strokeStyle=stroke;c.lineWidth=2.8;c.stroke();
  oval(c,-7,18,5+3*a,1.6+4*a+3*dead,stroke);
  if(a>.4)oval(c,-7,20,3.3,1.8,'#fa8479');
  c.save();c.translate(0,-max(0,2.1*s*walk)-4.5*a-11*hit);c.rotate(.049*q+.29*hit-.17*w);
  paint(c,'M-40 -9Q-41 -46 -3 -46Q38 -47 39 -8Z',color(-17,-44,17,-8,['#e8ebee','#a9b5c8','#8191ae']),3,stroke);
  paint(c,'M-9 -44V-14H5V-44Z','#e7e9ef',2.5,stroke);
  paint(c,'M-42 -15H43V-5H-42Z','#c8d2e3',3,stroke);
  oval(c,-33,-10,2,2,stroke);oval(c,31,-10,2,2,stroke);
  c.restore();
  for(const side of [1,-1]){
   const ox=side*front,oy=22+side*2*q;
   const ex=side*(front+arms)-side*6*q*shuffle-(side<0?5*a:0),ey=14+upper-11*w+side*9*s*shuffle+(side===1?8*a:0);
   c.beginPath();c.moveTo(ox,oy);c.quadraticCurveTo(ox+(ex-ox)*.84,oy+(ey-oy)*.45,ex,ey);
   c.strokeStyle=stroke;c.lineWidth=14;c.stroke();c.strokeStyle='#7687b7';c.lineWidth=10;c.stroke();
   oval(c,ex,ey,7.6,6.6,color(ex-3,ey-6,ex+3,ey+7,['#b6bedd','#6475a3']),2.4,stroke);
   if(a>.28&&side===-1){
    oval(c,ex-2,ey-2,3.4,3.4,'#e1c4b8',1.25,stroke)
   }
  }
  c.restore()
 }
 return draw
})();

// Monotone cubic motion: retain velocity across intermediate keys, stop only at reversals.
function sampleMotion(keys,i,time){
 const a=keys[i],b=keys[i+1],dt=b[0]-a[0],u=Math.max(0,Math.min(1,(time-a[0])/dt));
 const velocity=(j,k)=>{
  if(j<=0||j>=keys.length-1)return 0;
  const prev=keys[j-1],now=keys[j],next=keys[j+1];
  const l=(now[k]-prev[k])/(now[0]-prev[0]),r=(next[k]-now[k])/(next[0]-now[0]);
  return l*r>0?2*l*r/(l+r):0
 };
 return a.map((v,k)=>v+(b[k]-v)*u*u*(3-2*u)+dt*u*(1-u)*((1-u)*velocity(i,k)-u*velocity(i+1,k)))
}

