/* Kho: nông sản đã thu (bán từng món, bán hết, bán tất cả) và túi hạt. */
'use strict';
(function () {
  const U = VX.util;
  const C = VX.CONFIG;
  const Inv = {};

  function flyCoins(fromEl, amount) {
    const app = VX.renderer.appRect();
    const r = fromEl.getBoundingClientRect();
    const n = U.clamp(Math.ceil(amount / 15), 1, 8);
    for (let k = 0; k < n; k++) {
      VX.fx.fly('coin', r.left - app.left + r.width / 2 + U.rand(-10, 10), r.top - app.top + r.height / 2, VX.hud.coinEl(), {
        size: 26,
        delay: k * 0.06,
        onArrive: k === 0 ? () => VX.audio.play('coin') : null
      });
    }
  }

  function sell(id, qty, btn) {
    const got = VX.eco.sell(id, qty);
    if (got <= 0) return;
    VX.audio.play('coin');
    flyCoins(btn, got);
    VX.save.soon();
  }

  Inv.render = function (body) {
    const E = VX.eco;
    const items = Object.keys(VX.S.inv.items).filter((id) => E.itemCount(id) > 0);
    const total = E.totalValue();

    const top = U.el('div', 'inv-top');
    top.appendChild(U.el('div', 'inv-total', 'Tổng giá trị: <b>' + U.fmt(total) + '</b> xu'));
    const all = U.el('button', 'btn btn-primary', '<span>Bán tất cả</span>');
    all.disabled = total <= 0;
    all.addEventListener('click', () => {
      const got = E.sellEverything();
      if (got > 0) {
        VX.audio.play('coin');
        flyCoins(all, got);
        VX.toast.show('Bán được ' + U.fmt(got) + ' xu. Hết sẩy!', { icon: 'coin' });
        VX.save.soon();
      }
    });
    top.appendChild(all);
    body.appendChild(top);

    body.appendChild(U.el('h4', 'sec-title', 'Nông sản'));
    const list = U.el('div', 'list');
    if (!items.length) list.appendChild(U.el('p', 'empty-note', 'Kho trống trơn. Ra vườn thu hoạch thôi!'));
    for (const id of items) {
      const cfg = C.cropById[id];
      const r = U.el('div', 'shop-row');
      r.appendChild(VX.icons.img(id, 'row-ic'));
      const info = U.el('div', 'row-info');
      info.appendChild(U.el('div', 'row-title', U.esc(cfg.name) + ' <small>×' + E.itemCount(id) + '</small>'));
      info.appendChild(U.el('div', 'row-sub', 'Giá ' + U.fmt(E.unitPrice(id, 0)) + ' xu/món · cả thảy ' + U.fmt(E.itemValue(id)) + ' xu'));
      r.appendChild(info);
      const btns = U.el('div', 'row-btns');
      const one = U.el('button', 'btn btn-soft btn-small', 'Bán 1');
      one.addEventListener('click', () => sell(id, 1, one));
      const allOf = U.el('button', 'btn btn-buy', '<span>Bán hết</span><b>' + U.fmt(E.itemValue(id)) + '</b>');
      allOf.addEventListener('click', () => sell(id, E.itemCount(id), allOf));
      btns.append(one, allOf);
      r.appendChild(btns);
      list.appendChild(r);
    }
    body.appendChild(list);

    body.appendChild(U.el('h4', 'sec-title', 'Túi hạt giống'));
    const seeds = U.el('div', 'seed-grid');
    let any = false;
    for (const cfg of C.crops) {
      const n = E.seedCount(cfg.id);
      if (n <= 0) continue;
      any = true;
      const s = U.el('button', 'seed-cell');
      s.appendChild(VX.icons.img('seed:' + cfg.id, 'seed-ic'));
      s.appendChild(U.el('span', '', U.esc(cfg.name) + ' ×' + n));
      s.addEventListener('click', () => {
        VX.toolbar.select('seed:' + cfg.id);
        VX.panel.close();
      });
      seeds.appendChild(s);
    }
    if (!any) seeds.appendChild(U.el('p', 'empty-note', 'Hết hạt rồi. Ghé Cửa hàng chú Ba nha!'));
    body.appendChild(seeds);
  };

  Inv.open = function () {
    VX.audio.play('click');
    VX.panel.open({ name: 'inv', title: 'Kho', icon: 'basket', render: Inv.render });
  };

  Inv.init = function () {
    U.$('btn-inv').addEventListener('click', Inv.open);
    const re = () => {
      VX.panel.refresh('inv');
      U.$('inv-dot').hidden = VX.eco.totalValue() <= 0;
    };
    VX.events.on('inv', re);
    VX.events.on('seeds', () => VX.panel.refresh('inv'));
    U.$('inv-dot').hidden = VX.eco.totalValue() <= 0;
  };

  VX.inventory = Inv;
})();
