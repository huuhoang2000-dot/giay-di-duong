/* Lưu game: localStorage, có số phiên bản + migrate, bản dự phòng, xuất/nhập chuỗi mã. */
'use strict';
(function () {
  const U = VX.util;
  const C = VX.CONFIG;

  /* migrations[v] nâng save từ phiên bản v lên v+1. Bản sau chỉ cần thêm hàm vào đây. */
  const migrations = {
    /* 1: (function (s) { ... s.v = 2; }) */
  };

  let storageOk = true;
  let warnedQuota = false;
  let soonTimer = 0;
  let lastBackup = 0;

  function lsGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      storageOk = false;
      return null;
    }
  }
  function lsSet(key, val) {
    try {
      localStorage.setItem(key, val);
      return true;
    } catch (e) {
      storageOk = false;
      if (!warnedQuota && VX.toast) {
        warnedQuota = true;
        VX.toast.show('Máy không cho lưu game. Nhớ sao lưu bằng mã trong Menu nha!', { kind: 'warn' });
      }
      return false;
    }
  }
  function lsDel(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      /* bỏ qua: không xoá được thì thôi */
    }
  }

  function looksValid(o) {
    return o && typeof o === 'object' && typeof o.v === 'number' && Array.isArray(o.plots) && typeof o.coins === 'number';
  }

  function migrate(o) {
    if (o.v > C.saveVersion) throw new Error('Save mới hơn phiên bản game');
    while (o.v < C.saveVersion) {
      const fn = migrations[o.v];
      if (!fn) throw new Error('Thiếu hàm nâng cấp save từ v' + o.v);
      const before = o.v;
      fn(o);
      if (o.v === before) o.v = before + 1;
    }
    return o;
  }

  function parseState(raw) {
    const o = JSON.parse(raw);
    if (!looksValid(o)) throw new Error('Save không hợp lệ');
    migrate(o);
    return VX.store.normalize(o);
  }

  const Save = {
    get storageOk() {
      return storageOk;
    },

    /* Trả về { state, status: 'new' | 'ok' | 'backup' | 'broken' } */
    load() {
      const raw = lsGet(C.saveKey);
      if (!raw) return { state: VX.store.create(), status: 'new' };
      try {
        return { state: parseState(raw), status: 'ok' };
      } catch (err) {
        lsSet(C.brokenKey, raw);
        const bak = lsGet(C.backupKey);
        if (bak) {
          try {
            return { state: parseState(bak), status: 'backup' };
          } catch (e2) {
            /* bản dự phòng cũng hỏng: bắt đầu lại */
          }
        }
        return { state: VX.store.create(), status: 'broken' };
      }
    },

    write() {
      const S = VX.S;
      if (!S) return false;
      S.lastReal = Date.now();
      let json;
      try {
        json = JSON.stringify(S);
      } catch (e) {
        console.error('[VX] không tạo được save', e);
        return false;
      }
      const ok = lsSet(C.saveKey, json);
      if (ok && Date.now() - lastBackup > C.backupEveryMs) {
        lastBackup = Date.now();
        lsSet(C.backupKey, json);
      }
      return ok;
    },

    /* Lưu sau mỗi hành động quan trọng (gộp nhiều hành động liền nhau thành một lần lưu). */
    soon() {
      clearTimeout(soonTimer);
      soonTimer = setTimeout(() => Save.write(), 500);
    },

    exportCode() {
      VX.S.lastReal = Date.now();
      const body = U.b64enc(JSON.stringify(VX.S));
      return 'VX1.' + body + '.' + U.hash(body);
    },

    /* Trả về state đã kiểm tra, hoặc ném lỗi với thông điệp tiếng Việt. */
    parseCode(code) {
      const clean = String(code || '').replace(/\s+/g, '');
      const parts = clean.split('.');
      if (parts.length !== 3 || parts[0] !== 'VX1') throw new Error('Mã không đúng định dạng.');
      if (U.hash(parts[1]) !== parts[2]) throw new Error('Mã bị thiếu hoặc sai ký tự.');
      let raw;
      try {
        raw = U.b64dec(parts[1]);
      } catch (e) {
        throw new Error('Mã bị hỏng, không đọc được.');
      }
      try {
        return parseState(raw);
      } catch (e) {
        throw new Error('Mã không chứa vườn hợp lệ.');
      }
    },

    /* Ghi thẳng state mới vào bộ nhớ (dùng khi nhập mã), rồi tải lại trang. */
    replaceWith(state) {
      state.lastReal = Date.now();
      lsSet(C.saveKey, JSON.stringify(state));
    },

    wipe() {
      lsDel(C.saveKey);
      lsDel(C.backupKey);
    }
  };

  VX.save = Save;
})();
