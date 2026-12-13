/* Cấp độ và XP. Lên cấp: quà (xu, ngọc, hạt), danh sách mở khoá, hoạt cảnh (do ui/hud.js đảm nhận). */
'use strict';
(function () {
  const C = VX.CONFIG;
  const L = {};

  L.need = (lvl) => (lvl >= C.maxLevel ? Infinity : C.xpNeed[lvl]);

  /* Những thứ mở ở cấp n (chỉ liệt kê tính năng đã có trong bản này). */
  L.unlocksAt = function (n) {
    const list = [];
    for (const c of C.crops) if (c.level === n) list.push({ kind: 'crop', id: c.id, text: c.name });
    for (const t of C.plotTiers) {
      if (t.level === n && t.price > 0) list.push({ kind: 'plots', text: 'Mở rộng đất lên ' + t.upTo + ' ô' });
    }
    return list;
  };

  /* Dòng "Cấp tiếp theo mở: ..." */
  L.nextUnlockText = function () {
    const S = VX.S;
    if (S.level >= C.maxLevel) return 'Bạn đã đạt cấp cao nhất. Quá đỉnh!';
    const list = L.unlocksAt(S.level + 1);
    if (list.length === 0) return 'Cấp ' + (S.level + 1) + ': quà xu và ngọc';
    return 'Cấp ' + (S.level + 1) + ' mở: ' + list.map((u) => u.text).join(', ');
  };

  L.addXp = function (n) {
    const S = VX.S;
    if (!(n > 0) || S.level >= C.maxLevel) return;
    S.xp += n;
    VX.events.emit('xp', S.xp);
    while (S.level < C.maxLevel && S.xp >= L.need(S.level)) {
      S.xp -= L.need(S.level);
      S.level += 1;
      const reward = C.levelReward(S.level);
      const unlocks = L.unlocksAt(S.level);
      VX.eco.earn(reward.coins);
      VX.eco.addGems(reward.gems);
      for (const u of unlocks) if (u.kind === 'crop') VX.eco.addSeeds(u.id, reward.seedsEach);
      if (S.level >= C.maxLevel) S.xp = 0;
      VX.events.emit('levelup', { level: S.level, reward, unlocks });
      VX.save.soon();
    }
  };

  /* Chế độ thử nghiệm: đặt thẳng cấp */
  L.setLevel = function (n) {
    const S = VX.S;
    S.level = Math.max(1, Math.min(C.maxLevel, n));
    S.xp = 0;
    VX.events.emit('xp', S.xp);
    VX.events.emit('levelset', S.level);
  };

  VX.level = L;
})();
