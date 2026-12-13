/* Điều khiển cảm ứng và chuột/phím.
   - Chạm: hành động (theo công cụ đang chọn, hoặc hành động thông minh).
   - Giữ: xem thông tin.
   - Kéo một ngón: chưa chọn công cụ/hạt thì di chuyển vườn; đang chọn thì quét qua nhiều ô.
   - Chụm hai ngón / con lăn chuột: phóng to, thu nhỏ. Phím 1–0 chọn ô công cụ, mũi tên/WASD di chuyển. */
'use strict';
(function () {
  const C = VX.CONFIG;
  const I = {
    ptrs: new Map(),
    mode: null,        /* 'pending' | 'pan' | 'sweep' | 'pinch' | 'done' */
    start: null,
    last: null,
    moved: false,
    longFired: false,
    lpTimer: 0,
    visited: null,
    pinch: null
  };

  function local(e) {
    const r = VX.renderer.appRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function cellAtScreen(x, y) {
    const w = VX.cam.screenToWorld(x, y);
    return VX.geo.cellAt(w.x, w.y);
  }

  /* first = ô đầu tiên khi chạm xuống (coi như một cú chạm: có lời nhắc nếu không làm được) */
  function applyAt(x, y, first) {
    const i = cellAtScreen(x, y);
    if (i < 0 || I.visited.has(i)) return;
    I.visited.add(i);
    if (VX.S.plots[i].s === 'locked') return;
    VX.actions.use(VX.toolbar.sel, i, !first);
  }

  /* Quét theo đường thẳng giữa hai điểm để không bỏ sót ô khi vuốt nhanh */
  function sweepLine(x0, y0, x1, y1) {
    const d = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(d / 8));
    for (let k = 1; k <= steps; k++) applyAt(x0 + ((x1 - x0) * k) / steps, y0 + ((y1 - y0) * k) / steps);
  }

  function longPress() {
    if (I.mode !== 'pending' && I.mode !== 'sweep') return;
    if (I.moved) return;
    I.longFired = true;
    const i = cellAtScreen(I.start.x, I.start.y);
    const info = VX.actions.info(i);
    if (info) {
      VX.audio.vibrate(8);
      VX.tooltip.show(info, I.start.x, I.start.y - 30);
    }
  }

  function twoPointers() {
    const it = I.ptrs.values();
    const a = it.next().value;
    const b = it.next().value;
    return { a, b, d: Math.hypot(b.x - a.x, b.y - a.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
  }

  function onDown(e) {
    e.preventDefault();
    VX.audio.unlock();
    const p = local(e);
    try {
      VX.renderer.canvas.setPointerCapture(e.pointerId);
    } catch (err) {
      /* một số trình duyệt cũ không hỗ trợ */
    }
    I.ptrs.set(e.pointerId, p);
    VX.tooltip.hide();
    VX.cam.glide = null;
    if (I.ptrs.size === 1) {
      I.start = { x: p.x, y: p.y };
      I.last = { x: p.x, y: p.y };
      I.moved = false;
      I.longFired = false;
      I.visited = new Set();
      if (VX.toolbar.sel !== 'hand') {
        I.mode = 'sweep';
        applyAt(p.x, p.y, true);
      } else {
        I.mode = 'pending';
      }
      clearTimeout(I.lpTimer);
      I.lpTimer = setTimeout(longPress, C.input.longPressMs);
    } else if (I.ptrs.size === 2) {
      clearTimeout(I.lpTimer);
      I.mode = 'pinch';
      const t = twoPointers();
      I.pinch = { d: t.d, cx: t.cx, cy: t.cy };
    }
  }

  function onMove(e) {
    const p = local(e);
    if (e.pointerType === 'mouse' && I.ptrs.size === 0) {
      VX.renderer.hoverCell = cellAtScreen(p.x, p.y);
      return;
    }
    if (!I.ptrs.has(e.pointerId)) return;
    e.preventDefault();
    I.ptrs.set(e.pointerId, p);
    if (I.mode === 'pinch' && I.ptrs.size >= 2) {
      const t = twoPointers();
      if (I.pinch.d > 0 && t.d > 0) VX.cam.zoomAt(t.d / I.pinch.d, t.cx, t.cy);
      VX.cam.panBy(t.cx - I.pinch.cx, t.cy - I.pinch.cy);
      I.pinch = { d: t.d, cx: t.cx, cy: t.cy };
      return;
    }
    if (I.ptrs.size !== 1) return;
    if (!I.moved && Math.hypot(p.x - I.start.x, p.y - I.start.y) > C.input.tapMove) {
      I.moved = true;
      clearTimeout(I.lpTimer);
      VX.tooltip.hide();
      if (I.mode === 'pending') I.mode = 'pan';
    }
    if (I.mode === 'pan') {
      VX.cam.panBy(p.x - I.last.x, p.y - I.last.y);
    } else if (I.mode === 'sweep' && I.moved) {
      sweepLine(I.last.x, I.last.y, p.x, p.y);
    }
    if (e.pointerType === 'mouse') VX.renderer.hoverCell = cellAtScreen(p.x, p.y);
    I.last = { x: p.x, y: p.y };
  }

  function onUp(e) {
    if (!I.ptrs.has(e.pointerId)) return;
    e.preventDefault();
    I.ptrs.delete(e.pointerId);
    clearTimeout(I.lpTimer);
    if (I.ptrs.size > 0) {
      /* còn một ngón sau khi chụm: không tính là chạm */
      if (I.mode === 'pinch') I.mode = 'done';
      return;
    }
    const wasTap = !I.moved && !I.longFired && e.type !== 'pointercancel';
    if (wasTap) {
      const i = cellAtScreen(I.start.x, I.start.y);
      if (i >= 0 && VX.S.plots[i].s === 'locked') VX.plots.tapLocked(i);
      else if (I.mode === 'pending' && i >= 0) VX.actions.use('hand', i, false);
      /* chế độ quét: thao tác đã làm lúc chạm xuống, không làm lại để tránh trừ tiền hai lần */
    }
    if (I.longFired) setTimeout(() => VX.tooltip.hide(), 1400);
    I.mode = null;
  }

  function onWheel(e) {
    e.preventDefault();
    const p = local(e);
    VX.cam.zoomAt(Math.exp(-e.deltaY * 0.0015), p.x, p.y);
  }

  function onKey(e) {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (VX.panel.current || VX.panel.popupOpen) return;
    const step = 40;
    switch (e.key) {
      case 'ArrowLeft':
      case 'a':
        VX.cam.panBy(step, 0);
        break;
      case 'ArrowRight':
      case 'd':
        VX.cam.panBy(-step, 0);
        break;
      case 'ArrowUp':
      case 'w':
        VX.cam.panBy(0, step);
        break;
      case 'ArrowDown':
      case 's':
        VX.cam.panBy(0, -step);
        break;
      case '+':
      case '=':
        VX.cam.zoomAt(1.15, VX.cam.vw / 2, VX.cam.vh / 2);
        break;
      case '-':
        VX.cam.zoomAt(1 / 1.15, VX.cam.vw / 2, VX.cam.vh / 2);
        break;
      default:
        return;
    }
    e.preventDefault();
  }

  I.init = function () {
    const cv = VX.renderer.canvas;
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp);
    cv.addEventListener('pointercancel', onUp);
    cv.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') VX.renderer.hoverCell = -1;
    });
    cv.addEventListener('wheel', onWheel, { passive: false });
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('keydown', onKey);
    /* Chặn zoom/cuộn trang ngoài ý muốn (iOS Safari) */
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    document.addEventListener('dblclick', (e) => e.preventDefault());
    document.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches.length > 1) e.preventDefault();
      },
      { passive: false }
    );
    /* Mở âm thanh ở lần chạm đầu tiên vào bất cứ đâu */
    const unlockOnce = () => VX.audio.unlock();
    document.addEventListener('pointerdown', unlockOnce, { passive: true });
  };

  VX.input = I;
})();
