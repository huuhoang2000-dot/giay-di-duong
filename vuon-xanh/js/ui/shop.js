/* Cửa hàng của chú Ba — tab Hạt giống. (Các tab Công cụ, Trang trí, Nâng cấp, Ưu đãi sẽ thêm ở giai đoạn 3 và 6.) */
'use strict';
(function () {
  const U = VX.util;
  const C = VX.CONFIG;
  const Shop = {};
  const LINES = [
    'Chú Ba: "Hạt chú bao nảy mầm, không nảy chú... trồng lại cho!"',
    'Chú Ba: "Mua nhiều chú bớt cho... một nụ cười!"',
    'Chú Ba: "Trời đẹp vầy mà không gieo hạt là phí nha con!"'
  ];

  function row(cfg) {
    const S = VX.S;
    const locked = cfg.level > S.level;
    const r = U.el('div', 'shop-row' + (locked ? ' locked' : ''));
    r.appendChild(VX.icons.img(locked ? 'lock' : 'seed:' + cfg.id, 'row-ic'));
    const info = U.el('div', 'row-info');
    info.appendChild(U.el('div', 'row-title', U.esc(cfg.name) + (locked ? '' : ' <small>· có ' + VX.eco.seedCount(cfg.id) + ' hạt</small>')));
    if (locked) {
      info.appendChild(U.el('div', 'row-sub', 'Mở ở cấp ' + cfg.level));
    } else {
      info.appendChild(U.el('div', 'row-sub', U.esc(cfg.desc)));
      info.appendChild(
        U.el(
          'div',
          'row-meta',
          '<span class="meta">Lớn ' + U.fmtDur(cfg.time * 1000, true) + '</span>' +
            '<span class="meta">Thu ' + cfg.yield[0] + '–' + cfg.yield[1] + '</span>' +
            '<span class="meta">Bán ' + U.fmt(cfg.price) + ' xu</span>' +
            '<span class="meta">+' + cfg.xp + ' XP</span>'
        )
      );
    }
    r.appendChild(info);
    if (!locked) {
      const btns = U.el('div', 'row-btns');
      for (const n of [1, 5, 10]) {
        const cost = cfg.seed * n;
        const b = U.el('button', 'btn btn-buy', '<span>' + (n === 1 ? 'Mua 1' : '×' + n) + '</span><b>' + U.fmt(cost) + '</b>');
        b.disabled = !VX.eco.canAfford(cost);
        b.addEventListener('click', (e) => {
          if (!VX.eco.buySeeds(cfg.id, n)) {
            VX.audio.play('error');
            VX.toast.show('Chưa đủ xu nè. Thu hoạch rồi bán trong Kho nha!');
            return;
          }
          VX.audio.play('buy');
          const app = VX.renderer.appRect();
          const br = b.getBoundingClientRect();
          VX.fx.fly('seed:' + cfg.id, br.left - app.left + br.width / 2, br.top - app.top, VX.toolbar.slotEl('seed:' + cfg.id), { size: 34 });
          VX.save.soon();
          e.stopPropagation();
        });
        btns.appendChild(b);
      }
      const pick = U.el('button', 'btn btn-soft btn-small', 'Gieo');
      pick.addEventListener('click', () => {
        VX.toolbar.select('seed:' + cfg.id);
        VX.panel.close();
      });
      btns.appendChild(pick);
      r.appendChild(btns);
    }
    return r;
  }

  Shop.render = function (body) {
    const tabs = U.el('div', 'tabs');
    tabs.appendChild(U.el('button', 'tab on', 'Hạt giống'));
    body.appendChild(tabs);
    body.appendChild(U.el('p', 'npc-line', U.esc(LINES[Math.floor(Date.now() / 60000) % LINES.length])));
    const list = U.el('div', 'list');
    for (const cfg of C.crops) list.appendChild(row(cfg));
    body.appendChild(list);
  };

  Shop.open = function () {
    VX.audio.play('click');
    VX.panel.open({ name: 'shop', title: 'Cửa hàng', icon: 'shop', render: Shop.render });
  };

  Shop.init = function () {
    U.$('btn-shop').addEventListener('click', Shop.open);
    const re = () => VX.panel.refresh('shop');
    VX.events.on('coins', re);
    VX.events.on('seeds', re);
    VX.events.on('levelup', re);
  };

  VX.shop = Shop;
})();
