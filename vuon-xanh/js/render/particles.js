/* Hạt hiệu ứng dùng object pool (không tạo đối tượng mới mỗi khung hình), giới hạn số hạt cùng lúc.
   Hai bể: thế giới (vẽ theo camera) và màn hình (pháo giấy trên lớp fx). */
'use strict';
(function () {
  const U = VX.util;

  function makePool(size) {
    const items = [];
    for (let i = 0; i < size; i++) {
      items.push({ on: false, type: '', x: 0, y: 0, vx: 0, vy: 0, g: 0, life: 0, max: 1, size: 1, color: '#fff', rot: 0, vr: 0, drag: 0 });
    }
    return { items, cursor: 0, scale: 1 };
  }

  function spawn(pool, type, x, y, o) {
    /* Chế độ tiết kiệm (giai đoạn 7) giảm scale để bớt hạt */
    if (pool.scale < 1 && Math.random() > pool.scale) return null;
    const items = pool.items;
    let p = null;
    for (let k = 0; k < items.length; k++) {
      const idx = (pool.cursor + k) % items.length;
      if (!items[idx].on) {
        p = items[idx];
        pool.cursor = (idx + 1) % items.length;
        break;
      }
    }
    if (!p) {
      p = items[pool.cursor];
      pool.cursor = (pool.cursor + 1) % items.length;
    }
    p.on = true;
    p.type = type;
    p.x = x;
    p.y = y;
    p.vx = o.vx || 0;
    p.vy = o.vy || 0;
    p.g = o.g || 0;
    p.life = 0;
    p.max = o.life || 0.6;
    p.size = o.size || 3;
    p.color = o.color || '#ffffff';
    p.rot = o.rot || Math.random() * Math.PI * 2;
    p.vr = o.vr || 0;
    p.drag = o.drag || 0;
    return p;
  }

  function update(pool, dt) {
    for (const p of pool.items) {
      if (!p.on) continue;
      p.life += dt;
      if (p.life >= p.max) {
        p.on = false;
        continue;
      }
      p.vy += p.g * dt;
      if (p.drag) {
        const f = Math.max(0, 1 - p.drag * dt);
        p.vx *= f;
        p.vy *= f;
      }
      if (p.type === 'leaf') p.vx += Math.sin(p.life * 6 + p.rot) * 30 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
    }
  }

  function star(ctx, r) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const rr = i % 2 ? r * 0.35 : r;
      const a = (i / 8) * Math.PI * 2;
      ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
  }

  function draw(pool, ctx) {
    for (const p of pool.items) {
      if (!p.on) continue;
      const t = p.life / p.max;
      ctx.save();
      ctx.translate(p.x, p.y);
      switch (p.type) {
        case 'dirt':
        case 'chip':
          ctx.globalAlpha = 1 - t * t;
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          if (p.type === 'chip') ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
          else {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * (1 - t * 0.4), 0, Math.PI * 2);
            ctx.fill();
          }
          break;
        case 'water':
          ctx.globalAlpha = 0.9 * (1 - t);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.6, p.size, Math.atan2(p.vy, p.vx) + Math.PI / 2, 0, Math.PI * 2);
          ctx.fill();
          break;
        case 'leaf':
          ctx.globalAlpha = 1 - t;
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
          ctx.fill();
          break;
        case 'spark':
          ctx.globalAlpha = Math.sin(t * Math.PI);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          star(ctx, p.size * (0.6 + 0.4 * Math.sin(t * Math.PI)));
          ctx.fill();
          break;
        case 'puff':
          ctx.globalAlpha = 0.7 * (1 - t);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * (0.5 + t), 0, Math.PI * 2);
          ctx.fill();
          break;
        case 'seed':
          ctx.fillStyle = p.color;
          ctx.rotate(p.rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.65, 0, 0, Math.PI * 2);
          ctx.fill();
          break;
        case 'confetti':
          ctx.globalAlpha = t > 0.8 ? (1 - t) * 5 : 1;
          ctx.rotate(p.rot);
          ctx.scale(1, Math.cos(p.life * 8 + p.rot));
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
          break;
        default:
          break;
      }
      ctx.restore();
    }
  }

  function count(pool) {
    let n = 0;
    for (const p of pool.items) if (p.on) n++;
    return n;
  }

  const Pt = {
    world: null,
    screen: null,
    init() {
      Pt.world = makePool(VX.CONFIG.fx.maxWorldParticles);
      Pt.screen = makePool(VX.CONFIG.fx.maxScreenParticles);
    },
    spawn,
    update,
    draw,
    count,

    /* Các cụm hiệu ứng hay dùng (toạ độ thế giới) */
    burst(type, x, y, n, o) {
      for (let i = 0; i < n; i++) {
        const a = U.rand(o.a0 === undefined ? -Math.PI : o.a0, o.a1 === undefined ? 0 : o.a1);
        const sp = U.rand(o.s0 || 40, o.s1 || 120);
        spawn(Pt.world, type, x + U.rand(-(o.spread || 0), o.spread || 0), y, {
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          g: o.g === undefined ? 320 : o.g,
          life: U.rand(o.l0 || 0.4, o.l1 || 0.8),
          size: U.rand(o.z0 || 2, o.z1 || 4),
          color: Array.isArray(o.color) ? U.pick(o.color) : o.color,
          vr: U.rand(-8, 8),
          drag: o.drag || 0
        });
      }
    },

    confetti(x, y, n) {
      const colors = ['#ff5d73', '#ffd23f', '#3ec1d3', '#7ad151', '#b07cff', '#ff9f43'];
      for (let i = 0; i < n; i++) {
        const a = U.rand(-Math.PI * 0.95, -Math.PI * 0.05);
        const sp = U.rand(240, 560);
        spawn(Pt.screen, 'confetti', x, y, {
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          g: 620,
          drag: 1.2,
          life: U.rand(1.6, 2.6),
          size: U.rand(7, 12),
          color: U.pick(colors),
          vr: U.rand(-10, 10)
        });
      }
    }
  };

  VX.particles = Pt;
})();
