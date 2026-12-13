/* Vòng lặp game: requestAnimationFrame + delta time. Phần logic (update) tách khỏi phần vẽ (render).
   Dừng hẳn khi tab bị ẩn để tiết kiệm pin; khi hiện lại thì tính bù thời gian. */
'use strict';
(function () {
  const L = { running: false, raf: 0, lastT: 0, stuckTimer: 0 };

  function update(dt) {
    const S = VX.S;
    const prev = S.clock;
    const d = VX.clock.tick();
    S.stats.playMs += d.real;
    const events = VX.farm.update(prev, S.clock);
    if (events.length) VX.actions.onGrowth(events);
    VX.particles.update(VX.particles.world, dt);
    VX.particles.update(VX.particles.screen, dt);
    VX.fx.update(dt);
    VX.cam.update(dt);
    VX.hud.update(dt);
    L.stuckTimer += dt;
    if (L.stuckTimer > 2) {
      L.stuckTimer = 0;
      VX.offline.checkStuck();
    }
  }

  function frame(t) {
    if (!L.running) return;
    L.raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (t - L.lastT) / 1000));
    L.lastT = t;
    try {
      update(dt);
      VX.renderer.draw(dt);
    } catch (err) {
      L.stop();
      VX.app.fatal(err);
    }
  }

  L.start = function () {
    if (L.running) return;
    L.running = true;
    L.lastT = performance.now();
    L.raf = requestAnimationFrame(frame);
  };

  L.stop = function () {
    L.running = false;
    cancelAnimationFrame(L.raf);
  };

  VX.loop = L;
})();
