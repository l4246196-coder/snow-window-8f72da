/* 24 декабря. Для озвучки и своей первой серии положи файлы в game/assets/
   и заполни пути ниже. Например: voice: 'assets/boss-invite.m4a',
   answer: 'assets/boss-masha-answer.m4a', video: 'assets/episode-1.mp4'. Пустые строки не создают запросов. */
'use strict';
globalThis.BossDialogMedia ??= { voice: 'assets/boss-invite.wav', answer: 'assets/masha-no.wav', video: '' };

(() => {
  const invite = 'Фух, Маш, ты победила. Ну что, может, посмотрим парочку серий анимешки?';
  const no = 'Нет, Дим, аниме для долбаёбов';
  const yes = 'Ну да, давай';
  const reply = 'Хм, ясно…';
  const portraits=new Image();
  portraits.src='assets/dialog-pair.png';
  const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  function drawPortrait(ctx,side,p=1,t=0){
    if(!portraits.naturalWidth)return false;
    const m=side==='masha',still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width=portraits.naturalWidth,height=portraits.naturalHeight;
    const start=Math.round(width*(m?.075:.475)),end=Math.round(width*(m?.43:.965));
    const scale=570/height;
    ctx.save();
    ctx.translate(288,607);
    if(!still){
      ctx.translate(0,2.4*Math.sin(t*2.6+(m?0:1.6)));
      ctx.rotate((m?1:-1)*(.033*p-.018));
    }
    ctx.drawImage(dimaShade(portraits,'dialog'),start,0,end-start,height,-(end-start)*scale/2,-570,(end-start)*scale,570);
    ctx.restore();
    return true;
  }
  globalThis.drawDialogPortrait = drawPortrait;
  function localAsset(path, kind) {
    if (typeof path !== 'string' || !/^assets\/(?:[\w -]+\/)*[\w .\u0400-\u04ff-]+$/u.test(path) || path.includes('..')) return '';
    return (kind === 'voice' ? /\.(?:m4a|mp3|wav|ogg)$/i : /\.(?:mp4|webm|m4v|mov)$/i).test(path) ? path : '';
  }
  const glyph = path => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
  const arrow = glyph('M4 12h16M11 5l-7 7 7 7');
  const star = '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z"/></svg>';
  const sceneMarkup = 
    '<div class="vn-sky"></div><div class="vn-flakes" aria-hidden="true"></div>'+
    '<div class="vn-pendants" aria-hidden="true">'+[[14,14,18],[29,21,31],[50,15,21],[70,23,37],[86,18,16]].map(([x,y,d])=>'<i style="--lane:'+x+'%;--fall:'+y+'%;--scale:'+d+'px">'+star+'</i>').join('')+'</div>'+
    '<div class="vn-nav"><button class="vn-back">'+arrow+'<span>К уровням</span></button>'+
      '<div class="vn-chapter">'+star+'24 декабря'+star+'</div>'+
      '<button class="vn-voice" aria-label="Послушать Диму" hidden>'+glyph('M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14')+'</button></div>'+
    '<div class="vn-stage" aria-hidden="true">'+
      '<div class="vn-person vn-masha"><canvas width="576" height="600"></canvas></div>'+
      '<div class="vn-person vn-dima"><canvas width="576" height="600"></canvas></div>'+
      '<i class="vn-ink"></i><div class="vn-burst"><canvas width="900" height="900"></canvas></div>'+
    '</div>'+
    '<div class="vn-card" tabindex="-1">'+
      '<div class="vn-name">Дима</div>'+
      '<div class="vn-quote" role="status" aria-live="polite"></div>'+
      '<button class="vn-next">Дальше'+glyph('M5 6l6 6-6 6M13 6l6 6-6 6')+'</button>'+
      '<div class="vn-choices" hidden><button class="vn-no"></button><button class="vn-yes"></button></div>'+
    '</div>'+
    '<div class="vn-episode" hidden><h2>Серия 1</h2>'+
      '<div class="vn-screen"><div class="vn-pending">'+glyph('M3 5h18v14H3ZM10 9l5 3-5 3Z')+
        '<div role="status">Серия пока не загружена</div></div>'+
        '<video class="vn-player" controls playsinline preload="metadata" hidden></video></div>'+
      '<button class="vn-return">'+arrow+'Вернуться к выбору</button></div>';

  globalThis.showBossDialog = function showBossDialog(host, options = {}) {
    const node = document.createElement('section');
    node.className = 'boss-vn';
    node.role = 'dialog';
    node.setAttribute('aria-modal','true');
    node.setAttribute('aria-label','Разговор с Димой');
    node.innerHTML = sceneMarkup;
    const find = cls => node.querySelector('.vn-'+cls);
    const card = find('card'), quote = find('quote'), name = find('name');
    const choices = find('choices'), next = find('next'), voiceButton = find('voice');
    const player = find('player'), pending = find('pending'), episode = find('episode');
    const back = find('back'), burst = find('burst').firstChild;
    const media = globalThis.BossDialogMedia || {};
    const voicePath = localAsset(media.voice,'voice'), videoPath = localAsset(media.video,'video');
    const voice = voicePath ? new Audio() : null;
    const answerPath = localAsset(media.answer,'voice');
    const answerAudio = answerPath ? new Audio() : null;
    const yesAudio=new Audio(),replyAudio=new Audio();
    const portraitCanvases = ['masha','dima'].map(side=>find(side).firstChild);
    const activeSince = performance.now();
    let voicePlaying = null, portraitFrame = 0, lastPortraitTick = -500, phoneAt = .1, gazeAt = .12;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const prior = document.activeElement;
    const disabled = Array.from(host.children).filter(el => !el.inert);
    const audible = () => typeof options.sound === 'function' ? options.sound() : options.sound !== false;
    let live = true, mode = 'intro', frame = 0, last = null, elapsed = 0, voiceFailed = false;
    let mediaReady = false, actuallyPlayed = false;
    const focus = el => el?.focus({preventScroll:true});
    const tap = (hz,len=.09) => {if (audible() && typeof sound === 'function') sound(hz,len)};
    const clearMedia = el => {
      if (!el || !el.hasAttribute('src')) return;
      el.pause();el.removeAttribute('src');el.load();
    };
    function unSpeak(el) {
      if (el && voicePlaying===el){voicePlaying=null;globalThis.DimaSound?.duck(false)}
    }
    function wireVoice(el, path) {
      if (!el) return;
      el.setAttribute('data-voice','');
      el.onplaying = () => {
        if (!live || !audible() || document.hidden) {el.pause();return}
        if (voicePlaying===el)return;
        voicePlaying=el;globalThis.DimaSound?.duck(true);
      };
      el.onpause = el.onended = () => unSpeak(el);
      el.onerror = () => {
        unSpeak(el);
        if (el===voice) {voiceFailed = true;voiceButton.hidden = true}
      };
      el.preload = 'metadata';el.src = path;
    }
    function stopVoice(el) {
      el?.pause();
      unSpeak(el);
    }
    function dispose() {
      if (!live) return;
      live = false;cancelAnimationFrame(frame);cancelAnimationFrame(portraitFrame);
      document.removeEventListener('keydown', keyboard, true);
      document.removeEventListener('visibilitychange', visibility);
      player.onended = player.onerror = player.onplaying = player.onloadedmetadata = null;
      [voice,answerAudio,yesAudio,replyAudio].forEach(el=>{
        if(!el)return;
        unSpeak(el);el.onerror=el.onpause=el.onended=el.onplaying=null;
        clearMedia(el);
      });clearMedia(player);
      node.remove();disabled.forEach(el=>{el.inert=false});
      if (prior?.isConnected) focus(prior);
    }
    function finish(callback) {
      if (!live) return;
      dispose();callback?.();
    }
    function visibility() {
      last = null;
      if (document.hidden) {stopVoice(voice);stopVoice(answerAudio);stopVoice(yesAudio);stopVoice(replyAudio);player.pause()}
    }
    function keyboard(e) {
      if (!live || e.defaultPrevented) return;
      if (e.key === 'Escape') {
        if (document.fullscreenElement || player.webkitDisplayingFullscreen) return;
        e.preventDefault();e.stopImmediatePropagation();
        if (!e.repeat) goBack();
        return;
      }
      if (e.target === player || !['Enter',' ','ArrowRight','ArrowLeft'].includes(e.key)) return;
      if (e.repeat) {e.preventDefault();return}
      if (mode === 'choose' && e.key.startsWith('Arrow')) {
        e.preventDefault();focus(find(e.key==='ArrowRight'?'yes':'no'));
      } else if (e.target === card && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();advance();
      }
    }
    function goBack() {
      if (mode === 'episode') return showChoice();
      if (options.onBack) finish(options.onBack);
    }
    function say(who, text) {
      name.textContent = who;
      quote.textContent = text;
    }
    function setMode(value) {
      mode = node.dataset.scene = value;
      next.hidden = value !== 'intro' && value !== 'answer' && value !== 'quiet';
      choices.hidden = value !== 'choose';
      episode.hidden = value !== 'episode';
      voiceButton.hidden = !voice || voiceFailed || !audible() || (value !== 'intro' && value !== 'choose');
    }
    function speak(el = voice) {
      if (!live || !el || !audible() || (el===voice && voiceFailed) || document.hidden) return;
      globalThis.DimaSound?.unlock();
      try{
        el.currentTime = 0;
        el.play().catch(()=>{}); // On iOS the speaker button can retry on a gesture.
      }catch{}
    }
    function showChoice() {
      stopVoice(yesAudio);
      mediaReady = actuallyPlayed = false;
      player.onerror = player.onended = player.onplaying = player.onloadedmetadata = null;
      clearMedia(player);
      setMode('choose');say('Дима',invite);
      focus(card);
    }
    function showEpisode() {
      if (!live || mode !== 'choose') return;
      stopVoice(voice);setMode('episode');speak(yesAudio);
      player.hidden = true;pending.hidden = false;
      pending.lastElementChild.textContent = videoPath ? 'Загружаем серию…' : 'Серия пока не загружена';
      focus(find('return'));
      if (!videoPath) return;
      player.onloadedmetadata = () => {
        if (!live || mode !== 'episode') return;
        mediaReady = true;player.hidden = false;pending.hidden = true;
      };
      player.onerror = () => {
        if (!live || mode !== 'episode') return;
        mediaReady = false;player.hidden = true;pending.hidden = false;
        pending.lastElementChild.textContent = 'Не получилось открыть серию';
      };
      player.onplaying = () => {if (mediaReady) actuallyPlayed = true};
      player.onended = () => {
        if (live && mode === 'episode' && mediaReady && actuallyPlayed && player.ended) finish(options.onVideoEnd);
      };
      player.muted = !audible();
      player.src = videoPath;
      player.load(); // Playback is always explicit; a missing file cannot complete this branch.
    }

    let answerEnd = 1120, quietStart = 0, freezeStart = 0, revealStart = 0, fightStart = 0;
    const plan = ms => {
      answerEnd=ms;quietStart=answerEnd+(reduced?150:720);
      freezeStart=quietStart+(audible()?1690:1500);revealStart=freezeStart+310;
      fightStart=revealStart+(reduced?900:1600);
    };
    plan(1120);
    function animate(now) {
      if (!live) return;
      if (!document.hidden && last != null) elapsed += Math.min(100, now-last);
      last = now;
      if (elapsed >= fightStart) return finish(options.onFight);
      if (elapsed >= revealStart) {
        if (mode !== 'reveal') {setMode('reveal');tap(164,.38)}
        const t = (elapsed - revealStart)/1000, ctx = burst.getContext('2d');
        ctx.clearRect(0,0,900,900);
        if (globalThis.DimaArt?.boss) {
          globalThis.DimaArt.boss(ctx,450,460,628,{time:t,stage:1,open:true,casting:true,transform:Math.min(1,t*1.9),still:reduced,portrait:true});
        } else {
          const image = find('dima').firstChild;
          ctx.save();ctx.translate(885,0);ctx.scale(-1,1);ctx.drawImage(image,58,80,745,776);ctx.restore();
        }
      } else if (elapsed >= freezeStart && mode !== 'freeze') {
        setMode('freeze');tap(91,.31);
      } else if (elapsed >= quietStart && elapsed < freezeStart && mode !== 'quiet') {
        setMode('quiet');say('Дима',reply);speak(replyAudio);
      } else if (elapsed >= answerEnd && elapsed < quietStart && mode !== 'exit') {
        setMode('exit');
      }
      frame = requestAnimationFrame(animate);
    }
    function refuse() {
      if (!live || mode !== 'choose') return;
      stopVoice(voice);
      if (answerAudio && audible()) {
        plan(Number.isFinite(answerAudio.duration)?answerAudio.duration*1000:2600);
        speak(answerAudio);
      } else tap(425);
      say('Маша',no);
      setMode('answer');focus(next);
      frame = requestAnimationFrame(animate);
    }
    function advance() {
      if (!live) return;
      if (mode === 'intro') {tap(577);return showChoice()}
      if (mode === 'answer') {stopVoice(answerAudio);elapsed = Math.max(elapsed,answerEnd)}
      // Let the line breathe. Tapping the beat is allowed only after it has landed.
      if (mode === 'quiet' && elapsed >= quietStart + 1075) elapsed = Math.max(elapsed,freezeStart);
    }
    back.hidden = !options.onBack;
    back.onclick = goBack;
    find('return').onclick = showChoice;
    find('yes').textContent = yes;find('no').textContent = no;
    find('yes').onclick = showEpisode;find('no').onclick = refuse;
    next.onclick = advance;
    node.addEventListener('click', e => {
      if (!e.target.closest('button, video, .vn-episode')) advance();
      e.stopPropagation();
    });
    for (let i=0;i<38;i++) {
      const flake = document.createElement('i');
      flake.style.cssText = '--x:'+(i*37%100)+'%;--d:'+(5+(i*7%10))+'s;--delay:-'+((i*1.321)%10).toFixed(2)+'s;--r:'+(2+i%4)+'px';
      find('flakes').append(flake);
    }
    function drawScene(now) {
      if (!live) return;
      portraitFrame=requestAnimationFrame(drawScene);
      if (document.hidden || mode === 'episode' || mode === 'reveal' || mode === 'freeze' || mode === 'quiet' || now-lastPortraitTick < 45) return;
      lastPortraitTick=now;
      const t=(now-activeSince)/1000;
      const desiredPhone=(mode==='answer'||mode==='exit') ? .4 : ease((t-.18)*1.24);
      const desiredGaze=mode==='answer'||mode==='choose'?1:ease((t-1.42)*1.52);
      const f=reduced?1:.21;
      phoneAt+=(desiredPhone-phoneAt)*f;gazeAt+=(desiredGaze-gazeAt)*f;
      portraitCanvases.forEach((canvas,i)=>{
        const ctx=canvas.getContext('2d');ctx.clearRect(0,0,576,600);
        drawPortrait(ctx,i===0?'masha':'dima',i===0?gazeAt:phoneAt,t);
      });
    }
    if (voice) voiceButton.onclick = () => speak(voice);
    wireVoice(yesAudio,'assets/masha-yes.wav');wireVoice(replyAudio,'assets/boss-reply.wav');
    wireVoice(voice,voicePath);wireVoice(answerAudio,answerPath);
    document.addEventListener('keydown',keyboard,true);
    document.addEventListener('visibilitychange',visibility);
    say('Дима',invite);setMode('intro');
    disabled.forEach(el=>{el.inert = true});
    host.append(node);focus(next);
    portraitFrame=requestAnimationFrame(drawScene);
    speak();
    return dispose;
  };
})();

