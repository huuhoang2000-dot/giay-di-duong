/* Vẽ ô đất (mặt trên + mặt trước kiểu 3/4) và mọi thứ trên ô: cỏ dại, đá, gốc cây, cây trồng, bong bóng trạng thái. */
'use strict';
(function () {
  const U = VX.util;
  const C = VX.CONFIG;
  const T = {};
  const FONT = 'system-ui, "Segoe UI", Roboto, Arial, sans-serif';

  /* Biến dạng theo hoạt ảnh của ô (lún xuống rồi bật lên, rung) */
  function plotTransform(i, now) {
    const f = VX.fx.plotFx(i);
    let sy = 1;
    let sx = 1;
    let dx = 0;
    const ts = now - f.squash;
    if (ts < 0.5) {
      const k = ts / 0.5;
      const e = U.ease.outElastic(k);
      sy = 0.86 + 0.14 * e;
      sx = 1.04 - 0.04 * e;
    }
    const tk = now - f.shake;
    if (tk < 0.3) dx = Math.sin(tk * 60) * 4 * (1 - tk / 0.3);
    return { sx, sy, dx };
  }

  function slab(ctx, r, top, front, edge) {
    const D = C.view.tileD;
    U.roundRect(ctx, r.x, r.y + D, r.w, r.h, 11);
    ctx.fillStyle = front;
    ctx.fill();
    U.roundRect(ctx, r.x, r.y, r.w, r.h, 11);
    ctx.fillStyle = top;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = edge;
    ctx.stroke();
  }

  function soilColor(p, now) {
    if (p.s === 'empty') return '#c9a06a';
    if (p.s === 'tilled') return '#a87545';
    if (p.s === 'crop' && p.crop) {
      const m = VX.farm.moisture(p.crop, now);
      if (p.crop.ripe) return '#8a5d38';
      return m > 0 ? U.mix('#a87545', '#6e4728', 0.45 + 0.55 * m) : '#b98a56';
    }
    return '#b48a5a';
  }

  function drawLocked(ctx, i, r) {
    const rnd = U.seeded(i * 131 + 7);
    slab(ctx, r, '#6fb64f', '#4f8f38', '#4a8434');
    for (let k = 0; k < 5; k++) {
      const x = r.x + 10 + rnd() * (r.w - 20);
      const y = r.y + 10 + rnd() * (r.h - 18);
      ctx.beginPath();
      ctx.arc(x, y, 6 + rnd() * 6, 0, Math.PI * 2);
      ctx.fillStyle = rnd() > 0.5 ? '#5ea543' : '#84c763';
      ctx.fill();
    }
    if (rnd() > 0.55) {
      ctx.beginPath();
      ctx.arc(r.x + r.w * 0.7, r.y + r.h * 0.3, 2.6, 0, Math.PI * 2);
      ctx.fillStyle = '#fff3a1';
      ctx.fill();
    }
  }

  function drawWild(ctx, p, r, i) {
    const rnd = U.seeded(i * 97 + 3);
    slab(ctx, r, '#b8935c', '#86633a', '#7a5a34');
    for (let k = 0; k < 7; k++) {
      const x = r.x + 8 + rnd() * (r.w - 16);
      const y = r.y + 8 + rnd() * (r.h - 14);
      ctx.beginPath();
      ctx.moveTo(x - 4, y + 3);
      ctx.lineTo(x, y - 6);
      ctx.lineTo(x + 4, y + 3);
      ctx.strokeStyle = '#5f9e3f';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function drawWildObject(ctx, p, cx, cy, i, now) {
    const rnd = U.seeded(i * 53 + 11);
    const hpMax = C.wild[p.w].hp;
    const dmg = 1 - p.hp / hpMax;
    if (p.w === 'weed') {
      const sway = Math.sin(now * 2 + i) * 0.08;
      for (let k = 0; k < 7; k++) {
        const a = -0.9 + (k / 6) * 1.8 + sway;
        const len = 18 + rnd() * 12;
        VX.plants.leaf(ctx, cx + (rnd() - 0.5) * 10, cy + 6, len, 4 + rnd() * 2, a, k % 2 ? '#5fa83a' : '#78c04e', null);
      }
      ctx.beginPath();
      ctx.arc(cx + 8, cy - 14, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#fff07a';
      ctx.fill();
    } else if (p.w === 'stone') {
      ctx.beginPath();
      ctx.ellipse(cx, cy + 8, 22, 7, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(40,25,10,0.22)';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 20, cy + 6);
      ctx.quadraticCurveTo(cx - 22, cy - 12, cx - 4, cy - 16);
      ctx.quadraticCurveTo(cx + 18, cy - 18, cx + 20, cy + 2);
      ctx.quadraticCurveTo(cx + 18, cy + 10, cx, cy + 10);
      ctx.quadraticCurveTo(cx - 16, cy + 11, cx - 20, cy + 6);
      ctx.closePath();
      ctx.fillStyle = '#a3aab0';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#5d656b';
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx - 6, cy - 9, 7, 3.5, -0.3, 0, Math.PI * 2);
      ctx.fillStyle = '#c9d0d4';
      ctx.fill();
      if (dmg > 0) {
        ctx.beginPath();
        ctx.moveTo(cx - 2, cy - 15);
        ctx.lineTo(cx + 3, cy - 5);
        ctx.lineTo(cx - 1, cy + 2);
        ctx.lineTo(cx + 5, cy + 9);
        ctx.strokeStyle = '#4b5257';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
    } else {
      ctx.beginPath();
      ctx.ellipse(cx, cy + 8, 20, 6, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(40,25,10,0.22)';
      ctx.fill();
      ctx.fillStyle = '#8b5a33';
      ctx.beginPath();
      ctx.moveTo(cx - 16, cy + 6);
      ctx.lineTo(cx - 13, cy - 10);
      ctx.lineTo(cx + 13, cy - 10);
      ctx.lineTo(cx + 16, cy + 6);
      ctx.quadraticCurveTo(cx, cy + 12, cx - 16, cy + 6);
      ctx.fill();
      ctx.strokeStyle = '#5a3519';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy - 10, 13, 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#d9a86a';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy - 10, 7, 2.6, 0, 0, Math.PI * 2);
      ctx.ellipse(cx, cy - 10, 3, 1.1, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#a8763c';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      if (dmg > 0) {
        ctx.beginPath();
        ctx.moveTo(cx + 2, cy - 14);
        ctx.lineTo(cx - 3, cy - 2);
        ctx.lineTo(cx + 2, cy + 6);
        ctx.strokeStyle = '#3d220e';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx + 14, cy - 2);
      ctx.quadraticCurveTo(cx + 22, cy - 8, cx + 24, cy - 16);
      ctx.strokeStyle = '#5a8a2f';
      ctx.lineWidth = 2;
      ctx.stroke();
      VX.plants.leaf(ctx, cx + 24, cy - 16, 8, 3.5, 0.8, '#78c04e', null);
    }
  }

  function bubble(ctx, x, y, icon, now, phase) {
    const bob = Math.sin(now * 3 + phase) * 2.5;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.moveTo(-5, 9);
    ctx.lineTo(0, 17);
    ctx.lineTo(5, 9);
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(80,60,30,0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.drawImage(VX.icons.canvas(icon), -9, -9, 18, 18);
    ctx.restore();
  }

  function drawSign(ctx, i, r) {
    const info = C.plotInfo(i);
    const S = VX.S;
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    ctx.fillStyle = '#7a4a22';
    ctx.fillRect(cx - 2.5, cy - 4, 5, 22);
    U.roundRect(ctx, cx - 30, cy - 22, 60, 24, 6);
    ctx.fillStyle = '#e9c98a';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#7a4a22';
    ctx.stroke();
    ctx.font = '800 12px ' + FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#5a3416';
    if (S.level < info.level) {
      ctx.drawImage(VX.icons.canvas('lock'), cx - 27, cy - 19, 18, 18);
      ctx.fillText('Cấp ' + info.level, cx + 8, cy - 9.5);
    } else {
      ctx.drawImage(VX.icons.canvas('coin'), cx - 28, cy - 19, 18, 18);
      ctx.fillText(U.fmtShort(info.price), cx + 8, cy - 9.5);
    }
  }

  /* Lớp 1: mặt đất của mọi ô */
  T.drawBase = function (ctx, i, now) {
    const S = VX.S;
    const p = S.plots[i];
    const r = VX.geo.cellRect(i);
    const tf = plotTransform(i, now);
    ctx.save();
    if (tf.sx !== 1 || tf.sy !== 1 || tf.dx !== 0) {
      const cx = r.x + r.w / 2;
      const by = r.y + r.h + C.view.tileD;
      ctx.translate(cx + tf.dx, by);
      ctx.scale(tf.sx, tf.sy);
      ctx.translate(-cx, -by);
    }
    if (p.s === 'locked') drawLocked(ctx, i, r);
    else if (p.s === 'wild') drawWild(ctx, p, r, i);
    else {
      const top = soilColor(p, now);
      slab(ctx, r, top, U.shade(top, -0.28), U.shade(top, -0.4));
      if (p.s === 'empty') {
        const rnd = U.seeded(i * 31 + 5);
        for (let k = 0; k < 4; k++) {
          ctx.beginPath();
          ctx.arc(r.x + 10 + rnd() * (r.w - 20), r.y + 8 + rnd() * (r.h - 16), 1.6, 0, Math.PI * 2);
          ctx.fillStyle = '#9a7646';
          ctx.fill();
        }
      } else {
        /* luống đất đã xới */
        ctx.strokeStyle = U.shade(top, -0.22);
        ctx.lineWidth = 2;
        for (let k = 1; k <= 3; k++) {
          const y = r.y + (r.h * k) / 4;
          ctx.beginPath();
          ctx.moveTo(r.x + 9, y);
          ctx.quadraticCurveTo(r.x + r.w / 2, y + 3, r.x + r.w - 9, y);
          ctx.stroke();
        }
        if (p.s === 'crop' && p.crop && !p.crop.ripe && !VX.farm.isWet(p.crop, VX.S.clock)) {
          /* đất nứt khi khô */
          ctx.strokeStyle = 'rgba(90,60,30,0.55)';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(r.x + 12, r.y + 12);
          ctx.lineTo(r.x + 20, r.y + 18);
          ctx.lineTo(r.x + 17, r.y + 26);
          ctx.moveTo(r.x + r.w - 14, r.y + r.h - 12);
          ctx.lineTo(r.x + r.w - 22, r.y + r.h - 18);
          ctx.stroke();
        } else if (p.s === 'crop' && p.crop && VX.farm.isWet(p.crop, VX.S.clock)) {
          ctx.beginPath();
          ctx.ellipse(r.x + r.w * 0.28, r.y + r.h * 0.3, 7, 2.5, -0.2, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,0.18)';
          ctx.fill();
        }
      }
    }
    ctx.restore();
  };

  /* Lớp 2: vật trên ô (vẽ theo hàng từ trên xuống để che khuất đúng) */
  T.drawTop = function (ctx, i, now) {
    const S = VX.S;
    const p = S.plots[i];
    const r = VX.geo.cellRect(i);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    const tf = plotTransform(i, now);
    if (p.s === 'locked') {
      if (i === S.plotsOpen) drawSign(ctx, i, r);
      return;
    }
    if (p.s === 'wild') {
      ctx.save();
      ctx.translate(tf.dx, 0);
      drawWildObject(ctx, p, cx, cy, i, now);
      ctx.restore();
      return;
    }
    if (p.s !== 'crop' || !p.crop) return;
    const c = p.crop;
    const cfg = VX.farm.cfg(c.id);
    const st = VX.farm.stage(c);
    const f = VX.fx.plotFx(i);
    const clock = S.clock;
    const wet = VX.farm.isWet(c, clock);

    let sx = tf.sx;
    let sy = tf.sy;
    /* mọc lên khi vừa gieo */
    const tSow = now - f.sow;
    if (tSow < 0.45) {
      const k = U.ease.outBack(tSow / 0.45);
      sx *= k;
      sy *= k;
    }
    /* nảy co giãn khi lên giai đoạn */
    const tPop = now - f.pop;
    if (tPop < 0.6) {
      const k = tPop / 0.6;
      const w = Math.sin(k * Math.PI * 3) * (1 - k);
      sy *= 1 + w * 0.28;
      sx *= 1 - w * 0.16;
    }
    /* cây chín nảy nhẹ như mời gọi */
    if (st === 4) {
      const b = Math.max(0, Math.sin(now * 3.2 + i * 1.7));
      sy *= 1 + b * b * 0.07;
      sx *= 1 - b * b * 0.03;
    }
    const sway = Math.sin(now * 1.6 + i * 2.3) * (st >= 2 ? 0.05 : 0.025);
    const droop = c.wilted ? 1 : !wet && st < 4 ? 0.45 : 0;
    VX.plants.draw(ctx, cx + tf.dx, cy + 12, {
      stage: st,
      shape: cfg.shape,
      wilt: c.wilted ? 0.7 : 0,
      droop,
      sx,
      sy,
      sway
    });

    /* thanh tiến độ ở mặt trước ô */
    if (st < 4 && !c.wilted) {
      const bw = r.w - 22;
      const bx = r.x + 11;
      const by = r.y + r.h + 2;
      U.roundRect(ctx, bx, by, bw, 5, 2.5);
      ctx.fillStyle = 'rgba(40,25,10,0.45)';
      ctx.fill();
      const prog = VX.farm.progress(c);
      if (prog > 0.02) {
        U.roundRect(ctx, bx, by, bw * prog, 5, 2.5);
        ctx.fillStyle = wet ? '#ffe066' : '#d9c79a';
        ctx.fill();
      }
    }
    if (c.wilted) bubble(ctx, cx, r.y - 18, 'wilt', now, i);
    else if (!wet && st < 4) bubble(ctx, cx, r.y - 18, 'drop', now, i);
  };

  /* Viền gợi ý ô đang trỏ chuột (máy tính) */
  T.drawHover = function (ctx, i, now) {
    if (i < 0) return;
    const r = VX.geo.cellRect(i);
    ctx.save();
    U.roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
    ctx.setLineDash([6, 5]);
    ctx.lineDashOffset = -now * 20;
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.stroke();
    ctx.restore();
  };

  VX.tiles = T;
})();
