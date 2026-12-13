/* Trồng trọt: dọn ô hoang, xới, gieo, tưới, lớn theo giờ thực, héo, thu hoạch.
   Chỉ xử lý dữ liệu; hiệu ứng/âm thanh nằm ở systems/actions.js. */
'use strict';
(function () {
  const U = VX.util;
  const C = VX.CONFIG;

  const F = {};

  F.cfg = (id) => C.cropById[id];
  F.growMs = (cfg) => cfg.time * 1000;
  F.waterMs = (cfg) => Math.ceil((cfg.time * 1000) / cfg.waterings) + C.water.graceMs;

  /* Hệ số tốc độ lớn (mùa, thời tiết, đồng hành sẽ thêm ở giai đoạn 4). */
  F.rate = function () {
    return 1;
  };

  F.isOpen = (i) => i < VX.S.plotsOpen;

  F.stage = function (crop) {
    if (crop.ripe) return 4;
    const frac = crop.growth / F.growMs(F.cfg(crop.id));
    const st = C.stages;
    if (frac < st[0]) return 0;
    if (frac < st[1]) return 1;
    if (frac < st[2]) return 2;
    return 3;
  };

  F.progress = (crop) => (crop.ripe ? 1 : U.clamp(crop.growth / F.growMs(F.cfg(crop.id)), 0, 1));
  F.isWet = (crop, now) => crop.wet > now;
  F.moisture = (crop, now) => U.clamp((crop.wet - now) / F.waterMs(F.cfg(crop.id)), 0, 1);
  F.needsWater = (crop, now) => !crop.ripe && !F.isWet(crop, now);
  F.timeLeft = function (crop) {
    const cfg = F.cfg(crop.id);
    return Math.max(0, (F.growMs(cfg) - crop.growth) / F.rate(crop));
  };

  /* Cập nhật mọi ô từ thời điểm prev đến now (ms đồng hồ game). Dùng chung cho chơi trực tiếp và tính bù vắng mặt.
     Trả về danh sách sự kiện: { type: 'stage' | 'ripe' | 'wilt', i } */
  F.update = function (prev, now) {
    const S = VX.S;
    const events = [];
    if (!(now > prev)) return events;
    for (let i = 0; i < S.plotsOpen; i++) {
      const p = S.plots[i];
      if (p.s !== 'crop' || !p.crop) continue;
      const c = p.crop;
      if (c.ripe) continue;
      const cfg = F.cfg(c.id);
      const T = F.growMs(cfg);
      const wetDur = Math.max(0, Math.min(now, c.wet) - prev);
      if (wetDur > 0 && !c.wilted) {
        const before = F.stage(c);
        const r = F.rate(c);
        c.growth += wetDur * r;
        if (c.growth >= T) {
          const over = (c.growth - T) / r;
          c.growth = T;
          c.ripe = true;
          c.ripeAt = Math.min(now, c.wet) - over;
          events.push({ type: 'ripe', i });
        } else if (F.stage(c) !== before) {
          events.push({ type: 'stage', i });
        }
      }
      if (!c.ripe && !c.wilted && now - c.wet > C.water.wiltMs) {
        c.wilted = true;
        events.push({ type: 'wilt', i });
      }
    }
    return events;
  };

  /* ---- Thao tác trên ô (trả về kết quả, không có hiệu ứng) ---- */

  /* Đánh vào ô hoang. Trả về null nếu không phải ô hoang. */
  F.clearHit = function (p) {
    if (p.s !== 'wild') return null;
    const w = C.wild[p.w];
    p.hp -= 1;
    if (p.hp > 0) return { done: false, kind: p.w };
    const kind = p.w;
    p.s = 'empty';
    delete p.w;
    delete p.hp;
    const res = { done: true, kind, coins: U.randInt(w.coins[0], w.coins[1]), xp: w.xp, seed: null };
    if (U.chance(C.wild.seedDrop)) {
      const unlocked = C.crops.filter((c) => c.level <= VX.S.level);
      res.seed = { id: U.pick(unlocked).id, n: U.randInt(1, 2) };
    }
    VX.S.stats.cleared += 1;
    return res;
  };

  F.till = function (p) {
    if (p.s !== 'empty') return false;
    p.s = 'tilled';
    return true;
  };

  F.sow = function (p, id, now) {
    if (p.s !== 'tilled') return false;
    p.s = 'crop';
    p.crop = { id, growth: 0, wet: now, planted: now, ripe: false, ripeAt: 0, wilted: false, q: 0 };
    return true;
  };

  /* Tưới. force=false thì bỏ qua cây còn hơn nửa độ ẩm (khi quét tay qua nhiều ô). */
  F.water = function (p, now, force) {
    if (p.s !== 'crop' || !p.crop || p.crop.ripe) return 'no';
    const c = p.crop;
    const cfg = F.cfg(c.id);
    if (!force && !c.wilted && F.moisture(c, now) > 0.5) return 'full';
    const revived = c.wilted;
    c.wilted = false;
    c.wet = now + F.waterMs(cfg);
    return revived ? 'revived' : 'ok';
  };

  F.harvest = function (p) {
    if (p.s !== 'crop' || !p.crop || !p.crop.ripe) return null;
    const c = p.crop;
    const cfg = F.cfg(c.id);
    const n = U.randInt(cfg.yield[0], cfg.yield[1]);
    const res = { id: c.id, n, q: c.q || 0, xp: cfg.xp };
    p.s = 'tilled';
    p.crop = null;
    const st = VX.S.stats;
    st.harvest[res.id] = (st.harvest[res.id] || 0) + n;
    st.harvestTotal += n;
    return res;
  };

  F.cropsPlanted = function () {
    const S = VX.S;
    let n = 0;
    for (let i = 0; i < S.plotsOpen; i++) if (S.plots[i].s === 'crop') n++;
    return n;
  };

  F.unlockedCrops = () => C.crops.filter((c) => c.level <= VX.S.level);

  VX.farm = F;
})();
