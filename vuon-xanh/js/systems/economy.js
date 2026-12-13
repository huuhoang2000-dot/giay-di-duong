/* Kinh tế: xu, ngọc, kho nông sản, túi hạt, mua bán. Mọi lần trừ tiền đều đi qua spend() để không trừ hai lần. */
'use strict';
(function () {
  const C = VX.CONFIG;
  const E = {};

  E.canAfford = (n) => VX.S.coins >= n;

  E.spend = function (n) {
    const S = VX.S;
    if (!(n >= 0) || S.coins < n) return false;
    S.coins -= n;
    VX.events.emit('coins', S.coins);
    return true;
  };

  E.earn = function (n) {
    const S = VX.S;
    n = Math.max(0, Math.floor(n));
    S.coins += n;
    S.stats.coinsEarned += n;
    VX.events.emit('coins', S.coins);
  };

  E.addGems = function (n) {
    VX.S.gems += Math.max(0, Math.floor(n));
    VX.events.emit('gems', VX.S.gems);
  };

  /* ---- Kho nông sản (đếm theo bậc chất lượng 0..3) ---- */
  E.addItem = function (id, n, q) {
    const items = VX.S.inv.items;
    if (!items[id]) items[id] = [0, 0, 0, 0];
    items[id][q || 0] += n;
    VX.events.emit('inv');
  };
  E.itemCount = function (id) {
    const a = VX.S.inv.items[id];
    return a ? a[0] + a[1] + a[2] + a[3] : 0;
  };
  E.unitPrice = (id, q) => Math.round(C.cropById[id].price * C.quality.mult[q || 0]);

  /* Giá trị khi bán hết một món */
  E.itemValue = function (id) {
    const a = VX.S.inv.items[id];
    if (!a) return 0;
    let v = 0;
    for (let q = 0; q < 4; q++) v += a[q] * E.unitPrice(id, q);
    return v;
  };
  E.totalValue = function () {
    let v = 0;
    for (const id of Object.keys(VX.S.inv.items)) v += E.itemValue(id);
    return v;
  };

  /* Bán qty món (ưu tiên bán bậc thấp trước). Trả về số xu nhận được. */
  E.sell = function (id, qty) {
    const a = VX.S.inv.items[id];
    if (!a) return 0;
    let left = qty;
    let coins = 0;
    let sold = 0;
    for (let q = 0; q < 4 && left > 0; q++) {
      const k = Math.min(a[q], left);
      a[q] -= k;
      left -= k;
      sold += k;
      coins += k * E.unitPrice(id, q);
    }
    if (a[0] + a[1] + a[2] + a[3] === 0) delete VX.S.inv.items[id];
    if (sold > 0) {
      VX.S.stats.sold += sold;
      E.earn(coins);
      VX.events.emit('inv');
    }
    return coins;
  };
  E.sellAllOf = (id) => E.sell(id, E.itemCount(id));
  E.sellEverything = function () {
    let coins = 0;
    for (const id of Object.keys(VX.S.inv.items)) coins += E.sellAllOf(id);
    return coins;
  };

  /* ---- Túi hạt ---- */
  E.seedCount = (id) => VX.S.inv.seeds[id] || 0;
  E.addSeeds = function (id, n) {
    VX.S.inv.seeds[id] = E.seedCount(id) + n;
    VX.events.emit('seeds');
  };
  E.useSeed = function (id) {
    if (E.seedCount(id) <= 0) return false;
    VX.S.inv.seeds[id] -= 1;
    VX.events.emit('seeds');
    return true;
  };
  E.buySeeds = function (id, n) {
    const cfg = C.cropById[id];
    if (!cfg || cfg.level > VX.S.level) return false;
    if (!E.spend(cfg.seed * n)) return false;
    E.addSeeds(id, n);
    return true;
  };
  E.totalSeeds = function () {
    let n = 0;
    for (const k of Object.keys(VX.S.inv.seeds)) n += VX.S.inv.seeds[k];
    return n;
  };
  E.cheapestSeed = function () {
    let m = Infinity;
    for (const c of C.crops) if (c.level <= VX.S.level) m = Math.min(m, c.seed);
    return m;
  };

  VX.eco = E;
})();
