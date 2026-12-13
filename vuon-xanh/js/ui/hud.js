/* Thanh trên: cấp, XP, xu (số chạy đếm lên), ngọc; dòng "Cấp tiếp theo mở"; hoạt cảnh lên cấp. */
'use strict';
(function () {
  const U = VX.util;
  const H = { shownCoins: 0, shownGems: 0, lastText: {} };

  function setText(id, text) {
    if (H.lastText[id] === text) return;
    H.lastText[id] = text;
    U.$(id).textContent = text;
  }

  H.coinEl = () => U.$('hud-coins-wrap');
  H.gemEl = () => U.$('hud-gems-wrap');
  H.invEl = () => U.$('btn-inv');
  H.xpEl = () => U.$('hud-level-wrap');

  H.init = function () {
    H.shownCoins = VX.S.coins;
    H.shownGems = VX.S.gems;
    VX.events.on('levelup', H.onLevelUp);
    VX.events.on('levelset', () => H.updateGoal());
    VX.events.on('xp', () => H.updateGoal());
    U.$('goal').addEventListener('click', () => {
      VX.audio.play('click');
      VX.shop.open();
    });
    H.updateGoal();
  };

  H.updateGoal = function () {
    const S = VX.S;
    const need = VX.level.need(S.level);
    const frac = Number.isFinite(need) ? U.clamp(S.xp / need, 0, 1) : 1;
    setText('goal-text', VX.level.nextUnlockText());
    U.$('goal-fill').style.width = (frac * 100).toFixed(1) + '%';
    U.$('hud-xp-fill').style.width = (frac * 100).toFixed(1) + '%';
    setText('hud-level', String(S.level));
    setText('hud-xp-text', Number.isFinite(need) ? U.fmt(S.xp) + '/' + U.fmt(need) : 'Tối đa');
  };

  /* Số tiền chạy đếm lên chứ không nhảy cóc */
  H.update = function (dt) {
    const S = VX.S;
    const k = Math.min(1, dt * 7);
    H.shownCoins += (S.coins - H.shownCoins) * k;
    if (Math.abs(S.coins - H.shownCoins) < 0.6) H.shownCoins = S.coins;
    H.shownGems += (S.gems - H.shownGems) * k;
    if (Math.abs(S.gems - H.shownGems) < 0.6) H.shownGems = S.gems;
    setText('hud-coins', U.fmtShort(Math.round(H.shownCoins)));
    setText('hud-gems', U.fmtShort(Math.round(H.shownGems)));
    const sp = S.debug.speed;
    const badge = U.$('speed-badge');
    const want = sp > 1 ? 'Tua x' + sp : '';
    if (badge.textContent !== want) {
      badge.textContent = want;
      badge.hidden = !want;
    }
  };

  H.onLevelUp = function (ev) {
    H.updateGoal();
    const fill = U.$('hud-level-wrap');
    fill.classList.remove('flash');
    void fill.offsetWidth;
    fill.classList.add('flash');
    const body = U.el('div', 'lvl-body');
    const rw = U.el('div', 'reward-row');
    const chip = (icon, text) => {
      const c = U.el('div', 'reward-chip');
      c.appendChild(VX.icons.img(icon, 'chip-ic'));
      c.appendChild(U.el('span', '', U.esc(text)));
      return c;
    };
    rw.appendChild(chip('coin', '+' + U.fmt(ev.reward.coins)));
    rw.appendChild(chip('gem', '+' + ev.reward.gems));
    body.appendChild(rw);
    if (ev.unlocks.length) {
      body.appendChild(U.el('div', 'unlock-title', 'Mở khoá mới'));
      const ul = U.el('div', 'unlock-list');
      for (const u of ev.unlocks) {
        const it = U.el('div', 'unlock-item');
        it.appendChild(VX.icons.img(u.kind === 'crop' ? u.id : 'lock', 'unlock-ic'));
        const label = u.kind === 'crop' ? u.text + ' (+' + ev.reward.seedsEach + ' hạt)' : u.text;
        it.appendChild(U.el('span', '', U.esc(label)));
        ul.appendChild(it);
      }
      body.appendChild(ul);
    }
    VX.panel.popup({
      cls: 'popup-level',
      icon: 'star',
      title: 'Lên cấp ' + ev.level + '!',
      body,
      buttons: [{ text: 'Tuyệt vời!', primary: true }],
      onShow() {
        VX.audio.play('levelup');
        VX.audio.vibrate([20, 40, 20]);
        const app = VX.renderer.appRect();
        VX.particles.confetti(app.width / 2, app.height * 0.42, 70);
        VX.particles.confetti(app.width * 0.2, app.height * 0.55, 30);
        VX.particles.confetti(app.width * 0.8, app.height * 0.55, 30);
      }
    });
  };

  VX.hud = H;
})();
