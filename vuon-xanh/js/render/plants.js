/* Vẽ cây bằng Canvas path. Gốc toạ độ (0,0) là chân cây trên mặt đất, cây mọc lên phía y âm.
   k = độ lớn (0..1). Mỗi cây có hình riêng ở mỗi giai đoạn: hạt, mầm, cây non, ra hoa, chín. */
'use strict';
(function () {
  const U = VX.util;
  const P = {};

  let wiltAmt = 0;
  const WILT = '#a58b52';
  /* Màu có tính trạng thái héo (pha sang nâu vàng) — có thêm biểu tượng lá héo nên không chỉ dựa vào màu. */
  function col(c) {
    return wiltAmt > 0 ? U.mix(c, WILT, wiltAmt) : c;
  }
  P.col = col;

  function outline(c) {
    return U.shade(col(c), -0.38);
  }

  /* Chiếc lá: mọc từ (x,y) theo góc ang (0 = thẳng đứng), dài len, rộng w */
  function leaf(ctx, x, y, len, w, ang, fill, vein) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(w, -len * 0.45, 0, -len);
    ctx.quadraticCurveTo(-w, -len * 0.45, 0, 0);
    ctx.closePath();
    ctx.fillStyle = col(fill);
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = outline(fill);
    ctx.stroke();
    if (vein) {
      ctx.beginPath();
      ctx.moveTo(0, -1);
      ctx.lineTo(0, -len * 0.82);
      ctx.strokeStyle = col(vein);
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  }
  P.leaf = leaf;

  function stem(ctx, x0, y0, x1, y1, bend, color, width) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2 + bend, (y0 + y1) / 2, x1, y1);
    ctx.strokeStyle = col(color);
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  function circle(ctx, x, y, r, fill, stroke) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = col(fill);
    ctx.fill();
    if (stroke !== false) {
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = stroke || outline(fill);
      ctx.stroke();
    }
  }

  function tinyFlowers(ctx, pts, color) {
    for (const [x, y] of pts) {
      for (let a = 0; a < 5; a++) {
        const ang = (a / 5) * Math.PI * 2;
        circle(ctx, x + Math.cos(ang) * 2.2, y + Math.sin(ang) * 2.2, 1.8, color, false);
      }
      circle(ctx, x, y, 1.3, '#ffd23f', false);
    }
  }

  /* ---- Các hình dáng cây ---- */
  const shapes = {
    muong(ctx, k, st) {
      const n = st >= 4 ? 7 : 5;
      for (let i = 0; i < n; i++) {
        const a = -0.85 + (i / (n - 1)) * 1.7;
        const tx = Math.sin(a) * 26 * k;
        const ty = -Math.cos(a) * 32 * k - 6 * k;
        stem(ctx, 0, 0, tx, ty, a * 6, '#93cf6c', 2.2);
        leaf(ctx, tx, ty, 17 * k, 6.5 * k, a * 1.1, '#4fae3c', '#7fd067');
      }
      if (st === 3) tinyFlowers(ctx, [[-10 * k, -30 * k], [12 * k, -27 * k]], '#e9d4f5');
    },
    cai(ctx, k, st) {
      const n = 6;
      for (let i = 0; i < n; i++) {
        const a = -0.62 + (i / (n - 1)) * 1.24;
        leaf(ctx, Math.sin(a) * 3, 0, 30 * k, 10 * k, a, '#6cc24a', '#e2f7cf');
      }
      ctx.beginPath();
      ctx.ellipse(0, -3 * k, 7 * k, 5 * k, 0, 0, Math.PI * 2);
      ctx.fillStyle = col('#e8f6d8');
      ctx.fill();
      ctx.strokeStyle = outline('#cfe8b6');
      ctx.lineWidth = 1.2;
      ctx.stroke();
      if (st === 3) tinyFlowers(ctx, [[0, -33 * k]], '#fff2a1');
    },
    xalach(ctx, k, st) {
      const cy = -11 * k;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        circle(ctx, Math.cos(a) * 9 * k, cy + Math.sin(a) * 6 * k, 8.5 * k, '#7ccf55');
      }
      circle(ctx, 0, cy - 2 * k, 9 * k, '#a6e872');
      circle(ctx, 0, cy - 4 * k, 5 * k, '#c8f59a');
      if (st === 3) tinyFlowers(ctx, [[0, cy - 14 * k]], '#fff7b0');
    },
    rauma(ctx, k, st) {
      const pts = [[-12, -10], [12, -10], [-6, -20], [7, -21], [0, -30], [-15, -22], [15, -23]];
      for (const [x, y] of pts) {
        stem(ctx, 0, 0, x * k, y * k, 0, '#8cc56a', 1.6);
      }
      for (const [x, y] of pts) {
        circle(ctx, x * k, y * k, 6 * k, '#4cae48');
        ctx.beginPath();
        for (let a = 0; a < 3; a++) {
          const ang = -Math.PI / 2 + (a - 1) * 0.8;
          ctx.moveTo(x * k, y * k);
          ctx.lineTo(x * k + Math.cos(ang) * 4.5 * k, y * k + Math.sin(ang) * 4.5 * k);
        }
        ctx.strokeStyle = col('#86d777');
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
      if (st === 3) tinyFlowers(ctx, [[-4 * k, -36 * k]], '#f6c6e0');
    },
    hanh(ctx, k, st) {
      const xs = [-9, -5, -1, 3, 7, 10];
      xs.forEach((x, i) => {
        const h = (32 + (i % 3) * 5) * k;
        stem(ctx, x * 0.5 * k, 0, x * 1.3 * k, -h, x * 0.3, '#3f8f39', 5.6 * Math.max(0.6, k));
        stem(ctx, x * 0.5 * k, 0, x * 1.3 * k, -h, x * 0.3, '#5cbf4f', 3.8 * Math.max(0.6, k));
      });
      ctx.beginPath();
      ctx.ellipse(0, -2 * k, 8 * k, 4 * k, 0, 0, Math.PI * 2);
      ctx.fillStyle = col('#f5f2e6');
      ctx.fill();
      ctx.strokeStyle = outline('#dcd6c0');
      ctx.lineWidth = 1;
      ctx.stroke();
      if (st === 3) {
        circle(ctx, 6 * k, -40 * k, 4 * k, '#f3eef9');
      }
    },
    thom(ctx, k, st) {
      const stems = [[-12, -28], [0, -36], [12, -29]];
      for (const [sx, sy] of stems) {
        stem(ctx, 0, 0, sx * k, sy * k, 0, '#6e9b4a', 2);
        for (let j = 1; j <= 3; j++) {
          const t = j / 3.4;
          const x = sx * k * t;
          const y = sy * k * t;
          leaf(ctx, x, y, 10 * k, 5 * k, -1.0, j % 2 ? '#3f9e4a' : '#5bbf5f', null);
          leaf(ctx, x, y, 10 * k, 5 * k, 1.0, j % 2 ? '#5bbf5f' : '#3f9e4a', null);
        }
        leaf(ctx, sx * k, sy * k, 11 * k, 5.5 * k, sx * 0.03, '#4cb054', '#8fd88f');
      }
      if (st === 3) tinyFlowers(ctx, [[0, -40 * k]], '#e6d7ff');
    },
    carot(ctx, k, st) {
      if (st >= 3) {
        ctx.beginPath();
        ctx.moveTo(-6 * k, -1);
        ctx.quadraticCurveTo(0, 7 * k, 6 * k, -1);
        ctx.quadraticCurveTo(0, -6 * k, -6 * k, -1);
        ctx.fillStyle = col(st >= 4 ? '#f28c28' : '#f6b26b');
        ctx.fill();
        ctx.strokeStyle = outline('#f28c28');
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      const fr = [-0.7, -0.35, 0, 0.35, 0.7];
      for (const a of fr) {
        const len = 34 * k;
        const tx = Math.sin(a) * len;
        const ty = -Math.cos(a) * len;
        stem(ctx, 0, -2, tx, ty, a * 4, '#4c9a36', 1.8);
        for (let j = 1; j <= 4; j++) {
          const t = j / 4.3;
          circle(ctx, tx * t + 3 * k, ty * t, 2.6 * k, '#5db847', false);
          circle(ctx, tx * t - 3 * k, ty * t, 2.6 * k, '#4fa83c', false);
        }
      }
      if (st === 3) tinyFlowers(ctx, [[0, -36 * k], [-8 * k, -32 * k]], '#ffffff');
    },
    cucai(ctx, k, st) {
      if (st >= 3) {
        ctx.beginPath();
        ctx.ellipse(0, 0, 8 * k, 6 * k, 0, 0, Math.PI * 2);
        ctx.fillStyle = col('#f7f5ee');
        ctx.fill();
        ctx.strokeStyle = outline('#cfc8b6');
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(-2 * k, -2 * k, 3 * k, 1.6 * k, -0.4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.fill();
      }
      const ls = [-0.9, -0.35, 0.35, 0.9, 0];
      ls.forEach((a, i) => leaf(ctx, 0, -3 * k, (i === 4 ? 30 : 26) * k, 11 * k, a, i % 2 ? '#5fb24a' : '#6fc356', '#bfe7a6'));
      if (st === 3) tinyFlowers(ctx, [[0, -34 * k]], '#f3e6ff');
    },
    cachua(ctx, k, st) {
      ctx.beginPath();
      ctx.moveTo(10 * k, 2);
      ctx.lineTo(10 * k, -46 * k);
      ctx.strokeStyle = col('#a77a48');
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.stroke();
      stem(ctx, 0, 0, 2 * k, -40 * k, -4, '#5a9a3e', 2.6);
      const blobs = [[-10, -14], [9, -16], [-6, -26], [8, -30], [0, -38], [-12, -32], [13, -40]];
      blobs.forEach(([x, y], i) => leaf(ctx, x * k * 0.4, y * k, 14 * k, 7 * k, x * 0.08 + (i % 2 ? 0.6 : -0.6), i % 2 ? '#4e9e3d' : '#5cb148', null));
      if (st === 3) {
        tinyFlowers(ctx, [[-8 * k, -24 * k], [9 * k, -34 * k]], '#ffe14d');
        circle(ctx, 6 * k, -18 * k, 3.5 * k, '#8fcf5a');
      }
      if (st >= 4) {
        const fruits = [[-8, -18], [8, -22], [-3, -32], [10, -36]];
        for (const [x, y] of fruits) {
          circle(ctx, x * k, y * k, 6 * k, '#e8442e');
          circle(ctx, x * k - 2 * k, y * k - 2 * k, 1.8 * k, '#ffb1a1', false);
          ctx.beginPath();
          for (let a = 0; a < 5; a++) {
            const ang = (a / 5) * Math.PI * 2 - Math.PI / 2;
            ctx.moveTo(x * k, y * k - 5 * k);
            ctx.lineTo(x * k + Math.cos(ang) * 3 * k, y * k - 5 * k + Math.sin(ang) * 2 * k);
          }
          ctx.strokeStyle = col('#3f8a2c');
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      }
    }
  };

  function drawSeed(ctx) {
    ctx.beginPath();
    ctx.ellipse(0, -2, 10, 5, 0, Math.PI, 0);
    ctx.fillStyle = col('#8a5a34');
    ctx.fill();
    for (const [x, y] of [[-4, -4], [1, -5.5], [5, -3.5]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, 2, 1.4, 0.4, 0, Math.PI * 2);
      ctx.fillStyle = col('#e2c48b');
      ctx.fill();
    }
  }

  function drawSprout(ctx) {
    stem(ctx, 0, 0, 0, -9, 0, '#7cc05a', 2);
    leaf(ctx, 0, -8, 9, 4.5, -0.9, '#7ccf55', null);
    leaf(ctx, 0, -8, 9, 4.5, 0.9, '#8ad862', null);
  }

  /* Vẽ cây. opts: { stage, shape, wilt (0..1), droop (0..1), sx, sy (co giãn), sway (radian) } */
  P.draw = function (ctx, x, y, opts) {
    ctx.save();
    ctx.translate(x, y);
    wiltAmt = opts.wilt || 0;
    /* bóng mềm dưới gốc */
    ctx.beginPath();
    ctx.ellipse(0, 1, opts.stage >= 2 ? 16 : 9, opts.stage >= 2 ? 5 : 3, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(40,25,10,0.18)';
    ctx.fill();
    ctx.rotate(opts.sway || 0);
    const droop = opts.droop || 0;
    ctx.scale(opts.sx || 1, (opts.sy || 1) * (1 - droop * 0.22));
    if (droop > 0) ctx.transform(1, 0, droop * 0.25, 1, 0, 0);
    if (opts.stage === 0) drawSeed(ctx);
    else if (opts.stage === 1) drawSprout(ctx);
    else {
      const k = opts.stage === 2 ? 0.6 : opts.stage === 3 ? 0.85 : 1;
      const fn = shapes[opts.shape] || shapes.cai;
      fn(ctx, k, opts.stage);
    }
    ctx.restore();
    wiltAmt = 0;
  };

  VX.plants = P;
})();
