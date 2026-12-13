/* Thao tác của người chơi lên ô đất: dùng công cụ, gieo hạt, hành động thông minh khi không chọn gì.
   Mỗi thao tác đều có hình, tiếng và chuyển động phản hồi. */
'use strict';
(function () {
  const U = VX.util;
  const C = VX.CONFIG;
  const F = VX.farm;
  const E = VX.eco;
  const A = {};

  const warnAt = {};
  function warn(key, text) {
    const t = U.nowSec();
    if (warnAt[key] && t - warnAt[key] < 1.8) return;
    warnAt[key] = t;
    VX.audio.play('error');
    VX.toast.show(text);
  }

  let chain = 0;
  let chainAt = 0;

  function center(i) {
    return VX.geo.cellCenter(i);
  }

  /* ---- Từng thao tác ---- */

  function doClear(i) {
    const p = VX.S.plots[i];
    const kind = p.w;
    const res = F.clearHit(p);
    if (!res) return false;
    const c = center(i);
    VX.fx.mark(i, 'shake');
    if (kind === 'weed') {
      VX.audio.play('rustle');
      VX.particles.burst('leaf', c.x, c.y, 8, { s0: 50, s1: 130, g: 160, l0: 0.6, l1: 1.1, z0: 3, z1: 5, color: ['#5fa83a', '#78c04e', '#9bd36b'] });
    } else if (kind === 'stone') {
      VX.audio.play('thunk');
      VX.particles.burst('chip', c.x, c.y - 4, 7, { s0: 60, s1: 160, z0: 3, z1: 5, color: ['#9aa3a8', '#c3cacd', '#6f777c'] });
    } else {
      VX.audio.play('thunk', { pitch: 0.8 });
      VX.particles.burst('chip', c.x, c.y - 6, 7, { s0: 60, s1: 150, z0: 3, z1: 5, color: ['#8b5a33', '#d9a86a', '#a8763c'] });
    }
    if (!res.done) return true;
    VX.audio.play('puff');
    VX.fx.mark(i, 'squash');
    VX.particles.burst('puff', c.x, c.y, 6, { s0: 15, s1: 45, g: -30, l0: 0.5, l1: 0.8, z0: 7, z1: 12, color: '#f4ead2', spread: 14 });
    E.earn(res.coins);
    VX.fx.text(c.x, c.y - 14, '+' + res.coins, { icon: 'coin', color: '#ffe066' });
    VX.fx.flyFromWorld('coin', c.x, c.y - 10, VX.hud.coinEl(), { size: 26, onArrive: () => VX.audio.play('coin') });
    VX.level.addXp(res.xp);
    if (res.seed) {
      E.addSeeds(res.seed.id, res.seed.n);
      const cfg = F.cfg(res.seed.id);
      VX.fx.text(c.x, c.y - 34, '+' + res.seed.n + ' hạt ' + cfg.name.toLowerCase(), { color: '#d6ffb0', size: 13, delay: 0.25 });
      VX.fx.flyFromWorld('seed:' + res.seed.id, c.x, c.y - 10, VX.toolbar.slotEl('seed:' + res.seed.id), { size: 30, delay: 0.15 });
    }
    VX.save.soon();
    return true;
  }

  function doTill(i, quiet) {
    const p = VX.S.plots[i];
    if (!F.till(p)) return false;
    const c = center(i);
    VX.fx.mark(i, 'squash');
    if (!quiet) VX.audio.play('till');
    VX.particles.burst('dirt', c.x, c.y + 6, 9, { s0: 50, s1: 120, z0: 2, z1: 4, color: ['#8a5a34', '#a87545', '#6e4728'], spread: 16 });
    return true;
  }

  function doSow(i, id, sweep) {
    const S = VX.S;
    const p = S.plots[i];
    const cfg = F.cfg(id);
    if (!cfg) return false;
    if (cfg.level > S.level) {
      warn('lvl', 'Lên cấp ' + cfg.level + ' mới trồng được ' + cfg.name.toLowerCase() + ' nha!');
      return false;
    }
    if (p.s !== 'tilled') return false;
    let paid = 0;
    if (E.seedCount(id) > 0) {
      E.useSeed(id);
    } else if (E.spend(cfg.seed)) {
      paid = cfg.seed;
    } else {
      warn('seed', 'Hết hạt mà xu chưa đủ. Bán bớt nông sản trong Kho nha!');
      return false;
    }
    F.sow(p, id, S.clock);
    S.lastSeed = id;
    const c = center(i);
    VX.fx.mark(i, 'sow');
    VX.fx.mark(i, 'squash');
    VX.audio.play('sow');
    for (let k = 0; k < 3; k++) {
      VX.particles.spawn(VX.particles.world, 'seed', c.x + U.rand(-14, 14), c.y - 46 - k * 6, {
        vx: U.rand(-20, 20),
        vy: U.rand(40, 80),
        g: 600,
        life: 0.32 + k * 0.03,
        size: 2.6,
        color: '#e2c48b'
      });
    }
    VX.particles.burst('dirt', c.x, c.y + 8, 4, { s0: 30, s1: 70, z0: 1.5, z1: 3, color: '#8a5a34' });
    if (paid > 0) VX.fx.text(c.x, c.y - 10, '-' + paid, { icon: 'coin', color: '#ffd0c4', size: 13 });
    if (!sweep) VX.events.emit('sowed', i);
    return true;
  }

  function doWater(i, tap) {
    const S = VX.S;
    const p = S.plots[i];
    const r = F.water(p, S.clock, false);
    const c = center(i);
    if (r === 'no') return false;
    if (r === 'full') {
      if (tap) VX.fx.text(c.x, c.y - 20, 'Đủ nước rồi!', { color: '#bfe6ff', size: 13 });
      return false;
    }
    VX.audio.play('water');
    for (let k = 0; k < 12; k++) {
      VX.particles.spawn(VX.particles.world, 'water', c.x + U.rand(-24, 24), c.y - U.rand(30, 60), {
        vx: U.rand(-10, 10),
        vy: U.rand(120, 200),
        g: 500,
        life: U.rand(0.18, 0.3),
        size: U.rand(2.2, 3.4),
        color: '#6cc3f5'
      });
    }
    VX.particles.burst('water', c.x, c.y + 8, 8, { a0: -Math.PI * 0.9, a1: -Math.PI * 0.1, s0: 40, s1: 100, g: 420, l0: 0.25, l1: 0.45, z0: 1.6, z1: 2.6, color: '#9bd8ff', spread: 18 });
    if (r === 'revived') VX.fx.text(c.x, c.y - 30, 'Tươi lại rồi!', { color: '#d6ffb0', size: 14 });
    VX.save.soon();
    return true;
  }

  function doHarvest(i) {
    const S = VX.S;
    const p = S.plots[i];
    const res = F.harvest(p);
    if (!res) return false;
    const t = U.nowSec();
    chain = t - chainAt < 2 ? chain + 1 : 0;
    chainAt = t;
    const c = center(i);
    E.addItem(res.id, res.n, res.q);
    VX.fx.mark(i, 'squash');
    VX.audio.play('pop', { pitch: 1 + Math.min(chain, 12) * 0.05 });
    VX.audio.vibrate(12);
    VX.particles.burst('leaf', c.x, c.y - 10, 6, { s0: 60, s1: 140, g: 200, l0: 0.5, l1: 0.9, z0: 3, z1: 5, color: ['#6cc24a', '#9bd36b', '#4fae3c'] });
    VX.particles.burst('spark', c.x, c.y - 16, 5, { s0: 40, s1: 100, g: 0, l0: 0.4, l1: 0.7, z0: 3, z1: 6, color: ['#fff8c4', '#ffe066'] });
    VX.fx.text(c.x, c.y - 24, '+' + res.n, { icon: res.id, color: '#ffffff', size: 17 });
    VX.fx.text(c.x + 4, c.y - 6, '+' + res.xp + ' XP', { color: '#e5d4ff', size: 12, delay: 0.15 });
    const target = VX.hud.invEl();
    const n = Math.min(res.n, 4);
    for (let k = 0; k < n; k++) {
      VX.fx.flyFromWorld(res.id, c.x + U.rand(-8, 8), c.y - 18, target, { size: 34, delay: k * 0.08, dur: 0.8 });
    }
    VX.level.addXp(res.xp);
    VX.save.soon();
    return true;
  }

  /* ---- Thông tin khi giữ ngón tay ---- */
  A.info = function (i) {
    const S = VX.S;
    if (i < 0) return null;
    const p = S.plots[i];
    if (p.s === 'locked') {
      if (i !== S.plotsOpen) return { title: 'Đất hoang', lines: ['Mở dần từ ô có biển gỗ.'] };
      const info = C.plotInfo(i);
      return S.level < info.level
        ? { title: 'Ô đất bị khoá', lines: ['Cần cấp ' + info.level + '.'] }
        : { title: 'Ô đất mới', lines: ['Giá: ' + U.fmt(info.price) + ' xu', 'Chạm để mở.'] };
    }
    if (p.s === 'wild') {
      const w = C.wild[p.w];
      return { title: w.name, lines: ['Chạm ' + p.hp + ' lần nữa để dọn.', 'Có khi rơi ra xu, hạt giống!'] };
    }
    if (p.s === 'empty') return { title: 'Đất trống', lines: ['Chạm để xới đất.'] };
    if (p.s === 'tilled') return { title: 'Đất đã xới', lines: ['Chọn hạt rồi chạm để gieo.'] };
    const c = p.crop;
    const cfg = F.cfg(c.id);
    const lines = [];
    const st = F.stage(c);
    if (c.ripe) lines.push('Chín rồi! Chạm để thu hoạch.');
    else if (c.wilted) lines.push('Héo vì khô lâu quá. Tưới là tươi lại!');
    else {
      lines.push(C.stageNames[st] + ' · còn ' + U.fmtDur(F.timeLeft(c)));
      const m = F.moisture(c, S.clock);
      lines.push(m > 0 ? 'Độ ẩm: ' + Math.round(m * 100) + '%' : 'Khô nước, chưa lớn được — tưới nha!');
    }
    lines.push('Giá bán: ' + U.fmt(cfg.price) + ' xu · Đất: 1 sao');
    return { title: cfg.name, lines, icon: c.id };
  };

  /* ---- Dùng công cụ / hạt ---- */
  A.use = function (sel, i, sweep) {
    const S = VX.S;
    if (i < 0 || i >= C.cells.length) return false;
    const p = S.plots[i];
    if (p.s === 'locked') return false;
    if (sel === 'hand') return A.smart(i);
    if (sel === 'hoe') {
      if (p.s === 'wild') return doClear(i);
      if (p.s === 'empty') return doTill(i);
      return false;
    }
    if (sel === 'can') {
      if (p.s !== 'crop') {
        if (!sweep) warn('can', 'Gieo hạt trước rồi tưới nha!');
        return false;
      }
      return doWater(i, !sweep);
    }
    if (sel === 'sickle') {
      if (p.s === 'crop' && p.crop.ripe) return doHarvest(i);
      if (p.s === 'wild' && p.w === 'weed') return doClear(i);
      if (!sweep && p.s === 'crop') {
        const c = center(i);
        VX.fx.text(c.x, c.y - 20, 'Chưa chín nè', { color: '#ffe6b0', size: 13 });
      }
      return false;
    }
    if (sel.startsWith('seed:')) {
      const id = sel.slice(5);
      if (p.s === 'wild') {
        if (!sweep) warn('wild', 'Dọn cỏ trước đã nha!');
        return false;
      }
      if (p.s === 'empty') {
        doTill(i, true);
        return doSow(i, id, sweep);
      }
      if (p.s === 'tilled') return doSow(i, id, sweep);
      return false;
    }
    return false;
  };

  /* Hành động thông minh: chạm mà không chọn gì thì làm việc hợp lý nhất */
  A.smart = function (i) {
    const S = VX.S;
    const p = S.plots[i];
    if (p.s === 'wild') return doClear(i);
    if (p.s === 'empty') return doTill(i);
    if (p.s === 'tilled') {
      const id = S.lastSeed;
      const cfg = F.cfg(id);
      if (cfg && cfg.level <= S.level && (E.seedCount(id) > 0 || E.canAfford(cfg.seed))) return doSow(i, id, false);
      warn('pick', 'Chọn hạt ở thanh dưới, hoặc mua thêm ở Cửa hàng nha!');
      return false;
    }
    if (p.s === 'crop') {
      const c = p.crop;
      if (c.ripe) return doHarvest(i);
      if (c.wilted || F.needsWater(c, S.clock)) return doWater(i, true);
      const info = A.info(i);
      const pos = center(i);
      const s = VX.cam.worldToScreen(pos.x, pos.y - 30);
      VX.tooltip.show(info, s.x, s.y, 1600);
      return false;
    }
    return false;
  };

  /* Sự kiện cây lớn (gọi từ vòng lặp khi đang chơi) */
  A.onGrowth = function (events) {
    for (const ev of events) {
      if (ev.type !== 'stage' && ev.type !== 'ripe') continue;
      VX.fx.mark(ev.i, 'pop');
      const c = center(ev.i);
      VX.particles.burst('leaf', c.x, c.y - 6, ev.type === 'ripe' ? 5 : 3, { s0: 30, s1: 80, g: 120, l0: 0.5, l1: 0.9, z0: 2.5, z1: 4, color: ['#7ccf55', '#9bd36b'] });
      if (ev.type === 'ripe') {
        VX.particles.burst('spark', c.x, c.y - 16, 6, { s0: 30, s1: 90, g: 0, l0: 0.5, l1: 0.8, z0: 3, z1: 6, color: ['#fff8c4', '#ffe066'] });
        VX.audio.play('stage', { pitch: 1.3 });
      } else VX.audio.play('stage');
    }
  };

  VX.actions = A;
})();
