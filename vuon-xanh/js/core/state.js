/* Trạng thái game. VX.S là trạng thái đang chơi (được lưu nguyên khối).
   Phần "sync" để dành cho chơi cùng bạn bè / lưu đám mây ở bản sau. */
'use strict';
(function () {
  const U = VX.util;
  const C = VX.CONFIG;

  function wildFor(i) {
    /* Chọn loại ô hoang cố định theo vị trí để vườn nhìn giống nhau mỗi lần chơi lại. */
    const rnd = U.seeded(9137 + i * 7919)();
    const w = C.wild.weights;
    if (rnd < w.weed) return 'weed';
    if (rnd < w.weed + w.stone) return 'stone';
    return 'stump';
  }

  function makeWild(kind) {
    return { s: 'wild', w: kind, hp: C.wild[kind].hp, crop: null };
  }

  const Store = {
    wildFor,
    makeWild,

    create() {
      const now = Date.now();
      const plots = [];
      for (let i = 0; i < C.cells.length; i++) {
        if (i < C.startPlots.length) {
          const k = C.startPlots[i];
          plots.push(k === 'empty' ? { s: 'empty', crop: null } : makeWild(k));
        } else {
          plots.push({ s: 'locked', crop: null });
        }
      }
      return {
        v: C.saveVersion,
        pid: U.uid(),
        createdAt: now,
        lastReal: now,
        clock: now,
        coins: C.start.coins,
        gems: C.start.gems,
        xp: 0,
        level: 1,
        plotsOpen: C.startPlots.length,
        plots,
        inv: { items: {}, seeds: U.deepClone(C.start.seeds) },
        lastSeed: C.start.lastSeed,
        stats: { harvest: {}, harvestTotal: 0, coinsEarned: 0, cleared: 0, playMs: 0, sold: 0 },
        settings: { sfx: 0.8, music: 0.6, vibrate: true },
        debug: { on: false, speed: 1 },
        flags: { giftCount: 0 },
        sync: { gardenName: 'Vườn Xanh' }
      };
    },

    /* Sửa mọi chỗ thiếu/sai để game không bao giờ hỏng vì save cũ. */
    normalize(s) {
      const def = Store.create();
      U.fillDefaults(s, def);
      if (!Array.isArray(s.plots)) s.plots = def.plots;
      for (let i = 0; i < C.cells.length; i++) {
        const p = s.plots[i];
        if (!p || typeof p !== 'object' || !p.s) {
          s.plots[i] = i < s.plotsOpen ? { s: 'empty', crop: null } : { s: 'locked', crop: null };
          continue;
        }
        if (p.s === 'crop') {
          if (!p.crop || !C.cropById[p.crop.id]) {
            s.plots[i] = { s: 'tilled', crop: null };
          } else {
            const c = p.crop;
            c.growth = Number.isFinite(c.growth) ? Math.max(0, c.growth) : 0;
            c.wet = Number.isFinite(c.wet) ? c.wet : 0;
            c.ripe = !!c.ripe;
            c.wilted = !!c.wilted;
            c.q = Number.isFinite(c.q) ? c.q : 0;
          }
        }
        if (p.s === 'wild' && !C.wild[p.w]) {
          p.w = 'weed';
          p.hp = 1;
        }
      }
      s.plots.length = C.cells.length;
      s.plotsOpen = U.clamp(Math.floor(s.plotsOpen) || C.startPlots.length, C.startPlots.length, C.cells.length);
      s.level = U.clamp(Math.floor(s.level) || 1, 1, C.maxLevel);
      s.coins = Math.max(0, Math.floor(Number(s.coins) || 0));
      s.gems = Math.max(0, Math.floor(Number(s.gems) || 0));
      s.xp = Math.max(0, Number(s.xp) || 0);
      for (const k of Object.keys(s.inv.items)) {
        const arr = s.inv.items[k];
        if (!C.cropById[k] || !Array.isArray(arr)) {
          delete s.inv.items[k];
          continue;
        }
        for (let q = 0; q < 4; q++) arr[q] = Math.max(0, Math.floor(arr[q] || 0));
      }
      for (const k of Object.keys(s.inv.seeds)) {
        if (!C.cropById[k]) delete s.inv.seeds[k];
        else s.inv.seeds[k] = Math.max(0, Math.floor(s.inv.seeds[k] || 0));
      }
      if (!C.cropById[s.lastSeed]) s.lastSeed = C.start.lastSeed;
      if (!C.debugSpeeds.includes(s.debug.speed)) s.debug.speed = 1;
      return s;
    }
  };

  VX.store = Store;
  VX.S = null;
})();
