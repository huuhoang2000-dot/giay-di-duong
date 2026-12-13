/* Hiệu ứng: chữ nổi (+12), vật bay theo đường cong về biểu tượng trên giao diện, hoạt ảnh của từng ô. */
'use strict';
(function () {
  const U = VX.util;
  const Fx = {
    texts: [],     /* chữ nổi trong thế giới */
    flyers: [],    /* vật bay trên lớp màn hình */
    plot: []       /* hoạt ảnh từng ô: { squash, shake, pop, sow, harvest } (giây) */
  };

  Fx.plotFx = function (i) {
    if (!Fx.plot[i]) Fx.plot[i] = { squash: -9, shake: -9, pop: -9, sow: -9 };
    return Fx.plot[i];
  };
  Fx.mark = function (i, key) {
    Fx.plotFx(i)[key] = U.nowSec();
  };

  /* Chữ nổi ở toạ độ thế giới */
  Fx.text = function (x, y, text, o) {
    o = o || {};
    if (Fx.texts.length > 40) Fx.texts.shift();
    Fx.texts.push({ x, y, text, color: o.color || '#ffffff', size: o.size || 15, t: 0, life: o.life || 1.1, delay: o.delay || 0, icon: o.icon || null });
  };

  /* Vật bay: từ điểm màn hình (sx,sy) tới phần tử DOM target */
  Fx.fly = function (iconName, sx, sy, target, o) {
    o = o || {};
    if (Fx.flyers.length > 60) return;
    const img = VX.icons.canvas(iconName);
    if (!img) return;
    Fx.flyers.push({
      img,
      x0: sx,
      y0: sy,
      target,
      t: -(o.delay || 0),
      dur: o.dur || 0.75,
      size: o.size || 34,
      spin: o.spin === undefined ? U.rand(-3, 3) : o.spin,
      arc: o.arc === undefined ? U.rand(60, 120) : o.arc,
      onArrive: o.onArrive || null,
      popped: false
    });
  };

  Fx.flyFromWorld = function (iconName, wx, wy, target, o) {
    const s = VX.cam.worldToScreen(wx, wy);
    Fx.fly(iconName, s.x, s.y, target, o);
  };

  /* Toạ độ tâm phần tử DOM theo hệ toạ độ của #app */
  Fx.targetPos = function (el) {
    const app = VX.renderer.appRect();
    if (!el) return { x: app.width / 2, y: 0 };
    const r = el.getBoundingClientRect();
    return { x: r.left - app.left + r.width / 2, y: r.top - app.top + r.height / 2 };
  };

  Fx.bump = function (el) {
    if (!el) return;
    el.classList.remove('bump');
    void el.offsetWidth;
    el.classList.add('bump');
  };

  Fx.update = function (dt) {
    for (let i = Fx.texts.length - 1; i >= 0; i--) {
      const t = Fx.texts[i];
      if (t.delay > 0) {
        t.delay -= dt;
        continue;
      }
      t.t += dt;
      if (t.t >= t.life) Fx.texts.splice(i, 1);
    }
    for (let i = Fx.flyers.length - 1; i >= 0; i--) {
      const f = Fx.flyers[i];
      f.t += dt;
      if (f.t >= f.dur) {
        if (f.onArrive) f.onArrive();
        Fx.bump(f.target);
        Fx.flyers.splice(i, 1);
      }
    }
  };

  Fx.drawTexts = function (ctx) {
    for (const t of Fx.texts) {
      if (t.delay > 0) continue;
      const k = t.t / t.life;
      const rise = U.ease.outCubic(Math.min(1, k * 1.4)) * 34;
      const scale = k < 0.15 ? U.ease.outBack(k / 0.15) : 1;
      ctx.save();
      ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
      ctx.translate(t.x, t.y - rise);
      ctx.scale(scale, scale);
      ctx.font = '800 ' + t.size + 'px system-ui, "Segoe UI", Roboto, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(60,35,10,0.85)';
      let x = 0;
      if (t.icon) {
        const w = ctx.measureText(t.text).width;
        const img = VX.icons.canvas(t.icon);
        const s = t.size * 1.2;
        x = s * 0.55;
        ctx.drawImage(img, -w / 2 - s * 0.55 - 2, -s / 2, s, s);
      }
      ctx.strokeText(t.text, x, 0);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, x, 0);
      ctx.restore();
    }
  };

  Fx.drawFlyers = function (ctx) {
    for (const f of Fx.flyers) {
      if (f.t < 0) continue;
      const k = U.clamp(f.t / f.dur, 0, 1);
      const e = U.ease.inOutSine(k);
      const tp = Fx.targetPos(f.target);
      /* nảy lên trước rồi bay cong về đích */
      const pre = Math.min(1, k / 0.2);
      const popY = -Math.sin(pre * Math.PI * 0.5) * 18 * (1 - k);
      const x = U.lerp(f.x0, tp.x, e);
      const y = U.lerp(f.y0, tp.y, e) - Math.sin(e * Math.PI) * f.arc + popY;
      const s = f.size * (k < 0.2 ? U.ease.outBack(pre) * 1.15 : U.lerp(1.15, 0.6, (k - 0.2) / 0.8));
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(f.spin * k);
      ctx.drawImage(f.img, -s / 2, -s / 2, s, s);
      ctx.restore();
    }
  };

  VX.fx = Fx;
})();
