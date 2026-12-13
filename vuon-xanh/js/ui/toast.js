/* Thông báo nhỏ, xếp hàng, tối đa 2 cái cùng lúc. */
'use strict';
(function () {
  const U = VX.util;
  const queue = [];
  let visible = 0;
  const MAX = 2;

  function pump() {
    const box = U.$('toasts');
    while (visible < MAX && queue.length) {
      const t = queue.shift();
      const el = U.el('div', 'toast' + (t.kind ? ' toast-' + t.kind : ''));
      if (t.icon) el.appendChild(VX.icons.img(t.icon, 'toast-ic'));
      el.appendChild(U.el('span', '', U.esc(t.text)));
      box.appendChild(el);
      visible++;
      requestAnimationFrame(() => el.classList.add('in'));
      setTimeout(() => {
        el.classList.remove('in');
        el.classList.add('out');
        setTimeout(() => {
          el.remove();
          visible--;
          pump();
        }, 260);
      }, t.ms || 2400);
    }
  }

  VX.toast = {
    show(text, opts) {
      opts = opts || {};
      /* bỏ thông báo trùng đang chờ */
      if (queue.some((q) => q.text === text)) return;
      if (queue.length > 5) queue.shift();
      queue.push({ text, icon: opts.icon, kind: opts.kind, ms: opts.ms });
      pump();
    }
  };
})();
