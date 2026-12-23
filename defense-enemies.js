'use strict';
// Defense guest art: one coherent texture per pose. The atlases are the game's
// own drawings remapped through a shared mesh: no per-limb alpha edges, duplicate
// hands, painted-over props or per-frame rasterization. Coordinates are normalized
// to the same grounded footprint as the other game pieces.
window.drawDefenseEnemy=(()=>{
 const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos,abs=Math.abs;
 const P=166,COLS=8,IMAGE=132,PAD=(P-IMAGE)/2;
 const shapes=new Map(),assets=new Map();
 const warm=()=>{for(const id of [4,5,7,8]){
  const img=new Image();
  img.decoding='async';img.src='assets/defense-rivals-'+id+'.webp';assets.set(id,img)
 }};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',warm,{once:true});else warm();
 const clamp=n=>Math.min(1,Math.max(0,+n||0));
 const ease=n=>{const a=clamp(n);return a*a*(3-2*a)};
 const unit=p=>((p%1)+1)%1;
 function path(d){
  let p=shapes.get(d);if(!p){p=new Path2D(d);shapes.set(d,p)}return p
 }
 function shape(c,d,col,ink='#422d3a',line=2){
  const p=path(d);
  c.fillStyle=col;c.fill(p);
  if(line){c.lineWidth=line;c.strokeStyle=ink;c.stroke(p)}
 }
 function ellipse(c,x,y,rx,ry,col,edge=0){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=col;c.fill();
  if(edge){c.lineWidth=edge;c.strokeStyle='#422d3a';c.stroke()}
 }
 function limb(c,x,y,u,v,a,b,wide,ink,color){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,a,b);
  c.lineWidth=wide;c.strokeStyle=ink;c.stroke();
  c.lineWidth=wide-3;c.strokeStyle=color;c.stroke()
 }
 function contacts(p,s){
  const f=unit(p+s*.5),q=clamp((f-.57)/.43);
  return [f<.57?-5+10*f/.57:5-10*ease(q),5*sin(pi*q)**.85]
 }
 function special(p,bite){
  if(Number.isFinite(p.progress)&&p.kind!=='idle')return clamp(p.progress);
  const a=clamp(p.action??p.attack??+bite),wind=clamp(p.wind??p.windup);
  return a>.01?.44+.56*(1-a**.65):wind>.01?.29*wind:-1
 }
 function heavy(c,phase,p,bite){
  const still=!!p.still,walk=still?0:clamp(p.walk),z=still?0:unit(phase/tau);
  const anim=still?-1:special(p,bite),attack=anim<0?0:ease((anim-.28)/.16)*(1-ease((anim-.53)/.47));
  const wind=anim<0?0:ease(anim/.23)*(1-ease((anim-.26)/.18));
  const hit=still?0:clamp(p.hit),fall=still?0:ease(p.dead),bounce=walk*(1-cos(4*pi*z-.6));
  const torsoX=4.2*wind-5.8*attack+4.4*hit+4*fall,torsoY=.92*bounce+4.4*wind+2.3*attack+3*fall;
  const limbInk='#414052',suit='#63749d',hand='#9198b1';
  function leg(side){
   const [stride,lift]=contacts(z,(side+1)/2);
   const x=side*16+stride*walk,y=32-lift*walk;
   limb(c,side*16+torsoX*.45,20,x+side*2,28,x,y,13,'#392b37','#526281');
   c.save();c.translate(x,y);c.rotate(-.08*lift+.06*side*fall);
   shape(c,'M-7 -5Q-13 -2 -13 5Q-13 9 -7 10L8 10Q12 10 15 6Q15 1 7 -3Z','#594151');
   shape(c,'M-12 5Q-8 9 -4 8H12Q12 11 8 11H-8Z','#926f73','#523145',1.2);
   c.restore()
  }
  leg(1);leg(-1);
  function arm(side){
   const roll=walk*sin(2*pi*z+side*.35)*side;
   const ex=torsoX+side*(36+2.1*roll+(side<0?13*attack:0));
   const ey=torsoY+21-4*roll-9*attack-7*wind;
   limb(c,torsoX+side*27,torsoY+10,torsoX+side*(33+5*attack),torsoY+23-4*wind,ex,ey,17,limbInk,suit);
   ellipse(c,ex,ey,8.2,6.8,hand,2);
   ellipse(c,ex-1.6*side,ey-1.6,2.4,1.3,'#d0d6df');
   const seam=path('M-3 -1.5Q-1.5 .25 -2.25 2.8 M1 -2.5Q3 0 2 2.7');
   c.save();c.translate(ex,ey);c.strokeStyle='#606981';c.lineWidth=1.1;c.stroke(seam);c.restore()
  }
  arm(1);
  c.save();
  c.translate(torsoX,torsoY);
  shape(c,'M-28 1Q-33 9 -33 17L-34 25Q-31 31 -20 31H24Q34 28 33 20L30 3L13 -3H-14Z','#7288ad');
  shape(c,'M-32 19Q-20 27 -3 25Q16 25 32 19V26Q25 32 15 32H-25Q-32 31 -32 28Z','#475b85',limbInk,1.6);
  shape(c,'M-17 20L-12 25H13L18 20','#93a2bb',limbInk,1.7);
  armInBadge(c);
  c.restore();
  const turn=-.068*sin(tau*z)*walk+.09*wind-.10*attack+.12*hit;
  c.save();c.translate(torsoX*.79,torsoY-2.6*attack-4.1*hit);c.rotate(turn);
  shape(c,'M-34 -4Q-33 -31 -4 -36Q26 -36 32 -12L36 5Q34 21 21 23Q-5 28 -23 20Q-34 15 -34 -4Z','#fde4bc');
  shape(c,'M-30 4Q-23 23 0 23Q25 21 33 7L31 16Q20 28 -4 25Q-26 27 -33 11Z','#df9f86','#794f55',0);
  ellipse(c,-27,6,6.5,4.2,'#de9d9c');ellipse(c,18,6,5.1,3.8,'#de9d9c');
  for(const a of [-14,9]){
   ellipse(c,a-3,-.4,4.1,hit>.62?1.3:5.7,'#332e40');
   if(hit<.63)ellipse(c,a-4,-2.8,1.4,1.65,'#fff5df');
   c.beginPath();c.moveTo(a-9,-8-2.2*wind);c.lineTo(a+4,-5+2.4*attack);
   c.strokeStyle='#4b3546';c.lineWidth=2.7;c.stroke()
  }
  ellipse(c,-7,11,5.8+1.7*attack,1.7+4.3*attack,'#633f4d');
  if(attack>.33)ellipse(c,-7,13,3.5,1.4,'#e7a3a3');
  // Helmet lead/follow-through happens over the face, so it remains on the
  // skull even at maximum recoil.
  c.save();c.translate(-1,-1.7*hit+1.55*attack);c.rotate(.073*hit-.038*wind);
  shape(c,'M-38 -13Q-40 -41 -13 -47Q4 -52 23 -43Q39 -37 39 -15Z','#aabbd2');
  shape(c,'M-38 -14Q-31 -28 -20 -30Q7 -42 37 -23L40 -14Z','#778fae','#524963',0);
  shape(c,'M-13 -47L-5 -49L4 -48L7 -17L-8 -17Z','#d4e4ee','#6780a9',1.2);
  shape(c,'M-39 -19Q-7 -24 39 -20L42 -12Q6 -8 -40 -11Z','#d3e2ef','#4e4359',2.4);
  ellipse(c,-32,-15,2.1,1.8,'#655979');ellipse(c,34,-16,2.1,1.8,'#655979');
  shape(c,'M-25 -37Q-17 -43 -12 -38L-12 -35Q-18 -35 -23 -32Z','#ecf5f6','#5b6280',0);
  c.restore();c.restore();
  arm(-1)
 }
 function armInBadge(c){
  shape(c,'M-5 18L0 14L6 18L4 24H-3Z','#b69266','#554254',1.4);
  ellipse(c,.5,19,1.2,1.6,'#ffe0ab')
 }
 function frame(id,phase,pose,bite){
  const extra=id===8?21:0;
  if(pose.still)return 0;
  if(pose.dead>.01)return 72+extra+Math.round(8*clamp(pose.dead));
  if(pose.hit>.23)return 63+extra+Math.round(8*(1-clamp(pose.hit)));
  const p=special(pose,bite);
  if(p>=0&&pose.kind!=='idle'){
   if(pose.kind==='bite')return 46+extra+Math.round(16*p);
   return 25+(id===8&&pose.kind==='story'&&pose.story?21:0)+Math.round(20*p)
  }
  if(pose.walk>.01)return 1+(Math.floor(24*unit(phase/tau)+.5)%24);
  return 0
 }
 return function drawDefenseEnemy(c,id,x,y,size,phase=0,bite=false,pose=null){
  if(id<4||id>8||!pose)return false;
  const img=assets.get(id);
  if(id!==6&&!img?.naturalWidth)return false;
  c.save();c.translate(x,y);
  c.scale(size/100,size/100);c.lineJoin=c.lineCap='round';
  if(id===6)heavy(c,phase,pose,bite);
  else{
   const i=frame(id,phase,pose,bite),sourceX=(i%COLS)*P,sourceY=Math.floor(i/COLS)*P;
   const h=id===8?97:94,w=id===5?104:96;
   if(id===7)c.scale(-1,1);
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   c.drawImage(img,sourceX,sourceY,P,P,-w*.5-w*PAD/IMAGE,42-h-h*PAD/IMAGE,w*P/IMAGE,h*P/IMAGE);
   if(pose.slip){
    c.save();c.translate(4,-36);c.rotate(-.29);
    c.beginPath();c.roundRect(-20,-8,44,21,7);c.clip();
    c.rotate(.29);c.translate(-4,36);
    c.drawImage(img,sourceX,sourceY,P,P,-w*.5-w*PAD/IMAGE,42-h-h*PAD/IMAGE+pose.slip*5,w*P/IMAGE,h*P/IMAGE);c.restore()
   }
  }
  c.restore();return true
 }
})();


const egorSheet=new Image();
egorSheet.src='assets/egor-pair.png';
function drawEgorPair(c,p,t,phase,pose,sx,sy){
 if(!egorSheet.naturalWidth)return;
 const u=p.swing||0,back=(p.recover||0)-t;
 const strike=u>.79||back>.31, lift=!strike&&(u>.18||back>.13);
 const step=pose.walk*Math.sin(phase*1.35);
 // The ground anchor follows the carrier's shoes, not the combined silhouette.
 const [x,y,w,h,foot]=strike?[610,630,644,624,453]:
  lift?[0,628,590,626,324]:step<0?[630,0,624,624,311]:[0,0,600,624,304];
 const height=p.row?133:Math.min(133,64/sy+31);
 const scale=height/624;
 const swing=lift?Math.max(0,(u-.62)/.17):0;
 const bounce=pose.still?0:Math.abs(step)*3;
 const offset=strike?Math.max(-18,Math.min(14,330*scale-(p.reach??.59)*100/sx)):0;
 c.save();
 c.translate(offset,36-bounce);
 c.rotate(strike?0:lift?.055-.25*swing:step*.044);
 c.drawImage(egorSheet,x,y,w,h,-foot*scale,-(h-8)*scale,w*scale,h*scale);
 c.restore()
}
