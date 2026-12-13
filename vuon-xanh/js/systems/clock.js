/* Đồng hồ game (mili-giây). Chạy theo giờ thực, chỉ đi tới, không bao giờ lùi.
   - Giờ máy bị chỉnh lùi: đồng hồ game đứng yên (không tính thời gian âm, không hỏng save).
   - Chế độ thử nghiệm: tua x10, x100. */
'use strict';
(function () {
  let lastReal = Date.now();

  const Clock = {
    /* Gọi khi vừa tải save. Trả về thời gian vắng mặt (ms). */
    init() {
      const S = VX.S;
      const now = Date.now();
      let away = now - (S.lastReal || now);
      if (!(away > 0)) away = 0;
      S.clock = (Number.isFinite(S.clock) ? S.clock : now) + away;
      S.lastReal = now;
      lastReal = now;
      return away;
    },

    /* Gọi mỗi khung hình. Trả về số ms thời gian game đã trôi. */
    tick() {
      const now = Date.now();
      let d = now - lastReal;
      lastReal = now;
      if (!(d > 0)) d = 0;
      const speed = VX.S.debug.speed || 1;
      const gd = d * speed;
      VX.S.clock += gd;
      VX.S.lastReal = now;
      return { real: d, game: gd };
    },

    now() {
      return VX.S.clock;
    }
  };

  VX.clock = Clock;
})();
