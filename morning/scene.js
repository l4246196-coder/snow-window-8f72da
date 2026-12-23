(() => {
  const clamp = x => Math.max(0, Math.min(1,x));
  const ease = x => clamp(x)**2 * (3-2*clamp(x));
  const pulse = x => Math.sin(Math.PI*clamp(x));
  const point = actor => actor.stair != null
    ? [634+376*actor.stair,425+473*actor.stair]
    : actor.s<1800 ? [actor.s,425] : [actor.s-1800,898];
  const canvas = document.querySelector('#world');
  const c = canvas.getContext('2d');
  const bg = new Image();
  bg.src=window.Evening?'art/night.webp':'art/flat.webp';
  const icon = window.MorningIcon;
  const ready = bg.decode();
  function actor(who,a,t) {
    c.save();
    c.translate(a.x,a.y);
    c.scale(a.dir||1,1);
    if (a.action!=='sleep') {
      c.fillStyle='#45220d50';
      c.beginPath();
      c.ellipse(0,0,who==='kitty'?38:46,7,0,0,7);
      c.fill();
    }
    const pose={...a,t};
    if(who==='kitty') MorningKitty(c,pose);
    else MorningActors.draw(c,who,pose);
    c.restore();
  }
  function position(a) {
    const [x,y]=point(a);
    return {...a,x,y};
  }
  function bubble(x,y,id,ratio) {
    c.save();
    c.translate(x,y);
    c.fillStyle='#fff4d6';
    c.lineWidth=3;
    c.strokeStyle='#662f20';
    c.beginPath();
    c.ellipse(0,0,36,32,0,0,7);
    c.fill(); c.stroke();
    if(ratio>0){
      c.strokeStyle=id==='sleep'?'#439985':'#f63b22';
      c.lineWidth=6;
      c.beginPath(); c.arc(0,0,34,-Math.PI/2,ratio*Math.PI*2-Math.PI/2); c.stroke();
    }
    icon(c,id,0,0,53);
    c.restore();
  }
  function atmosphere(t) {
    c.fillStyle='#fffdf3';
    const windows=[[420,65,136,208],[1112,512,177,150],[420,551,187,115]];
    if(!window.Evening)windows.push([1380,98,77,142]);
    for (const [x,y,w,h] of windows) {
      for(let i=0;i<19;i++){
        c.beginPath();
        c.arc(x+(i*47%w)+5*Math.sin(i+t),y+(i*103+t*(12+i))%h,1+i%3*.65,0,7);
        c.fill();
      }
    }
    for (const [x,y] of [[243,32],[301,62],[372,35],[517,17],[589,25],[804,32],[843,67],[1567,546],[1558,609],[1603,686],[1510,721],[1579,755]]) {
      const r=15+8*Math.sin(t*3+x);
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'#fffaad');g.addColorStop(1,'#ffcc5200');
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
    }
  }
  function splash(p) {
    if(p<=0||p>=1)return;
    for(let i=0;i<25;i++){
      const q=clamp((p-i%5*.046)*1.3);
      c.fillStyle=i%2?'#ceffff':'#55bfea';
      c.beginPath();
      c.ellipse(238+Math.cos(i*13)*q*110,244+q*100-pulse(q)*(35+i*2),3,6,i,0,7);
      c.fill();
    }
  }
  function draw(s,t,film,spots) {
    const d=position(s.dima), m=position(s.masha), k=position(s.kitty);
    const id=film?.id, age=film?.age||0;
    const p=film?clamp(age/film.length):0;
    const zoom=film?ease(age/.52)*ease((film.length-age)/.48):0;
    const z=1+zoom*(id==='intro'?1.25:1.55);
    const w=1672/z,h=941/z;
    const cx=window.Evening ? d.x+(d.x<836?90:0) : id==='intro'?361:d.x+(d.x<836?82:-82);
    const ox=Math.max(0,Math.min(1672-w,cx-w/2));
    const oy=Math.max(0,Math.min(941-h,d.y-126-h/2));
    c.setTransform(canvas.width/w,0,0,canvas.height/h,-ox*canvas.width/w,-oy*canvas.height/h);
    c.drawImage(bg,0,0);
    atmosphere(t);
    if(window.Evening){
      Evening.draw({s,t,film,spots,c,bg,d,m,k,actor,bubble,icon,pulse,ease});
      return;
    }
    const active=s.activity?.active;
    const open=(name)=>active&&s.target===name?Math.min(1,pulse(m.p)*1.7):0;
    const flow=d.action==='tap'?pulse(d.p):0;
    const door=d.action==='open'&&s.intent==='fridge'?pulse(d.p):0;
    MorningFurniture(c,bg,{
      t, fridge:id==='can'?Math.abs(Math.sin(p*Math.PI*2)):Math.max(door,open('fridge')),
      wardrobe:open('wardrobe'),tap:Math.max(flow,open('tap')),sink:open('sink'),
      sofa:id==='toy'?pulse((p-.46)*2):s.activity?.verb==='toy'?open('sofa'):0,
      can:s.available('fridge'),slippers:s.available('wardrobe')
    });
    if(s.available('alarm')) icon(c,'alarm',139,301,59);
    if(s.available('phone')) icon(c,'phone',598,305,58);
    if(s.available('cupboard')) icon(c,'glass',413,698,54);
    if(s.available('toy')) icon(c,'toy',1353,865,68);
    if(s.available('tree')) icon(c,'tinsel',1550,680,97);
    if(!d.slippers)icon(c,s.available('shoes')?'shoes':'slippers',472,400,64);
    if(s.armed.includes('phone'))icon(c,'phone',835,845,48);
    if(s.alarmTime!==null){
      const o=spots[s.alarmSpot];
      bubble(o.x,o.y-48,'alarm',0);
      c.fillStyle='#562417'; c.font='bold 27px Pangolin'; c.textAlign='center';
      c.fillText(Math.ceil(s.alarmTime)+' с',o.x,o.y+14);
    }
    const waking=['rise','wake','water','tinsel'].includes(id);
    const pouring=id==='wake'||id==='water';
    const onBed=s.sleeping||waking&&age<(pouring?1.06:.45);
    if(id==='intro'){
      m.x=820-305*ease(age/2.1)+155*ease((age-5.05)/1.45);
      m.dir=age<2.25?-1:1;
      m.stride=820-m.x;
      m.action=age<2.1||age>5.05?'tiptoe':age<3.6?'idle':'laugh';
      m.emotion='sly';
    }
    if(id==='blanket'){
      m.p=clamp(age/1.1); m.action=age<1.1?'pull':'laugh';
    }
    if(pouring){
      m.dir=-1; m.x=317+145*ease((age-1.05)/.68);
      m.action=age<1.1?'pour':age<1.7?'run':'laugh';
      m.p=clamp(age/1.4);m.item=age<1.1?'water':null;
      m.stride=m.x;
      m.y-=26*pulse(clamp((age-.05)/1.44));
    }
    if(onBed) {
      d.x=296;d.y=290;d.dir=1;d.action='sleep';
      d.cold=s.done.includes('blanket')&&(id!=='blanket'||age>.8);
      if(pouring)d.wet=age>.82;
    } else if(waking) {
      const q=clamp((age-(pouring?1.06:.45))/1.1);
      d.y=329+96*ease(q)-pulse(q)*36;
      d.dir=1;d.action=q<1?'wake':id==='rise'?'stretch':id==='tinsel'?'search':'angry';
      d.p=q<1?q:p;
      d.emotion=age>2?'rage':'scared';
      if(id==='rise'||id==='tinsel')d.emotion='confused';
    } else if(id==='slippers') {
      d.action='shoes';d.p=p;d.emotion=p>.55?'happy':'confused';
    } else if(id==='can') {
      d.action=p>.72?'angry':p<.28||p>.48?'open':'scratch';d.p=p*2%1;d.emotion='confused';
    } else if(id==='alarm'){
      d.action=p<.55?'search':'angry';d.p=p;
      d.dir=p<.33?1:-1;d.emotion='angry';
      icon(c,'alarm',d.x+60*Math.sin(p*8),d.y-55,60);
    } else if(id==='phone'){
      d.action=p<.63?'pet':'scratch';d.emotion=p<.38?'neutral':'scared';d.p=p;
      k.x=830;k.y=878;k.dir=1;k.action='swipe';k.p=p;
      icon(c,'phone',833,856,46);
    } else if(id==='toy'){
      d.action=p<.29?'sit':p<.63?'jump':'search';
      d.emotion='scared'; d.p=clamp((p-.28)*3);
      k.action='jump';k.p=p;k.x=997+55*ease(p);k.y=890-67*ease(p);
    } else if(id==='morning'||id==='kitty'){
      d.action=p<.5?'search':'angry'; d.emotion='suspicious'; d.p=p;
      if(id==='kitty')k.action='meow';
    } else if(id==='caught'||id==='finale'){
      const side=d.x>1470?-1:d.x<180?1:Math.sign(m.x-d.x)||1;
      d.dir=side;m.dir=-side;m.x=d.x+side*70;m.y=d.y;
      d.action=id==='caught'?'tickle':'hug';m.action=p<.25?'scared':p<.6?'laugh':'hug';
      d.emotion='happy';m.emotion='laugh';m.item=null;d.p=m.p=p;
      if(id==='finale'){k.x=d.x-side*84;k.y=d.y;k.action='meow';k.dir=side}
    }
    if(d.action==='sit')d.y-=40;
    if(k.action==='sleep'&&k.x<520&&k.y<450)k.y=320;
    if(active&&m.action==='pour'){m.p*=.32}
    actor('dima',d,t);
    if(onBed||s.done.includes('blanket')){
      let pull=s.done.includes('blanket')?1:0;
      if(id==='blanket')pull=.45+.55*clamp(age/1.1);
      if(active&&m.action==='pull')pull=m.p*.45;
      if(!onBed)pull=1;
      MorningBlanket(c,t,pull);
    }
    actor('kitty',k,t);
    if(!s.hidden||id==='finale')actor('masha',m,t);
    else bubble(m.x,m.y-75,'hide',0);
    if(pouring)splash((age-.67)/.88);
    if(film)return;
    if(s.sleeping)bubble(213,190,'sleep',s.sleep);
    else bubble(d.x,d.y-246,s.alert?'warning':s.intent,s.alert);
    if(s.destination!==null){
      const [x,y]=point({s:s.destination});
      c.strokeStyle='#fff4be'; c.lineWidth=5;
      c.beginPath();c.ellipse(x,y,22+4*Math.sin(t*8),7,0,0,7);c.stroke();
    }
    for(const [key,o] of Object.entries(spots)){
      if(!s.available(key)&&!s.selected&&!['den','sofa','wardrobe','tap','sink','bed','tub'].includes(key)) continue;
      const a=6+2*Math.sin(t*3+o.x);
      c.save();c.translate(o.x,o.y);c.rotate(Math.PI/4);
      c.shadowColor='#78370c';c.shadowBlur=3;
      c.fillStyle=s.target===key?'#fa6540':'#ffe681';c.strokeStyle='#fff9de';c.lineWidth=3;
      c.fillRect(-a,-a,a*2,a*2);c.strokeRect(-a,-a,a*2,a*2);
      c.restore();
    }
  }
  window.MorningScene={draw,ready};
})();
