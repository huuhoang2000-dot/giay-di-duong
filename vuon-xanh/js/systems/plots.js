/* Mở rộng đất: mở lần lượt từng ô theo thứ tự từ giữa ra ngoài. Ô mới mở là ô hoang cần dọn. */
'use strict';
(function () {
  const U = VX.util;
  const C = VX.CONFIG;
  const Pl = {};

  Pl.nextInfo = function () {
    const i = VX.S.plotsOpen;
    if (i >= C.cells.length) return null;
    return Object.assign({ i }, C.plotInfo(i));
  };

  Pl.buy = function (i) {
    const S = VX.S;
    if (i !== S.plotsOpen || i >= C.cells.length) return false;
    const info = C.plotInfo(i);
    if (S.level < info.level) return false;
    if (!VX.eco.spend(info.price)) return false;
    S.plots[i] = VX.store.makeWild(VX.store.wildFor(i));
    S.plotsOpen += 1;
    VX.events.emit('plots', S.plotsOpen);
    VX.save.soon();
    return true;
  };

  Pl.tapLocked = function (i) {
    const S = VX.S;
    if (i !== S.plotsOpen) {
      VX.audio.play('error');
      VX.toast.show('Mở dần từ ô có biển gỗ nha!');
      return;
    }
    const info = C.plotInfo(i);
    if (S.level < info.level) {
      VX.audio.play('error');
      VX.toast.show('Lên cấp ' + info.level + ' là mở được ô này nè!');
      return;
    }
    VX.audio.play('click');
    VX.panel.confirm({
      title: 'Mở ô đất mới?',
      text: 'Thêm một ô để trồng nhiều hơn. Ô mới còn hoang, dọn chút là trồng được.',
      okText: 'Mở với ' + U.fmt(info.price) + ' xu',
      okIcon: 'coin',
      onOk() {
        if (!Pl.buy(i)) {
          VX.audio.play('error');
          VX.toast.show('Chưa đủ xu rồi. Thu hoạch thêm chút nha!');
          return;
        }
        VX.audio.play('unlock');
        const c = VX.geo.cellCenter(i);
        VX.particles.burst('puff', c.x, c.y, 10, { s0: 20, s1: 70, g: -20, l0: 0.5, l1: 0.9, z0: 8, z1: 14, color: '#ffffff', spread: 20 });
        VX.particles.burst('spark', c.x, c.y - 10, 10, { s0: 40, s1: 120, g: 0, l0: 0.5, l1: 0.9, z0: 4, z1: 7, color: ['#ffe066', '#ffffff'] });
        VX.fx.mark(i, 'squash');
        VX.toast.show('Đã mở ô mới! Chạm để dọn cỏ nhé.');
      }
    });
  };

  VX.plots = Pl;
})();
