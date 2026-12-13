/* Dải chọn nhanh công cụ và hạt giống (cuộn ngang). Chọn lại lần nữa thì bỏ chọn (về "Tay"). */
'use strict';
(function () {
  const U = VX.util;
  const C = VX.CONFIG;
  const TB = { sel: 'hand', slots: [] };

  const TOOLS = [
    { key: 'hand', icon: 'hand', name: 'Tay' },
    { key: 'hoe', icon: 'hoe', name: 'Cuốc' },
    { key: 'can', icon: 'can', name: 'Tưới' },
    { key: 'sickle', icon: 'sickle', name: 'Liềm' }
  ];

  TB.slotEl = function (key) {
    return document.querySelector('#toolstrip [data-key="' + key + '"]') || U.$('toolstrip');
  };

  TB.build = function () {
    const strip = U.$('toolstrip');
    strip.innerHTML = '';
    TB.slots = [];
    const add = (key, icon, name) => {
      const b = U.el('button', 'slot');
      b.dataset.key = key;
      b.setAttribute('aria-label', name);
      b.appendChild(VX.icons.img(icon, 'slot-ic'));
      b.appendChild(U.el('span', 'slot-name', U.esc(name)));
      if (key.startsWith('seed:')) b.appendChild(U.el('span', 'slot-badge'));
      b.addEventListener('click', () => TB.select(TB.sel === key && key !== 'hand' ? 'hand' : key));
      strip.appendChild(b);
      TB.slots.push(key);
    };
    for (const t of TOOLS) add(t.key, t.icon, t.name);
    for (const c of VX.farm.unlockedCrops()) add('seed:' + c.id, 'seed:' + c.id, c.name);
    if (!TB.slots.includes(TB.sel)) TB.sel = 'hand';
    TB.refresh();
  };

  TB.refresh = function () {
    for (const b of U.$('toolstrip').children) {
      const key = b.dataset.key;
      b.classList.toggle('on', key === TB.sel);
      if (key.startsWith('seed:')) {
        const id = key.slice(5);
        const n = VX.eco.seedCount(id);
        const badge = b.querySelector('.slot-badge');
        if (n > 0) {
          badge.textContent = '×' + n;
          badge.classList.remove('buy');
        } else {
          badge.textContent = C.cropById[id].seed + ' xu';
          badge.classList.add('buy');
        }
      }
    }
  };

  TB.select = function (key) {
    if (!TB.slots.includes(key)) key = 'hand';
    TB.sel = key;
    VX.audio.play('click');
    TB.refresh();
    if (key.startsWith('seed:')) VX.S.lastSeed = key.slice(5);
    const el = TB.slotEl(key);
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  };

  TB.init = function () {
    TB.build();
    VX.events.on('seeds', TB.refresh);
    VX.events.on('coins', TB.refresh);
    VX.events.on('levelup', TB.build);
    VX.events.on('levelset', TB.build);
    document.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key === 'Escape' && !VX.panel.current) TB.select('hand');
      const n = '1234567890'.indexOf(e.key);
      if (n >= 0 && n < TB.slots.length && !VX.panel.current) TB.select(TB.slots[n]);
    });
  };

  VX.toolbar = TB;
})();
