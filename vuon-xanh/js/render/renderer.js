/* Ghép mọi lớp vẽ: nền đệm → ô đất → cây (theo hàng) → hạt hiệu ứng → chữ nổi; lớp fx màn hình ở trên cùng.
   Hỗ trợ devicePixelRatio để hình sắc nét. */
'use strict';
(function () {
  const U = VX.util;
  const C = VX.CONFIG;

  const R = {
    canvas: null,
    ctx: null,
    fxCanvas: null,
    fxCtx: null,
    dpr: 1,
    w: 0,
    h: 0,
    appEl: null,
    _appRect: null,
    hoverCell: -1
  };

  R.init = function () {
    R.appEl = U.$('app');
    R.canvas = U.$('world');
    R.ctx = R.canvas.getContext('2d');
    R.fxCanvas = U.$('fx');
    R.fxCtx = R.fxCanvas.getContext('2d');
    R.resize();
    if (window.ResizeObserver) new ResizeObserver(() => R.resize()).observe(R.appEl);
    window.addEventListener('resize', () => R.resize());
  };

  R.appRect = function () {
    if (!R._appRect) R._appRect = R.appEl.getBoundingClientRect();
    return R._appRect;
  };

  R.resize = function () {
    R._appRect = null;
    const rect = R.appRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    if (w === R.w && h === R.h && dpr === R.dpr) return;
    R.w = w;
    R.h = h;
    R.dpr = dpr;
    for (const c of [R.canvas, R.fxCanvas]) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      c.style.width = w + 'px';
      c.style.height = h + 'px';
    }
    VX.cam.resize(w, h);
    VX.bg.ensure(Math.min(2, dpr * 1.25));
  };

  R.draw = function (dt) {
    const ctx = R.ctx;
    const cam = VX.cam;
    const dpr = R.dpr;
    const now = U.nowSec();
    const G = VX.geo;
    const S = VX.S;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#78c256';
    ctx.fillRect(0, 0, R.canvas.width, R.canvas.height);

    const a = cam.anchor();
    const z = cam.zoom;
    ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * (a.ax - cam.x * z), dpr * (a.ay - cam.y * z));
    ctx.lineJoin = 'round';
    ctx.drawImage(VX.bg.canvas, 0, 0, G.worldW, G.worldH);

    const cols = C.grid.cols;
    const rows = C.grid.rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) VX.tiles.drawBase(ctx, C.cellIndex[r * cols + c], now);
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) VX.tiles.drawTop(ctx, C.cellIndex[r * cols + c], now);
    }
    if (R.hoverCell >= 0 && VX.toolbar && VX.toolbar.sel !== 'hand') VX.tiles.drawHover(ctx, R.hoverCell, now);

    /* lấp lánh trên cây chín */
    if (Math.random() < dt * 6) {
      const ripe = [];
      for (let i = 0; i < S.plotsOpen; i++) {
        const p = S.plots[i];
        if (p.s === 'crop' && p.crop && p.crop.ripe) ripe.push(i);
      }
      if (ripe.length) {
        const i = U.pick(ripe);
        const rc = G.cellRect(i);
        VX.particles.spawn(VX.particles.world, 'spark', rc.x + U.rand(14, rc.w - 14), rc.y + U.rand(-26, 10), {
          vy: -14,
          life: 0.9,
          size: U.rand(3.5, 6),
          color: U.pick(['#fff8c4', '#ffffff', '#ffe066'])
        });
      }
    }

    VX.particles.draw(VX.particles.world, ctx);
    VX.fx.drawTexts(ctx);

    /* lớp màn hình */
    const fctx = R.fxCtx;
    fctx.setTransform(1, 0, 0, 1, 0, 0);
    fctx.clearRect(0, 0, R.fxCanvas.width, R.fxCanvas.height);
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    VX.particles.draw(VX.particles.screen, fctx);
    VX.fx.drawFlyers(fctx);
  };

  VX.renderer = R;
})();
