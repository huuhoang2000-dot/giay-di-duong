/* Bong bóng thông tin khi giữ ngón tay lên một ô. */
'use strict';
(function () {
  const U = VX.util;
  let timer = 0;

  VX.tooltip = {
    show(info, x, y, ms) {
      if (!info) return;
      const el = U.$('tooltip');
      clearTimeout(timer);
      el.innerHTML = '';
      const head = U.el('div', 'tip-head');
      if (info.icon) head.appendChild(VX.icons.img(info.icon, 'tip-ic'));
      head.appendChild(U.el('b', '', U.esc(info.title)));
      el.appendChild(head);
      for (const line of info.lines || []) el.appendChild(U.el('div', 'tip-line', U.esc(line)));
      el.hidden = false;
      const app = VX.renderer.appRect();
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const left = U.clamp(x - w / 2, 8, app.width - w - 8);
      let top = y - h - 14;
      if (top < 100) top = y + 30;
      el.style.left = left + 'px';
      el.style.top = top + 'px';
      el.classList.add('in');
      if (ms) timer = setTimeout(() => VX.tooltip.hide(), ms);
    },
    hide() {
      clearTimeout(timer);
      const el = U.$('tooltip');
      el.classList.remove('in');
      el.hidden = true;
    }
  };
})();
