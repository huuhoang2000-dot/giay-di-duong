/* Vườn Xanh — không gian tên chung và hệ thống sự kiện nhỏ.
   Mọi module gắn vào window.VX để chạy được cả khi mở file trực tiếp (file://). */
'use strict';
window.VX = window.VX || {};
VX.VERSION = '0.1.0';

(function () {
  const handlers = {};
  VX.events = {
    on(name, fn) {
      (handlers[name] = handlers[name] || []).push(fn);
    },
    off(name, fn) {
      const list = handlers[name];
      if (!list) return;
      const i = list.indexOf(fn);
      if (i >= 0) list.splice(i, 1);
    },
    emit(name, data) {
      const list = handlers[name];
      if (!list) return;
      for (const fn of list.slice()) {
        try {
          fn(data);
        } catch (err) {
          console.error('[VX] lỗi khi xử lý sự kiện', name, err);
        }
      }
    }
  };
})();
