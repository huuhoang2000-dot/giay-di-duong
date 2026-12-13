/* Nền tĩnh vẽ một lần vào canvas đệm: cỏ, lối đi, hàng rào tre, nhà ông bà mái ngói, lũy tre, giếng nước, cây.
   Chỉ vẽ lại khi đổi kích thước/độ nét. */
'use strict';
(function () {
  const U = VX.util;
  const BG = { canvas: null, scale: 0 };

  function tree(ctx, x, y, r, rnd) {
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.9, r * 0.9, r * 0.3, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(30,60,20,0.25)';
    ctx.fill();
    ctx.fillStyle = '#7a5130';
    U.roundRect(ctx, x - r * 0.14, y, r * 0.28, r * 0.9, 4);
    ctx.fill();
    const blobs = [[0, -r * 0.2, r], [-r * 0.55, r * 0.1, r * 0.7], [r * 0.55, r * 0.1, r * 0.7], [0, r * 0.25, r * 0.75]];
    for (const [dx, dy, rr] of blobs) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, rr, 0, Math.PI * 2);
      ctx.fillStyle = '#3f8f3a';
      ctx.fill();
    }
    for (const [dx, dy, rr] of blobs) {
      ctx.beginPath();
      ctx.arc(x + dx - rr * 0.15, y + dy - rr * 0.18, rr * 0.75, 0, Math.PI * 2);
      ctx.fillStyle = '#58b04a';
      ctx.fill();
    }
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(x + (rnd() - 0.5) * r * 1.4, y + (rnd() - 0.6) * r, r * 0.12, 0, Math.PI * 2);
      ctx.fillStyle = '#7ccc5f';
      ctx.fill();
    }
  }

  function bamboo(ctx, x, y, rnd) {
    for (let i = 0; i < 9; i++) {
      const bx = x + i * 11 + (rnd() - 0.5) * 6;
      const h = 120 + rnd() * 70;
      const lean = (rnd() - 0.5) * 18;
      ctx.beginPath();
      ctx.moveTo(bx, y);
      ctx.quadraticCurveTo(bx + lean * 0.3, y - h * 0.5, bx + lean, y - h);
      ctx.strokeStyle = '#6f9a3a';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.strokeStyle = '#8fbf4f';
      ctx.lineWidth = 3;
      ctx.stroke();
      for (let s = 1; s < 6; s++) {
        const t = s / 6;
        const sx = bx + lean * t * t;
        const sy = y - h * t;
        ctx.beginPath();
        ctx.moveTo(sx - 4, sy);
        ctx.lineTo(sx + 4, sy);
        ctx.strokeStyle = '#4f7a2a';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      for (let l = 0; l < 7; l++) {
        const t = 0.45 + rnd() * 0.55;
        const lx = bx + lean * t * t;
        const ly = y - h * t;
        const a = (rnd() - 0.5) * 2.6;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(a + Math.PI / 2);
        ctx.beginPath();
        ctx.ellipse(10, 0, 11, 2.8, 0, 0, Math.PI * 2);
        ctx.fillStyle = rnd() > 0.5 ? '#5f9e3a' : '#7dbb4b';
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function house(ctx, cx, y) {
    const w = 230;
    const x = cx - w / 2;
    ctx.fillStyle = 'rgba(30,50,20,0.25)';
    ctx.beginPath();
    ctx.ellipse(cx, y + 104, w * 0.62, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    /* tường */
    U.roundRect(ctx, x + 14, y + 44, w - 28, 62, 6);
    ctx.fillStyle = '#f3e6c8';
    ctx.fill();
    ctx.strokeStyle = '#a88a5a';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    /* hiên và cột */
    for (const px of [x + 26, x + 80, x + w - 80, x + w - 26]) {
      ctx.fillStyle = '#8b5a33';
      ctx.fillRect(px - 4, y + 48, 8, 58);
    }
    /* cửa */
    U.roundRect(ctx, cx - 22, y + 58, 44, 48, 4);
    ctx.fillStyle = '#9c5b2e';
    ctx.fill();
    ctx.strokeStyle = '#5e3416';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, y + 58);
    ctx.lineTo(cx, y + 106);
    ctx.stroke();
    /* cửa sổ */
    for (const wx of [x + 48, x + w - 72]) {
      U.roundRect(ctx, wx, y + 62, 24, 22, 3);
      ctx.fillStyle = '#ffe9a8';
      ctx.fill();
      ctx.strokeStyle = '#5e3416';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(wx + 12, y + 62);
      ctx.lineTo(wx + 12, y + 84);
      ctx.moveTo(wx, y + 73);
      ctx.lineTo(wx + 24, y + 73);
      ctx.stroke();
    }
    /* mái ngói */
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 50);
    ctx.lineTo(x + 30, y);
    ctx.lineTo(x + w - 30, y);
    ctx.lineTo(x + w + 8, y + 50);
    ctx.closePath();
    ctx.fillStyle = '#c4553a';
    ctx.fill();
    ctx.strokeStyle = '#7d2d1c';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = '#a8432c';
    ctx.lineWidth = 1.6;
    for (let r = 8; r < 50; r += 9) {
      ctx.beginPath();
      for (let tx = x - 10; tx < x + w + 10; tx += 12) {
        ctx.moveTo(tx, y + r);
        ctx.arc(tx + 6, y + r, 6, Math.PI, 0, true);
      }
      ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(x + 24, y + 1);
    ctx.lineTo(x + w - 24, y + 1);
    ctx.strokeStyle = '#7d2d1c';
    ctx.lineWidth = 6;
    ctx.stroke();
    /* đèn lồng */
    for (const lx of [x + 52, x + w - 52]) {
      ctx.beginPath();
      ctx.moveTo(lx, y + 50);
      ctx.lineTo(lx, y + 58);
      ctx.strokeStyle = '#5e3416';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(lx, y + 66, 7, 9, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#e8402f';
      ctx.fill();
      ctx.strokeStyle = '#8a1f14';
      ctx.stroke();
      ctx.fillStyle = '#ffcf4a';
      ctx.fillRect(lx - 4, y + 56, 8, 2.5);
      ctx.fillRect(lx - 4, y + 74, 8, 2.5);
    }
  }

  function well(ctx, x, y) {
    ctx.fillStyle = 'rgba(30,50,20,0.25)';
    ctx.beginPath();
    ctx.ellipse(x, y + 26, 34, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9aa3a8';
    U.roundRect(ctx, x - 26, y, 52, 26, 6);
    ctx.fill();
    ctx.strokeStyle = '#5c6468';
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x - 26 + i * 14 + 6, y);
      ctx.lineTo(x - 26 + i * 14 + 6, y + 26);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(x, y, 26, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#b8c0c4';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x, y, 19, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#2f5d7a';
    ctx.fill();
    ctx.strokeStyle = '#6b4a2a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 22, y + 2);
    ctx.lineTo(x - 22, y - 38);
    ctx.moveTo(x + 22, y + 2);
    ctx.lineTo(x + 22, y - 38);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 32, y - 34);
    ctx.lineTo(x, y - 52);
    ctx.lineTo(x + 32, y - 34);
    ctx.closePath();
    ctx.fillStyle = '#c4553a';
    ctx.fill();
    ctx.strokeStyle = '#7d2d1c';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function fence(ctx, G) {
    const x0 = G.fieldX - 22;
    const y0 = G.fieldY - 24;
    const x1 = G.fieldX + G.fieldW + 22;
    const y1 = G.fieldY + G.fieldH + 18;
    const gate0 = (x0 + x1) / 2 - 30;
    const gate1 = (x0 + x1) / 2 + 30;
    function rail(ax, ay, bx, by) {
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.strokeStyle = '#8f6a2c';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.strokeStyle = '#d4ae5f';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    function post(px, py) {
      U.roundRect(ctx, px - 4, py - 22, 8, 26, 3);
      ctx.fillStyle = '#c99d4e';
      ctx.fill();
      ctx.strokeStyle = '#7a5520';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px - 4, py - 12);
      ctx.lineTo(px + 4, py - 12);
      ctx.stroke();
    }
    for (const yy of [y0, y1]) {
      for (const off of [-14, -5]) {
        if (yy === y1) {
          rail(x0, yy + off, gate0, yy + off);
          rail(gate1, yy + off, x1, yy + off);
        } else rail(x0, yy + off, x1, yy + off);
      }
      for (let px = x0; px <= x1 + 1; px += 30) {
        if (yy === y1 && px > gate0 && px < gate1) continue;
        post(px, yy);
      }
    }
    for (const xx of [x0, x1]) {
      for (const off of [-14, -5]) rail(xx, y0 + off, xx, y1 + off);
      for (let py = y0 + 30; py < y1; py += 30) post(xx, py);
    }
  }

  BG.build = function (scale) {
    const G = VX.geo;
    const c = document.createElement('canvas');
    c.width = Math.ceil(G.worldW * scale);
    c.height = Math.ceil(G.worldH * scale);
    const ctx = c.getContext('2d');
    ctx.scale(scale, scale);
    const rnd = U.seeded(20261213);

    /* cỏ */
    const grad = ctx.createLinearGradient(0, 0, 0, G.worldH);
    grad.addColorStop(0, '#8fd36a');
    grad.addColorStop(1, '#79c357');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, G.worldW, G.worldH);
    for (let i = 0; i < 1400; i++) {
      const x = rnd() * G.worldW;
      const y = rnd() * G.worldH;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rnd() - 0.5) * 4, y - 4 - rnd() * 4);
      ctx.strokeStyle = rnd() > 0.5 ? 'rgba(60,130,40,0.45)' : 'rgba(170,230,120,0.5)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    for (let i = 0; i < 140; i++) {
      const x = rnd() * G.worldW;
      const y = rnd() * G.worldH;
      ctx.beginPath();
      ctx.arc(x, y, 1.8 + rnd() * 1.4, 0, Math.PI * 2);
      ctx.fillStyle = ['#ffffff', '#ffe066', '#ff9ec7', '#c9b8ff'][Math.floor(rnd() * 4)];
      ctx.fill();
    }

    /* lối đi đất từ cổng xuống dưới */
    const gx = G.fieldX + G.fieldW / 2;
    ctx.beginPath();
    ctx.moveTo(gx - 34, G.fieldY + G.fieldH + 10);
    ctx.bezierCurveTo(gx - 40, G.worldH - 80, gx - 70, G.worldH - 30, gx - 80, G.worldH + 10);
    ctx.lineTo(gx + 60, G.worldH + 10);
    ctx.bezierCurveTo(gx + 40, G.worldH - 40, gx + 36, G.worldH - 80, gx + 34, G.fieldY + G.fieldH + 10);
    ctx.closePath();
    ctx.fillStyle = '#d9b98a';
    ctx.fill();
    for (let i = 0; i < 40; i++) {
      ctx.beginPath();
      ctx.ellipse(gx + (rnd() - 0.5) * 70, G.fieldY + G.fieldH + 20 + rnd() * (G.worldH - G.fieldY - G.fieldH - 20), 3 + rnd() * 3, 2 + rnd() * 2, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(150,120,80,0.45)';
      ctx.fill();
    }
    /* lối đi lên nhà */
    U.roundRect(ctx, gx - 28, G.fieldY - 60, 56, 50, 10);
    ctx.fillStyle = '#d9b98a';
    ctx.fill();

    /* nền đất dưới lưới */
    U.roundRect(ctx, G.fieldX - 12, G.fieldY - 12, G.fieldW + 24, G.fieldH + 22, 18);
    ctx.fillStyle = 'rgba(90,120,50,0.35)';
    ctx.fill();

    house(ctx, gx, 40);
    bamboo(ctx, 14, 210, rnd);
    well(ctx, G.worldW - 62, 150);
    tree(ctx, 50, G.worldH - 120, 34, rnd);
    tree(ctx, G.worldW - 50, G.worldH - 160, 38, rnd);
    tree(ctx, 44, G.fieldY + G.fieldH * 0.55, 26, rnd);
    tree(ctx, G.worldW - 40, G.fieldY + G.fieldH * 0.45, 28, rnd);
    fence(ctx, G);

    BG.canvas = c;
    BG.scale = scale;
  };

  BG.ensure = function (scale) {
    if (!BG.canvas || Math.abs(BG.scale - scale) > 0.01) BG.build(scale);
    return BG.canvas;
  };

  VX.bg = BG;
})();
