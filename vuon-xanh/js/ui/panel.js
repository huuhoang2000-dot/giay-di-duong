/* Bảng giao diện:
   - open(): bảng trượt từ dưới lên (Cửa hàng, Kho, Menu...). Mở bảng mới thì đóng bảng cũ.
   - popup(): cửa sổ bật lên giữa màn hình, xếp hàng, mỗi lần chỉ hiện một cái.
   - confirm(): hỏi xác nhận. */
'use strict';
(function () {
  const U = VX.util;
  const P = { current: null, popupQueue: [], popupOpen: null };

  P.open = function (opts) {
    P.close(true);
    const layer = U.$('panel-layer');
    const wrap = U.el('div', 'panel-wrap');
    const back = U.el('div', 'backdrop');
    const sheet = U.el('section', 'sheet');
    const head = U.el('header', 'sheet-head');
    const h = U.el('h2', '', U.esc(opts.title));
    if (opts.icon) h.prepend(VX.icons.img(opts.icon, 'sheet-ic'));
    const x = U.el('button', 'btn-x', '×');
    x.setAttribute('aria-label', 'Đóng');
    head.append(h, x);
    const body = U.el('div', 'sheet-body');
    sheet.append(head, body);
    wrap.append(back, sheet);
    layer.appendChild(wrap);
    requestAnimationFrame(() => wrap.classList.add('in'));
    const close = () => P.close();
    back.addEventListener('click', close);
    x.addEventListener('click', () => {
      VX.audio.play('click');
      close();
    });
    P.current = { wrap, body, opts };
    if (opts.render) opts.render(body);
    return P.current;
  };

  P.close = function (instant) {
    const cur = P.current;
    if (!cur) return;
    P.current = null;
    if (cur.opts.onClose) cur.opts.onClose();
    if (instant) {
      cur.wrap.remove();
      return;
    }
    cur.wrap.classList.remove('in');
    setTimeout(() => cur.wrap.remove(), 220);
  };

  P.isOpen = (name) => !!(P.current && (!name || P.current.opts.name === name));

  P.refresh = function (name) {
    if (P.current && P.current.opts.name === name && P.current.opts.render) {
      const body = P.current.body;
      const scroll = body.scrollTop;
      body.innerHTML = '';
      P.current.opts.render(body);
      body.scrollTop = scroll;
    }
  };

  /* ---- Cửa sổ bật lên ---- */
  function showNextPopup() {
    if (P.popupOpen || !P.popupQueue.length) return;
    const o = P.popupQueue.shift();
    const layer = U.$('popup-layer');
    const wrap = U.el('div', 'popup-wrap');
    const card = U.el('div', 'popup' + (o.cls ? ' ' + o.cls : ''));
    if (o.icon) card.appendChild(VX.icons.img(o.icon, 'popup-ic'));
    if (o.title) card.appendChild(U.el('h3', '', U.esc(o.title)));
    if (o.text) card.appendChild(U.el('p', '', U.esc(o.text)));
    if (o.body) card.appendChild(o.body);
    const btns = U.el('div', 'popup-btns');
    const done = () => {
      wrap.classList.remove('in');
      setTimeout(() => {
        wrap.remove();
        P.popupOpen = null;
        showNextPopup();
      }, 200);
    };
    let clicked = false;
    for (const b of o.buttons || [{ text: 'Được rồi', primary: true }]) {
      const be = U.el('button', 'btn ' + (b.primary ? 'btn-primary' : b.danger ? 'btn-danger' : 'btn-soft'));
      if (b.icon) be.appendChild(VX.icons.img(b.icon, 'btn-ic'));
      be.appendChild(U.el('span', '', U.esc(b.text)));
      be.addEventListener('click', () => {
        if (clicked) return; /* chặn bấm hai lần */
        clicked = true;
        VX.audio.play('click');
        done();
        if (b.onClick) b.onClick();
      });
      btns.appendChild(be);
    }
    card.appendChild(btns);
    wrap.appendChild(card);
    layer.appendChild(wrap);
    P.popupOpen = wrap;
    requestAnimationFrame(() => wrap.classList.add('in'));
    if (o.onShow) o.onShow(card);
  }

  P.popup = function (o) {
    P.popupQueue.push(o);
    showNextPopup();
  };

  P.confirm = function (o) {
    P.popup({
      title: o.title,
      text: o.text,
      icon: o.icon,
      buttons: [
        { text: o.cancelText || 'Thôi', onClick: o.onCancel },
        { text: o.okText || 'Đồng ý', icon: o.okIcon, primary: !o.danger, danger: !!o.danger, onClick: o.onOk }
      ]
    });
  };

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && P.current && !P.popupOpen) P.close();
  });

  VX.panel = P;
})();
