/* Release lab: connect the stars with one unbroken, unrepeated thread. */
(() => {
 'use strict';
 const maps=[
  {name:'Записка в кармане',kicker:'От Димы',reveal:'«Оставил тебе самое тёплое место у окна».',tip:'У конверта есть два пути по краю и один через клапан.',nodes:[[65,55],[251,55],[251,151],[65,151],[158,112]],edges:[[0,1],[1,2],[2,3],[3,0],[0,4],[4,1]],from:0,
   art:'<path d="M65 55H251V151H65Z" fill="#eece86" fill-opacity=".29"/><path d="m65 151 68-53m118 53-68-53" fill="none" stroke="#f1c894" opacity=".8"/><path d="M158 121c-13-8-16-13-12-17 4-4 9-2 12 1 4-4 9-5 12-1 4 5 0 11-12 17Z" fill="#e9979b"/>'},
  {name:'Китти ловит луну',kicker:'От Маши',reveal:'Китти нарисовал на стекле усы. Получилось очень похоже!',tip:'Линии через нос не обязаны быть последними.',nodes:[[84,98],[77,39],[151,66],[225,36],[236,99],[207,150],[111,148],[158,113]],edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[0,7],[7,4]],from:0,
   art:'<path d="m84 98-7-59 74 27 74-30 11 63-29 51-96-2Z" fill="#acbdcd" fill-opacity=".30"/><path d="m87 55 18 10-17 5m124-16-18 10 18 4" fill="#e194a8"/><path d="m123 94 6-4 6 3m46 0 6-4 6 2m-42 29q4 5 8 0 3 6 8 1M105 111l-31 6m34 0-28 12m128-16 30 4m-30 3 27 10" fill="none" stroke="#f8dabb" stroke-width="2.4" stroke-linecap="round"/>'},
  {name:'Чай после прогулки',kicker:'Для нас двоих',reveal:'Две кружки, один плед. Небо можно оставить включённым.',tip:'У каждого ушка кружки два входа. Прежде чем уйти к другому краю, посмотри, все ли линии здесь горят.',nodes:[[82,66],[139,66],[136,138],[82,138],[45,118],[44,85],[183,66],[243,66],[243,138],[186,138],[278,85],[278,117],[163,174]],edges:[[0,1],[1,2],[2,3],[3,0],[0,5],[5,4],[4,3],[6,7],[7,8],[8,9],[9,6],[7,10],[10,11],[11,8],[3,12],[12,8]],from:0,
   art:'<path d="M82 66h57l-3 72H82Z" fill="#e8a7a5" fill-opacity=".4"/><path d="M183 66h60v72h-57Z" fill="#99c9c4" fill-opacity=".4"/><path d="M102 57c-10-12 12-13 3-27m15 25c-8-9 7-11 3-20m79 22c-9-13 10-15 3-27m15 25c-8-9 7-12 3-20" fill="none" stroke="#fff0dc" stroke-width="2" stroke-linecap="round"/><path d="M110 113c-13-8-14-13-10-16 4-4 8-1 10 1 3-3 7-5 10-2 5 4 2 10-10 17Zm103 0c-13-8-14-13-10-16 4-4 8-1 10 1 3-3 7-5 10-2 5 4 2 10-10 17Z" fill="#f3cdaa"/>'}
 ];
 // The original three keepsakes remain part of the four chapters. Every route is an authored drawing.
 const newMaps=[
  {name:'Варежка для прогулки',kicker:'От Маши',reveal:'«Вторая варежка у меня. Придётся идти вдвоём!»',tip:'Манжету и большой палец соединяет одна короткая складка.',nodes:[[99,136],[89,91],[93,49],[113,32],[146,30],[167,47],[181,78],[202,60],[223,72],[219,93],[180,132],[176,154],[108,160]],edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11],[11,12],[12,0],[0,10]],from:0,
   art:'<path d="M99 136 89 91 93 49 113 32 146 30 167 47 181 78 202 60 223 72 219 93 180 132 176 154 108 160Z" fill="#ca8b9b" opacity=".58"/><path d="m125 73 18 23m-23-4 26-15m-15-6 7 28m-28 43 2 11m9-12 2 11m9-11 2 10m9-11 2 8m8-11 2 8" stroke="#ffe0bf" stroke-width="2" fill="none"/>'},
  {name:'Фонарик у калитки',kicker:'От Димы',reveal:'«Не пропустишь наш двор: у калитки горит свет».',tip:'Внутреннее стекло фонарика можно обойти петлёй; обод не нужно заканчивать первым.',nodes:[[100,64],[160,25],[220,64],[203,148],[160,169],[117,148],[160,75],[183,103],[160,135],[137,103]],edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6],[6,2],[6,7],[7,8],[8,9],[9,6],[3,5],[5,8],[8,3]],from:0,
   art:'<path d="m100 64 60-39 60 39-17 84-43 21-43-21Z" fill="#e1ae67" opacity=".40"/><path d="m160 75 23 28-23 32-23-32Z" fill="#ffda91" opacity=".7"/><path d="M149 47q11-28 22 0m-16 80q-6-13 5-27 12 20 4 27" stroke="#ffe1a0" fill="#e3a165"/>'},
  {name:'Ночная сова',kicker:'От Китти',reveal:'Китти весь вечер следил за совой. Сова, кажется, следила за Китти.',tip:'Стрелку можно пройти лишь по острию. Сверяйся с ней, прежде чем соединять глаза и крыло.',nodes:[[80,67],[75,30],[130,56],[186,56],[245,30],[240,67],[233,126],[194,155],[130,159],[89,128],[115,90],[155,78],[201,90],[159,118],[112,120],[204,119]],edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,0],[0,10],[10,11],[11,12],[12,5],[10,13],[13,12],[12,15],[15,13],[13,14],[14,10]],from:0,
   art:'<path d="m80 67-5-37 55 26h56l59-26-5 37-7 59-39 29-64 4-41-31Z" fill="#ae9dbb" opacity=".55"/><path d="m147 107 12 11 12-11Z" fill="#eabc7b"/><circle cx="117" cy="84" r="13" fill="#f3d9a1"/><circle cx="201" cy="84" r="13" fill="#f3d9a1"/><circle cx="118" cy="86" r="6" fill="#41405a"/><circle cx="199" cy="86" r="6" fill="#41405a"/><path d="m135 133 6 5 6-5m10 3 6 5 6-5" fill="none" stroke="#e0cfd3"/>'},
  {name:'Ёлка во дворе',kicker:'Для нас двоих',reveal:'Это та самая ёлка у дома, только теперь она светится и в небе.',tip:'Сначала найди линии с ключиками. Навесной замок на другой ветке откроется после ключа с таким же номером.',nodes:[[160,20],[121,64],[93,99],[62,144],[135,147],[137,172],[184,171],[185,146],[256,143],[225,98],[197,62],[160,66],[159,102],[160,144]],edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,0],[1,11],[11,10],[2,12],[12,9],[9,11],[11,2],[4,13],[13,7],[7,12],[12,4]],from:1,
   art:'<path d="m160 20-39 44-28 35-31 45 73 3 2 25 47-1 1-25 71-3-31-45-28-36Z" fill="#84b4a2" opacity=".5"/><path d="m135 147 50-1-1 25-47 1Z" fill="#c59e87"/><circle cx="145" cy="74" r="4" fill="#e9a29e"/><circle cx="183" cy="88" r="4" fill="#dfce95"/><circle cx="116" cy="124" r="5" fill="#b9bbdd"/><circle cx="208" cy="125" r="5" fill="#eab299"/>'},
  {name:'Ключ от обсерватории',kicker:'Финальная открытка',reveal:'«Маш, звёзды подождут. Пойдём пить чай?»',tip:'Кольцо ключа, сердечко и зубцы связаны одной нитью. Два замка помечены номерами; стрелки показывают направление.',nodes:[[80,39],[120,29],[149,49],[149,99],[119,118],[79,109],[57,76],[85,65],[119,60],[121,91],[89,91],[177,84],[214,84],[251,84],[270,98],[250,119],[233,102],[214,126],[196,102],[176,101]],edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[0,7],[7,8],[8,9],[9,10],[10,7],[7,5],[5,9],[9,4],[4,10],[10,5],[3,11],[11,12],[12,13],[13,14],[14,15],[15,16],[16,17],[17,18],[18,19],[19,3],[12,18],[18,16],[16,12]],from:0,
   art:'<path d="m80 39 40-10 29 20v50l-30 19-40-9-22-33Z" fill="#d5aa64" opacity=".34"/><path d="m149 84h102l19 14-20 21-17-17-19 24-18-24-47-3Z" fill="#e4bc75" opacity=".55"/><path d="M103 89q-23-17-13-24 8-6 13 3 6-9 13-3 10 8-13 24Z" fill="#c88b9b"/>'}
 ];
 const owl=newMaps[2];
 maps[2].arrows={5:5,12:10};
 owl.arrows={1:1,12:11};
 newMaps[3].arrows={5:5,8:8};newMaps[3].locks=[{key:11,gate:3},{key:13,gate:7}];
 newMaps[4].arrows={9:8,18:11};newMaps[4].locks=[{key:7,gate:17},{key:10,gate:26}];
 const chapters=[[maps[0],newMaps[0]],[maps[1],newMaps[1]],[maps[2],owl],[newMaps[3],newMaps[4]]];
 const levels=[
  {title:'Записка и варежка',goal:'Прояви две открытки: пройди по каждой линии ровно раз.'},
  {title:'Усы и огонёк',goal:'Распутай развилки Китти и фонарика, не бросая незажжённых петель.'},
  {title:'Падающие звёзды',goal:'Зажги две картины, проходя отмеченные стрелками линии только по направлению.'},
  {title:'Ключ от неба',goal:'Пройди две карты со стрелками. Зажги ключ №1 или №2, чтобы открыть замок с этим номером.'}
 ];
 const has=(mask,i)=>!!(mask&(1<<i));
 const closed=(m,i,mask)=>m.locks?.find(k=>k.gate===i&&!has(mask,k.key));
 const neighbors=(map,node,mask)=>map.edges.flatMap(([a,b],i)=>has(mask,i)||closed(map,i,mask)||(map.arrows?.[i]!=null&&map.arrows[i]!==node)?[]:a===node?[{to:b,idx:i}]:b===node?[{to:a,idx:i}]:[]);
 const complete=(map,mask)=>mask===(1<<map.edges.length)-1;
 function guide(map,node,mask){
  const failed=new Set(),dfs=(at,used)=>{
   if(complete(map,used))return [];
   const key=at+':'+used;if(failed.has(key))return null;
   // If the remaining undirected graph already split, later unlocks cannot reconnect it.
   const todo=[at],seen=new Set(todo);
   for(let j=0;j<todo.length;j++){let v=todo[j];map.edges.forEach(([a,b],i)=>{if(!has(used,i)&&(a===v||b===v)){const n=a===v?b:a;if(!seen.has(n)){seen.add(n);todo.push(n);}}});}
   if(map.edges.some(([a],i)=>!has(used,i)&&!seen.has(a))){failed.add(key);return null;}
   for(const e of neighbors(map,at,used)){const out=dfs(e.to,used|1<<e.idx);if(out)return [e.to,...out];}
   failed.add(key);return null;
  };return dfs(node,mask);
 }
 if(typeof module!=='undefined'&&module.exports&&typeof window==='undefined'){module.exports={maps:chapters.flat(),chapters,levels,neighbors,complete,guide};return;}
 const css=`
.st-observatory{--night:#172640;--paper:#f9f4e8;--main:#263347;text-align:left;max-width:680px;margin:auto;color:var(--main);line-height:1.35;font-family:inherit}.st-observatory *{box-sizing:border-box}.st-observatory .st-panel{border:1px solid #d5ccba;border-radius:20px;padding:clamp(10px,2.5vw,19px);background:var(--paper)}.st-observatory p{margin:6px 0}.st-observatory h3{margin:4px 0;font-size:clamp(1.14rem,4vw,1.55rem);color:#29354a}.st-observatory .st-tag{font-size:.77rem;letter-spacing:.11em;text-transform:uppercase;font-weight:800;color:#66506d}
.st-observatory button{cursor:pointer;min-height:44px;background:white;color:#263347;padding:6px 11px;font:inherit;border:1px solid #b2aebe;border-radius:11px}.st-observatory button:focus-visible{outline:3px solid #a34a62;outline-offset:2px}.st-observatory button:disabled{opacity:.5;cursor:default}.st-observatory .st-main{background:#374268;color:#fff4d8;border-color:#374268;font-weight:800}.st-observatory .st-open-copy{display:grid;gap:8px;margin:12px 0 14px}.st-observatory .st-open-copy strong{color:#69495c}.st-observatory .st-hud{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}.st-observatory .st-badge{border:1px solid #c5bacc;border-radius:999px;font-weight:750;background:#efe9ee;padding:4px 9px;font-size:.85rem}
.st-observatory svg.st-field{width:100%;max-width:495px;display:block;margin:7px auto;border-radius:15px;touch-action:none;user-select:none;aspect-ratio:320/194;background:#152039}.st-observatory .st-glow{animation:st-ripple 1.8s ease-in-out infinite;transform-box:fill-box;transform-origin:center}.st-observatory .st-ink{animation:st-show .72s ease-out both}.st-observatory .st-new{stroke-dasharray:1;stroke-dashoffset:0;animation:st-stitch .24s ease-out}
.st-observatory .st-legend{font-size:.84rem;text-align:center;color:#51455c;font-weight:650}.st-observatory .st-legend:empty{display:none}.st-observatory .st-status{font-size:.94rem;min-height:2.5em;color:#3d3b4e}.st-observatory .st-choices,.st-observatory .st-tools,.st-observatory .st-footer{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center}.st-observatory .st-choices button{font-weight:750;background:#e8eff1}.st-observatory .st-choices .st-hintstar{background:#ffdf91;border-color:#a9731f}.st-observatory .st-tools{margin-top:7px}.st-observatory .st-tools button{font-size:.82rem}.st-observatory .st-footer{margin:7px 0}
@keyframes st-show{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}@keyframes st-ripple{50%{opacity:.42;transform:scale(1.13)}}@keyframes st-stitch{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@media(prefers-reduced-motion:reduce){.st-observatory .st-new,.st-observatory .st-ink,.st-observatory .st-glow{animation:none}}
`;
 const dotString=(n)=>Array.from({length:n},(_,i)=>'<circle cx="'+((17+i*73)%318+1)+'" cy="'+((13+i*29)%155+1)+'" r="'+(i%4===0?'.85':'.45')+'" fill="#fff2cd" opacity="'+(i%3===0?'.72':'.45')+'"/>').join('');
 const sky='<rect width="320" height="194" rx="11" fill="#192a46"/><path d="M0 26q82-20 142 6T320 29V0H0Z" fill="#2a405a"/><path d="M0 139q65-21 118 3t110-4 92-1v57H0Z" fill="#213956"/>'+dotString(43)+'<path d="M15 169 34 153l20 16h-5v21H20v-21Zm247 3 19-17 21 17h-5v18h-29v-18Z" fill="#102337"/><path d="M23 171h4v5h-4zm8 0h4v5h-4zm249 3h7v7h-7z" fill="#f9d99a"/><path d="M0 187q60-8 119-.5t103 0 98 .5v7H0Z" fill="#8bb1be"/>';
 function svg(map,at,mask,last,hinted){
  const won=complete(map,mask),opts=neighbors(map,at,mask);
  const lines=map.edges.map(([a,b],i)=>{
   const [x,y]=map.nodes[a],[u,v]=map.nodes[b],on=mask&(1<<i);
   const locked=closed(map,i,mask),dir=map.arrows?.[i],route=map.locks??[],key=route.findIndex(k=>k.key===i),gate=route.findIndex(k=>k.gate===i),mx=(x+u)/2,my=(y+v)/2;
   let badge='';
   if(dir!=null&&!on){const ang=Math.atan2(dir===a?v-y:y-v,dir===a?u-x:x-u)*180/Math.PI;badge='<g transform="translate('+mx+' '+my+') rotate('+ang+')"><path d="m-4-3 6 3-6 3" fill="none" stroke="#f8d990" stroke-width="2"/></g>';}
   if((key>=0||gate>=0)&&!on){const tag=key>=0?key+1:gate+1;badge='<g transform="translate('+mx+' '+my+')"><rect x="-8" y="-6" width="16" height="12" rx="4" fill="#24324b" stroke="'+(locked?'#efadb1':'#a9ded5')+'" stroke-width=".8"/>'+(key>=0?'<path d="M-5-1.6a1.6 1.6 0 1 0 0 .1m1.4 1.1 3 3m-1-1 1-1" fill="none" stroke="#c6eae1" stroke-width="1.2"/>':'<path d="M-5-.8v-1.7a2 2 0 0 1 4 0v1.7m-5 .3h6v4h-6Z" fill="none" stroke="'+(locked?'#efadb1':'#a9ded5')+'" stroke-width="1"/>')+'<text x="3.3" y="2.9" text-anchor="middle" fill="#fff5de" font-size="7" font-weight="800">'+tag+'</text></g>';}
   return '<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+(on?'#ffd88d':locked?'#d898a3':'#acbbcc')+'" stroke-width="'+(on?'2.6':'1.4')+'"'+(on?'':' stroke-dasharray="'+(locked?'1 4':'3.5 3.5')+'"')+(i===last?' class="st-new" pathLength="1"':'')+' stroke-linecap="round"/>'+badge;
  }).join('');
  const nodes=map.nodes.map(([x,y],i)=>{
   const can=opts.some(e=>e.to===i),current=i===at,show=can||current;
   return '<g transform="translate('+x+' '+y+')">'+(current&&!won?'<circle r="12" class="st-glow" fill="none" stroke="#ffe1a4" stroke-width="1.5"/>':'')+(hinted===i&&!won?'<circle r="13" fill="none" stroke="#f9c374" stroke-width="2.5" stroke-dasharray="2 2"/>':'')+(won?'<path d="m0-4 1.3 2.5 2.8 1.2-2.8 1.3L0 4l-1.3-3-2.8-1.3 2.8-1.2Z" fill="#ffe5aa"/>':'<circle r="'+(show?8.3:6.7)+'" fill="'+(current?'#ffde8a':can?'#d8f1ed':'#31435f')+'" stroke="'+(show?'#e1eadc':'#b1c0d0')+'" stroke-width=".8"/><text text-anchor="middle" y="3" font-family="system-ui,sans-serif" font-size="8.6" font-weight="730" fill="'+(show?'#253348':'#eff3ee')+'">'+(i+1)+'</text>')+'</g>';
  }).join('');
  return '<svg class="st-field" viewBox="0 0 320 194" role="img" aria-label="Звёздная карта. Текущая звезда '+(at+1)+'. Нить проходит по пунктирным линиям.">'+sky+(won?'<g class="st-ink">'+map.art+'</g>':'')+lines+nodes+'</svg>';
 }
 function start(host,api){
  const el=document.createElement('section');el.className='st-observatory';el.tabIndex=-1;
  const chapter=Math.max(1,Math.min(4,Math.trunc(Number(api.level)||1)))-1,series=chapters[chapter],chapterInfo=levels[chapter];
  let mode='intro',level=0,map=series[0],at=0,mask=0,trail=[],points=0,helped=false,backtracked=false,mark=-1,drag=null,live=true;
  const local=new AbortController(),signal=local.signal;
  const $=s=>el.querySelector(s),opt=()=>neighbors(map,at,mask);
  function edgeLabel(to){const i=opt().find(e=>e.to===to)?.idx;if(i==null)return '';const k=map.locks?.findIndex(l=>l.key===i)??-1;return k>=0?' · ключ '+(k+1):(map.arrows?.[i]!=null?' · стрелка':'');}
  function clean(){if(!live)return;live=false;local.abort();api.signal?.removeEventListener('abort',clean);el.remove();}
  if(api.signal?.aborted)return clean;api.signal?.addEventListener('abort',clean,{once:true});host.append(el);
  function card(html){el.innerHTML='<style>'+css+'</style><div class="st-panel">'+html+'</div>';}
  function tell(text){$('[data-info]').textContent=text;}
  function tone(hz){api.sound?.(hz);}
  function board(fresh=-1){
   $('[data-view]').innerHTML=svg(map,at,mask,fresh,mark);
   $('[data-legend]').textContent=map.locks?map.locks.map((k,i)=>'Замок №'+(i+1)+': '+(has(mask,k.key)?'открыт':'ищи ключ')).join(' · '):(map.arrows?'Стрелка на линии указывает единственное направление.':'');
   $('[data-counter]').textContent='Линии: '+trail.length+' / '+map.edges.length;
   $('[data-options]').innerHTML=mode==='draw'?opt().map(({to})=>'<button type="button" class="'+(to===mark?'st-hintstar':'')+'" data-star="'+to+'">К звезде '+(to+1)+edgeLabel(to)+'</button>').join(''):'';
   $('[data-do="undo"]').disabled=mode!=='draw'||!trail.length;
   $('[data-do="hint"]').disabled=mode!=='draw';
   $('[data-do="reset"]').disabled=mode!=='draw'||!trail.length;
  }
  function launch(reset=false){
   map=series[level];mask=0;at=map.from;trail=[];mark=-1;drag=null;mode='draw';if(!reset){backtracked=false;helped=false;}
   card('<header class="st-hud"><div><div class="st-tag">Открытка '+(level+1)+' из '+series.length+' · '+map.kicker+'</div><h3>'+map.name+'</h3></div><span class="st-badge" data-counter></span></header><div data-view></div><p class="st-legend" data-legend></p><p data-info class="st-status" role="status" aria-live="polite"></p><div class="st-choices" data-options role="group" aria-label="Доступные соседние звёзды"></div><div class="st-tools"><button type="button" data-do="undo">↶ Назад</button><button type="button" data-do="hint">Подсказка</button><button type="button" data-do="reset">С начала</button></div><div class="st-footer" data-footer></div>');
   board();tell('Начни с золотой звезды №'+(at+1)+'. '+(chapter===0&&level===0?'Тяни нить или касайся соседних звёзд.':map.tip));el.focus({preventScroll:true});
  }
  function move(to){
   if(mode!=='draw'||!live||to===at)return false;
   const e=opt().find(e=>e.to===to);
   if(!e){const i=map.edges.findIndex(([a,b])=>(a===at&&b===to)||(a===to&&b===at)),lock=i>=0&&closed(map,i,mask);
    tell(i>=0&&has(mask,i)?'Эта линия уже горит. Нельзя пройти по ней дважды.':lock?'Линия пока на замке. Сначала пройди ключ №'+(map.locks.indexOf(lock)+1)+'.':i>=0&&map.arrows?.[i]!=null?'По этой линии можно идти только в сторону золотой стрелки.':'Нужна соседняя звезда, к которой ещё ведёт пунктир.');return false;}
   trail.push({prev:at,edge:e.idx});at=to;mask|=1<<e.idx;mark=-1;
   if(complete(map,mask)){
    mode='reveal';drag=null;points+=100+(helped?0:15)+(backtracked?0:10);tone(880);tell(map.reveal);
    $('[data-footer]').innerHTML='<button data-do="next" type="button" class="st-main">'+(level===series.length-1?'Собрать ночное небо':'Следующее созвездие →')+'</button>';
   }else{tone([392,440,523,587,659][trail.length%5]);tell(opt().length?'Нить у звезды '+(at+1)+'. Следуй по пунктиру.':'Нить зашла в тупик. Можно отменить последний ход, не теряя остальные линии.');}
   board(e.idx);
   if(mode==='reveal')$('[data-do="next"]').focus({preventScroll:true});return true;
  }
  card('<div class="st-tag">Зимняя обсерватория · уровень '+(chapter+1)+' из 4 · без таймера</div><h3>'+chapterInfo.title+'</h3><div class="st-open-copy"><p>За окном спрятаны две картинки: «'+series[0].name+'» и «'+series[1].name+'». '+chapterInfo.goal+'</p><p><strong>Правило:</strong> начни с золотой звезды и пройди по каждой пунктирной линии ровно раз. К одной звезде возвращаться можно.'+(chapter>=2?' Золотая стрелка пропускает нить только по острию.':'')+(chapter===3?' Розовый пунктир закрыт до прохода ключика с тем же номером.':'')+'</p><p>Веди пальцем или нажимай на звёзды и кнопки. На клавиатуре: ← → для выбора, Enter для хода. Таймера нет, ход можно вернуть.</p></div><button data-do="start" type="button" class="st-main">Выглянуть в окно →</button>');
  el.addEventListener('click',ev=>{
   const b=ev.target.closest('button');if(!b||b.disabled||!el.contains(b))return;
   if(b.dataset.star!==undefined){move(Number(b.dataset.star));if(mode==='draw')el.focus({preventScroll:true});return;}
   switch(b.dataset.do){
    case 'start':if(mode==='intro')launch();break;
    case 'next':if(mode==='reveal'){
     if(level+1<series.length){level++;launch();}else{mode='end';api.finish({score:points,won:true,label:'Наше звёздное небо',details:'Зажглись обе открытки: «'+series[0].name+'» и «'+series[1].name+'».'});}
    }break;
    case 'reset':if(mode==='draw'&&trail.length){backtracked=true;launch(true);}break;
    case 'undo':if(mode==='draw'&&trail.length){const p=trail.pop();mask&=~(1<<p.edge);at=p.prev;mark=-1;backtracked=true;drag=null;board();tell('Нить чуть короче. Продолжай со звезды '+(at+1)+'.');el.focus({preventScroll:true});}break;
    case 'hint':if(mode==='draw'){helped=true;const rest=guide(map,at,mask);mark=rest?.[0]??-1;board();if(mark>=0)tell('Попробуй звезду '+(mark+1)+'. '+map.tip);
    else{let prior=mask,target=at,steps=0;for(let i=trail.length-1;i>=0;i--){prior&=~(1<<trail[i].edge);target=trail[i].prev;steps++;if(guide(map,target,prior))break;}tell('Сейчас путь не завершить. Нажми «Назад» '+steps+' раз, до звезды №'+(target+1)+'. Уже собранная открытка останется.');}}break;
   }
  },{signal});
  el.addEventListener('keydown',ev=>{
   if(mode!=='draw'||ev.ctrlKey||ev.altKey||ev.metaKey)return;
   if(ev.key!=='ArrowLeft'&&ev.key!=='ArrowRight')return;
   const btns=Array.from(el.querySelectorAll('[data-star]'));if(!btns.length)return;ev.preventDefault();
   const here=btns.indexOf(document.activeElement),d=ev.key==='ArrowRight'?1:-1;btns[here<0?(d===1?0:btns.length-1):(here+d+btns.length)%btns.length].focus({preventScroll:true});
  },{signal});
  function point(ev){
   const f=$('.st-field');if(!f)return null;const rect=f.getBoundingClientRect();if(!rect.width||!rect.height)return null;
   return [(ev.clientX-rect.left)*320/rect.width,(ev.clientY-rect.top)*194/rect.height];
  }
  const sq=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2;
  function nearest(pt,range){let node=-1,dist=range**2;map.nodes.forEach((v,i)=>{const dd=sq(pt,v);if(dd<dist){dist=dd;node=i;}});return node;}
  el.addEventListener('pointerdown',ev=>{
   if(mode!=='draw'||!ev.isPrimary||ev.button!==0||!ev.target.closest('.st-field'))return;
   const p=point(ev);if(!p)return;const to=nearest(p,16);if(to<0)return;
   if(to!==at&&!move(to))return;
   if(mode==='draw'){drag={id:ev.pointerId,p};el.setPointerCapture?.(ev.pointerId);}
  },{signal});
  function follow(ev){
   if(!drag||mode!=='draw'||ev.pointerId!==drag.id)return;
   const p=point(ev);if(!p)return;const prev=drag.p,dx=p[0]-prev[0],dy=p[1]-prev[1],den=dx*dx+dy*dy;
   if(!den)return;drag.p=p;
   const touched=map.nodes.map((n,i)=>{const t=((n[0]-prev[0])*dx+(n[1]-prev[1])*dy)/den;return {i,t,dist:sq(n,[prev[0]+t*dx,prev[1]+t*dy])};}).filter(e=>e.t>0&&e.t<=1&&e.dist<70).sort((a,b)=>a.t-b.t);
   for(const h of touched){if(mode!=='draw')break;if(opt().some(e=>e.to===h.i))move(h.i);}
   if(mode==='draw'){const to=nearest(p,9);if(opt().some(e=>e.to===to))move(to);}
  }
  el.addEventListener('pointermove',follow,{signal});
  el.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId){follow(e);drag=null;}},{signal});
  el.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)drag=null;},{signal});
  return clean;
 }
 (window.ReleaseArcade??={}).stars={title:'Созвездие на двоих',description:'Восемь спрятанных картинок на четырёх уровнях: нить, развилки, падающие звёзды и небесные ключи. Без таймера.',icon:'✧',levels,start};
})();
