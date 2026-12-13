/* CONFIG — TOÀN BỘ số liệu của game nằm ở đây. Cân bằng lại chỉ cần sửa file này.
   Công thức gốc (xem TIEN_DO.md):
   - Lãi mỗi lần thu Π = T^0,6 × (1 + 0,08 × (L − 1)); doanh thu = Π / 0,65; giá hạt = 35% doanh thu.
   - XP mỗi lần thu = 2 × (T/15)^0,45 × (1 + 0,03 × (L − 1)).
   - XP lên cấp n = 30 × n^1,7 (làm tròn 2 chữ số có nghĩa). */
'use strict';
(function () {
  const U = VX.util;

  /* time: giây; seed/price: xu; yield: [ít nhất, nhiều nhất]; waterings: số lần tưới cho cả vụ. */
  const crops = [
    { id: 'rau_muong', name: 'Rau muống', group: 'la', level: 1, time: 15, seed: 3, price: 5, xp: 2, yield: [1, 2],
      waterings: 1, season: 'ha', shape: 'muong', color: '#4fae3c', desc: 'Xào tỏi là hết sẩy!' },
    { id: 'cai_ngot', name: 'Cải ngọt', group: 'la', level: 1, time: 30, seed: 4, price: 8, xp: 3, yield: [1, 2],
      waterings: 1, season: 'dong', shape: 'cai', color: '#6cc24a', desc: 'Luộc chấm nước tương, ngọt lịm tim.' },
    { id: 'xa_lach', name: 'Xà lách', group: 'la', level: 2, time: 45, seed: 6, price: 11, xp: 3, yield: [1, 2],
      waterings: 1, season: 'xuan', shape: 'xalach', color: '#8fdc5e', desc: 'Giòn rụm, cuốn gì cũng hợp.' },
    { id: 'rau_ma', name: 'Rau má', group: 'la', level: 2, time: 60, seed: 7, price: 10, xp: 4, yield: [1, 3],
      waterings: 1, season: 'ha', shape: 'rauma', color: '#4cae48', desc: 'Xay với đá là mát cả buổi trưa.' },
    { id: 'hanh_la', name: 'Hành lá', group: 'la', level: 3, time: 90, seed: 9, price: 13, xp: 5, yield: [1, 3],
      waterings: 1, season: 'thu', shape: 'hanh', color: '#4fb346', desc: 'Thiếu nó thì tô phở buồn hiu.' },
    { id: 'ca_rot', name: 'Cà rốt', group: 'cu', level: 3, time: 120, seed: 11, price: 16, xp: 5, yield: [1, 3],
      waterings: 1, season: 'dong', shape: 'carot', color: '#f28c28', desc: 'Ăn nhiều mắt sáng như đèn pin.' },
    { id: 'rau_thom', name: 'Rau thơm', group: 'la', level: 4, time: 180, seed: 15, price: 17, xp: 7, yield: [2, 3],
      waterings: 1, season: 'xuan', shape: 'thom', color: '#3f9e4a', desc: 'Một nhúm thôi mà thơm cả gian bếp.' },
    { id: 'cu_cai', name: 'Củ cải', group: 'cu', level: 4, time: 300, seed: 20, price: 29, xp: 8, yield: [1, 3],
      waterings: 1, season: 'dong', shape: 'cucai', color: '#f4f1ea', desc: 'Trắng tròn, mập mạp như cục bột.' },
    { id: 'ca_chua', name: 'Cà chua', group: 'cu', level: 5, time: 480, seed: 28, price: 27, xp: 11, yield: [2, 4],
      waterings: 1, season: 'ha', shape: 'cachua', color: '#e8442e', desc: 'Đỏ au căng mọng, làm tương thì khỏi chê.' }
  ];

  const CONFIG = {
    version: VX.VERSION,
    saveKey: 'vuonxanh.save',
    backupKey: 'vuonxanh.save.bak',
    brokenKey: 'vuonxanh.save.broken',
    saveVersion: 1,
    autosaveMs: 10000,
    backupEveryMs: 60000,
    maxLevel: 50,

    start: { coins: 30, gems: 5, seeds: { rau_muong: 6 }, lastSeed: 'rau_muong' },

    groups: { la: 'Rau ăn lá', cu: 'Củ quả ngắn ngày' },
    seasons: { xuan: 'Xuân', ha: 'Hạ', thu: 'Thu', dong: 'Đông' },

    crops,
    cropById: {},

    /* Lưới đất 7 × 8 = 56 ô. Ô mở dần từ giữa ra ngoài. */
    grid: { cols: 7, rows: 8 },
    view: {
      tileW: 72, tileH: 54, tileD: 10, gap: 6,
      marginX: 110, top: 230, bottom: 150,
      zoomMax: 2.2, hudTop: 112, hudBottom: 168
    },
    /* Bậc mở rộng: đến bao nhiêu ô, cần cấp mấy, giá ô đầu tiên của bậc (mỗi ô sau đắt hơn 10%). */
    plotTiers: [
      { upTo: 6, level: 1, price: 0 },
      { upTo: 8, level: 1, price: 40 },
      { upTo: 12, level: 3, price: 150 },
      { upTo: 20, level: 8, price: 400 },
      { upTo: 30, level: 14, price: 1500 },
      { upTo: 42, level: 22, price: 5000 },
      { upTo: 56, level: 30, price: 15000 }
    ],
    /* Ô hoang lúc mở game lần đầu (6 ô đầu). */
    startPlots: ['empty', 'empty', 'weed', 'weed', 'stone', 'stump'],

    wild: {
      weed: { name: 'Bụi cỏ', hp: 1, coins: [1, 3], xp: 1 },
      stone: { name: 'Hòn đá', hp: 2, coins: [2, 4], xp: 1 },
      stump: { name: 'Gốc cây', hp: 3, coins: [3, 6], xp: 2 },
      weights: { weed: 0.6, stone: 0.25, stump: 0.15 },
      seedDrop: 0.15
    },

    water: {
      graceMs: 120000,          /* một lần tưới giữ ẩm hết vụ + 2 phút dư */
      wiltMs: 6 * 3600 * 1000   /* khô quá 6 giờ thì héo (tưới lại là sống) */
    },

    /* Mốc tiến độ của các giai đoạn: hạt < 10% < mầm < 30% < cây non < 60% < ra hoa < 100% = chín */
    stages: [0.1, 0.3, 0.6, 1],
    stageNames: ['Hạt', 'Mầm', 'Cây non', 'Ra hoa', 'Chín'],

    quality: { names: ['Thường', 'Bạc', 'Vàng', 'Kim cương'], mult: [1, 1.25, 1.5, 2] },

    /* Phần thưởng lên cấp */
    levelReward(n) {
      return {
        coins: U.niceRound(20 * Math.pow(n, 1.5)),
        gems: n % 5 === 0 ? 5 : 1,
        seedsEach: 3
      };
    },

    gift: { seed: 'rau_muong', n: 5 },   /* quà chống bế tắc của bà Năm */
    sell: { confirmAbove: 0 },
    fx: { maxWorldParticles: 260, maxScreenParticles: 220 },
    input: { tapMove: 9, longPressMs: 450 },
    debugTaps: 5,
    debugSpeeds: [1, 10, 100]
  };

  for (const c of crops) CONFIG.cropById[c.id] = c;

  /* Bảng XP cần để lên từ cấp n lên n+1 */
  CONFIG.xpNeed = [0];
  for (let n = 1; n <= CONFIG.maxLevel; n++) CONFIG.xpNeed[n] = U.niceRound(30 * Math.pow(n, 1.7));

  /* Thứ tự mở ô: gần tâm lưới trước. */
  (function buildCells() {
    const { cols, rows } = CONFIG.grid;
    const cx = (cols - 1) / 2;
    const cy = (rows - 1) / 2;
    const cells = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        cells.push({ c, r, d: Math.hypot((c - cx) * 1.0, (r - cy) * 1.0) });
      }
    }
    cells.sort((a, b) => a.d - b.d || a.r - b.r || a.c - b.c);
    CONFIG.cells = cells.map(({ c, r }) => ({ c, r }));
    CONFIG.cellIndex = new Array(cols * rows);
    CONFIG.cells.forEach((cell, i) => {
      CONFIG.cellIndex[cell.r * cols + cell.c] = i;
    });
  })();

  /* Giá và cấp yêu cầu của ô thứ i (0-based) */
  CONFIG.plotInfo = function (i) {
    let from = 0;
    for (const t of CONFIG.plotTiers) {
      if (i < t.upTo) {
        const k = i - from;
        return { level: t.level, price: t.price === 0 ? 0 : U.niceRound(t.price * (1 + 0.1 * k)) };
      }
      from = t.upTo;
    }
    return null;
  };

  VX.CONFIG = CONFIG;
})();
