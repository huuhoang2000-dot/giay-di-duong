/* Biểu tượng vẽ bằng code (không dùng ảnh/emoji): nông sản, công cụ, xu, ngọc...
   Vẽ một lần ra canvas, dùng lại làm ảnh cho giao diện và hiệu ứng bay. */
'use strict';
(function () {
  const U = VX.util;
  const SIZE = 96;
  const cache = {};
  const I = {};

  function mk() {
    const c = document.createElement('canvas');
    c.width = SIZE;
    c.height = SIZE;
    const ctx = c.getContext('2d');
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    return { c, ctx };
  }

  function shadow(ctx, y, w) {
    ctx.beginPath();
    ctx.ellipse(48, y, w, w * 0.28, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fill();
  }

  function stroke(ctx, color, w) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w || 3;
    ctx.stroke();
  }

  /* Bó rau: vẽ cây ở dạng chín rồi buộc dây lạt */
  function bunch(ctx, shape, band) {
    shadow(ctx, 86, 22);
    ctx.save();
    ctx.translate(48, 84);
    ctx.scale(1.55, 1.55);
    VX.plants.draw(ctx, 0, 0, { stage: 4, shape });
    ctx.restore();
    if (band) {
      U.roundRect(ctx, 37, 70, 22, 8, 3);
      ctx.fillStyle = '#d9b36c';
      ctx.fill();
      stroke(ctx, '#8d6a34', 2);
    }
  }

  const draws = {
    rau_muong: (ctx) => bunch(ctx, 'muong', true),
    cai_ngot: (ctx) => bunch(ctx, 'cai', true),
    xa_lach: (ctx) => bunch(ctx, 'xalach', false),
    rau_ma: (ctx) => bunch(ctx, 'rauma', true),
    hanh_la: (ctx) => bunch(ctx, 'hanh', true),
    rau_thom: (ctx) => bunch(ctx, 'thom', true),
    ca_rot(ctx) {
      shadow(ctx, 86, 18);
      for (const [a, c] of [[-0.5, '#4fa83c'], [0, '#5db847'], [0.5, '#4fa83c']]) {
        VX.plants.leaf(ctx, 48, 34, 28, 8, a, c, '#86d777');
      }
      ctx.beginPath();
      ctx.moveTo(34, 34);
      ctx.quadraticCurveTo(48, 28, 62, 34);
      ctx.quadraticCurveTo(56, 66, 49, 86);
      ctx.quadraticCurveTo(46, 86, 34, 34);
      ctx.closePath();
      ctx.fillStyle = '#f28c28';
      ctx.fill();
      stroke(ctx, '#a6521a', 3);
      ctx.beginPath();
      for (const [x, y, w] of [[40, 46, 8], [46, 58, 7], [44, 70, 5]]) {
        ctx.moveTo(x, y);
        ctx.lineTo(x + w, y + 1);
      }
      stroke(ctx, '#c4651e', 2);
    },
    cu_cai(ctx) {
      shadow(ctx, 86, 18);
      for (const [a, c] of [[-0.55, '#5fb24a'], [0, '#6fc356'], [0.55, '#5fb24a']]) {
        VX.plants.leaf(ctx, 48, 40, 32, 11, a, c, '#bfe7a6');
      }
      ctx.beginPath();
      ctx.moveTo(32, 46);
      ctx.quadraticCurveTo(30, 34, 48, 34);
      ctx.quadraticCurveTo(66, 34, 64, 46);
      ctx.quadraticCurveTo(60, 72, 48, 88);
      ctx.quadraticCurveTo(36, 72, 32, 46);
      ctx.closePath();
      ctx.fillStyle = '#f7f5ee';
      ctx.fill();
      stroke(ctx, '#9c947f', 3);
      ctx.beginPath();
      ctx.ellipse(41, 48, 4, 8, -0.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.fill();
    },
    ca_chua(ctx) {
      shadow(ctx, 84, 24);
      ctx.beginPath();
      ctx.arc(48, 55, 27, 0, Math.PI * 2);
      ctx.fillStyle = '#e8442e';
      ctx.fill();
      stroke(ctx, '#8f2014', 3);
      ctx.beginPath();
      ctx.ellipse(38, 45, 7, 5, -0.6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,200,190,0.8)';
      ctx.fill();
      ctx.beginPath();
      for (let a = 0; a < 5; a++) {
        const ang = (a / 5) * Math.PI * 2 - Math.PI / 2;
        ctx.moveTo(48, 30);
        ctx.lineTo(48 + Math.cos(ang) * 13, 31 + Math.sin(ang) * 7);
      }
      stroke(ctx, '#2f7a24', 5);
      ctx.beginPath();
      ctx.moveTo(48, 30);
      ctx.lineTo(50, 20);
      stroke(ctx, '#2f7a24', 4);
    },

    /* ---- Công cụ ---- */
    hand(ctx) {
      ctx.save();
      ctx.translate(48, 50);
      ctx.beginPath();
      U.roundRect(ctx, -18, -6, 36, 34, 14);
      ctx.fillStyle = '#ffd7b0';
      ctx.fill();
      stroke(ctx, '#a0663a', 3);
      const fingers = [[-16, -26, 9, 28], [-6, -32, 9, 30], [4, -30, 9, 28], [13, -22, 8, 22]];
      for (const [x, y, w, h] of fingers) {
        U.roundRect(ctx, x, y, w, h, 4.5);
        ctx.fillStyle = '#ffd7b0';
        ctx.fill();
        stroke(ctx, '#a0663a', 3);
      }
      U.roundRect(ctx, -30, 2, 16, 10, 5);
      ctx.save();
      ctx.translate(-22, 8);
      ctx.rotate(-0.6);
      U.roundRect(ctx, -9, -5, 18, 10, 5);
      ctx.fillStyle = '#ffd7b0';
      ctx.fill();
      stroke(ctx, '#a0663a', 3);
      ctx.restore();
      ctx.restore();
    },
    hoe(ctx) {
      shadow(ctx, 86, 20);
      ctx.beginPath();
      ctx.moveTo(22, 82);
      ctx.lineTo(66, 22);
      stroke(ctx, '#7a4a22', 9);
      ctx.beginPath();
      ctx.moveTo(22, 82);
      ctx.lineTo(66, 22);
      stroke(ctx, '#c88a4a', 5);
      ctx.beginPath();
      ctx.moveTo(56, 18);
      ctx.lineTo(80, 30);
      ctx.lineTo(74, 44);
      ctx.lineTo(60, 32);
      ctx.closePath();
      ctx.fillStyle = '#b9c3cc';
      ctx.fill();
      stroke(ctx, '#4f5a64', 3);
    },
    can(ctx) {
      shadow(ctx, 86, 26);
      ctx.beginPath();
      ctx.moveTo(62, 52);
      ctx.lineTo(86, 32);
      stroke(ctx, '#2a6fa8', 8);
      ctx.beginPath();
      ctx.moveTo(62, 52);
      ctx.lineTo(86, 32);
      stroke(ctx, '#5fb0ea', 4);
      ctx.beginPath();
      ctx.ellipse(88, 30, 6, 4, -0.7, 0, Math.PI * 2);
      ctx.fillStyle = '#2a6fa8';
      ctx.fill();
      U.roundRect(ctx, 18, 40, 46, 42, 10);
      ctx.fillStyle = '#4aa3e3';
      ctx.fill();
      stroke(ctx, '#1f5a8a', 3);
      ctx.beginPath();
      ctx.arc(40, 40, 16, Math.PI, 0);
      stroke(ctx, '#1f5a8a', 5);
      ctx.beginPath();
      ctx.ellipse(30, 54, 5, 9, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fill();
    },
    sickle(ctx) {
      shadow(ctx, 86, 18);
      ctx.beginPath();
      ctx.moveTo(32, 84);
      ctx.lineTo(44, 58);
      stroke(ctx, '#7a4a22', 10);
      ctx.beginPath();
      ctx.moveTo(32, 84);
      ctx.lineTo(44, 58);
      stroke(ctx, '#c88a4a', 5);
      ctx.beginPath();
      ctx.moveTo(44, 60);
      ctx.bezierCurveTo(30, 30, 56, 8, 82, 22);
      ctx.bezierCurveTo(62, 20, 48, 34, 52, 58);
      ctx.closePath();
      ctx.fillStyle = '#c9d2da';
      ctx.fill();
      stroke(ctx, '#4f5a64', 3);
    },

    /* ---- Tiền tệ và giao diện ---- */
    coin(ctx) {
      ctx.beginPath();
      ctx.arc(48, 50, 36, 0, Math.PI * 2);
      ctx.fillStyle = '#c98a12';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(48, 46, 36, 0, Math.PI * 2);
      ctx.fillStyle = '#ffcb2e';
      ctx.fill();
      stroke(ctx, '#9a6408', 4);
      ctx.beginPath();
      ctx.arc(48, 46, 25, 0, Math.PI * 2);
      stroke(ctx, '#e0a516', 4);
      ctx.save();
      ctx.translate(48, 46);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 7 : 16;
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fillStyle = '#fff1a8';
      ctx.fill();
      ctx.restore();
    },
    gem(ctx) {
      ctx.beginPath();
      ctx.moveTo(48, 12);
      ctx.lineTo(80, 38);
      ctx.lineTo(48, 86);
      ctx.lineTo(16, 38);
      ctx.closePath();
      ctx.fillStyle = '#2fbf8f';
      ctx.fill();
      stroke(ctx, '#126b4d', 4);
      ctx.beginPath();
      ctx.moveTo(16, 38);
      ctx.lineTo(80, 38);
      ctx.moveTo(48, 12);
      ctx.lineTo(36, 38);
      ctx.lineTo(48, 86);
      ctx.lineTo(60, 38);
      ctx.lineTo(48, 12);
      stroke(ctx, '#1a8a63', 2.5);
      ctx.beginPath();
      ctx.moveTo(30, 34);
      ctx.lineTo(42, 22);
      stroke(ctx, 'rgba(255,255,255,0.8)', 4);
    },
    star(ctx) {
      ctx.save();
      ctx.translate(48, 50);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 17 : 38;
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fillStyle = '#ffd23f';
      ctx.fill();
      stroke(ctx, '#b07a00', 4);
      ctx.restore();
    },
    shop(ctx) {
      U.roundRect(ctx, 16, 44, 64, 40, 6);
      ctx.fillStyle = '#d99a5b';
      ctx.fill();
      stroke(ctx, '#7a4a22', 3);
      U.roundRect(ctx, 38, 58, 20, 26, 3);
      ctx.fillStyle = '#7a4a22';
      ctx.fill();
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(12 + i * 18, 26);
        ctx.lineTo(30 + i * 18, 26);
        ctx.lineTo(30 + i * 18, 44);
        ctx.arc(21 + i * 18, 44, 9, 0, Math.PI);
        ctx.closePath();
        ctx.fillStyle = i % 2 ? '#fff4dc' : '#e2483b';
        ctx.fill();
        stroke(ctx, '#8a2c22', 2.5);
      }
    },
    basket(ctx) {
      ctx.beginPath();
      ctx.arc(48, 46, 22, Math.PI, 0);
      stroke(ctx, '#8a5a2b', 6);
      ctx.beginPath();
      ctx.moveTo(14, 46);
      ctx.lineTo(82, 46);
      ctx.lineTo(72, 84);
      ctx.lineTo(24, 84);
      ctx.closePath();
      ctx.fillStyle = '#d9a35c';
      ctx.fill();
      stroke(ctx, '#7a4a22', 3);
      ctx.beginPath();
      for (let y = 56; y < 84; y += 9) {
        ctx.moveTo(18, y);
        ctx.lineTo(78, y);
      }
      for (let x = 28; x < 76; x += 10) {
        ctx.moveTo(x, 47);
        ctx.lineTo(x + 2, 83);
      }
      stroke(ctx, '#a8733a', 2);
      ctx.beginPath();
      ctx.arc(40, 42, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#e8442e';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(56, 40, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#6cc24a';
      ctx.fill();
    },
    menu(ctx) {
      ctx.beginPath();
      ctx.arc(48, 48, 34, 0, Math.PI * 2);
      ctx.fillStyle = '#fff4dc';
      ctx.fill();
      stroke(ctx, '#7a4a22', 4);
      for (const y of [36, 48, 60]) {
        ctx.beginPath();
        ctx.moveTo(32, y);
        ctx.lineTo(64, y);
        stroke(ctx, '#7a4a22', 6);
      }
    },
    flask(ctx) {
      ctx.beginPath();
      ctx.moveTo(40, 14);
      ctx.lineTo(56, 14);
      ctx.lineTo(56, 38);
      ctx.lineTo(78, 80);
      ctx.lineTo(18, 80);
      ctx.lineTo(40, 38);
      ctx.closePath();
      ctx.fillStyle = '#e8f6ff';
      ctx.fill();
      stroke(ctx, '#2a5f8a', 4);
      ctx.beginPath();
      ctx.moveTo(30, 58);
      ctx.lineTo(66, 58);
      ctx.lineTo(76, 78);
      ctx.lineTo(20, 78);
      ctx.closePath();
      ctx.fillStyle = '#8e6cf0';
      ctx.fill();
    },
    lock(ctx) {
      ctx.beginPath();
      ctx.arc(48, 40, 16, Math.PI, 0);
      stroke(ctx, '#6b7280', 8);
      U.roundRect(ctx, 24, 40, 48, 40, 8);
      ctx.fillStyle = '#ffcb2e';
      ctx.fill();
      stroke(ctx, '#9a6408', 4);
      ctx.beginPath();
      ctx.arc(48, 58, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#9a6408';
      ctx.fill();
    },
    avatar(ctx) {
      ctx.beginPath();
      ctx.arc(48, 50, 40, 0, Math.PI * 2);
      ctx.fillStyle = '#bfe8ff';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(48, 60, 22, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd7b0';
      ctx.fill();
      stroke(ctx, '#a0663a', 3);
      ctx.beginPath();
      ctx.arc(40, 60, 2.6, 0, Math.PI * 2);
      ctx.arc(56, 60, 2.6, 0, Math.PI * 2);
      ctx.fillStyle = '#3b2a1a';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(48, 66, 6, 0.2, Math.PI - 0.2);
      stroke(ctx, '#a0453a', 2.5);
      ctx.beginPath();
      ctx.arc(35, 66, 4, 0, Math.PI * 2);
      ctx.arc(61, 66, 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(240,120,110,0.45)';
      ctx.fill();
      /* nón lá */
      ctx.beginPath();
      ctx.moveTo(10, 46);
      ctx.lineTo(48, 10);
      ctx.lineTo(86, 46);
      ctx.quadraticCurveTo(48, 54, 10, 46);
      ctx.closePath();
      ctx.fillStyle = '#f3d98c';
      ctx.fill();
      stroke(ctx, '#9a7a2a', 3);
      ctx.beginPath();
      for (const t of [0.35, 0.65]) {
        ctx.moveTo(10 + 38 * t, 46 - 36 * t);
        ctx.lineTo(86 - 38 * t, 46 - 36 * t);
      }
      stroke(ctx, '#c9a650', 2);
    },
    wilt(ctx) {
      /* lá héo rũ xuống + giọt nước nhỏ: báo "cây héo, tưới để cứu" */
      ctx.beginPath();
      ctx.moveTo(30, 84);
      ctx.quadraticCurveTo(28, 40, 52, 30);
      stroke(ctx, '#7a6a3a', 5);
      ctx.beginPath();
      ctx.moveTo(52, 30);
      ctx.quadraticCurveTo(80, 34, 74, 70);
      ctx.quadraticCurveTo(58, 52, 52, 30);
      ctx.closePath();
      ctx.fillStyle = '#b59b5a';
      ctx.fill();
      stroke(ctx, '#6b5526', 3);
      ctx.beginPath();
      ctx.moveTo(26, 18);
      ctx.bezierCurveTo(36, 32, 38, 38, 38, 42);
      ctx.arc(26, 42, 12, 0, Math.PI);
      ctx.bezierCurveTo(14, 38, 16, 32, 26, 18);
      ctx.closePath();
      ctx.fillStyle = '#4aa3e3';
      ctx.fill();
      stroke(ctx, '#1f5a8a', 3);
    },
    drop(ctx) {
      ctx.beginPath();
      ctx.moveTo(48, 12);
      ctx.bezierCurveTo(70, 44, 76, 56, 76, 64);
      ctx.arc(48, 64, 28, 0, Math.PI);
      ctx.bezierCurveTo(20, 56, 26, 44, 48, 12);
      ctx.closePath();
      ctx.fillStyle = '#4aa3e3';
      ctx.fill();
      stroke(ctx, '#1f5a8a', 4);
      ctx.beginPath();
      ctx.ellipse(38, 62, 5, 10, 0.3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fill();
    }
  };

  /* Gói hạt: túi giấy + hình nông sản */
  function seedPacket(id) {
    const { c, ctx } = mk();
    U.roundRect(ctx, 18, 12, 60, 76, 8);
    ctx.fillStyle = '#e9cf9e';
    ctx.fill();
    stroke(ctx, '#8d6a34', 3);
    ctx.beginPath();
    ctx.moveTo(18, 24);
    for (let x = 18; x <= 78; x += 6) ctx.lineTo(x, x % 12 ? 20 : 26);
    stroke(ctx, '#b38d52', 2);
    ctx.save();
    ctx.translate(14, 18);
    ctx.scale(0.72, 0.72);
    draws[id](ctx);
    ctx.restore();
    return c;
  }

  I.canvas = function (name) {
    if (cache[name]) return cache[name].canvas;
    let canvas;
    if (name.startsWith('seed:')) {
      canvas = seedPacket(name.slice(5));
    } else {
      const fn = draws[name];
      if (!fn) return null;
      const m = mk();
      fn(m.ctx);
      canvas = m.c;
    }
    cache[name] = { canvas, url: canvas.toDataURL('image/png') };
    return canvas;
  };

  I.url = function (name) {
    I.canvas(name);
    return cache[name] ? cache[name].url : '';
  };

  I.img = function (name, cls) {
    const img = new Image();
    img.src = I.url(name);
    img.alt = '';
    img.draggable = false;
    if (cls) img.className = cls;
    return img;
  };

  /* Điền ảnh cho mọi <img data-icon="..."> trong trang */
  I.applyAll = function (root) {
    (root || document).querySelectorAll('img[data-icon]').forEach((img) => {
      img.src = I.url(img.getAttribute('data-icon'));
      img.alt = '';
      img.draggable = false;
    });
  };

  VX.icons = I;
})();
