/* Khởi động game. Mọi lỗi đều được bắt lại để không bao giờ để màn hình trắng. */
'use strict';
(function () {
  const U = VX.util;
  const C = VX.CONFIG;
  const App = { started: false, hiddenAt: 0 };

  App.fatal = function (err) {
    console.error('[VX] lỗi nghiêm trọng', err);
    const box = U.$('fatal');
    if (!box || !box.hidden) return;
    box.hidden = false;
    U.$('fatal-reload').onclick = () => location.reload();
    U.$('fatal-reset').onclick = () => {
      if (window.confirm('Xoá vườn hiện tại và chơi lại từ đầu?')) {
        App.noSaveOnHide = true;
        try {
          if (VX.S) localStorage.setItem(C.brokenKey, JSON.stringify(VX.S));
        } catch (e) {
          /* không cất được bản lỗi thì thôi */
        }
        VX.save.wipe();
        location.reload();
      }
    };
  };

  App.reloadWith = function (state) {
    VX.loop.stop();
    App.noSaveOnHide = true;
    VX.save.replaceWith(state);
    location.reload();
  };

  App.wipeAndReload = function () {
    VX.loop.stop();
    App.noSaveOnHide = true;
    VX.save.wipe();
    location.reload();
  };

  function onVisibility() {
    if (document.hidden) {
      App.hiddenAt = Date.now();
      if (!App.noSaveOnHide) VX.save.write();
      VX.loop.stop();
      VX.audio.suspend();
    } else {
      VX.audio.resume();
      if (!App.started) {
        VX.loop.start();
        return;
      }
      /* tính bù thời gian vừa ẩn tab (đồng hồ game tự cộng ở tick đầu tiên) */
      const S = VX.S;
      const prev = S.clock;
      VX.clock.tick();
      const sum = VX.offline.catchUp(prev, S.clock);
      if (Date.now() - App.hiddenAt > 60000) VX.offline.showSummary(sum);
      VX.loop.start();
    }
  }

  function boot() {
    const loaded = VX.save.load();
    VX.S = loaded.state;
    const away = VX.clock.init();
    const sum = VX.offline.catchUp(VX.S.clock - away, VX.S.clock);

    VX.particles.init();
    VX.renderer.init();
    VX.cam.focusOpen();
    const focus = { x: VX.cam.x, y: VX.cam.y, zoom: VX.cam.zoom };
    VX.cam.overview();
    VX.icons.applyAll();
    VX.hud.init();
    VX.toolbar.init();
    VX.shop.init();
    VX.inventory.init();
    VX.settings.init();
    VX.input.init();

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', () => {
      if (!App.noSaveOnHide) VX.save.write();
    });
    setInterval(() => {
      if (!document.hidden && !App.noSaveOnHide) VX.save.write();
    }, C.autosaveMs);
    VX.events.on('plots', () => VX.save.soon());

    let note = '';
    if (loaded.status === 'broken') note = 'Bản lưu cũ bị lỗi nên vườn được làm mới. Bản cũ đã được cất riêng, đừng lo nha!';
    else if (loaded.status === 'backup') note = 'Bản lưu gần nhất bị lỗi, đã khôi phục bản dự phòng.';

    U.$('app').classList.add('on-title');
    VX.loop.start();
    VX.title.show({
      isNew: loaded.status !== 'ok' && loaded.status !== 'backup',
      note,
      onStart() {
        App.started = true;
        U.$('app').classList.remove('on-title');
        VX.cam.glideTo(focus.x, focus.y, focus.zoom, 1.3);
        VX.save.write();
        setTimeout(() => {
          VX.offline.showSummary(sum);
          if (VX.S.stats.harvestTotal === 0 && VX.S.stats.cleared === 0) {
            VX.toast.show('Chạm vào bụi cỏ để dọn, chạm đất trống để xới nha!', { ms: 4200 });
          }
        }, 500);
      }
    });
  }

  window.addEventListener('error', (e) => {
    if (e && e.message && /ResizeObserver loop/.test(e.message)) return;
    App.fatal(e.error || e.message);
  });
  window.addEventListener('unhandledrejection', (e) => {
    console.error('[VX] promise lỗi', e.reason);
  });

  VX.app = App;

  function safeBoot() {
    try {
      boot();
    } catch (err) {
      App.fatal(err);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', safeBoot);
  else safeBoot();
})();
