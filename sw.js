const prefix='malysh-26-'+self.registration.scope+'-';
const cacheName=prefix+'veg28-v1';
const files=["dima.js","wardrobe.js","assets/egor-enter.wav","assets/yulia-attack.wav","assets/pair-defeat.wav","assets/chase-pharaoh.wav","assets/chase-fell.wav","assets/chase-turn.wav","assets/chase-ouch.wav","assets/chase-slide.wav","assets/chase-jump.wav","assets/boss-shout.wav","assets/boss-power.wav","assets/boss-meaning.wav","assets/boss-fire.wav","assets/boss-purple.wav","assets/boss-clone.wav","assets/boss-invite.wav","assets/boss-reply.wav","assets/masha-shocked.wav","assets/masha-yes.wav","assets/masha-no.wav","assets/masha-key.wav","assets/artem-med.wav","assets/chase-stop.wav","assets/chase-laugh.wav","assets/chase-gotcha.wav","assets/chase-lenin.wav","assets/chase-caught.wav",'assets/masha-moods.png','assets/rival-falls.png','assets/egor-pair.png','defense-boss-engine.js','defense-boss-art.js','defense-boss-finale.js','defense-boss-dialog.js','boss-field.css','defense-boss-dialog.css','defense-boss-finale.css','assets/dialog-pair.png','index.html','app.webmanifest','style.css','field.css','app.js?v=sling30','moments.js','music.js','town.js?v=skid','chase.js?v=skid','chase.css?v=lock','three.min.js','assets/chase.m4a','assets/artem-enter.wav','assets/bogdan-shout-1.wav','assets/bogdan-shout-2.wav','assets/dasha-enter.wav','assets/dasha-defeat.wav','assets/dima-click-1.wav','assets/dima-click-2.wav','assets/kitty-fight.wav','assets/misha-enter.wav','assets/misha-defeat.wav','assets/chase-intro.wav','assets/voice-silence.wav','assets/masha-click-1.wav','assets/masha-click-2.wav','assets/masha-click-3.wav','assets/masha-click-4.wav','assets/masha-click-5.wav','letters.js?v=veg28','engine.js','games.js','characters.js','defense-enemies.js','assets/defense-rivals-4.webp','assets/defense-rivals-5.webp','assets/defense-rivals-7.webp','assets/defense-rivals-8.webp','assets/room26.png','assets/kitty-room.png','assets/duet-1.wav','assets/duet-2.wav','assets/misha.png','assets/dasha.png','assets/duo.png','assets/troll.png','assets/heroes26.png','assets/winter.png','assets/Pangolin.ttf','assets/icon-180.png','assets/icon-192.png','assets/icon-512.png'];
files.push(...['comrade','what','saying','escape','fast','communism','ussr','agree'].map(id=>'assets/chase-'+id+'.wav'));
files.push('lab-vault.js','lab-treats.js?v=double','fortune.js?v=wheel27','fortune.css');files.push(...["lab.css?v=ricochet","lab-kitchen.js","lab-kitty.js","lab-lights.js?v=25","lab-five.js","lab-five.css","lab.js?v=five1","combined.js?v=veg28","combined.css?v=sling30","morning/actors.js","morning/audio.js?v=spoken26","morning/bed.js","morning/evening-art.js","morning/evening.js?v=spoken26","morning/furniture.js","morning/hud.js","morning/icons.js","morning/index.html","morning/kitty.js","morning/morning.css?v=treats","morning/morning.js?v=spoken26","morning/scene.js","morning/sim.js","morning/voices.js?v=spoken26","morning/art/cover.webp","morning/art/evening.webp","morning/art/flat.webp","morning/art/heads.png","morning/art/night.webp","morning/art/pranks.webp","morning/art/reactions.webp","morning/art/reactions2.webp"]);
files.push(...['index.html','Pangolin.ttf','style.css','physics.js','levels.js','scene.js','props.js','kitty.js','tracks.js','sfx.js','game.js'].map(file=>'kittyfish/'+file));
files.push('night-score.js?v=case27-3','night-stage.js?v=case27-1','night-cast.js?v=case27-1','night-cameras.js?v=case27-1','night-photo.js?v=case27-1','night-lines.js?v=five1','night.js?v=five1','night.css?v=case27-1','assets/night-faces.webp','assets/night-home.webp','assets/night-dima.webp','assets/night-masha.webp');
files.push('wardrobe-release.css','release-mobile.css','release-entry.css','release-entry.js');
files.push('release-arcade.js','release-arcade.css','release-arcade-hunt.js','release-arcade-snow.js');
files.push('release-arcade-gift.js','release-arcade-gift.css','release-arcade-mail.js','release-arcade-mail.css');


files.push('release-arcade-stars.js');
files.push('release-arcade-pong.js','release-arcade-pong.css');
files.push('release-tree.js','release-tree.css');
files.push('release-arcade-stack.js');
files.push('release-arcade-dance.js','release-arcade-dance.css');
files.push('release-levels.js','release-motion.css','release-motion.js','release-game-intro.css','release-game-intro.js?v=two');
files.push(...[
  '1-alarm', '1-blanket', '1-can', '1-caught', '1-ending', '1-finale', '1-intro', '1-kitty', '1-laugh', '1-morning', '1-phone', '1-rise', '1-slippers', '1-tinsel', '1-toy', '1-wake', '1-water', '2-anime', '2-bait', '2-blackout', '2-call', '2-duo', '2-ending', '2-eyes', '2-finale', '2-flip', '2-guessed', '2-help', '2-intro', '2-keyboard', '2-keys', '2-mom', '2-mouse', '2-otaku', '2-perfect', '2-plan', '2-silence', '2-slap', '2-sound', '2-spray', '2-together'
].map(id=>'morning/voice26/'+id+'.wav'));
files.push(...["slice28/amir.webp","slice28/apple.webp","slice28/bare.webp","slice28/blueberry.webp","slice28/bomb.webp","slice28/cherry.webp","slice28/citrus.webp","slice28/dragonfruit.webp","slice28/eggplant.webp","slice28/game.js","slice28/grape.webp","slice28/hat.webp","slice28/heart.webp","slice28/ice.webp","slice28/key.webp","slice28/kitty.webp","slice28/lemon.webp","slice28/logo.webp","slice28/misha.webp","slice28/music.js","slice28/Pangolin.ttf","slice28/peach.webp","slice28/pear.webp","slice28/pomegranate.webp","slice28/spark.webp","slice28/strawberry.webp","slice28/style.css","slice28/table.webp","slice28/index.html"]);
files.push(...["bells.mp3","faces.webp","game.js","index.html","levels.js","matter-LICENSE.txt","matter.min.js","physics.js","scene.js","sling.webp","snow0.webp","snow1.webp","snow2.webp","snow3.webp","snow4.webp","snow5.webp","style.css","title.webp"].map(file=>'sling30/'+file));
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files.map(file=>new Request(new URL(file,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting()))
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 const url=new URL(req.url);
 const base=new URL(self.registration.scope);
 const relative=url.pathname.slice(base.pathname.length);
 const key=req.mode==='navigate'?(relative||'index.html'):req;
 event.respondWith(caches.open(cacheName).then(async cache=>{
  const hit=await cache.match(key);
  if(req.mode==='navigate'){
   try{
    const response=await fetch(req,{cache:'no-cache'});
    if(response.ok||!hit)return response;
   }catch(error){if(!hit)throw error}
   return hit;
  }
  if(!hit)return fetch(req);
  const range=req.headers.get('Range');
  if(!range)return hit;
  const match=/^bytes=(\d*)-(\d*)$/.exec(range);
  if(!match||(!match[1]&&!match[2]))return fetch(req);
  const blob=await hit.blob(),size=blob.size;
  let start,end;
  if(!match[1]){const n=Number(match[2]);start=Math.max(0,size-n);end=size-1}
  else{start=Number(match[1]);end=match[2]?Math.min(Number(match[2]),size-1):size-1}
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>end||start>=size)
   return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size,'Accept-Ranges':'bytes'}});
  return new Response(blob.slice(start,end+1),{status:206,headers:{'Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Length':String(end-start+1),'Content-Type':blob.type,'Accept-Ranges':'bytes'}})
 }))
});
