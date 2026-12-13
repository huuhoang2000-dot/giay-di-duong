/* Âm thanh tạo hoàn toàn bằng Web Audio API (không có file âm thanh).
   Chỉ khởi động sau lần chạm đầu tiên. Mỗi âm có biến tấu cao độ nhẹ để không nhàm. */
'use strict';
(function () {
  const U = VX.util;

  const A = {
    ctx: null,
    master: null,
    sfxGain: null,
    noiseBuf: null
  };

  function settings() {
    return (VX.S && VX.S.settings) || { sfx: 0.8, vibrate: true };
  }

  A.unlock = function () {
    if (A.ctx) {
      if (A.ctx.state === 'suspended') A.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      A.ctx = new AC();
    } catch (e) {
      A.ctx = null;
      return;
    }
    A.master = A.ctx.createGain();
    A.master.gain.value = 0.9;
    A.master.connect(A.ctx.destination);
    A.sfxGain = A.ctx.createGain();
    A.sfxGain.gain.value = settings().sfx;
    A.sfxGain.connect(A.master);
    const len = Math.floor(A.ctx.sampleRate * 1);
    A.noiseBuf = A.ctx.createBuffer(1, len, A.ctx.sampleRate);
    const data = A.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  };

  A.setSfxVolume = function (v) {
    if (A.sfxGain) A.sfxGain.gain.setTargetAtTime(v, A.ctx.currentTime, 0.02);
  };

  /* Tạm dừng toàn bộ âm thanh khi ẩn tab, mở lại khi hiện tab. */
  A.suspend = function () {
    if (A.ctx && A.ctx.state === 'running') A.ctx.suspend().catch(() => {});
  };
  A.resume = function () {
    if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume().catch(() => {});
  };

  function ready() {
    return A.ctx && A.ctx.state === 'running' && settings().sfx > 0.001;
  }

  function env(g, t0, attack, dur, vol) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  }

  function tone(o) {
    const ctx = A.ctx;
    const t0 = ctx.currentTime + (o.delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.f0, t0);
    if (o.f1 && o.f1 !== o.f0) osc.frequency.exponentialRampToValueAtTime(o.f1, t0 + o.dur);
    env(g, t0, o.attack || 0.005, o.dur, o.vol || 0.2);
    osc.connect(g);
    g.connect(A.sfxGain);
    osc.start(t0);
    osc.stop(t0 + o.dur + 0.05);
  }

  function noise(o) {
    const ctx = A.ctx;
    const t0 = ctx.currentTime + (o.delay || 0);
    const src = ctx.createBufferSource();
    src.buffer = A.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = o.filter || 'lowpass';
    f.frequency.setValueAtTime(o.f0 || 1000, t0);
    if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t0 + o.dur);
    f.Q.value = o.q || 0.8;
    const g = ctx.createGain();
    env(g, t0, o.attack || 0.004, o.dur, o.vol || 0.2);
    src.connect(f);
    f.connect(g);
    g.connect(A.sfxGain);
    src.start(t0, Math.random() * 0.5);
    src.stop(t0 + o.dur + 0.05);
  }

  const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5];

  const sounds = {
    click(p) {
      tone({ type: 'sine', f0: 760 * p, f1: 620 * p, dur: 0.06, vol: 0.12 });
    },
    till(p) {
      noise({ filter: 'lowpass', f0: 700 * p, f1: 180, dur: 0.16, vol: 0.45 });
      tone({ type: 'sine', f0: 150 * p, f1: 70, dur: 0.13, vol: 0.32 });
    },
    sow(p) {
      tone({ type: 'sine', f0: 920 * p, f1: 430 * p, dur: 0.075, vol: 0.3 });
      tone({ type: 'triangle', f0: 1500 * p, dur: 0.03, vol: 0.06 });
    },
    water(p) {
      noise({ filter: 'bandpass', f0: 1900 * p, f1: 900, q: 1.2, dur: 0.38, vol: 0.26, attack: 0.03 });
      noise({ filter: 'highpass', f0: 3200, dur: 0.22, vol: 0.06, delay: 0.06 });
    },
    pop(p) {
      tone({ type: 'triangle', f0: 520 * p, f1: 1050 * p, dur: 0.1, vol: 0.32 });
      tone({ type: 'sine', f0: 1580 * p, dur: 0.07, vol: 0.09, delay: 0.02 });
    },
    coin(p) {
      tone({ type: 'triangle', f0: 1318 * p, dur: 0.09, vol: 0.18 });
      tone({ type: 'triangle', f0: 1975 * p, dur: 0.22, vol: 0.18, delay: 0.06 });
    },
    buy(p) {
      tone({ type: 'triangle', f0: 880 * p, dur: 0.08, vol: 0.16 });
      tone({ type: 'triangle', f0: 1318 * p, dur: 0.16, vol: 0.14, delay: 0.05 });
    },
    rustle(p) {
      noise({ filter: 'highpass', f0: 2400 * p, dur: 0.14, vol: 0.26 });
      noise({ filter: 'bandpass', f0: 1200 * p, dur: 0.1, vol: 0.12, delay: 0.04 });
    },
    thunk(p) {
      tone({ type: 'sine', f0: 230 * p, f1: 105, dur: 0.12, vol: 0.4 });
      noise({ filter: 'lowpass', f0: 1300 * p, dur: 0.07, vol: 0.28 });
    },
    puff(p) {
      noise({ filter: 'lowpass', f0: 1100 * p, f1: 300, dur: 0.28, vol: 0.25, attack: 0.02 });
      tone({ type: 'sine', f0: 660 * p, f1: 990 * p, dur: 0.12, vol: 0.1, delay: 0.05 });
    },
    levelup() {
      PENTA.slice(0, 6).forEach((f, i) => tone({ type: 'triangle', f0: f, dur: 0.28, vol: 0.2, delay: i * 0.09 }));
      [1046.5, 1318.5, 1568].forEach((f) => tone({ type: 'sine', f0: f, dur: 0.9, vol: 0.12, delay: 0.6, attack: 0.02 }));
    },
    unlock() {
      tone({ type: 'triangle', f0: 784, dur: 0.12, vol: 0.2 });
      [1046.5, 1318.5, 1568].forEach((f) => tone({ type: 'triangle', f0: f, dur: 0.45, vol: 0.13, delay: 0.12 }));
    },
    error() {
      tone({ type: 'triangle', f0: 210, f1: 150, dur: 0.18, vol: 0.22 });
    },
    stage(p) {
      tone({ type: 'sine', f0: 1200 * p, f1: 1600 * p, dur: 0.08, vol: 0.06 });
    }
  };

  /* play(tên, { pitch }) */
  A.play = function (name, opts) {
    if (!ready()) return;
    const fn = sounds[name];
    if (!fn) return;
    const p = ((opts && opts.pitch) || 1) * U.rand(0.96, 1.04);
    try {
      fn(p);
    } catch (e) {
      /* trình duyệt từ chối phát (hiếm) — bỏ qua để không làm gián đoạn game */
    }
  };

  /* Rung nhẹ: Safari iPhone không có navigator.vibrate nên phải kiểm tra trước. */
  A.vibrate = function (ms) {
    if (!settings().vibrate) return;
    if (typeof navigator.vibrate !== 'function') return;
    try {
      navigator.vibrate(ms);
    } catch (e) {
      /* không hỗ trợ */
    }
  };

  VX.audio = A;
})();
