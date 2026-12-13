/* Chế độ thử nghiệm (ẩn): tua thời gian, cộng xu/ngọc/XP, mở khoá tất cả, làm chín ngay. */
'use strict';
(function () {
  const U = VX.util;
  const C = VX.CONFIG;
  const D = {};

  function btn(text, fn, cls) {
    const b = U.el('button', 'btn ' + (cls || 'btn-soft'), U.esc(text));
    b.addEventListener('click', () => {
      VX.audio.play('click');
      fn();
      VX.save.soon();
      VX.panel.refresh('debug');
    });
    return b;
  }

  D.render = function (body) {
    const S = VX.S;
    body.appendChild(U.el('p', 'hint', 'Chỉ để kiểm tra nhanh. Tua thời gian làm cây lớn nhanh hơn.'));
    body.appendChild(U.el('h4', 'sec-title', 'Tua thời gian (đang x' + S.debug.speed + ')'));
    const g1 = U.el('div', 'btn-grid three');
    for (const sp of C.debugSpeeds) {
      g1.appendChild(btn('x' + sp, () => (S.debug.speed = sp), S.debug.speed === sp ? 'btn-primary' : 'btn-soft'));
    }
    body.appendChild(g1);

    body.appendChild(U.el('h4', 'sec-title', 'Tài nguyên'));
    const g2 = U.el('div', 'btn-grid');
    g2.appendChild(btn('+1.000 xu', () => VX.eco.earn(1000)));
    g2.appendChild(btn('+100.000 xu', () => VX.eco.earn(100000)));
    g2.appendChild(btn('+100 ngọc', () => VX.eco.addGems(100)));
    g2.appendChild(btn('+XP đủ lên 1 cấp', () => VX.level.addXp(Math.max(1, VX.level.need(S.level) - S.xp))));
    body.appendChild(g2);

    body.appendChild(U.el('h4', 'sec-title', 'Vườn'));
    const g3 = U.el('div', 'btn-grid');
    g3.appendChild(
      btn('Chín tất cả', () => {
        for (let i = 0; i < S.plotsOpen; i++) {
          const p = S.plots[i];
          if (p.s === 'crop' && p.crop && !p.crop.ripe) {
            p.crop.growth = VX.farm.growMs(VX.farm.cfg(p.crop.id));
            p.crop.ripe = true;
            p.crop.wilted = false;
            p.crop.ripeAt = S.clock;
            VX.fx.mark(i, 'pop');
          }
        }
      })
    );
    g3.appendChild(
      btn('Mở khoá tất cả', () => {
        VX.level.setLevel(C.maxLevel);
        for (let i = S.plotsOpen; i < C.cells.length; i++) S.plots[i] = { s: 'empty', crop: null };
        S.plotsOpen = C.cells.length;
        for (const c of C.crops) VX.eco.addSeeds(c.id, 10);
        VX.events.emit('plots', S.plotsOpen);
      })
    );
    g3.appendChild(
      btn('Héo thử 1 cây', () => {
        for (let i = 0; i < S.plotsOpen; i++) {
          const p = S.plots[i];
          if (p.s === 'crop' && p.crop && !p.crop.ripe) {
            p.crop.wet = S.clock - C.water.wiltMs - 1000;
            p.crop.wilted = true;
            break;
          }
        }
      })
    );
    g3.appendChild(btn('Lưu ngay', () => VX.toast.show(VX.save.write() ? 'Đã lưu.' : 'Không lưu được.')));
    body.appendChild(g3);
    body.appendChild(U.el('p', 'hint', 'Mã người chơi: ' + U.esc(S.pid) + ' · Đồng hồ game: ' + new Date(S.clock).toLocaleString('vi-VN')));
  };

  D.open = function () {
    VX.audio.play('click');
    VX.panel.open({ name: 'debug', title: 'Thử nghiệm', icon: 'flask', render: D.render });
  };

  VX.debug = D;
})();
