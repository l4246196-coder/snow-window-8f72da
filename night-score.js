'use strict';
// A music box in 6/8. The second voice shadows the first, a little out of tune.
function nightScore(){
  const motifs=[
    [74, null, 75, 69, null, null], [null, 65, null, 64, null, null],
    [74, null, 75, 81, null, 77], [76, null, null, 70, null, null],
    [69, null, 70, 65, null, null], [64, null, 62, null, null, null],
    [67, null, 69, 70, null, 64], [63, null, null, null, null, null]
  ];
  let output,echo,air,step=0,next=0,pulse=0,foot=0;
  function stop(){
    if(!output)return;
    const old=output,oldEcho=echo;
    old.gain.setTargetAtTime(0,ctx.currentTime,.018);
    setTimeout(()=>{oldEcho.disconnect();old.disconnect()},160);
    output=null;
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
    echo=ctx.createDelay(1);
    echo.delayTime.value=.36;
    const tail=ctx.createGain();
    tail.gain.value=.27;
    echo.connect(tail).connect(output);
    tail.connect(echo);
    if(!air){
      air=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
      const samples=air.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    }
    step=0;
    next=ctx.currentTime+.02;
    pulse=foot=next;
  }
  function envelope(source,t,duration,attack,level,wet){
    const gain=ctx.createGain();
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(level,t+attack);
    gain.gain.exponentialRampToValueAtTime(.00001,t+duration);
    source.connect(gain).connect(output);
    if(wet)gain.connect(echo);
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
  function cue(name){
    if(!output)return;
    const t=ctx.currentTime;
    if(name==='sms'){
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
  function update(mode,danger){
    if(!output)return;
    const now=ctx.currentTime;
    const warm=mode==='warm',hiding=mode==='hide',lost=mode==='lost';
    const tension=mode==='search'?danger/14:lost?1:0;
    if(next<now)next=now;
    while(next<now+.12){
      const bar=Math.floor(step/6)%8,i=step%6;
      if(!i&&!hiding){
        const bass=warm?146.83:[73.42,69.3,73.42,65.41,58.27,55,49,69.3][bar];
        note(bass,next,5.8,.115,.56,bass*.989,false);
        note(bass*2.003,next,5.1,.046,1.1,bass*2.01,false);
        if(!warm){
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
    if((tension>.36||hiding)&&now>=pulse){
      note(117,now,.21,.17,.015,48,false);
      note(99,now+.19,.19,.12,.02,52,false);
      pulse=now+(hiding?.7:1.28-.68*tension);
    }
    if((mode==='search'||hiding)&&now>=foot){
      const strength=hiding?.95:.2+.8*tension;
      rustle(now,320,.47,.23*strength);
      note(108,now,.28,.19*strength,.026,61,false);
      foot=now+(hiding?.84:1.94-tension*1.35);
    }
  }
  return {start,stop,cue,update};
}
