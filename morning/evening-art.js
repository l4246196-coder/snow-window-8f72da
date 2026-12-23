(() => {
  'use strict';
  if (!window.Evening) return;
  const {sin,cos,PI}=Math;
  const ink='#301d37';
  function rect(c,x,y,w,h,r,fill,edge=ink,width=3) {
    c.fillStyle=fill;
    c.beginPath();
    c.roundRect(x,y,w,h,r);
    c.fill();
    if(edge) {
      c.strokeStyle=edge;
      c.lineWidth=width;
      c.stroke();
    }
  }
  function line(c,x,y,x2,y2,color,width) {
    c.strokeStyle=color;
    c.lineWidth=width;
    c.lineCap='round';
    c.beginPath();
    c.moveTo(x,y);
    c.lineTo(x2,y2);
    c.stroke();
  }
  function chair(c) {
    c.save();
    c.translate(1120,425);
    line(c,0,-62,0,-13,ink,12);
    line(c,-41,-10,41,-10,'#212238',7);
    for(const x of [-39,0,39]) rect(c,x-7,-14,14,15,7,'#70558b');
    c.rotate(-.08);
    rect(c,-58,-174,62,118,22,'#202143',ink,5);
    rect(c,-52,-165,38,103,16,'#403769','#4bd9f8');
    rect(c,-57,-65,114,25,11,'#172a47','#493650');
    line(c,-48,-56,49,-56,'#9b72dc',4);
    c.restore();
  }
  function headset(c,d,t) {
    c.save();
    c.translate(d.x,d.y-134+2*sin(t*2.65));
    c.beginPath();
    c.arc(-2,1,44,PI,2*PI);
    c.strokeStyle=ink;c.lineWidth=10;c.stroke();
    c.lineWidth=4;c.strokeStyle='#4ce7e9';c.stroke();
    rect(c,-53,-9,34,41,12,'#233c55');
    rect(c,-49,-4,25,31,9,'#323561','#5aefff');
    line(c,-32,23,-2,40,ink,4);
    rect(c,-7,35,16,10,5,'#71edfc');
    c.restore();
  }
  function monitor(c,bg,t,id,p) {
    c.save();
    c.translate(1247,220);
    c.beginPath();c.rect(-87,-45,174,90);c.clip();
    const off=id==='blackout'||id==='silence';
    const anime=id==='anime'||id==='otaku';
    if(id==='flip'||id==='otaku')c.rotate(PI*Math.min(1,p*2.3));
    rect(c,-100,-55,200,110,0,off?'#131228':'#123744',null);
    if(anime){
      c.drawImage(bg,1432,165,110,136,-87,-45,174,180);
    }else if(!off){
      c.drawImage(bg,1156,321,207,69,-87,-45,174,90);
      c.fillStyle='#061d34a6';
      c.fillRect(-87,-45,174,90);
      // Three lanes, moving units and a river between two bases.
      line(c,-30,-44,37,44,'#268fabb0',10);
      for(const path of [[-72,-31],[0,0],[72,31]]){
        const [x,y]=path;
        line(c,-72,31,x,y,'#d7aa77b5',4);
        line(c,x,y,72,-31,'#d7aa77b5',4);
        for(let i=0;i<6;i++) {
          const enemy=i%2;
          const progress=(t*.16+Math.floor(i/2)*.12)%1;
          const a=enemy?1-progress:progress;
          const ux=a<.5?-72+(x+72)*2*a:x+(72-x)*(2*a-1);
          const uy=a<.5?31+(y-31)*2*a:y-(y+31)*(2*a-1);
          rect(c,ux-4,uy-4,8,8,4,enemy?'#ff6469':'#5affc9',ink,1);
        }
      }
      for(const sign of [-1,1])rect(c,sign*72-9,-sign*31-9,18,18,3,sign===1?'#e34251':'#44e9b9');
    }
    const text={keys:'DANCE!',sound:'♫  ♫  ♫',slap:'−25',keyboard:'КИТТИ × 5',mouse:'−25',blackout:'−25',spray:'−25',duo:'MVP • КИТТИ'}[id];
    if(text&&p>.2) {
      c.fillStyle='#160b2acc';c.fillRect(-90,-45,180,90);
      c.fillStyle=text==='−25'?'#ff6969':'#ffed91';
      c.font=text==='−25'?'bold 57px Pangolin':'bold 27px Pangolin';
      c.textAlign='center';c.fillText(text,0,12);
    }
    c.restore();
    if(off){
      rect(c,1382,203,43,83,4,'#19152c');
      rect(c,1186,285,123,8,2,'#19152c');
    }
  }

  function effects(c,icon,s,t,film,d,m,k,p) {
    const id=film?.id;
    if(id==='eyes'&&p>.14&&p<.78) {
      const y=d.y-126+2*sin(t*2.65);
      for(const side of [-1,1]){
        rect(c,d.x+7+side*16-15,y,32,14,7,'#ffb986','#783620',2);
        for(let i=1;i<3;i++)line(c,d.x+7+side*9,y+i*4,d.x+7+side*25,y+i*4,'#d57f5a',1);
      }
    }
    if(id==='slap'&&p>.23&&p<.41){
      for(let i=0;i<12;i++){
        const a=i*PI/6;
        line(c,1077+26*cos(a),258+26*sin(a),1077+53*cos(a),258+53*sin(a),'#ffd462',6);
      }
    }
    if(id==='spray'&&p>.22){
      icon(c,'can',d.x+53,d.y-86,46);
      for(let i=0;i<53;i++) {
        const a=(p*2.7+i*.071)%1;
        const x=d.x+53+a*(sin(i*37)*106-44);
        const y=d.y-105-150*Math.sin(a*PI)+a*81;
        rect(c,x,y,7,9,3,i%2?'#fff9ca':'#fbda78',null);
      }
    }
    if(id==='sound'||id==='keys'){
      c.fillStyle='#fff3c8';c.font='bold 46px Pangolin';
      for(let i=0;i<4;i++)c.fillText('♪',d.x-90+60*i,d.y-203+24*sin(t*8+i));
    }
    if(id==='mouse')icon(c,'toy',k.x+44,k.y-10,46);
    if(s.callSpot) {
      c.fillStyle='#fff5ca';
      c.font='bold 32px Pangolin';
      c.textAlign='center';
      c.fillText('Ау!',m.x,m.y-211);
    }
  }

  function draw({s,t,film,spots,c,bg,d,m,k,actor,bubble,icon,pulse,ease}) {
    const id=film?.id;
    const p=film?film.age/film.length:0;
    const open=key=>s.activity?.active&&s.target===key?pulse(m.p):0;
    MorningFurniture(c,bg,{
      t,fridge:Math.max(open('fridge'),d.action==='open'?pulse(d.p):0),
      wardrobe:open('wardrobe'),tap:0,sink:0,sofa:0,can:s.available('fridge'),slippers:false
    });
    monitor(c,bg,t,s.armed.includes('blackout')?'blackout':id,p);
    chair(c);
    rect(c,1468,385,94,23,7,'#eddbbd');
    for(let i=0;i<3;i++)rect(c,1474+20*i,390,13,13,6,'#45405c');
    rect(c,1539,389,16,14,3,id==='blackout'||s.armed.includes('blackout')?'#642949':'#fd553d');
    for(const [spot,key,x,y] of [['phone','phone',135,294],['drawer','usb',598,311],
        ['tree','remote',1554,817],['den','toy',851,860],['cupboard','food',397,707]]) {
      if(s.available(spot))icon(c,Evening.live&&spot==='tree'?'tinsel':key,x,y,55);
    }
    if(Evening.live){
      if(!s.taken.has('shelf'))icon(c,'remote',970,236,56);
      if(!s.taken.has('table'))icon(c,'can',588,718,66);
      c.save();
      rect(c,1150,159,196,40,9,'#a11c46');
      c.fillStyle='#fff4dd';c.font='bold 23px Pangolin';c.textAlign='center';
      c.fillText('В ЭФИРЕ   '+(1+s.done.length*37+s.combos.length*100),1258,186);
      c.fillStyle=Math.sin(t*5)>0?'#fff':'#ff8585';c.beginPath();c.arc(1167,179,7,0,7);c.fill();
      for(const v of s.armed){
        const o=spots[Evening.tricks[v][0]];
        c.fillStyle='#fff8a4';c.font='bold 36px Pangolin';c.fillText('✓',o.x+36,o.y-18+4*sin(t*4));
      }
      c.restore();
    }
    if(s.armed.includes('spray'))icon(c,'can',1321,258,58);
    if(s.armed.includes('keyboard'))icon(c,'food',1221,269,41);
    if(s.armed.includes('mouse'))icon(c,'toy',1343,286,55);
    if(d.action==='sit'&&s.intent==='sofa')d.y-=40;
    if(s.sitting&&['gaming','sit'].includes(d.action))d.y-=21;
    const hugging=['caught','finale','perfect'].includes(id);
    if(hugging) {
      const side=d.x>1470?-1:d.x<180?1:Math.sign(m.x-d.x)||1;
      d.dir=side;m.dir=-side;m.x=d.x+side*70;m.y=d.y;
      d.action=id==='caught'?'tickle':'hug';
      m.action=p<.22?'scared':p<.6?'laugh':'hug';
      d.emotion='happy';m.emotion='laugh';m.item=null;d.p=m.p=p;
    } else if(id==='eyes'||id==='slap'){
      m.x=1024;m.dir=1;m.item=null;m.p=id==='slap'?Math.min(1,p*1.6):p;
      m.action=id==='eyes'?'guess':'pat';
      d.dir=1;d.action='gaming';
      if(id==='slap'&&p>.25){
        d.action=p>.6?'angry':'jump';d.p=(p-.25)/.75;
        m.action='run';m.dir=-1;m.x-=150*ease((p-.27)/.7);m.stride+=1024-m.x;
      }else if(id==='eyes'){
        d.emotion=p<.72?'confused':'laugh';
        if(p>.78)m.action='laugh';
      }
    }else if(id&&id!=='intro'){
      d.p=p;
      d.action=({
        anime:'scared',keys:'angry',sound:'jump',spray:'jump',keyboard:'angry',
        help:'search',flip:'scratch',blackout:'angry',mom:'scratch',mouse:'search',
        otaku:'laugh',duo:'shiver',silence:'shiver',bait:'angry'
      })[id]||Evening.tricks?.[id]?.[5]||'idle';
      d.emotion=p>.55?'angry':'confused';
      if(id==='mom')d.item='phone';
      if(id==='spray')d.wet=p>.35;
      if(['keyboard','mouse','duo'].includes(id)){
        k.x=1255+60*sin(p*PI);k.y=296;
        k.action=id==='mouse'?'swipe':'play';k.p=p;k.dir=1;
      }
    }
    actor('dima',d,t);
    if(s.sitting&&d.action==='gaming'){
      rect(c,1159,322,90,10,3,'#201934');
      for(let i=0;i<11;i++)rect(c,1162+i*7.7,319,6,6,1,i%2?'#f888db':'#86f9ff',ink,1);
    }
    if(s.sitting&&!s.glance&&d.action==='gaming')headset(c,d,t);
    actor('kitty',k,t);
    if(!s.hidden||hugging)actor('masha',m,t);
    else bubble(m.x,m.y-80,'hide',0);
    effects(c,icon,s,t,film,d,m,k,p);
    if(Evening.live&&Evening.tricks[id]){
      c.save();
      const x=Math.max(150,Math.min(1510,d.x)), y=d.y-235;
      for(let i=0;i<32;i++){
        const q=(p+i/32)%1;
        c.fillStyle=['#ffd56d','#ff588a','#63e9ff','#a788fa'][i%4];
        c.globalAlpha=1-q;
        c.fillRect(x+Math.sin(i*17)*q*215,y+Math.cos(i*17)*q*146+q*q*145,9,16);
      }
      c.globalAlpha=Math.min(1,p*6,(1-p)*6);
      c.translate(x,y-15*sin(p*PI));c.rotate(.08*sin(p*19));
      c.font='bold 44px Pangolin';c.textAlign='center';c.lineWidth=9;c.strokeStyle='#461b43';c.fillStyle='#ffed87';
      c.strokeText(Evening.tricks[id][6],0,0);c.fillText(Evening.tricks[id][6],0,0);c.restore();
    }
    if(film)return;
    const iconId=s.alert||s.glance?'warning':s.checking?'look':s.intent;
    bubble(d.x,d.y-245,iconId,s.alert || (s.sitting?1-s.round/s.departure:0));
    if(s.destination!==null){
      c.strokeStyle='#fff4be'; c.lineWidth=5;
      c.beginPath();c.ellipse(s.destination%1800,s.destination<1800?425:898,22+4*sin(t*8),7,0,0,7);c.stroke();
    }
    for(const [key,o] of Object.entries(spots)){
      if(!s.available(key)&&key!=='wardrobe')continue;
      c.save();
      const markerY=key==='chair'||key==='bed'?o.y+57:o.y;
      c.translate(o.x,markerY);c.rotate(PI/4);
      c.shadowColor='#803511';c.shadowBlur=6;
      const a=8+2*sin(t*3+o.x);
      rect(c,-a,-a,a*2,a*2,2,s.target===key?'#ff5036':'#ffca51','#fffbe1');
      c.restore();
    }
  }
  Evening.draw=draw;
})();
