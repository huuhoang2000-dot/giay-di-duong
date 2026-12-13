/* Tính bù thời gian vắng mặt và chống bế tắc.
   (Màn hình "Trong lúc bạn vắng nhà" đầy đủ sẽ làm ở giai đoạn 6; bản này báo tóm tắt nhẹ nhàng.) */
'use strict';
(function () {
  const U = VX.util;
  const C = VX.CONFIG;
  const O = { pendingSummary: null };

  /* Chạy cập nhật cây cho khoảng [from, to], trả về tóm tắt */
  O.catchUp = function (from, to) {
    const events = VX.farm.update(from, to);
    const ripe = events.filter((e) => e.type === 'ripe').length;
    const wilt = events.filter((e) => e.type === 'wilt').length;
    return { away: to - from, ripe, wilt };
  };

  O.summaryText = function (sum) {
    if (!sum || sum.away < 60000) return null;
    const parts = [];
    if (sum.ripe > 0) parts.push(sum.ripe + ' luống đã chín');
    if (sum.wilt > 0) parts.push(sum.wilt + ' cây héo vì khát nước');
    if (parts.length === 0) return null;
    return 'Bạn vắng nhà ' + U.fmtDur(sum.away) + ': ' + parts.join(', ') + '!';
  };

  O.showSummary = function (sum) {
    const text = O.summaryText(sum);
    if (text) VX.toast.show(text, { icon: 'basket', ms: 4200 });
  };

  /* Không bao giờ để người chơi kẹt: hết xu, hết hạt, không còn cây và không còn gì để bán */
  O.checkStuck = function () {
    const S = VX.S;
    const E = VX.eco;
    if (S.coins >= E.cheapestSeed()) return;
    if (E.totalSeeds() > 0) return;
    if (VX.farm.cropsPlanted() > 0) return;
    if (E.totalValue() > 0) return;
    E.addSeeds(C.gift.seed, C.gift.n);
    S.flags.giftCount = (S.flags.giftCount || 0) + 1;
    VX.audio.play('unlock');
    VX.panel.popup({
      title: 'Quà của bà Năm',
      icon: 'seed:' + C.gift.seed,
      text: 'Bà Năm: "Bà để dành túi hạt rau muống nè. Trồng tiếp đi con, từ từ rồi khá!"',
      buttons: [{ text: 'Cảm ơn bà!', primary: true }]
    });
    VX.save.soon();
  };

  VX.offline = O;
})();
