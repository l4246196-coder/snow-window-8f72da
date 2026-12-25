'use strict';
// A single set of instance buffers for all the little parts of the winter town.
function makeTown(canvas){
 const T=THREE;
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.08,106);
 const pi=Math.PI,sin=Math.sin,cos=Math.cos,clamp=x=>Math.max(0,Math.min(x,1));
 const smooth=x=>clamp(x)**2*(3-2*clamp(x));
 const mix=(a,b,t)=>a+(b-a)*t;
 scene.background=new T.Color(0xffc7ba);scene.fog=new T.FogExp2(0xf7ced0,.025);
 scene.add(new T.HemisphereLight(0xfffaff,0xafa1d0,1.93));
 const sun=new T.DirectionalLight(0xffead1,2.1);sun.position.set(-5,9,4);scene.add(sun);
 const rim=new T.DirectionalLight(0xffcaa0,1.3);rim.position.set(1,2,-7);scene.add(rim);
 const sky=new T.Mesh(new T.SphereGeometry(88,28,16),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,vertexShader:'varying float h;void main(){h=position.y/88.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying float h;void main(){gl_FragColor=vec4(mix(vec3(1.,.79,.74),vec3(.32,.43,.75),smoothstep(.0,.52,h)),1.);}'
 }));scene.add(sky);
 const geo={box:new T.BoxGeometry(),ball:new T.SphereGeometry(.5,14,10),bead:new T.SphereGeometry(.5,7,5),cone:new T.ConeGeometry(.5,1,10),tube:new T.CylinderGeometry(.5,.5,1,12),lit:new T.BoxGeometry(),lamp:new T.SphereGeometry(.5,8,6)};
 const starShape=new T.Shape();
 for(let n=0;n<10;n++){
  const radius=n%2?.084:.212,a=n*pi/5;
  starShape[n?'lineTo':'moveTo'](radius*sin(a),radius*cos(a))
 }
 starShape.closePath();geo.emblem=new T.ExtrudeGeometry(starShape,{depth:.07,bevelEnabled:false});
 const mat=new T.MeshLambertMaterial(),bright=new T.MeshBasicMaterial();
 function group(parent,x=0,y=0,z=0){const node=new T.Object3D();node.position.set(x,y,z);parent.add(node);return node}
 const base=new T.Group(),moving=new T.Group();
 function part(parent,kind,color,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0){
  const node=group(parent,x,y,z);node.scale.set(w,h,d);node.rotation.set(rx,ry,rz);
  node.userData={kind,color};return node
 }
 const box=(p,...v)=>part(p,'box',...v),ball=(p,...v)=>part(p,'ball',...v),dot=(p,...v)=>part(p,'bead',...v);
 function batch(root,fixed){
  const buckets={};
  root.traverse(n=>{if(n.userData.kind)(buckets[n.userData.kind]??=[]).push(n)});
  const meshes=Object.entries(buckets).map(([k,list])=>{
   const mesh=new T.InstancedMesh(geo[k],['lit','lamp'].includes(k)?bright:mat,list.length);
   mesh.frustumCulled=false;scene.add(mesh);
   if(!fixed)mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   list.forEach((v,i)=>mesh.setColorAt(i,new T.Color(v.userData.color)));
   return {mesh,list}
  });
  return {update(){
   root.updateMatrixWorld(true);
   for(const {mesh,list} of meshes){list.forEach((n,i)=>mesh.setMatrixAt(i,n.matrixWorld));mesh.instanceMatrix.needsUpdate=true}
  },move(z){for(const {mesh} of meshes)mesh.position.z=z}}
 }
 const red=0xd9333b,cream=0xffe6bf,dark=0x20243a,white=0xf5f9ff,ice=0xb3cce4,gold=0xffb13b;
 const colors=[0xb77767,0x6889a0,0x92768c,0xcc955f,0x7d969c,0xb4584f];
 function pine(p,x,z,h){
  part(p,'tube',0x604235,x,.45,z,.34,.9,.34);
  for(let i=0;i<3;i++){
   const w=h*(.55-.105*i),y=h*(.36+i*.19);
   part(p,'cone',0x215863,x,y,z,w,h*.48,w);
   part(p,'cone',white,x,y+.14*h,z,w*.89,h*.38,w*.89)
  }
 }
 // The street repeats every 72 metres, beyond the fog.
 box(base,0xc3d7ef,0,-.17,-32,45,.28,230);
 box(base,0x89a6c4,0,-.08,-32,8.35,.15,230);
 for(let i=-12;i<26;i++){
  const z=36-i*4;
  for(const s of [-1,1]){
   box(base,white,s*1.28,.001,z,.095,.012,1.8);
   box(base,white,s*4.15,.095,z,.38,.27,4);
   box(base,0xaabfd9,s*3.82,.002,z,.13,.01,4);
   if(i%2===0){
    const x=s*5.25;
    part(base,'tube',0x364866,x,1.95,z,.115,3.9,.115);
    box(base,dark,x,3.92,z,.62,.14,.62);
    part(base,'lit',0xffda85,x,4.24,z,.42,.55,.42);part(base,'cone',dark,x,4.7,z,.98,.46,.98);
    part(base,'cone',white,x,4.8,z,.85,.39,.85);
    for(let k=0;k<8;k++)part(base,'lamp',k%3?0xffeb9c:0xff6558,x,3.8-.48*sin(pi*k/8),z-k,.115);
    if(i%6!==0)pine(base,s*6.95,z+2,3.6+(i+12)%3);
    dot(base,white,s*5.6,.18,z+1,2,.8,2.5);
   }
  }
 }
 for(let i=-4;i<10;i++)for(const s of [-1,1]){
  const z=18-i*12,j=i+5+(s===1?2:0),x=11.2*s,ht=7.6+2.25*(j%3);
  box(base,colors[j%6],x,ht/2,z,5,ht,11.75);
  box(base,white,x,ht,z,5.55,.47,12);
  box(base,0x505675,x,1.05,z,5.1,2.15,11.7);
  for(let f=0;f<3+j%3;f++)for(let n=0;n<5;n++){
   const y=1.28+2.22*f,zz=z+4.5-2.25*n;
   const glow=(n*5+f*7+j)%4<2;
   part(base,glow?'lit':'box',glow?0xffd183:0x49577b,s*8.64,y,zz,.17,1.29,1.24);
   box(base,white,s*8.48,y-.66,zz,.32,.13,1.54);
   box(base,0x725877,s*8.49,y,zz,.1,1.29,.08)
  }
  if(j%2){
   box(base,red,s*8.05,2.6,z,1.5,.23,5,.0,0,s*.18);
   box(base,white,s*8.05,2.73,z,1.5,.1,5,0,0,s*.18)
  }
 }
 for(let i=-1;i<=4;i++)for(let k=-13;k<=13;k++){
  let y=6.9-.94*cos(k*.115);
  part(base,'lamp',k%4?0xffedac:0xfa6462,k*.66,y,-24*i-9,.14);
  box(base,dark,k*.66,y+.13,-24*i-9,.7,.045,.045,0,0,.17*sin(k*.115))
 }
 const street=batch(base,true);street.update();
 function person(index){
  const girl=index===0,root=group(moving),body=group(root),head=group(body,0,1.67,0);
  const coat=girl?0x171928:[0x863b43,0x33465a,0x494654,0x426658,0x8c653f,0x35405d][index%6];
  const skin=0xffc19b,hair=girl?0x897053:[0x673b2a,0x49271e,0x79432b][index%3],fur=0xc28b5b;
  ball(root,0x607a9c,0,.012,0,1.08,.025,.66);
  const arms=[],legs=[];
  for(const s of [-1,1]){
   const hip=group(body,.155*s,.78,0),knee=group(hip,0,-.335,0);
   ball(hip,dark,0,-.15,0,.265,.5,.28);ball(knee,dark,0,-.15,0,.235,.45,.245);
   ball(knee,girl?0x643a2a:0x24243a,0,-.303,.066,.3,.25,.46);
   if(girl)part(knee,'tube',cream,0,-.208,0,.282,.076,.29);
   legs.push({hip,knee,s});
   const shoulder=group(body,s*.323,1.257,0),elbow=group(shoulder,0,-.29,0);
   ball(shoulder,coat,s*.034,-.14,0,.258,.46,.274);
   ball(elbow,coat,0,-.118,0,.235,.374,.25);
   ball(elbow,girl?0xd49972:0x2d2330,0,-.265,.03,.221,.245,.24);
   arms.push({shoulder,elbow,s})
  }
  for(let k=0;k<4;k++)ball(body,coat,0,.78+k*.146,0,.86-k*.035,.362,.61);
  box(body,0x908592,0,1.035,.307,.027,.6,.026);
  ball(body,girl?0x242331:red,0,1.32,-.12,.94,.4,.7);
  if(!girl)ball(body,red,0,1.325,.12,.8,.21,.53);
  ball(head,skin,0,.076,0,.904,.912,.88);
  const mouth=ball(head,0x873635,0,-.098,.413,.122,.034,.033);
  ball(head,0xf4a481,0,-.018,.441,.08,.063,.078);
  for(const s of [-1,1]){
   const x=s*.175;
   ball(head,0xfffcdd,x,.08,.408,.144,.171,.067);
  ball(head,girl?0x658698:0x4e5e69,x,.08,.443,.113,.148,.048);
   dot(head,0x2d1b20,x,.081,.467,.076,.107,.033);
   dot(head,white,x-.021,.118,.487,.032);
   ball(head,0x613326,x,.21,.409,.17,.036,.03,0,0,s*.12);
   ball(head,0xf08c7e,s*.278,-.023,.334,.114,.05,.06);
  }
  ball(head,hair,0,.11,-.16,1.04,1.06,.96);
  const locks=girl?group(head,0,0,0):null;
  for(let k=-3;k<=3;k++){
   let l=.71+(index%3)*.145;
   const x=k*.146;
   if(girl){
    const z=-.43+.28*Math.abs(x),end=-.68+.037*cos(k*2);
    ball(locks,k%2?0xa48964:0x987858,x,-.21,z,.245,.96,.32);
    ball(locks,k%2?0xc7a370:0xb49369,x,end+.08,z-.032,.217,.43,.26,.23,0,.13*sin(k));
    ball(locks,0xd1ad79,x+.035*sin(k),end-.063,z-.063,.16,.19,.19,-.3,0,-.24*sin(k));
    continue
   }
   ball(head,hair,x,-l*.28,-.38+Math.abs(x)*.25,.25,l+.38,.44,0,0,.09*k)
  }
  for(const s of [-1,1]){
   ball(head,hair,s*.245,.391,.284,.56,.2,.25,0,0,-s*.51);
   if(girl){
    ball(head,hair,s*.405,-.07,.14,.18,.79,.34,0,0,s*.05);
    ball(head,0xb8996c,s*.414,-.412,.18,.162,.42,.25,.12,0,-s*.2)
   }else for(let j=0;j<4;j++)ball(head,hair,s*(.415+.052*cos(j*2)),.22-j*.194,.11,.21,.41,.42,.1,0,s*.32*sin(j*2));
  }
  if(girl){
   ball(head,fur,0,.47,-.145,1.272,.86,1.13);
   for(const s of [-1,1]){
    ball(head,fur,s*.48,.809,-.012,.392,.397,.32);
    ball(head,0x985938,s*.48,.81,.129,.234,.24,.085);
    ball(head,fur,s*.512,.067,.071,.249,.72,.69);
    ball(head,fur,s*.347,-.393,.326,.22,.69,.19,0,0,s*-.13)
   }
   for(let i=0;i<22;i++){
    let a=i*2*pi/22;
    dot(head,i%3?0xe5b786:0xd9a674,.523*cos(a),.101+.426*sin(a),.328,.192,.157,.216)
   }
   for(let k=0;k<64;k++){
    const a=2.4*k,v=(k+.5)/64,d=Math.sqrt(1-v*v);
    dot(head,k%2?0xd49d69:0xc38d5e,.59*d*cos(a),.47+.393*v,-.145+.52*d*sin(a),.116)
   }
  }else if(index%3===0){
   for(const s of [-1,1])part(head,'tube',0x473b3c,s*.179,.086,.454,.235,.019,.235,pi/2);
   box(head,dark,0,.094,.47,.16,.031,.042)
  }else if(index%3===1){
   ball(head,red,0,.49,-.099,1.15,.41,1.1,0,0,-.16);
   dot(head,gold,.17,.49,.438,.098)
  }
  if(!girl&&index%2===1){
   const pole=group(body,.62,1.05,-.27);pole.rotation.z=-.12;
   part(pole,'tube',0x734537,0,.64,0,.05,2.13,.05);
   box(pole,red,.49,1.35,0,1,.61,.056);
   part(pole,"emblem",gold,.45,1.36,-.036,1)
  }
  root.scale.setScalar(girl?1:.92+index%4*.04);
  return {root,head,mouth,body,legs,arms,locks}
 }
 const people=Array.from({length:8},(_,i)=>person(i));
 function pose(p,t,run,air,duck,talk){
  const stride=sin(t),bounce=Math.abs(stride);
  if(p.locks){
   p.locks.rotation.x=run*(.12+.05*bounce)+.08*air-.32*duck;
   p.locks.rotation.z=.058*run*sin(t-.6)
  }
  p.body.position.y=run*.054*bounce+air-.145*duck;
  p.body.rotation.x=.105*run+.99*duck;
  p.body.rotation.z=.046*run*stride;
  p.body.position.z=-duck*.68;
  p.head.rotation.x=sin(t*2)*.038*run-.09-.12*talk;
  p.mouth.scale.y=.035+talk*(.085+.041*sin(t*4));
  for(const {hip,knee,s} of p.legs){
   hip.rotation.x=s*stride*.76*run*(1-duck)-.29*run-duck*1.35-air*(s>0?.52:.16);
   knee.rotation.x=.13+Math.max(0,-s*cos(t))*1.12*run*(1-duck)+.56*air+.98*duck
  }
  for(const {shoulder,elbow,s} of p.arms){
   shoulder.rotation.x=-s*stride*.82*run+.24*run-.78*talk;
   shoulder.rotation.z=s*(.11+.58*talk+.25*air);
   elbow.rotation.x=-.14-.96*run-1.42*talk
  }
 }


 function prop(type){
  const n=group(moving);
  if(type==='car'){
   box(n,0x2362a6,0,.61,0,1.9,.85,3.55);
   box(n,0x273b63,0,1.28,-.18,1.68,.78,2.1);
   box(n,white,0,1.71,-.18,1.79,.16,2.18);
   box(n,white,0,1.04,1.34,1.9,.1,.84);
   box(n,dark,0,.36,1.81,1.96,.21,.17);
   box(n,cream,0,.635,1.8,.72,.23,.06);
   for(const a of [-1,1]){
    part(n,'lit',0xff4732,a*.69,.82,1.8,.39,.2,.08);
    for(const z of [-1.12,1.12])part(n,'tube',dark,a*.87,.35,z,.7,.25,.7,0,0,pi/2)
   }
  }else if(type==='van'){
   // Compact two-tone snow service van, bright front lamps face Masha.
   box(n,0x21768e,0,.70,0,1.96,.81,3.55);
   box(n,0x68bbcf,0,1.32,-.27,1.80,.70,2.52);
   box(n,0x314e67,0,1.46,1.02,1.53,.39,.09);
   box(n,white,0,1.72,-.27,1.89,.12,2.65);
   part(n,'lit',0xf3b036,0,1.91,.37,.31,.22,.33);
   box(n,dark,0,.37,1.78,1.98,.17,.16);
   for(const a of [-1,1]){
    part(n,'lamp',0xffe6a3,a*.67,.83,1.79,.30,.23,.12);
    for(const z of [-1.12,1.12])part(n,'tube',dark,a*.87,.35,z,.7,.25,.7,0,0,pi/2)
   }
  }else if(type==='star'){
   for(let j=0;j<5;j++){
    const a=pi*2*j/5;
    part(n,'cone',gold,.205*sin(a),1.04+.205*cos(a),0,.38,.45,.29,0,0,-a)
   }
   part(n,'lamp',0xffee77,0,1.04,0,.51,.5,.32)
  }else{
   const high=type==='duck',h=high?1.98:.59;
   for(const s of [-1,1]){
    box(n,dark,s*.98,h/2,0,.15,h,.2);
    part(n,'lamp',0xffc93c,s*.98,h+.36,0,.18)
   }
   box(n,red,0,h,0,2.33,.5,.24);
   for(let j=-2;j<=2;j++)box(n,white,j*.43,h,.13,.21,.53,.025,0,0,.42);
   box(n,white,0,h+.279,0,2.39,.081,.32);
   // Direction arrows in a blue medallion
   part(n,'tube',0x245592,0,h,.17,.71,.13,.71,pi/2);
   const v=high?-1:1;
   box(n,white,0,h,.25,.072,.44,.04);
   for(const s of [-1,1])box(n,white,.095*s,h+.116*v,.25,.075,.29,.04,0,0,s*v*.73)
  }
  return n
 }
 const stock={car:[],duck:[],jump:[],star:[],van:[]};
 for(const k in stock)for(let i=0;i<(k==='star'?18:k==='van'?3:10);i++)stock[k].push(prop(k));
 const finish=group(moving);
 for(const a of [-1,1])box(finish,red,a*3.93,2.7,0,.19,5.4,.19);
 for(let i=0;i<16;i++)for(let j=0;j<2;j++)box(finish,(i+j)%2?dark:white,i*.5-3.75,4.7+j*.5,0,.5,.5,.22);
 const target=group(moving),snowShot=group(moving);
 for(let i=0;i<8;i++){
  const a=i*pi/4;
  part(target,'lit',0x973654,.86*sin(a),.024,.86*cos(a),.47,.038,.105,0,a);
 }
 for(const side of [-1,1])part(target,'lit',0xfff0cc,0,.030,0,.78,.038,.14,0,side*pi/4);
 ball(snowShot,0xb7d2ef,0,0,0,.41);ball(snowShot,white,-.045,.055,-.035,.33);
 const movingSet=batch(moving,false);
 const snowGeo=new T.BufferGeometry(),pts=new Float32Array(1050*3);
 for(let i=0;i<pts.length;i+=3){pts[i]=Math.random()*34-17;pts[i+1]=Math.random()*16;pts[i+2]=Math.random()*56-41}
 snowGeo.setAttribute('position',new T.BufferAttribute(pts,3));
 const snow=new T.Points(snowGeo,new T.PointsMaterial({color:white,size:.061,transparent:true,opacity:.87,depthWrite:false}));scene.add(snow);
 let oldW=0,oldH=0;
 function draw(t,r,items,goal){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  if(oldW!==w||oldH!==h){
   oldW=w;oldH=h;renderer.setPixelRatio(Math.min(1.6,window.devicePixelRatio,Math.sqrt(1610000/(w*h))));
   renderer.setSize(w,h,false);camera.aspect=w/h;
   camera.fov=w<h?65:50;camera.updateProjectionMatrix()
  }
  const compact=w<h,run=t>=r.start,turn=smooth((t-16.5)/2.05),approach=smooth((t-2)/8.8);
  const girl=people[0],distance=r.distance;
  street.move((distance+36)%72-36);
  scene.fog.density=.025/(1+Math.min(1,distance/1600)*.95);
  girl.root.position.set(r.x,0,-6.8*(1-approach));
  girl.root.rotation.y=pi*turn;
  const walking=sin(approach*pi);
  pose(girl,run?distance*1.72:approach*29,run?1:walking,r.y,r.duck,t>=13&&t<14.56?1:0);
  girl.head.rotation.y=run?0:sin(t*2)*.09;
  const caught=r.caught||0,stop=smooth(caught/1.2),hurt=r.hurt||0;
  if(run){
   const peek=Math.max(0,sin((t-r.start)*.74))**16*(1-r.duck)*(1-stop);
   girl.head.rotation.y=1.22*peek;girl.body.rotation.y=.53*peek;
   girl.body.rotation.z+=hurt*(r.crash==='j'?.51:-.24);
   girl.body.rotation.x+=hurt*(r.crash==='c'?-.82:r.crash==='d'?.79:.46);
   girl.body.position.y-=hurt*.2;
   if(caught){
    pose(girl,t*5,1-stop,0,0,caught>2.6?1:0);
    girl.root.rotation.y=pi-.85*smooth((caught-.42)/1.12);
    girl.body.rotation.z+=.64*hurt;girl.body.position.y-=.39*hurt;
    girl.head.rotation.y=-.32*stop;girl.head.rotation.x+=.21*stop
   }
  }
  const talking=!run&&r.speaker;
  const replyTime=r.replyTime||0;
  for(let i=1;i<people.length;i++){
   const p=people[i],col=[0,-1,0,1,-1.5,-.5,.5,1.5][i];
   const row=i<=3?0:1,swivel=t>=17.4?1:smooth((replyTime-3.15-.018*i)/.32);
   p.root.rotation.y=pi*swivel;
   p.root.position.set(col*1.44+(run?.28*sin(t*3+i):0),0,3.2+row*1.35+(run?sin(t*2+i)*.15:0));
   p.head.rotation.y=-col*.15+.12*sin(t+i);
   pose(p,run?distance*1.62+i:t+(talking?replyTime*3:0)+i,run?1:0,0,0,talking===i?1:0);
   if(talking===i){p.body.position.y+=.14;p.head.rotation.y=0;}
  }
  const cam=camera.position,wide=compact?1.33:1;
  let aim=new T.Vector3(),heroZ=girl.root.position.z;
  if(t<6){
   let a=smooth(t/6);cam.set(mix(3.9,4.3,a),mix(3.7,2.4,a),mix(-12,1.9,a));aim.set(0,1.15,heroZ*.48)
  }else if(t<11.2){
   const f=smooth((t-6)/5.2);
   cam.set(mix(4.3,4.65,f),mix(2.4,1.7,f),mix(1.9,1.3,f));aim.set(0,1.22,mix(heroZ*.48,1.35,f))
  }else if(t<14.66||(t<17.4&&!talking&&replyTime<3.15)){
   cam.set(1.25-.14*(t-11.2),2.02,3.04-(t-11.2)*.12);aim.set(0,1.81,0)
  }else if(t<17.4){
   cam.set(.55,1.75,-.75);aim.set(0,1.64,3.65);
   const focus=talking?([0,-1,0,1][talking]*1.44):0;
   cam.x=focus+.35;aim.x=focus;
   if(talking){cam.z=.18;aim.y=1.48;}
  }else if(t<19.7){
   const k=smooth((t-17.4)/2.3),angle=mix(1.62,0,k);
   cam.set(4.45*sin(angle),mix(2.15,compact?5.3:4.7,Math.min(1,k*1.52)),5.8*cos(angle));
   aim.set(0,1.16,(compact?-2.8:-3.45)*k)
  }else{
   cam.set(r.x*.52,compact?5.3:4.7,compact?7.4:5.8);aim.set(r.x*.36,1.16,compact?-2.8:-3.45)
  }
  const behind=smooth((t-17.38)/2.32);
  if(behind>0){
   cam.z+=behind*(compact?1.6:0)*(t<19.7?1:0);
   // Keep the pack at the bottom of the frame, away from the player.
   for(let i=1;i<people.length;i++){
    const p=people[i];
    p.root.position.z+=behind*((compact?1.85:.54)-r.danger*.4);
    p.root.position.x+=behind*(r.x*.44+(i===2?-.82:0));
   }
  }
  if(run){
   const beatTime=(t-r.start)*1.5;
   for(let i=1;i<people.length;i++){
    const p=people[i],side=i%2?1:-1;
    const phase=(beatTime+Math.floor((i-1)/2)*5)%16;
    const trip=phase<2.5?sin(pi*phase/2.5)**2:0;
    p.root.position.x+=side*.69*trip;p.body.rotation.z-=side*.52*trip;
    p.body.rotation.x+=trip*.9;p.body.position.y-=.36*trip;
    if(caught){
     const close=smooth((caught-.09*i)/1.24),a=(i-4)*.49;
     p.root.position.x=mix(p.root.position.x,r.x+2.03*sin(a),close);
     p.root.position.z=mix(p.root.position.z,1.94*cos(a),close);
     p.root.rotation.y=pi+a*close;
     pose(p,t*9+i,1-close,0,0,caught>1.2&&caught<2.6?.7:0)
    }
   }
   if(caught){
    const f=smooth(caught/1.65),angle=f*2.88,rad=mix(cam.z,compact?5.4:4.7,f);
    cam.set(r.x+rad*sin(angle),mix(cam.y,2.65,f)+2*sin(f*pi),rad*cos(angle));
    aim.set(mix(aim.x,r.x,f),1.25,mix(aim.z,.47,f))
   }
  }
  if(r.shake>0)cam.x+=sin(t*73)*r.shake*.14;
  camera.lookAt(aim);camera.updateMatrixWorld();sky.position.copy(cam);
  // The target stays on the marked lane, even after Masha dodges.
  if(r.snow&&!caught){
   const {lane,left,attacker}=r.snow,x=lane*2.56,p=people[attacker],u=clamp((1.1-left)/1.1);
   const windup=left>1.1?clamp((1.65-left)/.55):1-u;
   const arm=p.arms[attacker===1?0:1];
   arm.shoulder.rotation.x-=1.4*windup;arm.elbow.rotation.x-=.4*windup;
   target.position.set(x,0,0);target.scale.setScalar(.87+.16*(.5+.5*cos(left*14)));
   snowShot.position.set(mix(p.root.position.x+.3,x,u),mix(1.63,1.24,u)+1.15*sin(pi*u),mix(p.root.position.z-.2,0,u))
  }else{target.position.y=-90;snowShot.position.y=-90}
  const used={car:0,duck:0,jump:0,star:0,van:0};
  for(const field of items){
   const left=field.when-(t-r.start);
   const movingCar=field.type==='car'||field.type==='van';
   const z=distance-field.at-(movingCar?3.2*Math.max(-1,Math.min(3,left)):0);
   if(z>6||z< -90||field.taken)continue;
   const obj=stock[field.type][used[field.type]++];if(!obj)continue;
   let lane=field.lane;
   if(field.type==='car'){
    const progress=field.skid?clamp((1.85-left)/.8):1;
    const slide=sin(progress*pi);
    const direction=field.skid?field.skid.to-field.skid.from:0;
    lane-=direction*(1-smooth(progress));
    obj.rotation.y=-direction*slide*.38;
    obj.rotation.z=-direction*slide*.12;
    obj.position.set(lane*2.56,slide*.24,z);
   }else obj.position.set(lane*2.56,0,z);
   if(field.type==='star'){obj.rotation.y=t*3.7;obj.position.y=.12*sin(t*4+z*.3)}
  }
  for(const type in stock)for(let i=used[type];i<stock[type].length;i++)stock[type][i].position.set(0,-90,0);
  finish.position.z=distance-goal;
  snow.position.set(sin(t*.45),-(t*1.45)%7,(distance%10));
  movingSet.update();renderer.render(scene,camera)
 }
 return {draw,dispose(){
  scene.traverse(n=>{if(n.isInstancedMesh)n.dispose()});
  for(const g of Object.values(geo))g.dispose();
  for(const item of [mat,bright,sky.geometry,sky.material,snowGeo,snow.material])item.dispose();
  renderer.dispose()
 }}
}

