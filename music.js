'use strict';
// Four beats per bar. Note numbers are MIDI pitches, swung offbeats in the garden.
const score=(()=>{
 const home=[
  [41,57,60,64,67],[40,55,59,62,67],[38,53,57,60,64],[36,52,55,59,62],
  [34,53,57,60,62],[33,52,55,60,64],[38,53,57,60,65],[36,52,58,62,67]
 ];
 const tune=[
  [76,79,81,84],[83,79,74,76],[77,76,72,69],[67,72,76,79],
  [81,84,86,81],[79,76,72,69],[74,77,81,79],[76,74,72,67]
 ];
 const battle=[[38,53,57,60,64],[43,55,59,62,65],[36,52,55,59,62],[45,55,61,64,67],
               [38,53,57,60,65],[43,53,59,62,69],[40,55,59,62,67],[45,55,61,64,70]];
 const brass=[[38,45,50,53,57],[34,41,46,50,53],[43,50,55,58,62],[33,40,49,52,58]];
 let mode='',bus,step=0,next=0,kit,ready=false,voice=null,combat='room',waves;
 let parked=false;
 function init(){
  if(!window.AudioContext&&!window.webkitAudioContext)return;
  ctx??=new (window.AudioContext||window.webkitAudioContext)();
  if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
  if(ready)return;
  const wave=partials=>ctx.createPeriodicWave(new Float32Array(partials.length),Float32Array.from(partials));
  waves={felt:wave([0,1,.34,.18,.07,.065,.016]),pluck:wave([0,1,.48,.26,.23,.09,.04]),horn:wave([0,1,.65,.48,.28,.22,.11,.08,.04])};
  kit=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.32),ctx.sampleRate);
  const a=kit.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  ready=true;update()
 }
 function note(m,t,d,v,kind='felt'){
  const o=ctx.createOscillator(),g=ctx.createGain(),f=440*2**((m-69)/12);
  if(waves[kind])o.setPeriodicWave(waves[kind]);else o.type='sine';
  o.frequency.setValueAtTime(f,t);
  if(kind==='kick')o.frequency.exponentialRampToValueAtTime(44,t+.12);
  const a=kind==='horn'?.054:kind==='felt'?.013:.004;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);
  if(kind==='horn')g.gain.linearRampToValueAtTime(v*.76,t+d*.65);
  g.gain.exponentialRampToValueAtTime(.00005,t+d);
  o.connect(g);g.connect(bus);o.start(t);o.stop(t+d)
 }
 function bell(m,t,v){
  note(m,t,1.22,v,'sin');note(m+12,t,.52,v*.41,'sin');note(m+19,t,.27,v*.19,'sin')
 }
 function brush(t,v,len){
  const n=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();n.buffer=kit;
  f.type='highpass';f.frequency.value=3100;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.00001,t+len);
  n.connect(f);f.connect(g);g.connect(bus);n.start(t);n.stop(t+len)
 }
 function measure(t){
  const b=Math.floor(step/8)%8,i=step%8,second=step%128>=64;
  if(mode==='room'){
   const h=home[b],mel=tune[b];
   if(i===0||i===4){
    note(h[0]+(i?12:0),t,2,.15);
    h.slice(1).forEach((m,k)=>note(m,t+k*.029,1.8,i?.038:.065))
   }
   if([0,3,4,6].includes(i)){
    const m=mel[[0,3,4,6].indexOf(i)];
    note(m,t,1.12,.098);
    if(i===6&&b%2||second&&i===0)bell(m+12,t+.018,.025)
   }
   if(i===2||i===6)brush(t,.018,.21);
   if(i===0||i===5)note(48,t,.24,.055,'kick')
  }else if(mode==='garden'){
   const h=battle[b],at=t+(i%2?.062:0);
   if(i%2===0)note([h[0],h[2]-12,h[1]-12,battle[(b+1)%8][0]-1][i/2],at,.39,.155,'pluck');
   if(i===1||i===4||i===7)h.slice(1,4).forEach(m=>note(m,at,.21,.052,'pluck'));
   if(i!==2&&i!==5){
    const m=h[(second?[4,3,1,2,1,2,3,4]:[2,3,1,4,3,1,2,1])[i]]+12;
    note(m,at,.26,.089,'pluck');if(i===3&&b%2)bell(m+12,at,.032)
   }
   brush(at,i===2||i===6?.07:.022,i%2?.09:.18)
  }else{
   const h=brass[b%4];
   if(i===0||i===4){note(52,t,.32,.19,'kick');brush(t,.075,.28)}
   note(i%3?h[0]:h[1],t,.22,.13,'pluck');
   if(i===0||i===3||i===6){
    const m=h[i===0?2:i===3?4:3];
    note(m,t,.52,.112,'horn');note(m+12,t+.009,.44,.066,'horn');
    note(h[1],t,.5,.076,'horn')
   }
  }
  step++;next+=30/({room:74,garden:118,boss:136}[mode])
 }
 function update(){
  const quiet=parked||!state.sound||document.hidden;
  if(quiet){if(lobbyVoice)stopLobbyVoice();if(duet)stopDuet();if(voice&&!voice.paused)voice.pause()}
  if(!ready)return;
  // The iframe owns both its local score and voices; never play the lobby underneath it.
  const target=quiet||modal.matches('.chasing,.night,.episode')||duet?'':combat;
  globalThis.DimaSound?.combatVoice?.(target==='boss'&&!!voice&&!voice.paused&&!voice.ended);
  const t=ctx.currentTime;
  if(mode!==target){
   if(bus){const old=bus;old.gain.setTargetAtTime(0,t,.022);setTimeout(()=>old.disconnect(),160);bus=null}
   mode=target;if(!mode)return;
   bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);
   step=0;next=t+.015
  }
  if(!mode)return;
  const duck=lobbyVoice&&!lobbyVoice.paused||voice&&!voice.paused;
  bus.gain.setTargetAtTime(duck?.052:mode==='boss'?.21:.255,t,.045);
  if(next<t-.15)next=t+.01;
  while(next<t+.13)measure(next)
 }
 for(const evt of ['pointerdown','keydown','click'])document.addEventListener(evt,init,true);
 document.addEventListener('visibilitychange',update);
 window.addEventListener('pagehide',()=>{parked=true;update()});
 window.addEventListener('pageshow',()=>{parked=false;update()});
 setInterval(update,55);
 return {scene(name,audio=null){combat=name;voice=audio;update()},get current(){return mode}}
})();
