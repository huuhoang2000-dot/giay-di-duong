/* Menu / Cài đặt: âm lượng, rung, sao lưu – khôi phục bằng chuỗi mã, xoá dữ liệu (xác nhận 2 lần),
   chạm 5 lần vào số phiên bản để bật chế độ thử nghiệm. */
'use strict';
(function () {
  const U = VX.util;
  const C = VX.CONFIG;
  const St = { taps: 0, tapAt: 0 };

  function copyText(text, ta) {
    const done = () => VX.toast.show('Đã chép mã! Dán vào chỗ an toàn nha.');
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, () => {
        ta.select();
        VX.toast.show('Chọn sẵn rồi, bấm giữ để chép nha.');
      });
    } else {
      ta.focus();
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (e) {
        ok = false;
      }
      if (ok) done();
      else VX.toast.show('Chọn sẵn rồi, bấm giữ để chép nha.');
    }
  }

  function exportPopup() {
    VX.save.write();
    const code = VX.save.exportCode();
    const body = U.el('div', 'code-box');
    const ta = U.el('textarea', 'code-ta');
    ta.readOnly = true;
    ta.value = code;
    body.appendChild(ta);
    VX.panel.popup({
      title: 'Mã sao lưu',
      text: 'Giữ mã này để chuyển máy hoặc khôi phục vườn.',
      body,
      buttons: [{ text: 'Đóng' }, { text: 'Chép mã', primary: true, onClick: () => copyText(code, ta) }],
      onShow: () => ta.select()
    });
  }

  function importPopup() {
    const body = U.el('div', 'code-box');
    const ta = U.el('textarea', 'code-ta');
    ta.placeholder = 'Dán mã VX1... vào đây';
    body.appendChild(ta);
    VX.panel.popup({
      title: 'Khôi phục vườn',
      text: 'Dán mã sao lưu. Vườn hiện tại sẽ được thay bằng vườn trong mã.',
      body,
      buttons: [
        { text: 'Thôi' },
        {
          text: 'Khôi phục',
          primary: true,
          onClick() {
            let state;
            try {
              state = VX.save.parseCode(ta.value);
            } catch (err) {
              VX.audio.play('error');
              VX.toast.show(err.message || 'Mã không đúng rồi.', { kind: 'warn' });
              return;
            }
            VX.panel.confirm({
              title: 'Thay vườn nhé?',
              text: 'Vườn trong mã: cấp ' + state.level + ', ' + U.fmt(state.coins) + ' xu. Vườn hiện tại sẽ bị thay.',
              okText: 'Thay luôn',
              onOk() {
                VX.app.reloadWith(state);
              }
            });
          }
        }
      ],
      onShow: () => ta.focus()
    });
  }

  function resetFlow() {
    VX.panel.confirm({
      title: 'Xoá dữ liệu?',
      text: 'Toàn bộ vườn, xu và cấp độ sẽ mất. Nên sao lưu trước nha.',
      okText: 'Tiếp tục',
      danger: true,
      onOk() {
        VX.panel.confirm({
          title: 'Chắc chắn chưa?',
          text: 'Lần cuối nè: xoá là không lấy lại được (trừ khi có mã sao lưu).',
          okText: 'Xoá và chơi lại',
          danger: true,
          onOk() {
            VX.app.wipeAndReload();
          }
        });
      }
    });
  }

  function slider(label, value, onInput) {
    const row = U.el('label', 'set-row');
    row.appendChild(U.el('span', 'set-label', U.esc(label)));
    const input = U.el('input', 'set-range');
    input.type = 'range';
    input.min = '0';
    input.max = '100';
    input.value = String(Math.round(value * 100));
    input.addEventListener('input', () => onInput(Number(input.value) / 100));
    input.addEventListener('change', () => {
      VX.audio.play('click');
      VX.save.soon();
    });
    row.appendChild(input);
    return row;
  }

  function toggle(label, on, onChange) {
    const row = U.el('div', 'set-row');
    row.appendChild(U.el('span', 'set-label', U.esc(label)));
    const b = U.el('button', 'switch' + (on ? ' on' : ''), '<i></i>');
    b.setAttribute('role', 'switch');
    b.setAttribute('aria-checked', String(on));
    b.addEventListener('click', () => {
      on = !on;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', String(on));
      onChange(on);
      VX.audio.play('click');
      VX.save.soon();
    });
    row.appendChild(b);
    return row;
  }

  St.render = function (body) {
    const S = VX.S;
    body.appendChild(U.el('h4', 'sec-title', 'Âm thanh'));
    body.appendChild(
      slider('Hiệu ứng', S.settings.sfx, (v) => {
        S.settings.sfx = v;
        VX.audio.setSfxVolume(v);
      })
    );
    body.appendChild(
      toggle('Rung khi thu hoạch', S.settings.vibrate, (v) => {
        S.settings.vibrate = v;
        if (v) VX.audio.vibrate(30);
      })
    );
    if (typeof navigator.vibrate !== 'function') body.appendChild(U.el('p', 'hint', 'Máy này không hỗ trợ rung.'));

    body.appendChild(U.el('h4', 'sec-title', 'Dữ liệu'));
    const g = U.el('div', 'btn-grid');
    const b1 = U.el('button', 'btn btn-soft', 'Sao lưu (xuất mã)');
    b1.addEventListener('click', () => {
      VX.audio.play('click');
      exportPopup();
    });
    const b2 = U.el('button', 'btn btn-soft', 'Khôi phục (nhập mã)');
    b2.addEventListener('click', () => {
      VX.audio.play('click');
      importPopup();
    });
    const b3 = U.el('button', 'btn btn-danger', 'Xoá dữ liệu, chơi lại');
    b3.addEventListener('click', () => {
      VX.audio.play('click');
      resetFlow();
    });
    g.append(b1, b2, b3);
    body.appendChild(g);
    if (!VX.save.storageOk) body.appendChild(U.el('p', 'hint warn', 'Trình duyệt đang chặn lưu game. Hãy sao lưu bằng mã thường xuyên.'));

    if (S.debug.on) {
      const d = U.el('button', 'btn btn-soft debug-open');
      d.appendChild(VX.icons.img('flask', 'btn-ic'));
      d.appendChild(U.el('span', '', 'Chế độ thử nghiệm'));
      d.addEventListener('click', () => VX.debug.open());
      body.appendChild(d);
    }

    const ver = U.el('div', 'version', 'Vườn Xanh · phiên bản ' + C.version);
    ver.addEventListener('click', () => {
      const t = U.nowSec();
      St.taps = t - St.tapAt < 1.2 ? St.taps + 1 : 1;
      St.tapAt = t;
      if (St.taps >= C.debugTaps) {
        St.taps = 0;
        S.debug.on = !S.debug.on;
        if (!S.debug.on) S.debug.speed = 1;
        VX.audio.play('unlock');
        VX.toast.show(S.debug.on ? 'Đã bật chế độ thử nghiệm.' : 'Đã tắt chế độ thử nghiệm.');
        VX.save.soon();
        VX.panel.refresh('menu');
      }
    });
    body.appendChild(ver);
  };

  St.open = function () {
    VX.audio.play('click');
    VX.panel.open({ name: 'menu', title: 'Menu', icon: 'menu', render: St.render });
  };

  St.init = function () {
    U.$('btn-menu').addEventListener('click', St.open);
  };

  VX.settings = St;
})();
