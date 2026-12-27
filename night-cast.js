'use strict';

// Keep the day-26 puppet rig and all its poses. Only night draws use these faces.
async function nightCast() {
  const actors = window.MorningActors;
  if (!actors) throw new Error('MorningActors must load before nightCast');
  if (actors.nightReady) return actors.nightReady;
  const dima = new Image(), masha = new Image();
  dima.src = 'assets/night-dima.webp';
  masha.src = 'assets/night-masha.webp';
  actors.nightReady = Promise.all([actors.ready, dima.decode(), masha.decode()]).then(() => {
    const draw = actors.draw;
    const contexts = new WeakMap();
    // The face sheets match the original frame coordinates. Only the local rig
    // sees this context. Never patch CanvasRenderingContext2D or shared images.
    function nightContext(ctx) {
      if (contexts.has(ctx)) return contexts.get(ctx);
      const methods = new Map();
      const local = new Proxy(ctx, {
        get(target, key) {
          if (key === 'drawImage') return drawImage;
          if (methods.has(key)) return methods.get(key);
          const value = target[key];
          if (typeof value !== 'function') return value;
          const method = value.bind(target);
          methods.set(key, method);
          return method;
        },
        set(target, key, value) { target[key] = value; return true; }
      });
      function drawImage(image, ...args) {
        // Dima's atlas has already passed through dimaShade, so it is a canvas.
        if (args.length === 8 && args[2] === 410 && args[3] === 410) image = dima;
        if (args.length === 8 && args[2] === 599 && args[3] === 603) image = masha;
        ctx.drawImage(image, ...args);
      }
      contexts.set(ctx, local);
      return local;
    }
    actors.draw = (ctx, who, pose) => {
      if (!pose?.night) return draw(ctx, who, pose);
      ctx.save();
      try {
        // Match the crown-to-floor heights of the two standing rigs.
        if (who === 'dima') ctx.scale(.975, .975);
        draw(nightContext(ctx), who, pose);
      } finally { ctx.restore(); }
    };
  }).catch(error => {
    delete actors.nightReady;
    throw error;
  });
  return actors.nightReady;
}
