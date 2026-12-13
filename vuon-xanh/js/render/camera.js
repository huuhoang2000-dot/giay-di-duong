/* Hình học thế giới + camera (kéo, chụm phóng to). Toạ độ màn hình tính theo px CSS của #app. */
'use strict';
(function () {
  const U = VX.util;
  const C = VX.CONFIG;
  const V = C.view;

  /* ---- Hình học lưới ---- */
  const G = {};
  G.pitchX = V.tileW + V.gap;
  G.pitchY = V.tileH + V.tileD + V.gap;
  G.fieldW = C.grid.cols * G.pitchX - V.gap;
  G.fieldH = C.grid.rows * G.pitchY - V.gap;
  G.fieldX = V.marginX;
  G.fieldY = V.top;
  G.worldW = G.fieldW + V.marginX * 2;
  G.worldH = V.top + G.fieldH + V.bottom;

  /* Hình chữ nhật mặt trên của ô thứ i */
  G.cellRect = function (i) {
    const cell = C.cells[i];
    return { x: G.fieldX + cell.c * G.pitchX, y: G.fieldY + cell.r * G.pitchY, w: V.tileW, h: V.tileH };
  };
  G.cellCenter = function (i) {
    const r = G.cellRect(i);
    return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
  };
  /* Ô dưới điểm (wx, wy) của thế giới, tính cả mặt trước. -1 nếu không có. */
  G.cellAt = function (wx, wy) {
    const lx = wx - G.fieldX;
    const ly = wy - G.fieldY;
    if (lx < 0 || ly < 0) return -1;
    const c = Math.floor(lx / G.pitchX);
    const r = Math.floor(ly / G.pitchY);
    if (c >= C.grid.cols || r >= C.grid.rows) return -1;
    if (lx - c * G.pitchX > V.tileW + V.gap * 0.5) return -1;
    if (ly - r * G.pitchY > V.tileH + V.tileD + V.gap * 0.5) return -1;
    return C.cellIndex[r * C.grid.cols + c];
  };
  VX.geo = G;

  /* ---- Camera ---- */
  const Cam = { x: G.worldW / 2, y: G.fieldY + G.fieldH / 2, zoom: 1, vw: 360, vh: 640, zoomMin: 0.5 };

  Cam.anchor = function () {
    const top = V.hudTop;
    const bottom = V.hudBottom;
    return { ax: Cam.vw / 2, ay: (top + (Cam.vh - bottom)) / 2 };
  };

  Cam.resize = function (w, h) {
    Cam.vw = w;
    Cam.vh = h;
    Cam.zoomMin = Math.max(0.35, ((w - 8) / (G.fieldW + 40)) * 0.85);
    Cam.zoom = U.clamp(Cam.zoom, Cam.zoomMin, V.zoomMax);
    Cam.clamp();
  };

  Cam.worldToScreen = function (wx, wy) {
    const a = Cam.anchor();
    return { x: (wx - Cam.x) * Cam.zoom + a.ax, y: (wy - Cam.y) * Cam.zoom + a.ay };
  };
  Cam.screenToWorld = function (sx, sy) {
    const a = Cam.anchor();
    return { x: (sx - a.ax) / Cam.zoom + Cam.x, y: (sy - a.ay) / Cam.zoom + Cam.y };
  };

  Cam.clamp = function () {
    Cam.x = U.clamp(Cam.x, G.fieldX - 20, G.fieldX + G.fieldW + 20);
    Cam.y = U.clamp(Cam.y, 80, G.worldH - 60);
  };

  Cam.panBy = function (dx, dy) {
    Cam.x -= dx / Cam.zoom;
    Cam.y -= dy / Cam.zoom;
    Cam.clamp();
  };

  Cam.zoomAt = function (factor, sx, sy) {
    const before = Cam.screenToWorld(sx, sy);
    Cam.zoom = U.clamp(Cam.zoom * factor, Cam.zoomMin, V.zoomMax);
    const after = Cam.screenToWorld(sx, sy);
    Cam.x += before.x - after.x;
    Cam.y += before.y - after.y;
    Cam.clamp();
  };

  /* Thu khung vừa các ô đã mở (+ ô kế tiếp) */
  Cam.focusOpen = function () {
    const n = Math.min(C.cells.length, VX.S.plotsOpen + 1);
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (let i = 0; i < n; i++) {
      const r = G.cellRect(i);
      x0 = Math.min(x0, r.x);
      y0 = Math.min(y0, r.y);
      x1 = Math.max(x1, r.x + r.w);
      y1 = Math.max(y1, r.y + r.h + V.tileD);
    }
    const pad = G.pitchX;
    const availH = Cam.vh - V.hudTop - V.hudBottom;
    const z = Math.min((Cam.vw - 16) / (x1 - x0 + pad * 2), availH / (y1 - y0 + pad * 2.2));
    Cam.zoom = U.clamp(Math.min(z, 1.1), Cam.zoomMin, V.zoomMax);
    Cam.x = (x0 + x1) / 2;
    Cam.y = (y0 + y1) / 2 - 10;
    Cam.clamp();
  };

  /* Toàn cảnh làng (màn hình tiêu đề) */
  Cam.overview = function () {
    Cam.zoom = U.clamp((Cam.vw - 4) / (G.worldW - 120), Cam.zoomMin, V.zoomMax);
    Cam.x = G.worldW / 2;
    Cam.y = G.worldH * 0.42;
    Cam.clamp();
  };

  /* Lướt camera mượt tới vị trí mới */
  Cam.glideTo = function (x, y, zoom, dur) {
    Cam.glide = { x0: Cam.x, y0: Cam.y, z0: Cam.zoom, x1: x, y1: y, z1: zoom, t: 0, dur: dur || 1.2 };
  };
  Cam.update = function (dt) {
    const g = Cam.glide;
    if (!g) return;
    g.t += dt;
    const k = U.ease.inOutSine(U.clamp(g.t / g.dur, 0, 1));
    Cam.x = U.lerp(g.x0, g.x1, k);
    Cam.y = U.lerp(g.y0, g.y1, k);
    Cam.zoom = U.lerp(g.z0, g.z1, k);
    if (g.t >= g.dur) Cam.glide = null;
  };

  VX.cam = Cam;
})();
