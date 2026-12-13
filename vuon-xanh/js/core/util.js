/* Tiện ích chung: số, thời gian, màu, easing, ngẫu nhiên, DOM. */
'use strict';
(function () {
  const U = {};

  U.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.rand = (a, b) => a + Math.random() * (b - a);
  U.randInt = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  U.chance = (p) => Math.random() < p;
  U.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  U.dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
  U.nowSec = () => performance.now() / 1000;

  /* Bộ sinh số ngẫu nhiên có hạt giống (mulberry32) — dùng để vẽ nền giống nhau mỗi lần. */
  U.seeded = function (seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  /* Làm tròn thành "số đẹp": giữ 2 chữ số có nghĩa. */
  U.niceRound = function (v) {
    if (v < 20) return Math.max(1, Math.round(v));
    const p = Math.pow(10, Math.floor(Math.log10(v)) - 1);
    return Math.round(v / p) * p;
  };

  /* 12500 -> "12.500" */
  U.fmt = function (n) {
    n = Math.floor(n);
    const s = Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (n < 0 ? '-' : '') + s;
  };

  /* Số lớn rút gọn: 1,2 N (nghìn); 3,4 Tr (triệu); 2,1 T (tỷ). Dưới 100.000 thì hiện đủ. */
  U.fmtShort = function (n) {
    const a = Math.abs(n);
    const f = (v, unit) => {
      const r = Math.floor(v * 10) / 10;
      return r.toString().replace('.', ',') + ' ' + unit;
    };
    if (a < 100000) return U.fmt(n);
    if (a < 1e6) return f(n / 1e3, 'N');
    if (a < 1e9) return f(n / 1e6, 'Tr');
    return f(n / 1e9, 'T');
  };

  /* Thời lượng: dài "2 phút 30 giây", ngắn "2p 30s". */
  U.fmtDur = function (ms, short) {
    let s = Math.max(0, Math.ceil(ms / 1000));
    if (s < 60) return short ? s + 's' : s + ' giây';
    const d = Math.floor(s / 86400);
    s -= d * 86400;
    const h = Math.floor(s / 3600);
    s -= h * 3600;
    const m = Math.floor(s / 60);
    const sec = s - m * 60;
    if (d > 0) return short ? d + 'n ' + h + 'g' : d + ' ngày' + (h ? ' ' + h + ' giờ' : '');
    if (h > 0) return short ? h + 'g ' + m + 'p' : h + ' giờ' + (m ? ' ' + m + ' phút' : '');
    return short ? m + 'p' + (sec ? ' ' + sec + 's' : '') : m + ' phút' + (sec ? ' ' + sec + ' giây' : '');
  };

  /* Easing */
  U.ease = {
    linear: (t) => t,
    outQuad: (t) => 1 - (1 - t) * (1 - t),
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
    outBack: (t) => {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },
    outElastic: (t) => {
      if (t === 0 || t === 1) return t;
      const c4 = (2 * Math.PI) / 3;
      return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
    }
  };

  /* Màu: hex <-> rgb, pha trộn, sáng/tối. Có bộ nhớ đệm vì gọi rất nhiều lần mỗi khung hình. */
  const hexCache = new Map();
  U.hexToRgb = function (hex) {
    let c = hexCache.get(hex);
    if (c) return c;
    let h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = parseInt(h, 16);
    c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    hexCache.set(hex, c);
    return c;
  };
  const toHex = (r, g, b) =>
    '#' + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
  const mixCache = new Map();
  U.mix = function (a, b, t) {
    const key = a + b + t;
    let out = mixCache.get(key);
    if (out) return out;
    const ca = U.hexToRgb(a);
    const cb = U.hexToRgb(b);
    out = toHex(U.lerp(ca[0], cb[0], t), U.lerp(ca[1], cb[1], t), U.lerp(ca[2], cb[2], t));
    if (mixCache.size > 4000) mixCache.clear();
    mixCache.set(key, out);
    return out;
  };
  U.shade = function (hex, amt) {
    return amt >= 0 ? U.mix(hex, '#ffffff', amt) : U.mix(hex, '#000000', -amt);
  };
  U.rgba = function (hex, a) {
    const c = U.hexToRgb(hex);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  };

  /* Hình chữ nhật bo góc (đường path, chưa tô). */
  U.roundRect = function (ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  /* Băm chuỗi FNV-1a, dùng làm mã kiểm tra cho chuỗi sao lưu. */
  U.hash = function (str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(36);
  };

  /* Base64 an toàn với tiếng Việt (UTF-8). */
  U.b64enc = function (s) {
    const bytes = new TextEncoder().encode(s);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return btoa(bin);
  };
  U.b64dec = function (b) {
    const bin = atob(b);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  };

  U.uid = function () {
    const a = new Uint32Array(3);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a);
    else for (let i = 0; i < 3; i++) a[i] = Math.floor(Math.random() * 4294967296);
    return Array.from(a, (n) => n.toString(36)).join('');
  };

  U.deepClone = (o) => JSON.parse(JSON.stringify(o));

  /* Điền các khoá còn thiếu từ bản mặc định (không ghi đè giá trị đã có). */
  U.fillDefaults = function (target, defaults) {
    for (const k of Object.keys(defaults)) {
      const dv = defaults[k];
      if (!(k in target) || target[k] === undefined || target[k] === null) {
        target[k] = U.deepClone(dv === undefined ? null : dv);
      } else if (dv && typeof dv === 'object' && !Array.isArray(dv) && typeof target[k] === 'object' && !Array.isArray(target[k])) {
        U.fillDefaults(target[k], dv);
      }
    }
    return target;
  };

  /* DOM */
  U.$ = (id) => document.getElementById(id);
  U.el = function (tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  };
  U.esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  VX.util = U;
})();
