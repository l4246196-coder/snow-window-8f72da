'use strict';
function SnowScene(canvas){
  const c=canvas.getContext('2d',{alpha:false}),{X,Y,FLOOR,trace}=SnowFort;
  const {min,max,sin,cos,PI,abs,random,hypot}=Math;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tau=PI*2,ink='#2e2043',tiles='dkmpthbrqf';
  function img(src){const image=new Image();image.src=src+'.webp';return image}
  const faces=img('faces'),fork=img('sling'),skies=Array.from({length:6},(_,i)=>img('snow'+i));
  let w,h,scale,ox,oy,pixel,time=0,shake=0,items=[],tail=[];
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight;
    pixel=min(devicePixelRatio||1,2.4,2400/max(w,h));
    canvas.width=w*pixel;canvas.height=h*pixel;
    c.imageSmoothingQuality='high';
    scale=min(w/1100,h/550);ox=(w-scale*1100)/2;oy=(h-scale*550)/2;
  }
  function dot(x,y,r,fill,ry=r){
    c.fillStyle=fill;c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);c.fill();
  }
  function path(points,color,width=1,fill=false){
    c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));
    if(fill){c.fillStyle=color;c.fill()}
    else{c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  }
  function rect(x,y,width,height,r,fill,line,lw=2){
    c.beginPath();c.roundRect(x,y,width,height,r);
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.lineWidth=lw;c.strokeStyle=line;c.stroke()}
  }
  function grad(y,end,colors){
    const g=c.createLinearGradient(0,y,0,end);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function sprite(id,x,y,sz,rot=0){
    if(!faces.naturalWidth)return;
    c.save();c.translate(x,y);c.rotate(rot);
    c.drawImage(faces,id%5*224,Math.floor(id/5)*224,224,224,-sz/2,-sz/2,sz,sz);c.restore();
  }
  const shade=['#081554','#1da4ee','#dd548f','#042438','#4773d4','#1a1548'];
  function backdrop(ch,mode){
    c.setTransform(pixel,0,0,pixel,0,0);c.lineJoin=c.lineCap='round';c.globalAlpha=1;
    let sky=skies[ch],sw=max(w,mode==='game'?h*1.14:h*1.21),sh=sw*.5;
    let ground=mode==='game'?oy+scale*FLOOR:h*(mode==='home'&&w<h?.66:.86);
    const top=ground-sh*.845;
    c.fillStyle=shade[ch];c.fillRect(0,0,w,h);
    if(sky.naturalWidth){
      if(top>0){c.fillStyle=shade[ch];c.fillRect(0,0,w,top+1)}
      c.drawImage(sky,(w-sw)/2,top,sw,sh);
      if(top>0){c.fillStyle=grad(top,top+sh*.2,[shade[ch],shade[ch]+'00']);c.fillRect(0,top,w,sh*.2)}
    }
    if(ground<h){
      c.fillStyle=grad(ground,h,['#effcff','#9ec6fc','#5666ab']);
      c.fillRect(0,ground,w,h-ground);
      for(let i=0;i<34;i++){
        dot(i*w/33,ground+sin(i*1.28)*3,w*.041,'#effcff',4+sin(i)*2);
        dot((i*121.51)%w,ground+(h-ground)*(.2+(i*1.128)% .7),1+i%3,'#ffffff8a');
      }
    }
    if(mode==='map'){c.fillStyle='#06144536';c.fillRect(0,0,w,h)}
    if(!reduce)for(let i=0;i<85;i++){
      const n=(i*17.513)%1;
      dot((i*97.71+sin(i+time*.63)*14+w)%w,((i*53.91)+time*(12+n*22))%h,.6+n*1.7,'#fff9');
    }
    if(mode!=='game')lights();
  }
  function lights(){
    const n=Math.floor(w/31)+6;
    let prev=[-4,-8];
    for(let i=0;i<=n;i++){
      let x=i*w/n,y=-12+Math.sin((i/n)*PI*3)**2*min(h*.085,72);
      path([prev,[x,y]],'#193348',3);prev=[x,y];
      const shade=['#ffd359','#ff7775','#bdf8fc','#fff0ad'][i%4];
      path([[x,y],[x,y+5]],'#1b253e',3);
      c.shadowColor=shade;c.shadowBlur=14+6*sin(time*2+i);
      dot(x,y+7,4,shade,6);dot(x-1,y+6,1.8,'#fffbe6',3);c.shadowBlur=0;
    }
  }
  function crown(x,y){
    c.save();c.translate(x,y);
    const v=[[-20,0],[-26,-24],[-11,-14],[0,-30],[11,-14],[26,-24],[20,0],[-20,0]];
    path(v,ink,4);path(v,grad(-28,0,['#fff696','#f48316']),1,true);dot(0,-10,4,'#e72457');
    rect(-21,-4,42,6,3,'#fff17a',ink,2);c.restore();
  }
  function timber(tag,width,height,cap,hurt=false){
    const x=-width/2,y=-height/2;
    if(tag==='land'||tag==='gate'){
      const steel=tag==='gate';
      rect(x,y,width,height,5,grad(y,-y,steel?['#7388ac','#465681','#242e58']:['#92c6ff','#7294e2','#5869b7']),'#263459',3);
      if(steel){
        for(let i=y+12;i<-y-12;i+=24)path([[x+7,i],[-x-7,i+9]],'#b2c7ec70',6);
        for(let i of [y+8,-y-8])dot(0,i,3,'#e6efff');
      }else for(let i=x+10;i<-x;i+=26)path([[i,y],[i+6,y+height*.45],[i+12,y+4]],'#caf1ff77',1,true);
      rect(x-3,y-5,width+6,12,6,'#f5fdff','#4362a3',2);return;
    }
    if(tag==='pad'){
      rect(x,y,width,height,7,'#cf2251',ink,3);
      for(let i=x+11;i<-x-6;i+=21)path([[i-5,4],[i,-3],[i+5,4]],'#fff372',4);
      rect(x,y-4,width,6,3,'#ffb03c',ink,1.5);return;
    }
    if(tag==='g'){
      rect(x,y,width,height,6,grad(y,-y,['#ff6957','#d01244']),ink,3);
      rect(x-2,y,width+4,10,3,'#ff5355',ink,2);
      rect(-5,y,10,height,1,'#ffdc45','#bc4721',1.8);
      for(const sign of [-1,1]){dot(sign*7,y-4,9,'#a33923',7);dot(sign*7,y-5,7,'#ffe258',5)}
      dot(0,y-3,5,'#ffae14');return;
    }
    c.save();
    if(height>width){c.rotate(-PI/2);[width,height]=[height,width]}
    const a=-width/2,b=-height/2;
    const iced=tag==='i',rock=tag==='s';
    const colors=iced?['#effffe','#66e8ff','#3787e2']:rock?['#c4cce1','#8891af','#4b5476']:['#ffda88','#e89238','#a64225'];
    rect(a,b,width,height,4,grad(b,-b,colors),iced?'#21478e':rock?'#313259':'#572538',2.8);
    rect(a+3,b+2,width-6,3,1.5,iced?'#ffffff':'#fff4c2b0');
    if(iced){
      for(let xx=a+6;xx<-a-12;xx+=31)path([[xx,-b-3],[xx+8,b+3],[xx+16,b+3],[xx+8,-b-3]],'#fff9',1,true);
    }else if(rock){
      for(let xx=a+28;xx<-a-6;xx+=33)path([[xx,b],[xx-3,0],[xx,-b]],'#40447599',2);
    }else{
      c.strokeStyle='#91432899';c.lineWidth=1.6;
      c.beginPath();c.moveTo(a+4,1);c.bezierCurveTo(a+14,-5,2,6,-a-4,1);c.stroke();
      dot(width*.2,1,6,'#9b4225',2.6);dot(width*.2,1,3,'#eb9039',1.2);
    }
    if(!iced)for(let xx of [a+7,-a-7]){dot(xx,0,3,ink);dot(xx-.6,-1,1.65,'#d7c7b1')}
    if(hurt)path([[-6,b],[1,-1],[-3,1],[7,-b]],ink,2);
    c.restore();
    if(cap)rect(x-1,y-2,width+2,5,3,'#f7ffff');
  }
  function sling(x,y,size){
    if(fork.naturalWidth)c.drawImage(fork,x-size*.5,y-size*.18,size,size*1.2);
  }
  function home(){
    const portrait=w<h,dim=portrait?min(w*.47,h*.225):min(w*.25,h*.493);
    const base=portrait?h*.66:h*.854;
    const l=portrait?w*.235:w*.134, r=portrait?w*.765:w*.866;
    c.save();c.translate(l,base);c.scale(dim/265,dim/265);
    dot(0,0,142,'#24438940',14);
    c.rotate(-.08);sling(0,-241,237);
    const bob=sin(time*2)*4;
    sprite(0,-8,-236+bob,161,-.12);
    sprite(1,-52,-68-bob,157,-.2);sprite(2,59,-76+bob,165,.13);
    c.restore();
    c.save();c.translate(r,base);c.scale(dim/265,dim/265);
    dot(0,0,147,'#24438940',14);
    function plank(x,y,w,h,ang){c.save();c.translate(x,y);c.rotate(ang);timber('w',w,h,h<w);c.restore()}
    plank(-81,-64,21,128,.07);plank(86,-64,21,128,-.12);
    plank(3,-135,238,24,-.05);
    sprite(14,0,-59,130,.08+sin(time)*.05);
    sprite(10,-54,-201,131,-.19+bob*.02);sprite(15,63,-211,137,.16);
    sprite(18,9,-300+bob,124,-.03);
    c.restore();
  }
  function heart(x,y,r){
    c.save();c.translate(x,y);c.scale(r/15,r/15);c.beginPath();
    c.moveTo(0,14);c.bezierCurveTo(-34,-8,-9,-23,0,-9);c.bezierCurveTo(10,-23,34,-8,0,14);
    c.fillStyle='#fe3266';c.fill();c.strokeStyle='white';c.lineWidth=2;c.stroke();c.restore();
  }
  function arc(x,y,r,start,end,color,width){
    c.beginPath();c.arc(x,y,r,start,end);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function thread(x,y,x2,y2,color,weight=1){
    c.save();c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo((x+x2)/2,min(y,y2)-min(55,abs(x2-x)*.19),x2,y2);
    c.strokeStyle='#411739b0';c.lineWidth=6*weight;c.stroke();
    c.strokeStyle=color;c.lineWidth=3.4*weight;c.stroke();
    c.setLineDash([5,12]);c.lineDashOffset=-time*32;
    c.strokeStyle='#fff8df';c.lineWidth=2*weight;c.stroke();c.restore();
  }
  function bee(){
    c.save();c.translate(-24,-3+sin(time*6)*3);
    c.rotate(.15*sin(time*5));
    const flap=3+abs(sin(time*23))*4;
    for(const dir of [-1,1]){
      dot(dir*4,-7,4.6,'#392851',flap+1.6);
      dot(dir*4,-7,3.6,'#ceffff',flap);
    }
    path([[7,0],[15,-1],[7,4]],ink,1,true);
    dot(0,0,11,ink,8);dot(0,0,9,'#ffd939',6);
    for(let u of [1,6])path([[u,-5],[u,5]],ink,2.6);
    dot(-5,-1,2,ink);dot(-5.3,-1.7,.8,'#fff');c.restore();
  }
  function burger(){
    c.save();c.translate(0,16);c.rotate(-.07);
    rect(-13,-6,26,15,6,'#ef9b43',ink,1.8);
    rect(-13,0,26,5,2,'#913424',ink,1.4);
    path([[-11,-1],[-2,-1],[4,3],[8,-1],[11,-1]],'#ffdf2d',2.4);
    path([[-12,-1],[-8,-2],[-4,-1],[3,-2],[11,-1]],'#9ee941',1.8);
    for(const x of [-7,-3,2,7])dot(x,-3.5,1.1,'#fff7ca',.65);
    c.restore();
  }
  function guitar(){
    c.save();c.translate(-16,14);c.rotate(-.7);
    for(let [w,col] of [[7,ink],[3.8,'#ce7941']])path([[1,1],[27,0]],col,w);
    rect(23,-3,9,6,2,'#f3513b',ink,1.4);
    for(let [a,col] of [[1.7,ink],[0,'#eb3646']]){
      dot(0,0,8+a,col,9+a);dot(9,0,6+a,col,6+a);
    }
    path([[-3,0],[23,0]],'#fff0ca',1);dot(1,0,4,ink);dot(1,0,2.4,'#fff47d');
    c.restore();
  }
  function pigArt(b){
    const {r,kind}=b;
    dot(0,r-1,r*.91,'#46214555',3.5);
    if(b.bubble)dot(0,0,r+6,'#85f7ff65');
    if(kind==='puppet'){
      for(const d of [-1,1]){
        const u=r*d;
        path([[u*.38,-r*.75],[u*.86,-r*1.33],[u*.99,-r*.42]],'#271733',1,true);
        path([[u*.58,-r*.75],[u*.82,-r*1.11],[u*.85,-r*.58]],'#ff6fac',1,true);
      }
    }
    sprite(10+b.face,0,-1,r*2.32,b.angle+.035*sin(b.face+time*2.4));
    c.save();c.scale(r/25,r/25);
    if(kind==='spark'){
      path([[-1,-21],[2,-33],[9,-36]],ink,4);
      c.translate(10,-36);c.rotate(time*2);
      for(let i=0;i<6;i++){c.rotate(PI/3);path([[1,0],[8+2*sin(time*6),0]],'#ff9723',4)}
      dot(0,0,5,'#fff88b');
    }else if(kind==='guard'){
      arc(0,0,29,PI*.76,PI*1.24,'#733123',5.5);
      arc(0,0,29,PI*.76,PI*1.24,'#ffda3c',3);
      bee();
    }else if(kind==='sleep'){
      dot(0,21,28,'#38234e',6);dot(0,20,27,'#171528',5);
      dot(0,20,21,'#b8a3d9',3.5);dot(0,20,20,'#211d3b',2.6);
      dot(0,20,9,'#fb4849',2.7);dot(0,20,2,'#fff6de',1);
      c.translate(19,10);c.rotate(-.22);
      rect(-9,-9,18,18,1.8,'#30243e',ink,2);
      path([[-6,4],[-3,-5],[0,1],[5,-6],[6,4]],'#ff7059',2.5);
    }else if(kind==='engineer'){
      burger();
    }else if(kind==='frost'){
      c.translate(-16,12);c.rotate(-.28);
      rect(-9,-12,18,24,1.8,'#fff8eb','#234673',1.8);
      for(let y of [-6,0,6])path([[-8,y],[8,y]],'#bcdcf8',1);
      path([[-5,-4],[-2,-7],[3,-7],[5,-3],[-5,6],[5,6]],'#e3223e',2.7);
    }else if(kind==='spring'&&b.jump){
      for(const d of [-1,1]){
        path([[d*10,-18],[d*25,-34],[d*23,-18],[d*18,-12],[d*10,-18]],ink,4);
        path([[d*10,-18],[d*25,-34],[d*23,-18],[d*18,-12]],'#fc344d',1,true);
        path([[d*16,-19],[d*21,-25]],'#ffaf7a',2);
      }
      path([[-8,21],[0,16],[8,21]],'#afff4c',3);
    }else if(b.bubble){
      arc(0,0,31,0,tau,'#194b93',5);arc(0,0,31,0,tau,'#93faff',3);
      arc(0,0,28,-2.72,-1.91,'#ffffff',3);
      dot(24,11,3,'#ffffff');dot(20,17,1.8,'#fff');
      heart(0,18,8);
      rect(-12,-32,24,7,2,ink);
      for(let j of [-1,1])rect(j*5.5-5,-30.7,9.8,4.2,1,sin(time*7)*j>0?'#ff4058':'#40bbff');
    }else if(kind==='magnet'){
      guitar();
    }else if(kind==='puppet'){
      heart(0,18,8);
    }
    c.restore();
    if(b.king)crown(0,-r-(kind==='spring'||kind==='puppet'||b.bubble?7:0));
  }
  function body(b,reinforced=false){
    if(b.floor)return;
    const {x,y}=b.position;
    c.save();c.translate(x,y);
    if(b.tag==='shot'){
      if(b.kind==='love')heart(0,0,15);
      else if(b.kind==='berry'){dot(0,0,13,ink);dot(0,0,11,'#eb1c44');dot(-4,-5,3,'#fff7e2')}
      else sprite(tiles.indexOf(b.kind),0,0,b.r*2.35,b.angle*.24+Math.atan2(b.velocity.y,b.velocity.x)*.33);
    }else if(b.tag==='pig')pigArt(b);
    else{
      c.rotate(b.angle);timber(b.tag,b.w,b.h,b.cap,b.hp<b.baseHP*.76);
      if(reinforced){
        if(b.h>b.w)c.rotate(PI/2);
        for(const side of [-1,1]){
          const u=side*(max(b.w,b.h)/2-13),v=min(b.w,b.h)/2+1;
          rect(u-5,-v,10,v*2,2,grad(-v,v,['#ffe77c','#ffb617','#b56218']),'#773412',2);
          dot(u,0,2.4,'#fff8db');
        }
      }
    }
    c.restore();
  }
  function portal(x,y,exit){
    c.save();c.translate(x,y);c.rotate(time*2.3);
    const col=exit?'#fb62ef':'#50faff';
    dot(0,0,41,'#201055b8');c.strokeStyle=col;c.lineWidth=5;c.beginPath();c.arc(0,0,39,0,tau);c.stroke();
    for(let i=0;i<8;i++){c.rotate(PI/4);dot(0,39,4,'#fff');path([[0,28],[11,22],[16,12]],col,2)}
    c.restore();
    path([[-11,-7],[0,2],[11,-7]].map(([u,v])=>[x+u,y+v+3]),'#fff',5);
  }
  function drawLevel(s,l,drag){
    c.save();c.translate(ox+shake*sin(time*185),oy+shake*cos(time*164));c.scale(scale,scale);
    if(l.portal){portal(l.portal[0],l.portal[1],false);portal(l.portal[2],l.portal[3],true)}
    for(const b of s.cast){
      if(b.gone||!b.field)continue;
      const {x,y}=b.position;
      c.save();c.setLineDash([9,14]);c.lineDashOffset=-time*13;
      const radius=b.field;
      dot(x,y,radius,'#7e59ff13');
      arc(x,y,radius,0,tau,'#edd6ffb3',2.8);
      for(let j=0;j<2;j++)arc(x,y,radius*(.3+((time*.27+j*.5)%1)*.7),PI*.58,PI*1.42,'#b582ffa8',2.4);
      c.restore();
    }
    for(const b of s.bodies)if(b.isStatic)body(b);
    for(const b of s.bodies)if(!b.isStatic&&b.tag!=='shot'&&b.tag!=='pig')body(b,s.armored(b));
    for(const b of s.cast)if(!b.gone){
      const ally=s.link(b);
      if(ally)thread(b.position.x,b.position.y,ally.position.x,ally.position.y,'#ff52ae',1.45);
    }
    for(const b of s.cast)if(!b.gone)body(b);
    for(const v of tail){c.globalAlpha=v.life*.65;dot(v.x,v.y,4,'#fff')}
    c.globalAlpha=1;
    dot(X,FLOOR,69,'#38589932',9);sling(X,Y,124);
    if(!s.active&&s.left()&&l.team[s.shot]){
      const x=X-(drag?drag.vx*5.45:0),y=Y-(drag?drag.vy*5.45:3*sin(time*2));
      if(drag&&drag.power>.13){
        for(let t=2;t<110;t+=2.32){
          const [a,b]=trace(X,Y,drag.vx,drag.vy,t);
          if(a>1098||b>FLOOR-14)break;
          dot(a,b,5,'#18224da3');dot(a,b,3.8,t<32?'#fffef7':'#ffdf67');
        }
      }
      const band=i=>{
        const pts=[[X+i*43,Y],[x,y+6]];
        path(pts,ink,10);path(pts,'#c13844',6);
      };
      band(1);band(-1);
      sprite(tiles.indexOf(l.team[s.shot]),x,y,drag?59:68,.065*sin(time*2.4));
      if(drag){rect(62,280,161,13,7,'#162a59',ink,2);rect(65,283,155*drag.power,7,4,'#ffce42')}
    }
    for(const b of s.bodies)if(b.tag==='shot')body(b);
    for(const p of items){
      c.save();c.globalAlpha=min(1,p.life*2);
      if(p.line){
        thread(p.x,p.y,p.target.x,p.target.y,p.color,1.1+p.life);
      }else if(p.ring){
        c.beginPath();c.strokeStyle=p.color;c.lineWidth=p.life*9;
        if(p.type==='roar')c.arc(p.x,p.y,p.r*(1-p.life),-.4,.4);
        else if(p.type==='bolt'){
          for(let j=0;j<=10;j++)c.lineTo(p.x+sin(j*3.47)*18,p.y+(FLOOR-p.y)*j/10);
        }else c.arc(p.x,p.y,p.type==='heart'?p.r*p.life:p.r*(1-p.life),0,tau);
        c.stroke();
      }else{
        c.translate(p.x,p.y);c.rotate(p.life*8);
        if(p.type==='heart')heart(0,0,p.r);
        else if(p.type==='jam')dot(0,0,p.r,p.color);
        else rect(-p.r,-p.r*.51,2*p.r,p.r,1.5,p.color);
      }
      c.restore();
    }
    c.restore();
  }
  const colors={spark:'#ff9841',frost:'#8af4ff',clang:'#cbfaff',unlock:'#ffbd17',pillow:'#ebc6ff',shield:'#91fcff',hop:'#bafb71',thread:'#ff65c9',attract:'#cfa4ff',heart:'#ff4389',roar:'#bdff56',jam:'#ff2759',pizza:'#ffb127',gift:'#f7474a',warp:'#a37aff',spring:'#ffcc37',ice:'#a6fcff',bolt:'#f9ffff',w:'#cf6c25',s:'#8090bf',i:'#80f2ff',pig:'#ff86b1'};
  function emit(type,x,y,data){
    if(type==='trace'){tail.push({x,y,life:1});return}
    if(type==='shoot'){tail=[];return}
    if(type==='thump')return;
    const col=colors[type==='pop'?data.tag:type]||'#fff38f';
    if(type==='thread'||type==='attract'){
      if(items.length<220)items.push({type,x,y,line:true,target:data,color:col,life:.74});
      return;
    }
    if(typeof data==='number'){
      if(!reduce&&data>85)shake=3;
      items.push({type,x,y,ring:true,r:data,color:col,life:1});
    }
    const n=type==='power'?7:type==='pop'?9:22;
    for(let j=0;j<(reduce?3:n)&&items.length<220;j++){
      const a=random()*tau,v=random()*250+60;
      items.push({type,x,y,vx:cos(a)*v,vy:sin(a)*v-82,r:3+random()*6,life:1,color:j%3?col:'#fff9da'});
    }
  }
  function draw(mode,ch,s,l,drag,dt){
    time+=dt;shake=max(0,shake-13*dt);
    backdrop(ch,mode);
    if(mode==='home')home();
    if(mode==='game'){
      for(const p of items){p.life-=dt*(p.line?5:p.ring?2.45:1.75);if(!p.ring&&!p.line){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*590}}
      items=items.filter(p=>p.life>0);
      for(const p of tail)p.life-=dt*1.65;
      tail=tail.filter(p=>p.life>0);
      drawLevel(s,l,drag);
    }
  }
  resize();
  return {resize,draw,emit,clear(){shake=0;items=[];tail=[]}};
}
