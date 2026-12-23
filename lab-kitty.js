(() => {
 'use strict';
 const games=window.AdventLabGames??={};
 const X=[110,270,430], W=540,H=300, LENGTH=35, CATCH=242;
 // Each wave has one reward and at most one lump. Assign distinct *landing* lanes
 // first, then derive launch lanes; a gust can never stack coal on the reward.
 const TIMES=[2.05,3.55,5.05,6.55,8.05,9.55,11.85,13.2,14.55,15.95,17.35,18.75,20.05,21.5,23.75,24.95,26.25,27.55,28.85,30.15,31.45,32.75,34.05];
 const LEAD=1.65;
 const gusts=[{warn:22,start:23.55,end:27.6},{warn:28.2,start:29.8,end:34.15}];
 const levels=[
  {title:'Тихий двор',goal:'18 очков и серия из 5 снежинок за 35 секунд.',points:18,chain:5,coalAt:10,lead:1.65,bell:3,winds:gusts},
  {title:'Первый порыв',goal:'24 очка и серия из 6. Ветер приходит раньше.',points:24,chain:6,coalAt:8,lead:1.55,bell:3,winds:[{warn:17,start:18.55,end:23},{warn:26.3,start:27.8,end:34.2}]},
  {title:'Снежные ворота',goal:'30 очков и серия из 7. Минуй пары угольков между порывами.',points:30,chain:7,coalAt:7,lead:1.5,bell:2.7,winds:[{warn:14.5,start:16,end:20},{warn:21.1,start:22.6,end:27},{warn:28.2,start:29.7,end:34.4}]},
  {title:'Финальная метель',goal:'36 очков и серия из 8. Снег гуще, у колокольчика короче действие.',points:36,chain:8,coalAt:6,lead:1.45,bell:2.4,winds:[{warn:12.8,start:14.3,end:18.7},{warn:20.5,start:22,end:26.2},{warn:27.8,start:29.3,end:34.3}]}
 ];
 function schedule(level){
  if(level===1)return TIMES;
  const periods=level===2?[1.44,1.22,1.09]:level===3?[1.36,1.1,1.0]:[1.23,1.05,.93];
  const out=[];for(let t=2.05;t<=34.35;t+=periods[t<9?0:t<21?1:2])out.push(+t.toFixed(2));return out;
 }
 function route(random,level=1){
  const cfg=levels[level-1], times=schedule(level),gs=cfg.winds;
  const first=random()<.5?-1:1, seq=[];
  let prev=1, repeats=0;
  times.forEach((due,n)=>{
   const gust=gs.findIndex(g=>due>=g.start+.9 && due<=g.end), dir=gust<0?0:gust%2===0?first:-first;
   const land=dir>0?[1,2]:dir<0?[0,1]:[0,1,2];
   const options=land.filter(k=>repeats<1||k!==prev);
   const target=n===0?1:options[Math.floor(random()*options.length)];
   repeats=target===prev?repeats+1:0;prev=target;
   const type=n===(level===1?8:Math.floor(times.length*.31))||n===(level===1?18:Math.floor(times.length*.76))?'bell':'snow';
   function make(k,t){return {due,lane:k,from:k-dir,type:t,wind:dir,bend:gust<0?0:gs[gust].start,speed:CATCH/cfg.lead,lead:cfg.lead};}
   seq.push(make(target,type));
   if(due-cfg.lead>=cfg.coalAt && (level>=3||n%3!==1)){
    const hazards=land.filter(k=>k!==target);
    const i=Math.floor(random()*hazards.length);seq.push(make(hazards[i],'coal'));
    // Narrow the gate only in calm air. All three textures remain readable; a reward lane is always safe.
    if(!dir&&level>=3&&n%(level===4?3:5)===0)seq.push(make(hazards[1-i],'coal'));
   }
  });
  return {seq,first};
 }
 function windAt(t,first,gs=gusts){
  const i=gs.findIndex(g=>t>=g.warn&&t<=g.end);if(i<0)return null;
  return {dir:i%2===0?first:-first,warning:t<gs[i].start};
 }
 function trackX(item,t,still){
  if(!item.wind||still)return X[item.lane];
  const a=Math.max(item.due-(item.lead||LEAD),item.bend);
  const u=Math.max(0,Math.min(1,(t-a)/(item.due-.28-a)));
  const k=u*u*(3-2*u);
  return X[item.from]+(X[item.lane]-X[item.from])*k;
 }
 const staticPaths=new Map();
 function outline(d){if(!staticPaths.has(d))staticPaths.set(d,new Path2D(d));return staticPaths.get(d)}
 const css=`
 .kitty-lab{display:grid;gap:.45rem;max-width:680px;margin:auto;color:var(--lab-ink,#39223c);font:inherit}
 .kitty-lab *{box-sizing:border-box}
 .kitty-lab button{min-height:44px;font:inherit;cursor:pointer;touch-action:manipulation}
 .kitty-lab button:focus-visible,.kitty-lab canvas:focus-visible{outline:3px solid #883d70;outline-offset:3px}
 .kitty-lab .kl-hud{display:flex;align-items:center;justify-content:space-between;gap:.5rem;flex-wrap:wrap;font-size:.95rem;font-weight:700}
 .kitty-lab .kl-hud span{font-variant-numeric:tabular-nums}
 .kitty-lab .kl-stage{position:relative;isolation:isolate;border:2px solid #697db3;border-radius:20px;overflow:hidden;background:#dbe8ff;box-shadow:0 6px 16px #303f6926;min-width:0}
 .kitty-lab canvas{display:block;width:100%;height:auto;max-height:47svh;min-height:120px;object-fit:fill;aspect-ratio:9/5;touch-action:manipulation}
 .kitty-lab .kl-cover{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:.3rem;text-align:center;padding:.5rem;background:linear-gradient(130deg,#f5edfff2,#fff8ebf2);color:#40305a}
 .kitty-lab .kl-cover[hidden]{display:none}
 .kitty-lab .kl-cover strong{font-size:clamp(1.05rem,3vw,1.5rem);line-height:1.04}
 .kitty-lab .kl-cover p{margin:0;max-width:38ch;line-height:1.17;font-size:.89rem}
 .kitty-lab button.kl-go{padding:.35rem 1rem;background:#744b90;color:#fff;border:1px solid #52336b;border-radius:999px;font-weight:700;line-height:1.05}
 .kitty-lab .kl-pick{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.35rem}
 .kitty-lab .kl-pick button,.kitty-lab .kl-pause{background:var(--lab-cream,#fff8e9);color:#403057;border:1px solid #ad8abd;border-radius:12px;padding:.18rem .4rem;line-height:1.08;min-width:0}
 .kitty-lab .kl-pick [aria-pressed=true]{color:#fff;background:#624880;border-color:#46346b;box-shadow:inset 0 0 0 2px #cababf}
 .kitty-lab .kl-phase{margin:0;padding:4px 8px;text-align:center;background:#f3e7d0;border-radius:8px;color:#51384b;font-weight:bold;font-size:.85rem;line-height:1.15;min-height:1.5em}
 .kitty-lab .kl-tip{margin:0;min-height:1.15em;color:#58446a;font-size:.82rem;line-height:1.12;text-align:center}
 @media(max-width:370px){.kitty-lab .kl-cover p,.kitty-lab .kl-tip{font-size:.77rem}}
 `;
 function drawGame(c,state,still){
   const {items,elapsed,catX,glow,paw,ledge}=state;
   const grad=c.createLinearGradient(0,0,0,H);
   grad.addColorStop(0,'#506093');grad.addColorStop(.59,'#858cc3');grad.addColorStop(1,'#eedafa');
   c.fillStyle=grad;c.fillRect(0,0,W,H);
   const circle=(x,y,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
   const shape=(d,fill,stroke,width=1)=>{const pp=outline(d);if(fill){c.fillStyle=fill;c.fill(pp)}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(pp)}};
   circle(462,42,26,'#ffecc6');circle(475,32,25,'#58679e');
   for(let i=0;i<48;i++){const x=(i*167+91)%W,y=(i*81+9+(still?0:elapsed*(i%3+4)))%187;circle(x,y,i%7===0?1.8:1,i%4===0?'#fff5cd':'#ece9ffab')}
   shape('M0 176Q49 154 115 189Q199 157 270 186Q337 154 414 181Q485 157 540 174V300H0Z','#bbc7ed');
   for(const [x,y,s] of [[22,192,1],[176,196,.66],[366,190,.8],[510,200,1]]){
    c.save();c.translate(x,y);c.scale(s,s);shape('M-25 0L-10-19H-20L-6-38H-13L0-65L13-38H6L20-19H10L25 0Z','#5b6b9b');shape('M-11-42L0-65L11-42L2-48L-2-42Z','#e7e7fc');c.restore();
   }
   // Warm windows and the fence carry the lobby palette into the night-time yard.
   shape('M26 172V146L49 128L72 146V170Z','#69668c','#62567a',1.8);
   shape('M21 147L49 124L77 147L71 149L49 132L26 150Z','#f1e7f2','#77729e',1.25);
   shape('M36 149H45V159H36ZM53 149H62V159H53Z','#ffdc9c');
   shape('M447 177V154L462 140L477 154V179Z','#756783');
   shape('M442 155L462 136L482 155L477 158L462 144L446 159Z','#e7e6f4');
   shape('M455 157H461V164H455ZM465 157H471V164H465Z','#ffe3a3');
   shape('M0 215Q108 169 239 223T540 216V300H0Z','#e8e3f7');
   // A short fence with the same warm string lights as the lobby; keep all marks
   // below the falling items and outside the centre lane so arrow cues stay clear.
   for(const [x,mirror] of [[5,1],[535,-1]]){
    c.save();c.translate(x,204);c.scale(mirror,1);
    shape('M-3-7Q13-3 27-9T57-13M-3 1Q14 5 28 0T57-5',null,'#ad9ab5',2);
    for(const [fx,fy] of [[5,0],[29,-3],[53,-7]]){
     c.save();c.translate(fx,fy);
     shape('M-2 4v-14l2-4 2 4V4Z','#ac99ae');
     shape('m-3-10 3-5 3 5z','#f8eff8');c.restore();
    }
    shape('M1-13Q18-6 28-14T55-17',null,'#8e849f',1.25);
    for(const [lx,ly] of [[7,-11],[17,-10],[29,-14],[40,-18],[51,-18]]){circle(lx,ly,3,'#fce4b555');circle(lx,ly,1.3,'#fff0c8')}
    c.restore()
   }
   for(let i=0;i<3;i++){
    const active=state.lane===i;
    c.fillStyle=active?'#fff6d633':'#2524510f';c.fillRect(39+i*160,0,142,H);
    c.strokeStyle=active?'#ffecc5b9':'#f3efff88';c.lineWidth=2;c.setLineDash([5,7]);c.beginPath();c.moveTo(X[i],9);c.lineTo(X[i],190);c.stroke();c.setLineDash([]);
    c.fillStyle=active?'#ffeece':'#c3bee8';c.beginPath();c.ellipse(X[i],257,54,9,0,0,6.29);c.fill();
   }
   for(const item of items){
    const y=CATCH-(item.due-elapsed)*item.speed;
    if(y<-20||y>269)continue;
    const x=trackX(item,elapsed,still);
    c.save();c.translate(x,y);
    if(item.wind&&item.due-elapsed>.45){c.save();c.scale(item.wind,1);shape('M14 1h12m-5-4 5 4-5 4',null,'#3c4d69',2.2);c.restore()}

    if(item.type==='bell'){
     circle(0,0,17,'#4e3865');circle(0,0,15,'#fff0c1');
     shape('M-10 5Q-6 2-6-4Q-6-11 0-11Q6-11 6-4Q6 2 10 5Z','#f3ac50','#8a4d39',1.8);circle(0,8,2.4,'#a95939');
    }else if(item.type==='coal'){
     circle(0,0,16,'#fff0ff');shape('M-11-7L-3-12L10-7L13 3L6 10L-6 11L-12 5Z','#493b66','#251d3a',1.5);shape('M-6-5L1-8L6-5',null,'#b398ce',1.6);
    }else{
     circle(0,0,15,'#545788');circle(0,0,13,'#e5f3ff');
     c.strokeStyle='#527baf';c.lineWidth=1.6;c.lineCap='round';
     for(let r=0;r<6;r++){c.rotate(Math.PI/3);shape('M0 0V-10M-3-5L0-8L3-5',null,'#527baf',1.6)}
    }
    c.restore();
   }
   c.save();c.translate(catX,244);
   const turn=state.face, running=still?0:Math.min(1,Math.abs(X[state.lane]-catX)/40);
   const gait=running*Math.sin(elapsed*24);
   const flinch=still?0:Math.min(1,state.bump*4), miss=Math.min(1,state.miss*3.5);
   c.translate(0,gait*1.6+flinch*4+miss*2);

   if(glow>0){c.beginPath();c.ellipse(0,4,43+(still?0:Math.sin(elapsed*8)*3),10,0,0,6.29);c.strokeStyle='#c18036';c.lineWidth=3;c.stroke()}
   c.lineCap='round';c.lineJoin='round';
   c.save();c.scale(-turn,1);c.translate(21,2);c.rotate((still?0:Math.sin(elapsed*4)*.08)-running*.5+flinch*.45);
   shape('M0 0Q28-1 27-16Q27-25 16-21',null,'#554957',9);
   shape('M0 0Q28-1 27-16Q27-25 16-21',null,'#9b909a',6);
   shape('M22-4l3 2m.5-12 3 2',null,'#655969',2.5);
   c.restore();
   for(const side of [-1,1]){c.save();c.translate(side*14,11);c.rotate(gait*side*.33);
    shape('M-4-3q4-3 8 0l2 9q-5 4-12 1z','#d1c5c6','#554957',1.8);c.restore()}

   shape('M-33 10Q-34-4-22-9L20-9Q34-4 33 10Z','#c2b9ba','#574956',2.4);
   shape('M-30-14L-32-37Q-32-42-27-39L-13-31Q0-34 13-31L27-39Q32-42 32-37L30-14Q31 3 0 4Q-31 3-30-14Z','#d4cacc','#574956',2.8);
   shape('M-28-34L-19-28L-27-23ZM28-34L19-28L27-23Z','#e8a7b3');
   shape('M-19-29Q-14-31-9-31Q-10-25-16-22ZM18-29Q13-31 8-31Q12-26 19-25Z','#91848f');
   shape('M-3-31L0-25L3-31M-29-18l8 3m-7 2 6 2m49-7-8 3m7 2-6 2',null,'#8e828e',2.2);
   if(state.bump>0){shape('M-17-15l8-2m-8 0 8 2m18 0 8-2m-8 0 8 2',null,'#463946',2.4)}
   else if(miss>0){shape('M-16-15q4-4 8-1m16 0q4-3 8 1',null,'#463946',2.2)}
   else for(const side of [-1,1]){const ex=side*12;circle(ex,-16,4.7,'#50424c');circle(ex,-16,3.7,'#a5a774');circle(ex+turn*.55,-16,2.35,'#463946');circle(ex-1,-18,1,'#fff6dc')}
circle(0,-11,2.5,'#bc718b');circle(-17,-9,3,'#f3bbc1');circle(17,-9,3,'#f3bbc1');
   shape('M-6-6Q-3-3 0-7Q3-3 6-6',null,'#644873',1.6);
   shape('M-23 1Q0 8 24 1L17 10Q3 16-18 10ZM13 9L29 10L23 24L13 18Z','#e7959e','#713f65',2.2);
   const near=items.find(a=>a.type!=='coal'&&a.lane===state.lane&&a.due-elapsed<.36);
   const reach=paw>0?Math.min(1,paw*6):near?Math.min(1,(.36-near.due+elapsed)*2.1):0;
   if(reach>0){
    c.save();c.scale(turn,1);c.translate(25,-3-reach*6);c.rotate(-.45-.5*reach);shape('M-6 8V-13Q-5-21 0-19Q6-19 6-13V8Z','#fff6eb','#4b375b',2.2);circle(0,-13,2.8,'#da9cab');c.restore();
   }
   c.restore();
   c.strokeStyle='#fff9ff77';c.lineWidth=1.4;c.beginPath();c.moveTo(6,CATCH);c.lineTo(W-6,CATCH);c.stroke();
   if(ledge&&ledge.until>elapsed&&!still){c.textAlign='center';c.font='bold 17px sans-serif';c.fillStyle=ledge.good?'#593969':'#683750';c.fillText(ledge.text,catX,193)}
 }
 games.kitty={
  levels, title:'Китти ловит снежинки', subtitle:'35 секунд · снег, угольки и порывы ветра', icon:'❄',
  description:'Лови снежинки, обходи угольки. Смотри на стрелку ветра. Золотой колокольчик ненадолго притягивает снежинки с соседних дорожек.',
  start(host,api){
   const level=Math.min(4,Math.max(1,Math.trunc(Number(api.level)||1))), cfg=levels[level-1];
   const doc=host.ownerDocument, board=doc.createElement('section');board.className='kitty-lab';
   board.innerHTML=`<style>${css}</style><div class="kl-hud"><span data-time>⏱ 35 с</span><span data-score>❄ 0</span><span data-chain>Серия: 0</span><button type="button" class="kl-pause" hidden>Пауза</button></div><div class="kl-phase" role="status" aria-live="polite"></div><div class="kl-stage"><canvas tabindex="0" aria-label="Поле с тремя дорожками. Стрелки или клавиши 1, 2, 3 меняют дорожку"></canvas><div class="kl-cover"><strong>${cfg.title}</strong><p>${cfg.goal} Выбирай дорожку тапом или клавишами 1–3. Уголёк сбивает серию, стрелка подсказывает ветер.</p><button class="kl-go" type="button">Начать</button></div></div><div class="kl-pick" role="group" aria-label="Дорожки Китти"><button type="button" aria-pressed="false">← Слева</button><button type="button" aria-pressed="true">↑ Центр</button><button type="button" aria-pressed="false">Справа →</button></div><p class="kl-tip" role="status">Лови снежинки. Угольки лучше пропускать.</p>`;
   host.append(board);
   const q=s=>board.querySelector(s), canvas=q('canvas'), c=canvas.getContext('2d'), btns=[...board.querySelectorAll('.kl-pick button')], time=q('[data-time]'), score=q('[data-score]'), chain=q('[data-chain]'), cover=q('.kl-cover'), pauseBtn=q('.kl-pause'), go=q('.kl-go'), tip=q('.kl-tip'),phaseTag=q('.kl-phase');
   const dpr=Math.min(window.devicePixelRatio||1,2), reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   canvas.width=W*dpr;canvas.height=H*dpr;c.setTransform(dpr,0,0,dpr,0,0);
   let done=false, active=false, raf=0,last=0;
   let points=0,streak=0,best=0,caught=0,bells=0,glowEnd=0,read=0;
   const run=route(Math.random,level),s={items:[],elapsed:0,lane:1,catX:X[1],glow:0,paw:0,ledge:null,face:1,bump:0,miss:0};
   function stageText(){
    if(s.elapsed<cfg.coalAt)return 'I · Тихий снегопад';
    if(s.elapsed<cfg.winds[0].warn)return 'II · Осторожно, угольки!';
    const wind=windAt(s.elapsed,run.first,cfg.winds);
    return !wind?'III · Затишье':('III · '+(wind.warning?'Скоро ветер ':'Ветер ')+(wind.dir>0?'вправо →':'влево ←'));
   }
   phaseTag.textContent=stageText();

   let bellNotice=false;
   const say=(t,bell=false)=>{bellNotice=bell;if(tip.textContent!==t)tip.textContent=t};
   const snd=(name)=>api.sound?.(name);
   function lane(i){
    if(done||!active)return;
    const newLane=Math.max(0,Math.min(2,i));
    if(newLane===s.lane)return;
    s.face=newLane>s.lane?1:-1;s.lane=newLane;btns.forEach((b,j)=>b.setAttribute('aria-pressed',j===s.lane?'true':'false'));
   }
   function paint(){drawGame(c,s,reduced)}
   function cleanup(){
    if(done)return;done=true;active=false;cancelAnimationFrame(raf);
    doc.removeEventListener('visibilitychange',visibility);
    api.signal?.removeEventListener('abort',cleanup);
    board.remove();
   }
   function finish(){
    if(done)return;
    cleanup();
    const won=points>=cfg.points&&best>=cfg.chain;
    api.finish({score:points,won,best,label:won?(points>=35?'Снежная магия!':'Ловкая лапка!'):'До следующего снегопада!',details:`Очки: ${points}/${cfg.points} · Лучшая серия: ${best}/${cfg.chain} · Колокольчики: ${bells}`});
   }
   function pause(){
    if(!active)return;
    active=false;cancelAnimationFrame(raf);cover.hidden=false;
    cover.querySelector('strong').textContent='Лапки отдыхают';cover.querySelector('p').textContent='Время остановлено. Продолжай, когда удобно.';go.textContent='Продолжить';pauseBtn.disabled=true;
   }
   function visibility(){if(doc.hidden)pause()}
   function hit(item){
    const near=Math.abs(s.lane-item.lane);
    if(item.type==='coal'){
     if(!near){s.bump=.34;streak=0;points=Math.max(0,points-2);snd('miss');say('Уголёк: −2 очка, серия сброшена.');s.ledge={until:s.elapsed+.55,good:false,text:'−2'}}
    }else if(near===0||(item.type==='snow'&&s.elapsed<glowEnd&&near===1)){
     s.paw=.28;if(near===1)s.face=Math.sign(item.lane-s.lane);
     if(item.type==='bell'){bells++;points+=2;glowEnd=s.elapsed+cfg.bell;snd('bonus');say('Колокольчик! Можно ловить и на соседней дорожке.',true);s.ledge={until:s.elapsed+.55,good:true,text:'+2 ✦'}}
     else{caught++;streak++;best=Math.max(best,streak);const gain=streak%4===0?3:1;points+=gain;snd(gain===3?'bonus':'pick');if(gain===3)say('Серия! Четыре подряд дают +3.');s.ledge={until:s.elapsed+.5,good:true,text:'+'+gain}}
    }else if(item.type==='snow'){streak=0;s.miss=.22;}
   }
   function tick(now){
    if(done||!active)return;
    const dt=Math.max(0,Math.min(.10,(now-last)/1000));last=now;
    s.elapsed=Math.min(LENGTH,s.elapsed+dt);
    while(read<run.seq.length&&run.seq[read].due-cfg.lead<=s.elapsed)s.items.push(run.seq[read++]);
    const note=stageText();if(phaseTag.textContent!==note)phaseTag.textContent=note;
    s.bump=Math.max(0,s.bump-dt);s.miss=Math.max(0,s.miss-dt);
    while(s.items.length&&s.items[0].due<=s.elapsed)hit(s.items.shift());
    s.paw=Math.max(0,s.paw-dt);s.glow=Math.max(0,glowEnd-s.elapsed);
    if(reduced)s.catX=X[s.lane];else s.catX+=(X[s.lane]-s.catX)*(1-Math.exp(-dt*22));
    time.textContent='⏱ '+Math.ceil(LENGTH-s.elapsed)+' с';score.textContent='❄ '+points+'/'+cfg.points;chain.textContent='Серия: '+streak+' · лучшая '+best+'/'+cfg.chain;
    if(s.glow===0&&bellNotice)say('Лови снежинки. Угольки лучше пропускать.');
    paint();
    if(s.elapsed>=LENGTH)finish();else raf=requestAnimationFrame(tick);
   }
   function resume(){
    if(done||active)return;active=true;cover.hidden=true;pauseBtn.hidden=false;pauseBtn.disabled=false;
    last=performance.now();canvas.focus({preventScroll:true});raf=requestAnimationFrame(tick);
   }
   if(api.signal?.aborted){cleanup();return cleanup}
   api.signal?.addEventListener('abort',cleanup,{once:true});doc.addEventListener('visibilitychange',visibility);
   btns.forEach((b,j)=>b.addEventListener('click',()=>lane(j)));
   canvas.addEventListener('pointerdown',e=>{const r=canvas.getBoundingClientRect();lane(Math.floor(3*(e.clientX-r.left)/r.width))});
   board.addEventListener('keydown',e=>{
    if(!active)return;
    const nextLane=({'ArrowLeft':s.lane-1,'ArrowRight':s.lane+1,'ArrowUp':1,'a':s.lane-1,'d':s.lane+1,'A':s.lane-1,'D':s.lane+1,'1':0,'2':1,'3':2})[e.key];
    if(nextLane!==undefined){e.preventDefault();lane(nextLane)}
    else if(e.key.toLowerCase()==='p'){e.preventDefault();pause();go.focus({preventScroll:true})}
   });
   go.addEventListener('click',resume);pauseBtn.addEventListener('click',()=>{pause();go.focus({preventScroll:true})});
   paint();go.focus({preventScroll:true});
   return cleanup;
  }
 };
})();
