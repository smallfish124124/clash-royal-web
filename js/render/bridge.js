/* =========================================================================
 * RENDER BRIDGE (2.25x-3x RETINA SUPER-SAMPLED PHASER 3 + CANVAS 2D FALLBACK)
 * Multiplies internal Phaser framebuffer resolution by hdScale (>= 2.25x)
 * and zooms main camera with origin(0,0) so towers, HP numbers & 3D sprites
 * render at razor-sharp native Retina HD clarity!
 * ========================================================================= */
'use strict';

window.RENDER = (() => {
  let game = null;
  let scene = null;
  let backend = 'none';
  let pendingView = null;
  let currentHdScale = 2.25;

  function getHdScale() {
    return Math.max(2.25, Math.min(window.devicePixelRatio || 2.25, 3));
  }

  function init(view) {
    pendingView = view ? { ...view } : null;
    currentHdScale = getHdScale();

    if (backend === 'phaser' && game) {
      resize(view);
      if (scene && scene.ready) scene.clearMatchEntities();
      return backend;
    }

    const host = document.getElementById('phaser-host');
    if (typeof Phaser === 'undefined' || !host || typeof window.CR_ARENA_SCENE_FACTORY !== 'function') {
      backend = 'canvas2d';
      return backend;
    }

    try {
      const ArenaScene = window.CR_ARENA_SCENE_FACTORY();
      const logicalW = Math.max(1, Math.floor((view && view.w) || host.clientWidth || 360));
      const logicalH = Math.max(1, Math.floor((view && view.h) || host.clientHeight || 560));
      const fbW = Math.max(1, Math.round(logicalW * currentHdScale));
      const fbH = Math.max(1, Math.round(logicalH * currentHdScale));

      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: host,
        width: fbW,
        height: fbH,
        backgroundColor: '#2C4418',
        antialias: true,
        antialiasGL: true,
        roundPixels: false,
        pixelArt: false,
        banner: false,
        audio: { noAudio: true },
        input: { mouse: false, touch: false, keyboard: false },
        scene: [ArenaScene]
      });

      game.events.once('ready', () => {
        if (!game) return;
        scene = game.scene.getScene('ArenaScene');
        if (game.loop && typeof game.loop.sleep === 'function') {
          game.loop.sleep();
        }
        if (scene && scene.ready && pendingView) {
          scene.applyCameraHD(pendingView.w, pendingView.h, currentHdScale);
          scene.rebuildBackground(pendingView);
        }
      });

      backend = 'phaser';
    } catch (err) {
      console.warn('[RENDER] Phaser init failed, falling back to Canvas 2D:', err);
      destroy();
      backend = 'canvas2d';
    }
    return backend;
  }

  function resize(view) {
    pendingView = view ? { ...view } : null;
    if (backend !== 'phaser' || !game || !view) return;
    currentHdScale = getHdScale();
    const fbW = Math.max(1, Math.round(view.w * currentHdScale));
    const fbH = Math.max(1, Math.round(view.h * currentHdScale));
    if (game.scale && (game.scale.width !== fbW || game.scale.height !== fbH)) {
      game.scale.resize(fbW, fbH);
    }
    if (scene && scene.ready) {
      scene.applyCameraHD(view.w, view.h, currentHdScale);
      scene.rebuildBackground(view);
    }
  }

  function resetMatch() {
    if (scene && scene.ready) {
      scene.clearMatchEntities();
    }
  }

  function refreshTextures() {
    if (scene && scene.ready && window.CR_TEXTURES && typeof CR_TEXTURES.refreshOfficial === 'function') {
      CR_TEXTURES.refreshOfficial(scene);
      if (scene.projSprites) {
        for (const s of scene.projSprites.values()) s.setTexture(s.texture.key);
      }
    }
  }

  function frame(alpha, view, rawDt, nowMs) {
    if (backend !== 'phaser' || !game || !scene || !scene.ready) {
      return false;
    }
    scene.syncFrame(alpha, view, rawDt, nowMs);
    game.step(nowMs, Math.min(50, rawDt * 1000));
    return true;
  }

  function destroy() {
    CR_ARENA_BG.destroy();
    CR_FX.destroy();
    if (game) {
      try { game.destroy(true); } catch (_) {}
      game = null;
    }
    scene = null;
    backend = 'none';
  }

  return {
    get backend() { return backend; },
    get hdScale() { return currentHdScale; },
    get _pendingView() { return pendingView; },
    isReady() { return backend === 'phaser' && Boolean(game && scene && scene.ready); },
    init,
    resize,
    resetMatch,
    refreshTextures,
    frame,
    destroy
  };
})();
