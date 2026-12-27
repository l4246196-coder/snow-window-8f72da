'use strict';
// A music box in 6/8. The second voice shadows the first, a little out of tune.
function nightScore(){
  const motifs=[
    [74, null, 75, 69, null, null], [null, 65, null, 64, null, null],
    [74, null, 75, 81, null, 77], [76, null, null, 70, null, null],
    [69, null, 70, 65, null, null], [64, null, 62, null, null, null],
    [67, null, 69, 70, null, 64], [63, null, null, null, null, null]
  ];
  let output,fx,music,air,step=0,next=0,pulse=0,foot=0;
  let recording,transport,doorbell;
  function bus(){
    const dry=ctx.createGain(),echo=ctx.createDelay(1),tail=ctx.createGain();
    dry.connect(output);
    echo.delayTime.value=.36;
    tail.gain.value=.27;
    echo.connect(tail).connect(dry);
    tail.connect(echo);
    return {dry,echo};
  }
  function retire(channel){
    if(!channel)return;
    channel.dry.gain.setTargetAtTime(0,ctx.currentTime,.009);
    setTimeout(()=>{channel.echo.disconnect();channel.dry.disconnect()},80);
  }
  function stop(){
    stopTape();
    if(!output)return;
    retire(fx);retire(music);
    const old=output;
    old.gain.setTargetAtTime(0,ctx.currentTime,.018);
    setTimeout(()=>old.disconnect(),160);
    output=fx=music=null;
  }
  function start(){
    if(!state.sound||document.hidden||output)return;
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    ctx??=new Audio();
    if(ctx.state!=='running')ctx.resume().catch(()=>{});
    output=ctx.createGain();
    output.gain.value=.5;
    output.connect(ctx.destination);
    fx=bus();
    if(!air){
      air=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
      const samples=air.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    }
    step=0;
    next=ctx.currentTime+.02;
    pulse=foot=next;
  }
  let scoring=false;
  function envelope(source,t,duration,attack,level,wet){
    const gain=ctx.createGain();
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(level,t+attack);
    gain.gain.exponentialRampToValueAtTime(.00001,t+duration);
    const channel=scoring?music:fx;
    source.connect(gain).connect(channel.dry);
    if(wet)gain.connect(channel.echo);
  }
  function note(f,t,duration,level,attack=.012,end=f,wet=true){
    const oscillator=ctx.createOscillator();
    oscillator.frequency.setValueAtTime(f,t);
    oscillator.frequency.exponentialRampToValueAtTime(end,t+duration);
    envelope(oscillator,t,duration,attack,level,wet);
    oscillator.start(t);
    oscillator.stop(t+duration);
  }
  function rustle(t,f,duration,level,attack=.02){
    const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
    noise.buffer=air;noise.loop=true;
    filter.type='bandpass';filter.frequency.value=f;filter.Q.value=1.6;
    noise.connect(filter);
    envelope(filter,t,duration,attack,level,false);
    noise.start(t,Math.random());noise.stop(t+duration);
  }
  function bell(f,t,level){
    note(f,t,2.4,level);
    note(f*2.013,t,1.3,level*.27);
    note(f*3.94,t,.38,level*.12);
  }
  // The recorder is a finite sound effect. Reuse its samples when scrubbing,
  // slowing down or removing the static. The last three seconds are evidence.
  const rate=24000,tau=2*Math.PI;
  function doorSound(){
    if(doorbell)return doorbell;
    doorbell=ctx.createBuffer(1,rate*3,rate);
    const data=doorbell.getChannelData(0);
    for(const [offset,hz] of [[.18,810],[.68,644]]){
      for(let i=offset*rate;i<data.length;i++){
        const t=i/rate-offset,p=tau*hz*t;
        const strike=Math.min(1,t*400)*Math.exp(-3.7*t);
        data[i]+=.17*strike*(Math.sin(p)+.36*Math.sin(1.005*p)
          +Math.exp(-6*t)*(.44*Math.sin(2.71*p)+.31*Math.sin(4.96*p)));
      }
    }
    return doorbell;
  }
  function makeRecording(){
    const span=3*rate;
    const clean=ctx.createBuffer(1,4*span,rate),raw=ctx.createBuffer(1,4*span,rate);
    const data=clean.getChannelData(0),noisy=raw.getChannelData(0);
    const noise=air.getChannelData(0),ring=doorSound().getChannelData(0);
    for(let i=0;i<span;i++){
      const t=i/rate,p=tau*50*t;
      const hum=.08*Math.sin(2*p)+.042*Math.sin(3*p)+.022*Math.sin(6*p);
      data[i]=hum*Math.min(1,12*t,180*(3-t))*(1+.09*Math.sin(15*t));
    }
    data.set(ring,span);
    // Two short, different calls: nasal onset, open vowel, descending tail.
    for(const [offset,duration,hz] of [[.31,.69,453],[1.44,.55,507]]){
      let phase=0,rough=0;
      for(let i=0;i<duration*rate;i++){
        const t=i/rate,u=t/duration;
        rough=.94*rough+.06*noise[i];
        const onset=Math.min(1,u/.29),release=Math.max(0,(u-.39)/.61);
        const pitch=hz*(.75+.6*onset-.78*release+.027*Math.sin(39*t)+.095*rough);
        phase+=tau*pitch/rate;
        const mouth=Math.min(1,Math.max(0,(u-.1)*8))*(1-release);
        const level=.104*Math.min(1,u*6)*(1-u*u)*(1+.4*rough);
        let voice=Math.sin(phase)+.12*Math.sin(phase/2)+.125*noise[i];
        for(let h=2;h<=9;h++){
          const first=(pitch*h-810-480*mouth)/390,second=(pitch*h-1440-940*mouth)/510;
          voice+=Math.sin(h*phase+.61*h*h)*(.77/(1+first*first)+.29/(1+second*second));
        }
        data[span*2+Math.round(offset*rate)+i]=level*voice;
      }
    }
    for(let i=0;i<span;i++)data[3*span+i]=data[2*span+i]+.46*ring[i];
    for(let i=0;i<data.length;i++){
      const n=noise[i%noise.length],prev=noise[(i+noise.length-1)%noise.length];
      noisy[i]=data[i]+.024*(n+.7*prev);
    }
    return {clean,raw};
  }
  function stopTape(){
    if(!transport)return;
    transport.source.stop();
    transport.source.disconnect();
    transport=null;
  }
  function tape(seconds,speed=1,clean=false){
    if(!output||!state.sound||document.hidden||!(seconds>=0&&seconds<12)){
      stopTape();return;
    }
    recording??=makeRecording();
    const buffer=clean?recording.clean:recording.raw;
    if(transport){
      const position=transport.offset+(ctx.currentTime-transport.time)*transport.speed;
      if(transport.source.buffer===buffer&&transport.speed===speed&&Math.abs(position-seconds)<.125)return;
      stopTape();
    }
    const source=ctx.createBufferSource();
    source.buffer=buffer;
    source.playbackRate.value=speed;
    source.connect(output);
    transport={source,time:ctx.currentTime,offset:seconds,speed};
    source.start(transport.time,seconds);
  }
  function cue(name){
    if(!output)return;
    const t=ctx.currentTime;
    if(name==='tap')note(175,t,.23,.22,.006,68,false);
    else if(name==='ding'){
      const ring=ctx.createBufferSource();
      ring.buffer=doorSound();ring.connect(fx.dry);ring.start(t,.17);
    }else if(name==='hiss'){
      rustle(t,4700,1.15,.18,.065);
      rustle(t+.03,2600,1.02,.16,.13);
      rustle(t+.12,6400,.82,.09,.19);
    }else if(name==='sms'){
      for(const dt of [0,.23]){note(143,t+dt,.19,.16,.025,118,false);rustle(t+dt,310,.19,.13)}
    }else if(name==='knock'){
      for(const dt of [0,.4,1.15]){note(187,t+dt,.34,.19,.004,72);rustle(t+dt,600,.19,.09)}
    }else if(name==='turn'){
      rustle(t,740,.54,.07);note(247,t,.52,.034,.14,152);
    }else if(name==='glass'){
      [1215,1693,2025,937,763].forEach((f,i)=>note(f,t+i*.032,.94,.037,.005,f*.96));
    }else if(name==='caught'){
      rustle(t,1450,1.2,.09,.08);
      [123,129,244,369].forEach(f=>note(f,t,1.8,.082,.07,f*.46));
    }else if(name==='breath'){
      rustle(t,870,1.35,.095,.42);rustle(t+1.25,560,1.8,.11,.44);
    }else if(name==='call'){
      for(const dt of [0,1.36]){
        const voice=dt?396:452;
        for(const harmonic of [1,2,3]){
          const gain=.052/harmonic;
          note(voice*harmonic,t+dt,.32,gain,.12,voice*1.52*harmonic);
          note(voice*1.52*harmonic,t+dt+.18,.79,gain,.05,voice*.71*harmonic);
        }
        rustle(t+dt,1080,.76,.045,.16);
      }
    }else if(name==='key')rustle(t,1900,.1,.036,.004);
  }
  // Slow bowed chords. A second string drifts past the first, then falls away.
  function strings(t,bar,pressure){
    const root=[73.42,73.42,69.30,77.78,73.42,58.27,65.41,69.30][bar];
    const top=[220,233.08,207.65,220,293.66,246.94,196,233.08][bar];
    const swell=.68+.32*pressure;
    for(const [hz,drift,level] of [[root, .996,.09],[root*2,1.008,.065],
      [root*2.013,.986,.045],[top,.993,.048],[top*1.006,1.022,.032],[top*2.006,.982,.012]]){
      const o=ctx.createOscillator(),g=ctx.createGain();
      o.frequency.setValueAtTime(hz,t);
      o.frequency.exponentialRampToValueAtTime(hz*drift,t+6);
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(level*swell,t+1.6);
      g.gain.linearRampToValueAtTime(level*swell*.74,t+3.1);
      g.gain.linearRampToValueAtTime(0,t+6);
      o.connect(g).connect(music.dry);o.start(t);o.stop(t+6);
    }
    if(bar%2)note(top*2.01,t+.7,4.7,.024*pressure,1.2,top*1.87);
  }
  let previous='';
  function update(mode,danger){
    if(!output)return;
    if(mode==='silent'||mode==='tape'){
      if(music){retire(music);music=null}
      return;
    }
    if(!music||(mode==='warm')!==(previous==='warm')){
      retire(music);music=bus();step=0;next=ctx.currentTime+.02;
    }
    previous=mode;
    scoring=true;
    try { score(mode,danger); } finally { scoring=false; }
  }
  function score(mode,danger){
    const now=ctx.currentTime;
    const warm=mode==='warm',hiding=mode==='hide',lost=mode==='lost';
    const tension=warm?0:lost?1:Math.min(.88,.16+danger*.11);
    if(next<now)next=now;
    while(next<now+.12){
      const bar=Math.floor(step/6)%8,i=step%6;
      if(!i&&!hiding){
        const bass=warm?146.83:[73.42,69.3,73.42,65.41,58.27,55,49,69.3][bar];
        note(bass,next,5.8,.115,.56,bass*.989,false);
        note(bass*2.003,next,5.1,.046,1.1,bass*2.01,false);
        if(!warm){
          strings(next,bar,tension);
          note(bass*1.5,next,4.7,.059,1.5,bass*1.47,false);
          rustle(next,348,4.8,.068,1.3);
        }
      }
      const pitch=warm?[74,null,78,81,null,85][i]:motifs[bar][i];
      if(pitch&&!hiding&&!lost){
        const f=440*2**((pitch-69)/12);
        bell(f,next,.035);
        if(!warm&&bar%2===0)bell(f*.994,next+.16,.018);
      }
      step++;next+=warm?.46:.49-.09*tension;
    }
    if(((tension>.36&&Math.floor(step/6)%4===3)||hiding)&&now>=pulse){
      note(117,now,.21,.078,.015,48,false);
      note(99,now+.19,.19,.05,.02,52,false);
      pulse=now+(hiding?.7:1.28-.68*tension);
    }
    if((mode==='search'||hiding)&&now>=foot){
      const strength=hiding?.95:.2+.8*tension;
      rustle(now,320,.47,.23*strength);
      note(108,now,.28,.19*strength,.026,61,false);
      foot=now+(hiding?.84:1.94-tension*1.35);
    }
  }
  function pattern(beats,keys){
    if(!output)return;
    const t=ctx.currentTime;
    beats.forEach((v,i)=>note(v?175:320,t+.56*i,.23,v?.22:.09,.006,v?68:128,false));
    if(keys)[1215,1693,2025].forEach((f,i)=>note(f,t+.25+i*.025,.34,.052,.005,f*.96,false));
  }
  return {start,stop,cue,update,tape,stopTape,pattern};
}
