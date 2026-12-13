/* Màn hình tiêu đề: khu vườn chuyển động phía sau, tên game, nút "Bắt đầu" thật to. Không có gì chắn đường. */
'use strict';
(function () {
  const U = VX.util;
  const T = {};

  T.show = function (opts) {
    const el = U.$('title');
    U.$('title-btn').textContent = opts.isNew ? 'Bắt đầu' : 'Chơi tiếp';
    const note = U.$('title-note');
    if (opts.note) {
      note.textContent = opts.note;
      note.hidden = false;
    } else note.hidden = true;
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add('in'));
    U.$('title-btn').addEventListener(
      'click',
      () => {
        VX.audio.unlock();
        VX.audio.play('unlock');
        el.classList.remove('in');
        el.classList.add('out');
        setTimeout(() => {
          el.hidden = true;
        }, 450);
        if (opts.onStart) opts.onStart();
      },
      { once: true }
    );
  };

  VX.title = T;
})();
