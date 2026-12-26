// Небольшие звуковые жесты. Один AudioContext на всю сессию.
(() => {
  'use strict';
  let ctx,bus,noise,muted=false;
  const last = new Map(), voices = new Set();

  let music, musicGain, trombone, offset=0, started=0;
  const volume=.32;
  async function loadTrack(name){
    try{
      const data=window.fishTracks?.[name];
      if(!data)return;
      const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
      const buffer=await ctx.decodeAudioData(bytes.buffer);
      if(name==='music'){music=buffer;syncMusic()}
      else trombone=buffer;
    }catch{ /* The procedural game effects can still play on their own. */ }
  }
  let source;
  function syncMusic(){
    if(!ctx||!music)return;
    const t=ctx.currentTime;
    if(document.hidden||muted){
      if(source){
        offset=(offset+t-started)%music.duration;
        source.stop();source=null;
      }
    }else if(!source){
      source=ctx.createBufferSource();source.buffer=music;source.loop=true;
      musicGain=ctx.createGain();musicGain.gain.value=0;
      source.connect(musicGain).connect(bus);
      musicGain.gain.setTargetAtTime(volume,t,.15);
      started=t;source.start(t,offset);
    }
  }
  document.addEventListener('visibilitychange',syncMusic);
  function miss(t){
    if(!trombone){meow(t+.055,true);return}
    const horn=ctx.createBufferSource(),g=ctx.createGain();
    horn.buffer=trombone;
    g.gain.value=.63;
    horn.connect(g).connect(bus);
    play(horn,t,trombone.duration);
    if(musicGain){
      const p=musicGain.gain;
      p.cancelScheduledValues(t);
      p.setTargetAtTime(.055,t,.022);
      p.setTargetAtTime(volume,t+1.09,.20);
    }
    meow(t+.66,true);
  }
  function unlock(){
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || muted) return;
    if (!ctx) {
      ctx = new Audio();
      noise = ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
      const data = noise.getChannelData(0);
      for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
      bus = ctx.createGain();
      bus.gain.value=.78;
      bus.connect(ctx.destination);
      // В Safari начинать воспроизведение нужно прямо в обработчике касания.
      const prime=ctx.createBufferSource();
      prime.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
      prime.connect(bus);
      prime.start();
      loadTrack('trombone');loadTrack('music');
    }
    if (ctx.state!=='running') ctx.resume().catch(()=>{});
  }
  function play(node,at,duration){
    voices.add(node);
    node.onended=()=>voices.delete(node);
    node.start(at);node.stop(at+duration+.01);
  }
  function envelope(at,volume,duration,attack=.006,hold=0){
    const g=ctx.createGain(),p=g.gain;
    p.setValueAtTime(0,at);
    p.linearRampToValueAtTime(volume,at+attack);
    if(hold) p.linearRampToValueAtTime(volume,at+attack+hold);
    p.exponentialRampToValueAtTime(.0001,at+duration);
    p.linearRampToValueAtTime(0,at+duration+.005);
    g.connect(bus);
    return g;
  }
  function glide(param,at,values){
    param.setValueAtTime(values[0],at);
    for(let i=1;i<values.length;i+=2)
      param.exponentialRampToValueAtTime(values[i+1],at+values[i]);
  }
  function tone(at,duration,vol,curve,type='sine',attack=.005,hold=0){
    const node=ctx.createOscillator();
    node.type=type;
    glide(node.frequency,at,curve);
    node.connect(envelope(at,vol,duration,attack,hold));
    play(node,at,duration);
  }
  function filter(at,curve,q){
    const band=ctx.createBiquadFilter();
    band.type='bandpass';band.Q.value=q;
    glide(band.frequency,at,curve);
    return band;
  }
  function air(at,duration,vol,curve,attack=.005,q=.9){
    const source=ctx.createBufferSource();source.buffer=noise;
    source.connect(filter(at,curve,q)).connect(envelope(at,vol,duration,attack));
    play(source,at,duration);
  }
  function meow(at,sad){
    const len=sad?.79:.48;
    const curve=sad?[360,.11,548,.26,492,.44,350,.65,254,.78,208]
                   :[335,.11,590,.17,650,.31,490,.45,408];
    // Два меняющихся резонанса от узкого «и» к более открытому «а» и «у».
    const voice=ctx.createOscillator();
    voice.type='sawtooth';
    glide(voice.frequency,at,curve);
    const amp=envelope(at,.14,len,.07,len*.48);
    voice.connect(filter(at,[480,.10,650,.26,1020,len*.81,490],1.85)).connect(amp);
    voice.connect(filter(at,[2100,.14,1950,.26,1540,len*.81,855],3.7)).connect(amp);
    tone(at,len,.066,curve,'sine',.04,len*.5);
    const wobble=ctx.createOscillator(),depth=ctx.createGain();
    wobble.frequency.value=18;
    depth.gain.value=16;
    wobble.connect(depth).connect(voice.detune);
    play(wobble,at,len);play(voice,at,len);
  }
  function purr(at){
    const duration=.77;
    const chest=ctx.createOscillator(),vibration=ctx.createOscillator();
    const depth=ctx.createGain(),pulse=ctx.createGain();
    chest.type='triangle';chest.frequency.value=117;
    vibration.frequency.value=24.2;
    depth.gain.value=.43;pulse.gain.value=.56;
    vibration.connect(depth).connect(pulse.gain);
    const source=ctx.createBufferSource();source.buffer=noise;
    source.connect(filter(at,[780,.32,490,.62,860],.85)).connect(pulse);
    chest.connect(pulse).connect(envelope(at,.15,duration,.115,.35));
    for(const node of [source,vibration,chest])play(node,at,duration);
  }
  window.sfx=function sfx(event){
    if(event==='mute'){
      muted=true;syncMusic();
      if(ctx){
        bus.gain.setTargetAtTime(0,ctx.currentTime,.004);
        for(const node of voices)node.stop(ctx.currentTime+.02);
        last.clear();
      }
      return;
    }
    if(event==='unmute'||event==='unlock'){
      if(event==='unmute')muted=false;
      try{unlock();syncMusic()}catch{return}
      if(bus&&!muted)bus.gain.setTargetAtTime(.78,ctx.currentTime,.006);
      return;
    }
    if(!ctx||muted||ctx.state!=='running')return;
    const name=event.replace(/\d+$/,'');
    const t=ctx.currentTime,dt=t-(last.get(name)??-10);
    if(dt<(name==='pet'?.6:name==='jump'?.1:.036))return;
    last.set(name,t);
    const f=.95+Math.random()*.1;
    switch(name){
      case 'cut':
        air(t,.135,.21,[3900,.07,950]);
        tone(t,.2,.11,[670*f,.026,290,.14,137],'triangle');break;
      case 'star':
        tone(t,.56,.105,[1530*f,.026,1670*f],'sine',.009);
        tone(t+.013,.35,.035,[3390*f]);break;
      case 'pet':
        purr(t);tone(t,.23,.095,[290,.085,548,.17,485],'triangle',.043);break;
      case 'win':
        for(const delay of [0,.176]){
          tone(t+delay,.125,.18,[465,.04,165,.1,115]);
          air(t+delay,.097,.14,[1800,.035,3450],.003);
        }
        meow(t+.345,false);
        purr(t+.68);break;
      case 'lose': miss(t);break;
      case 'jump':
        tone(t,.38,.147,[154,.048,545*f,.11,395,.18,478,.25,411],'triangle',.009,.026);break;
      case 'grab':
        tone(t,.18,.165,[130,.02,380,.1,290],'triangle');
        air(t,.1,.085,[2400,.04,750]);break;
      case 'float':
        tone(t,.285,.12,[270,.08,930,.24,1000],'sine',.036);
        tone(t+.079,.16,.09,[510,.06,1470],'sine',.016);break;
      case 'pop':
        tone(t,.138,.17,[920,.036,231,.095,98]);
        air(t,.086,.14,[2450,.055,1270]);break;
      case 'wind':
        air(t,.61,.32,[465,.105,2050,.37,530],.075,1.5);break;
      case 'warp':
        tone(t,.42,.12,[640,.074,172,.279,1400],'sine',.03,.12);
        air(t+.05,.4,.14,[485,.18,3900],.084);break;
      case 'click':
        tone(t,.095,.105,[680*f,.04,432],'sine',.002);
        air(t,.046,.09,[2140]);break;
      case 'turn':
        air(t,.15,.13,[1240,.064,2120]);
        tone(t,.105,.1,[410,.052,246],'triangle');
        tone(t+.087,.14,.12,[635,.05,490],'triangle');break;
    }
  };
})();

