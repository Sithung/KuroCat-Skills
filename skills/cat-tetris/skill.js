/**
 * Cat Loaf Tetris - Ultra-Silky 60fps Sunlit Plush Room Soft-Body Cat Tetris
 * Complete SRS Engine, Zero-Decapitation Alive Re-Loafing Line Clears,
 * Cozy Sunlit Bedroom Renderer, 22-Cat Gallery & KuroSkill v2 Integration.
 */
(function (global) {
  'use strict';

  var TWO_PI = Math.PI * 2;
  var HALF_PI = Math.PI * 0.5;
  var MAX_DT = 0.05;
  var SUBSTEP_DT = 1 / 120;

  var COLS = 10;
  var VISIBLE_ROWS = 20;
  var HIDDEN_ROWS = 2;
  var TOTAL_ROWS = VISIBLE_ROWS + HIDDEN_ROWS;

  var DAS_SEC = 0.140;
  var ARR_SEC = 0.038;
  var SOFT_DROP_SEC = 0.038;
  var LOCK_DELAY_SEC = 0.500;
  var MAX_LOCK_RESETS = 15;
  var CLEAR_PAUSE_SEC = 0.290;

  // =========================================================================
  // Localization (zh / en)
  // =========================================================================

  var TEXT = {
    zh: {
      appTitle: '俄罗斯方猫',
      pauseBtn: '暂停',
      resumeBtn: '继续',
      restartBtn: '重开',
      galleryBtn: '图鉴',
      muteTip: '开关音效 (M)',
      pauseTip: '暂停 / 继续 (P)',
      restartTip: '重新开始',
      galleryTip: '猫咪图鉴 ({n})',
      holdTitle: 'HOLD 猫窝',
      holdEmpty: 'C / Shift 暂存',
      holdHint: '点击或按 C 交换',
      scoreLabel: '得分 SCORE',
      bestLabel: '最高 BEST',
      linesLabel: '消行 LINES',
      levelLabel: '等级 LV',
      nextTitle: 'NEXT 队列',
      controlsTitle: '操作指南',
      ctrlMove: '移动',
      ctrlRotate: '旋转',
      ctrlHardDrop: '硬降',
      ctrlSoftDrop: '软降',
      ctrlHold: '暂存',
      ctrlPet: '暂停时可抚摸猫猫听呼噜~',
      officialTag: 'KuroCat 官方',
      plazaTag: '皮肤广场',
      byAuthor: 'by {author}',
      pettingNow: '正在抚摸 · 呼噜呼噜~',
      fallingNow: '正在下落',
      clearingNow: '消除庆祝中~',
      hoverCatNow: '毯上猫猫',
      pauseTitle: '猫咪午睡暂停中',
      pauseSub: '趁暂停可以抚摸毯子上的猫猫听呼噜声哦~',
      pauseResume: '▶ 继续叠猫',
      pauseRestart: '↺ 重新开始',
      goKicker: 'CAT LOAF FULL!',
      goTitle: '猫窝满啦，全员团成大猫饼！',
      goNewBest: '🏆 新纪录 NEW BEST!',
      goScore: '本局得分',
      goBest: '历史最高',
      goLines: '消除行数',
      goLevel: '达成等级',
      goCombo: '最高连击',
      goMet: '遇见萌猫',
      goGallery: '🐱 猫咪图鉴',
      goReplay: '↺ 再来一局',
      galleryTitle: 'KuroCat 猫咪图鉴',
      gallerySub: '已遇见 {met} / {total} 只萌猫 · 点击任意猫咪试听专属叫声',
      filterAll: '全部 ({n})',
      filterOfficial: '官方萌猫 (2)',
      filterPlaza: '皮肤广场 Top 20',
      meowBtn: '喵~ 🔊',
      metLabel: '✓ 已遇见',
      clear1: '✨ 喵消!',
      clear2: '💕 双消!',
      clear3: '🌟 三消!',
      clear4: '🌈 MEOWTRIS 四连消!!',
      comboBadge: '🔥 {n} COMBO!',
      b2bBadge: '✨ B2B ×1.5!',
      levelUpBanner: '🎉 LEVEL {lv} · {theme}!',
      newBestBanner: '🏆 新纪录达成!',
      dockUnit: '分',
      dockTip: '俄罗斯方猫 · 最高 {best} 分 · 已消 {lines} 行',
      bubbleMeowtrisTitle: '🌈 MEOWTRIS 四连消！',
      bubbleMeowtrisSub: '一口气连消 4 行拿到 +{pts} 分，全员猫猫呼噜庆祝！',
      bubbleNewBestTitle: '🏆 刷新俄罗斯方猫新纪录！',
      bubbleNewBestSub: '当前得分 {score} 分，已遇见 {met}/22 只萌猫~',
      bubbleAction: '继续叠猫',
      themes: ['草莓猫毯', '抹茶猫毯', '樱花猫毯', '蜂蜜猫毯'],
      shapes: {
        I: '长条猫',
        O: '团子猫',
        T: '抱抱猫',
        S: '波浪猫',
        Z: '折耳猫',
        J: '勾尾猫',
        L: '伸懒腰猫'
      }
    },
    en: {
      appTitle: 'Cat Loaf Tetris',
      pauseBtn: 'Pause',
      resumeBtn: 'Resume',
      restartBtn: 'Restart',
      galleryBtn: 'Cats',
      muteTip: 'Toggle Sound (M)',
      pauseTip: 'Pause / Resume (P)',
      restartTip: 'Restart Game',
      galleryTip: 'Cat Gallery ({n})',
      holdTitle: 'HOLD BASKET',
      holdEmpty: 'C / Shift Hold',
      holdHint: 'Click or press C',
      scoreLabel: 'SCORE',
      bestLabel: 'BEST',
      linesLabel: 'LINES',
      levelLabel: 'LEVEL',
      nextTitle: 'NEXT QUEUE',
      controlsTitle: 'CONTROLS',
      ctrlMove: 'Move',
      ctrlRotate: 'Rotate',
      ctrlHardDrop: 'Drop',
      ctrlSoftDrop: 'Soft',
      ctrlHold: 'Hold',
      ctrlPet: 'Pet cats while paused to hear purrs~',
      officialTag: 'KuroCat Official',
      plazaTag: 'Skin Plaza',
      byAuthor: 'by {author}',
      pettingNow: 'Petting · purr purr~',
      fallingNow: 'Falling Now',
      clearingNow: 'Clearing! ~',
      hoverCatNow: 'Loafing Cat',
      pauseTitle: 'Catnap Paused',
      pauseSub: 'Hover or rub the resting cats on the rug to hear them purr~',
      pauseResume: '▶ Resume',
      pauseRestart: '↺ Restart',
      goKicker: 'CAT LOAF FULL!',
      goTitle: 'Cozy Rug Full of Purring Cats!',
      goNewBest: '🏆 NEW HIGH SCORE!',
      goScore: 'Score',
      goBest: 'Best',
      goLines: 'Lines',
      goLevel: 'Level',
      goCombo: 'Max Combo',
      goMet: 'Cats Met',
      goGallery: '🐱 Gallery',
      goReplay: '↺ Play Again',
      galleryTitle: 'KuroCat Gallery',
      gallerySub: 'Met {met} / {total} cats · Click any cat to hear its unique meow',
      filterAll: 'All ({n})',
      filterOfficial: 'Official (2)',
      filterPlaza: 'Skin Plaza Top 20',
      meowBtn: 'Meow~ 🔊',
      metLabel: '✓ Met',
      clear1: '✨ MEOW!',
      clear2: '💕 DOUBLE!',
      clear3: '🌟 TRIPLE!',
      clear4: '🌈 MEOWTRIS!!',
      comboBadge: '🔥 {n} COMBO!',
      b2bBadge: '✨ B2B ×1.5!',
      levelUpBanner: '🎉 LEVEL {lv} · {theme}!',
      newBestBanner: '🏆 NEW BEST!',
      dockUnit: 'pts',
      dockTip: 'Cat Loaf Tetris · Best {best} · {lines} lines cleared',
      bubbleMeowtrisTitle: '🌈 MEOWTRIS 4-Line Clear!',
      bubbleMeowtrisSub: 'Cleared 4 rows for +{pts} pts — all cats purring!',
      bubbleNewBestTitle: '🏆 New Cat Loaf Tetris Record!',
      bubbleNewBestSub: 'Scored {score} pts · Met {met}/22 cats~',
      bubbleAction: 'Keep Stacking',
      themes: ['Strawberry Rug', 'Matcha Rug', 'Sakura Rug', 'Honey Rug'],
      shapes: {
        I: 'Long Cat',
        O: 'Loaf Cube',
        T: 'Hug Cat',
        S: 'Wave Cat',
        Z: 'Zig Cat',
        J: 'Hook Cat',
        L: 'Stretch Cat'
      }
    }
  };

  // 4 Plush Chevron Rug Themes (shifts smoothly every 10 lines cleared!)
  var RUG_THEMES = [
    {
      // Lv.1 Strawberry Pink
      base: '#FAB7C0',
      baseShade: '#EB97A2',
      chevron: '#FDD3D6',
      piping: '#DB6E72',
      fringe: '#FCE8ED',
      slotWell: 'rgba(219, 110, 114, 0.14)',
      accent: '#E56B7F',
      softTint: '#FDE7EC'
    },
    {
      // Lv.2 Matcha Cream
      base: '#C4E0BA',
      baseShade: '#A9CB9E',
      chevron: '#DDF0D6',
      piping: '#82AD77',
      fringe: '#EDF6E9',
      slotWell: 'rgba(110, 158, 99, 0.14)',
      accent: '#689F60',
      softTint: '#E7F4E3'
    },
    {
      // Lv.3 Sakura Lavender
      base: '#D7C5F1',
      baseShade: '#BEA8E0',
      chevron: '#EBE1FB',
      piping: '#9E82CA',
      fringe: '#F2ECFC',
      slotWell: 'rgba(140, 110, 201, 0.14)',
      accent: '#8C6EC9',
      softTint: '#EFE7FC'
    },
    {
      // Lv.4 Honey Gold
      base: '#F5D68E',
      baseShade: '#E3BD6B',
      chevron: '#FDEAC0',
      piping: '#C9933B',
      fringe: '#FDF4DE',
      slotWell: 'rgba(196, 138, 42, 0.14)',
      accent: '#D48E2A',
      softTint: '#FBF0D3'
    }
  ];

  // =========================================================================
  // Official Guideline SRS Tetromino Shapes & Wall-Kick Tables (+Y DOWN)
  // =========================================================================

  var TETROMINO_KEYS = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

  var SRS_ROTATIONS = {
    I: [
      [[0, 1], [1, 1], [2, 1], [3, 1]],
      [[2, 0], [2, 1], [2, 2], [2, 3]],
      [[0, 2], [1, 2], [2, 2], [3, 2]],
      [[1, 0], [1, 1], [1, 2], [1, 3]]
    ],
    O: [
      [[0, 0], [1, 0], [0, 1], [1, 1]],
      [[0, 0], [1, 0], [0, 1], [1, 1]],
      [[0, 0], [1, 0], [0, 1], [1, 1]],
      [[0, 0], [1, 0], [0, 1], [1, 1]]
    ],
    T: [
      [[1, 0], [0, 1], [1, 1], [2, 1]],
      [[1, 0], [1, 1], [2, 1], [1, 2]],
      [[0, 1], [1, 1], [2, 1], [1, 2]],
      [[1, 0], [0, 1], [1, 1], [1, 2]]
    ],
    S: [
      [[1, 0], [2, 0], [0, 1], [1, 1]],
      [[1, 0], [1, 1], [2, 1], [2, 2]],
      [[1, 1], [2, 1], [0, 2], [1, 2]],
      [[0, 0], [0, 1], [1, 1], [1, 2]]
    ],
    Z: [
      [[0, 0], [1, 0], [1, 1], [2, 1]],
      [[2, 0], [1, 1], [2, 1], [1, 2]],
      [[0, 1], [1, 1], [1, 2], [2, 2]],
      [[1, 0], [0, 1], [1, 1], [0, 2]]
    ],
    J: [
      [[0, 0], [0, 1], [1, 1], [2, 1]],
      [[1, 0], [2, 0], [1, 1], [1, 2]],
      [[0, 1], [1, 1], [2, 1], [2, 2]],
      [[1, 0], [1, 1], [0, 2], [1, 2]]
    ],
    L: [
      [[2, 0], [0, 1], [1, 1], [2, 1]],
      [[1, 0], [1, 1], [1, 2], [2, 2]],
      [[0, 1], [1, 1], [2, 1], [0, 2]],
      [[0, 0], [1, 0], [1, 1], [1, 2]]
    ]
  };

  // Guideline SRS Kick Tables converted to canvas +Y DOWN coordinate system
  var JLSTZ_KICKS = {
    '0>1': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
    '1>0': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
    '1>2': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
    '2>1': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
    '2>3': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
    '3>2': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
    '3>0': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
    '0>3': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]]
  };

  var I_KICKS = {
    '0>1': [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
    '1>0': [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
    '1>2': [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]],
    '2>1': [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]],
    '2>3': [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
    '3>2': [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
    '3>0': [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]],
    '0>3': [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]]
  };

  // Safe inline fallback covering all 22 curated cats (0..21)
  var FALLBACK_TETROMINO_CAT_POOLS = {
    I: [0, 4, 10, 16],
    O: [2, 8, 14, 19],
    T: [3, 9, 15, 20],
    S: [5, 11, 17],
    Z: [1, 6, 12, 18],
    J: [7, 13, 21],
    L: [2, 6, 11, 15, 19]
  };

  // =========================================================================
  // Utilities & Safe Shared-Contract Adapters
  // =========================================================================

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function fmt(tpl, map) {
    return String(tpl || '').replace(/\{(\w+)\}/g, function (_, k) {
      return map && map[k] != null ? String(map[k]) : '';
    });
  }

  function stepSpring(val, vel, target, k, c, dt) {
    var acc = (target - val) * k - vel * c;
    var nVel = vel + acc * dt;
    var nVal = val + nVel * dt;
    return [nVal, nVel];
  }

  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w * 0.5, h * 0.5);
    if (rr < 0) rr = 0;
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function getCatsApi() {
    return global.CatLoafCats || null;
  }

  function getSfx() {
    return global.CatLoafSfx || null;
  }

  function getRoster() {
    var api = getCatsApi();
    if (api && Array.isArray(api.ROSTER) && api.ROSTER.length > 0) {
      return api.ROSTER;
    }
    return [];
  }

  function getCatByIndex(idx) {
    var api = getCatsApi();
    if (api && typeof api.getCat === 'function') {
      return api.getCat(idx);
    }
    var roster = getRoster();
    if (roster.length > 0) {
      return roster[((idx % roster.length) + roster.length) % roster.length];
    }
    return {
      index: idx,
      name: idx === 1 ? '布偶猫' : '小黑猫',
      nameEn: idx === 1 ? 'Ragdoll' : 'KuroCat',
      source: idx <= 1 ? 'official' : 'plaza',
      furBase: idx === 1 ? '#f6f0e6' : '#1B181E',
      eyeColor: idx === 1 ? '#3693f6' : '#DEF84B'
    };
  }

  function getVoiceFor(cat, shapeSize) {
    var api = getCatsApi();
    if (api && typeof api.getVoiceProfile === 'function') {
      try {
        return api.getVoiceProfile(cat, shapeSize);
      } catch (_e) {}
    }
    if (shapeSize <= 1) return 'kitten';
    if (shapeSize <= 3) return 'sweet';
    if (shapeSize >= 4) return 'plush';
    return 'sweet';
  }

  function getCatPools() {
    var api = getCatsApi();
    if (api && api.TETROMINO_CAT_POOLS && typeof api.TETROMINO_CAT_POOLS === 'object') {
      return api.TETROMINO_CAT_POOLS;
    }
    return FALLBACK_TETROMINO_CAT_POOLS;
  }

  function extractCatMeta(cat, idx) {
    var c = cat || {};
    var realIdx = c.index != null ? c.index : (typeof c.id === 'number' ? c.id : idx);
    var nameZh = c.nameZh || c.name || ('猫猫 #' + (realIdx + 1));
    var nameEn = c.nameEn || c.name || ('Cat #' + (realIdx + 1));
    var author = c.author || c.creator || '';
    var code = c.shortCode || c.code || '';
    var isOfficial = Boolean(c.official || c.isOfficial || c.source === 'official' || realIdx <= 1);
    var swatch = c.furBase || c.bodyColor || c.baseColor || '#E56B7F';
    if (typeof swatch !== 'string' || swatch.charAt(0) !== '#') swatch = '#E56B7F';
    return {
      index: realIdx,
      nameZh: nameZh,
      nameEn: nameEn,
      author: author,
      code: code,
      isOfficial: isOfficial,
      swatch: swatch
    };
  }

  // Safe SFX wrappers supporting both Tetris-extended CatLoafSfx and base CatLoafSfx
  function sfxUnlock() {
    var sfx = getSfx();
    if (sfx && typeof sfx.unlock === 'function') {
      try { sfx.unlock(); } catch (_e) {}
    }
  }

  function sfxMoveTick() {
    var sfx = getSfx();
    if (!sfx) return;
    try {
      if (typeof sfx.playMoveTick === 'function') sfx.playMoveTick();
      else if (typeof sfx.playHover === 'function') sfx.playHover();
    } catch (_e) {}
  }

  function sfxSoftDropTick() {
    var sfx = getSfx();
    if (!sfx) return;
    try {
      if (typeof sfx.playSoftDropTick === 'function') sfx.playSoftDropTick();
      else if (typeof sfx.playHover === 'function') sfx.playHover();
    } catch (_e) {}
  }

  function sfxRotate(voice) {
    var sfx = getSfx();
    if (!sfx) return;
    try {
      if (typeof sfx.playRotate === 'function') sfx.playRotate(voice);
    } catch (_e) {}
  }

  function sfxHardDrop(voice) {
    var sfx = getSfx();
    if (!sfx) return;
    try {
      if (typeof sfx.playHardDrop === 'function') sfx.playHardDrop(voice);
      else if (typeof sfx.playSnapValid === 'function') sfx.playSnapValid(2, voice);
    } catch (_e) {}
  }

  function sfxLockSoft(voice) {
    var sfx = getSfx();
    if (!sfx) return;
    try {
      if (typeof sfx.playLockSoft === 'function') sfx.playLockSoft(voice);
      else if (typeof sfx.playSnapValid === 'function') sfx.playSnapValid(0, voice);
    } catch (_e) {}
  }

  function sfxHoldSwap(voice) {
    var sfx = getSfx();
    if (!sfx) return;
    try {
      if (typeof sfx.playHoldSwap === 'function') sfx.playHoldSwap(voice);
      else if (typeof sfx.playPickup === 'function') sfx.playPickup(voice);
    } catch (_e) {}
  }

  function sfxLineClear(lineCount, combo) {
    var sfx = getSfx();
    if (!sfx) return;
    try {
      if (typeof sfx.playLineClear === 'function') sfx.playLineClear(lineCount, combo);
      else if (lineCount >= 4 && typeof sfx.playVictory === 'function') sfx.playVictory(true);
      else if (typeof sfx.playHintSparkle === 'function') sfx.playHintSparkle();
    } catch (_e) {}
  }

  function sfxLevelUp() {
    var sfx = getSfx();
    if (!sfx) return;
    try {
      if (typeof sfx.playLevelUp === 'function') sfx.playLevelUp();
      else if (typeof sfx.playVictory === 'function') sfx.playVictory(false);
    } catch (_e) {}
  }

  function sfxGameOver() {
    var sfx = getSfx();
    if (!sfx) return;
    try {
      if (typeof sfx.playGameOver === 'function') sfx.playGameOver();
      else if (typeof sfx.playReturnPlop === 'function') sfx.playReturnPlop();
    } catch (_e) {}
  }

  function sfxPickup(voice) {
    var sfx = getSfx();
    if (!sfx) return;
    try {
      if (typeof sfx.playPickup === 'function') sfx.playPickup(voice);
    } catch (_e) {}
  }

  function sfxUiClick() {
    var sfx = getSfx();
    if (!sfx) return;
    try {
      if (typeof sfx.playUiClick === 'function') sfx.playUiClick();
    } catch (_e) {}
  }

  function sfxStartPurr(intensity, chorus) {
    var sfx = getSfx();
    if (!sfx) return;
    try {
      if (typeof sfx.startPurr === 'function') sfx.startPurr(intensity, chorus);
    } catch (_e) {}
  }

  function sfxStopPurr(fadeMs) {
    var sfx = getSfx();
    if (!sfx) return;
    try {
      if (typeof sfx.stopPurr === 'function') sfx.stopPurr(fadeMs);
    } catch (_e) {}
  }

  // Fallback polyomino-to-living-cat shape builder (exact CatLoafCats.buildShapeFromCells contract)
  function buildShapeFromCellsFallback(rawCells) {
    if (!rawCells || rawCells.length === 0) {
      return {
        cells: [[0, 0]],
        spineOrder: [[0, 0]],
        branchCells: [],
        headCell: [0, 0],
        tailCell: [0, 0],
        width: 1,
        height: 1,
        poseType: 'loaf',
        size: 1
      };
    }

    var minX = Infinity;
    var minY = Infinity;
    var maxX = -Infinity;
    var maxY = -Infinity;
    var i;
    for (i = 0; i < rawCells.length; i++) {
      var rx = rawCells[i][0];
      var ry = rawCells[i][1];
      if (rx < minX) minX = rx;
      if (ry < minY) minY = ry;
      if (rx > maxX) maxX = rx;
      if (ry > maxY) maxY = ry;
    }

    var cells = [];
    var seen = {};
    for (i = 0; i < rawCells.length; i++) {
      var nx = rawCells[i][0] - minX;
      var ny = rawCells[i][1] - minY;
      var key = nx + ',' + ny;
      if (!seen[key]) {
        seen[key] = true;
        cells.push([nx, ny]);
      }
    }

    var width = maxX - minX + 1;
    var height = maxY - minY + 1;
    var size = cells.length;

    // Special 2x2 cube curl
    if (size === 4 && width === 2 && height === 2) {
      var curlOrder = [[0, 0], [1, 0], [1, 1], [0, 1]];
      return {
        cells: cells,
        spineOrder: curlOrder,
        branchCells: [],
        headCell: [0, 0],
        tailCell: [0, 1],
        width: 2,
        height: 2,
        poseType: 'curl',
        size: 4
      };
    }

    if (size === 1) {
      return {
        cells: cells,
        spineOrder: [cells[0]],
        branchCells: [],
        headCell: cells[0],
        tailCell: cells[0],
        width: 1,
        height: 1,
        poseType: 'loaf',
        size: 1
      };
    }

    // Build adjacency list
    var adj = new Array(size);
    for (i = 0; i < size; i++) adj[i] = [];
    for (i = 0; i < size; i++) {
      for (var j = i + 1; j < size; j++) {
        var md = Math.abs(cells[i][0] - cells[j][0]) + Math.abs(cells[i][1] - cells[j][1]);
        if (md === 1) {
          adj[i].push(j);
          adj[j].push(i);
        }
      }
    }

    // Find longest simple path (size <= 5 so DFS is instantaneous)
    var bestPath = [0];
    var used = new Array(size);

    function scoreEndpoint(idx) {
      // Strongly prefer smaller y (topmost head), then smaller x (leftmost)
      return -cells[idx][1] * 10 - cells[idx][0];
    }

    function dfs(u, path) {
      if (path.length > bestPath.length) {
        bestPath = path.slice();
      } else if (path.length === bestPath.length && path.length > 0) {
        if (scoreEndpoint(path[0]) > scoreEndpoint(bestPath[0])) {
          bestPath = path.slice();
        }
      }
      for (var k = 0; k < adj[u].length; k++) {
        var v = adj[u][k];
        if (!used[v]) {
          used[v] = true;
          path.push(v);
          dfs(v, path);
          path.pop();
          used[v] = false;
        }
      }
    }

    for (i = 0; i < size; i++) {
      used[i] = true;
      dfs(i, [i]);
      used[i] = false;
    }

    // Ensure head is the higher (smaller y, then smaller x) end of the spine
    if (bestPath.length >= 2) {
      var a = bestPath[0];
      var b = bestPath[bestPath.length - 1];
      if (scoreEndpoint(b) > scoreEndpoint(a)) {
        bestPath.reverse();
      }
    }

    var inSpine = {};
    var spineOrder = [];
    for (i = 0; i < bestPath.length; i++) {
      inSpine[bestPath[i]] = true;
      spineOrder.push([cells[bestPath[i]][0], cells[bestPath[i]][1]]);
    }

    var branchCells = [];
    for (i = 0; i < size; i++) {
      if (!inSpine[i]) {
        branchCells.push([cells[i][0], cells[i][1]]);
      }
    }

    var poseType = 'loaf';
    if (size <= 2) {
      poseType = 'loaf';
    } else if (width === 1 || height === 1) {
      poseType = 'noodle';
    } else if (branchCells.length > 0) {
      poseType = 'hug';
    } else if (size === 4 && ((width === 3 && height === 2) || (width === 2 && height === 3))) {
      // Distinguish zig-zag S/Z (2 turns) from L/J (1 turn)
      var turns = 0;
      for (i = 1; i < spineOrder.length - 1; i++) {
        var d1x = spineOrder[i][0] - spineOrder[i - 1][0];
        var d1y = spineOrder[i][1] - spineOrder[i - 1][1];
        var d2x = spineOrder[i + 1][0] - spineOrder[i][0];
        var d2y = spineOrder[i + 1][1] - spineOrder[i][1];
        if (d1x !== d2x || d1y !== d2y) turns++;
      }
      poseType = turns >= 2 ? 'hug' : 'stretch';
    } else {
      poseType = 'stretch';
    }

    return {
      cells: cells,
      spineOrder: spineOrder,
      branchCells: branchCells,
      headCell: spineOrder[0],
      tailCell: spineOrder[spineOrder.length - 1],
      width: width,
      height: height,
      poseType: poseType,
      size: size
    };
  }

  function buildCatShape(rawCells) {
    var api = getCatsApi();
    if (api && typeof api.buildShapeFromCells === 'function') {
      try {
        var s = api.buildShapeFromCells(rawCells);
        if (s && Array.isArray(s.cells) && s.cells.length > 0) {
          return s;
        }
      } catch (_e) {}
    }
    return buildShapeFromCellsFallback(rawCells);
  }

  function fallbackDrawCat(ctx, opts) {
    var shape = opts.rotShape;
    var U = opts.cellSize;
    var ox = -(shape.width * U) * 0.5;
    var oy = -(shape.height * U) * 0.5;
    var fill = (opts.cat && (opts.cat.furBase || opts.cat.bodyColor)) || '#2b2420';
    ctx.save();
    for (var i = 0; i < shape.cells.length; i++) {
      var cx = ox + shape.cells[i][0] * U + U * 0.06;
      var cy = oy + shape.cells[i][1] * U + U * 0.06;
      drawRoundedRectPath(ctx, cx, cy, U * 0.88, U * 0.88, U * 0.30);
      ctx.fillStyle = fill;
      ctx.fill();
      if (opts.outlineAlpha > 0.02) {
        ctx.strokeStyle = 'rgba(255,255,255,' + clamp(opts.outlineAlpha, 0, 1).toFixed(3) + ')';
        ctx.lineWidth = 2.6;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawPolyCat(ctx, opts) {
    var api = getCatsApi();
    if (api && typeof api.drawPolyominoCat === 'function') {
      api.drawPolyominoCat(ctx, opts);
    } else {
      fallbackDrawCat(ctx, opts);
    }
  }

  // =========================================================================
  // Application & Game State
  // =========================================================================

  var nextLockedId = 1;

  var state = {
    locale: 'zh',
    progress: {
      bestScore: 0,
      bestLines: 0,
      maxCombo: 0,
      metCats: [0, 1],
      muted: false
    },

    // Core Tetris State
    grid: [], // [TOTAL_ROWS][COLS] -> null | { lockedCatId }
    lockedCats: [],
    active: null, // Active falling cat entity
    holdItem: null, // { shapeKey, catIndex, prop }
    holdUsed: false,
    bagQueue: [], // Array of { shapeKey, catIndex, prop }
    firstBagDealt: false,
    recentCatIds: [],
    catCycleCursor: 0,

    // Scoring & Progression
    score: 0,
    displayScore: 0,
    scorePopScale: 1,
    lines: 0,
    level: 1,
    combo: 0,
    runMaxCombo: 0,
    b2bActive: false,
    newBestCelebrated: false,
    isNewBestThisRun: false,
    piecesLocked: 0,

    // Status Flags
    paused: false,
    gameOver: false,
    modalOpen: null, // 'gallery' | null
    pausedBeforeModal: false,
    galleryFilter: 'all',

    // Line Clear Choreography State
    clearing: null, // { rows: [...], timer: 0, duration: 0.29, lineCount, pts }

    // Gravity & Lock Timers
    gravityAccum: 0,
    lockTimer: 0,
    lockResets: 0,
    lowestY: -10,

    // Input DAS/ARR State
    keysHeld: { left: false, right: false, down: false },
    horizDir: 0, // -1 | 0 | 1
    dasTimer: 0,
    arrTimer: 0,
    softDropTimer: 0,

    // Layout Metrics (CSS px)
    viewW: 780,
    viewH: 680,
    dpr: 1,
    isPortrait: false,
    showTouchPad: false,
    cellSize: 28,
    boardX: 250,
    boardY: 66,
    boardW: 280,
    boardH: 560,
    rugRect: { x: 236, y: 52, w: 308, h: 588, r: 22 },
    leftWing: null, // { x, y, w, h, holdRect, statsRect, catRect }
    rightWing: null, // { x, y, w, h, nextRect, ctrlRect }
    topShelf: null, // portrait compact strip { holdRect, statsRect, nextRect }

    // Well & Theme Polish Springs
    wellBounceY: 0,
    wellBounceVel: 0,
    themeIdx: 0,
    themeFlashAlpha: 0,

    // Hover & Petting on Locked Cats (especially during Pause / Game Over)
    pointerX: 0,
    pointerY: 0,
    pointerDown: false,
    hoveredHold: false,
    hoveredLockedId: -1,
    petLockedId: -1,
    petRubDist: 0,
    petLastMoveTime: 0,
    petHeartAccum: 0,
    petPurring: false,

    // Touch Gesture Tracking on Well
    touchSwipe: null,

    // Phase-Accumulated Ambient & Kinetic Overlays
    simTime: 0,
    plantPhase: 0,
    sunShimmerPhase: 0,
    dangerPhase: 0,
    ghostPulsePhase: 0,
    previewBreathPhase: 0,
    previewBlinkTimer: 2.6,
    previewBlinkAmt: 0,
    dustMotes: [],
    particles: [],
    spinArcs: [],
    dropTrails: [],
    banners: [],

    // KuroSkill Throttling
    lastPetReactMs: 0,
    saveTimer: null
  };

  var bgCanvas = document.createElement('canvas');
  var bgCtx = bgCanvas.getContext('2d');
  var bgDirty = true;
  var sunCanvas = document.createElement('canvas');
  var sunCtx = sunCanvas.getContext('2d');

  var dom = {};
  var mainCanvas = null;
  var mainCtx = null;
  var rafId = 0;
  var lastFrameTs = 0;

  function t(key, map) {
    var dict = TEXT[state.locale] || TEXT.zh;
    var val = dict[key] != null ? dict[key] : (TEXT.zh[key] || '');
    return map ? fmt(val, map) : val;
  }

  function isZh() {
    return state.locale === 'zh';
  }

  function catDisplayName(cat, idx) {
    var meta = extractCatMeta(cat, idx);
    return isZh() ? meta.nameZh : meta.nameEn;
  }

  function getThemeIndexForLevel(lv) {
    return (Math.max(1, lv) - 1) % RUG_THEMES.length;
  }

  function getCurrentTheme() {
    return RUG_THEMES[state.themeIdx] || RUG_THEMES[0];
  }

  function getCurrentThemeName() {
    var dict = TEXT[state.locale] || TEXT.zh;
    var list = dict.themes || TEXT.zh.themes;
    return list[state.themeIdx % list.length] || '';
  }

  function markCatMet(catIndex) {
    var list = state.progress.metCats;
    if (!Array.isArray(list)) {
      list = [0, 1];
      state.progress.metCats = list;
    }
    if (list.indexOf(catIndex) === -1) {
      list.push(catIndex);
      saveProgressSoon();
      return true;
    }
    return false;
  }

  // =========================================================================
  // KuroSkill v2 Bridge (Safe try/catch + pure in-memory fallback)
  // =========================================================================

  function resolveLocaleFromRaw(raw) {
    var s = String(raw || '').toLowerCase();
    if (!s) return 'zh';
    if (s.indexOf('zh') === 0 || s.indexOf('cn') !== -1 || s.indexOf('tw') !== -1 || s.indexOf('hk') !== -1) {
      return 'zh';
    }
    return 'en';
  }

  function saveProgressSoon() {
    if (state.saveTimer !== null) return;
    state.saveTimer = setTimeout(function () {
      state.saveTimer = null;
      saveProgressNow();
    }, 350);
  }

  function saveProgressNow() {
    if (state.saveTimer !== null) {
      clearTimeout(state.saveTimer);
      state.saveTimer = null;
    }
    try {
      var api = global.KuroSkill;
      if (api && api.storage && typeof api.storage.set === 'function') {
        var p = api.storage.set('progress', {
          bestScore: state.progress.bestScore,
          bestLines: state.progress.bestLines,
          maxCombo: state.progress.maxCombo,
          metCats: state.progress.metCats,
          muted: state.progress.muted
        });
        if (p && typeof p.catch === 'function') p.catch(function () {});
      }
    } catch (_e) {}
  }

  function triggerPetReact(action, minIntervalMs) {
    var now = Date.now();
    if (minIntervalMs && now - state.lastPetReactMs < minIntervalMs) return;
    state.lastPetReactMs = now;
    try {
      var api = global.KuroSkill;
      if (api && api.pet && typeof api.pet.react === 'function') {
        var r = api.pet.react(action, { durationMs: action === 'cheer' ? 2200 : 1200 });
        if (r && typeof r.catch === 'function') r.catch(function () {});
      }
    } catch (_e) {}
  }

  function syncDesktopDock() {
    try {
      var api = global.KuroSkill;
      if (!api || !api.dock || typeof api.dock.set !== 'function') return;
      var shownScore = Math.max(state.score, state.progress.bestScore);
      var payload = {
        value: String(state.score),
        unit: t('dockUnit').slice(0, 10),
        badge: ('Lv.' + state.level).slice(0, 12),
        tooltip: t('dockTip', { best: shownScore, lines: state.lines }).slice(0, 96),
        accent: 'rose'
      };
      if (api.dock.supportsProgress !== false) {
        payload.progress = clamp((state.lines % 10) / 10, 0, 1);
      }
      var res = api.dock.set(payload);
      if (res && typeof res.catch === 'function') res.catch(function () {});
    } catch (_e) {}
  }

  function emitDesktopBubble(title, sub, accent) {
    try {
      var api = global.KuroSkill;
      if (!api || !api.bubble || typeof api.bubble.show !== 'function') return;
      var res = api.bubble.show({
        icon: '🐱',
        title: String(title || '').slice(0, 72),
        sub: String(sub || '').slice(0, 84),
        actionLabel: t('bubbleAction').slice(0, 18),
        accent: accent || 'amber',
        ttlMs: 8000
      });
      if (res && typeof res.catch === 'function') res.catch(function () {});
    } catch (_e) {}
  }

  // =========================================================================
  // 7-Bag Randomizer + 22 Curated Cats + Props
  // =========================================================================

  function pickCatForShape(shapeKey) {
    var pools = getCatPools();
    var rosterLen = Math.max(22, getRoster().length);
    var pool = Array.isArray(pools[shapeKey]) && pools[shapeKey].length > 0
      ? pools[shapeKey].slice()
      : [0, 1, 2, 3, 4, 5];

    // Prefer cats not used recently AND give unseen cats extra weight so all 22 cycle delightfully
    var recent = state.recentCatIds;
    var met = state.progress.metCats || [];
    var candidates = [];
    for (var i = 0; i < pool.length; i++) {
      var id = ((pool[i] % rosterLen) + rosterLen) % rosterLen;
      var isLast = recent.length > 0 && recent[recent.length - 1] === id;
      var inRecent = recent.indexOf(id) !== -1;
      var isUnmet = met.indexOf(id) === -1;
      var weight = isLast ? 0.05 : (inRecent ? 0.35 : (isUnmet ? 2.6 : 1.0));
      candidates.push({ id: id, w: weight });
    }

    var totalW = 0;
    for (var j = 0; j < candidates.length; j++) totalW += candidates[j].w;
    var r = Math.random() * totalW;
    var chosen = candidates[0].id;
    for (var k = 0; k < candidates.length; k++) {
      r -= candidates[k].w;
      if (r <= 0) {
        chosen = candidates[k].id;
        break;
      }
    }

    recent.push(chosen);
    if (recent.length > 6) recent.shift();
    return chosen;
  }

  function pickPropFor(shapeKey, catIndex) {
    // Ragdoll on Z ALWAYS hugs the iconic sky-blue fish plushie!
    if (shapeKey === 'Z' && catIndex === 1) return 'fish';
    if (shapeKey === 'I') return 'none';
    var roll = Math.random();
    if (shapeKey === 'T' && roll < 0.28) return 'yarn';
    if (shapeKey === 'O' && roll < 0.25) return 'cushion';
    if ((shapeKey === 'S' || shapeKey === 'Z') && roll < 0.24) return 'fish';
    if ((shapeKey === 'J' || shapeKey === 'L') && roll < 0.18) return 'star';
    return 'none';
  }

  function shuffleArray(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function pushSevenBag() {
    if (!state.firstBagDealt) {
      state.firstBagDealt = true;
      // First bag guarantees:
      // 1) I = 4-cell Long Cat with 小黑猫 (0) right on opening frame!
      // 2) Z = 布偶猫 (1) + blue fish plushie visible right away in NEXT queue!
      var rest = shuffleArray(['O', 'T', 'S', 'J', 'L']);
      var ordered = ['I', rest[0], 'Z', rest[1], rest[2], rest[3], rest[4]];
      for (var i = 0; i < ordered.length; i++) {
        var sk = ordered[i];
        var ci;
        var pr;
        if (sk === 'I') {
          ci = 0;
          pr = 'none';
          state.recentCatIds.push(0);
        } else if (sk === 'Z') {
          ci = 1;
          pr = 'fish';
          state.recentCatIds.push(1);
        } else {
          ci = pickCatForShape(sk);
          pr = pickPropFor(sk, ci);
        }
        state.bagQueue.push({ shapeKey: sk, catIndex: ci, prop: pr });
      }
      return;
    }

    var bag = shuffleArray(TETROMINO_KEYS.slice());
    for (var b = 0; b < bag.length; b++) {
      var shapeKey = bag[b];
      var catIdx = pickCatForShape(shapeKey);
      var prop = pickPropFor(shapeKey, catIdx);
      state.bagQueue.push({ shapeKey: shapeKey, catIndex: catIdx, prop: prop });
    }
  }

  function ensureBagQueue(minCount) {
    while (state.bagQueue.length < (minCount || 7)) {
      pushSevenBag();
    }
  }

  // =========================================================================
  // Grid & Piece Geometry Helpers
  // =========================================================================

  function createEmptyGrid() {
    var g = new Array(TOTAL_ROWS);
    for (var y = 0; y < TOTAL_ROWS; y++) {
      g[y] = new Array(COLS);
      for (var x = 0; x < COLS; x++) g[y][x] = null;
    }
    return g;
  }

  function rebuildGridFromLockedCats() {
    state.grid = createEmptyGrid();
    for (var i = 0; i < state.lockedCats.length; i++) {
      var lc = state.lockedCats[i];
      for (var c = 0; c < lc.cells.length; c++) {
        var gx = lc.cells[c].gx;
        var gy = lc.cells[c].gy;
        if (gy >= 0 && gy < TOTAL_ROWS && gx >= 0 && gx < COLS) {
          state.grid[gy][gx] = { lockedCatId: lc.id };
        }
      }
    }
  }

  function getSrsRawCells(shapeKey, rot) {
    var table = SRS_ROTATIONS[shapeKey] || SRS_ROTATIONS.I;
    return table[((rot % 4) + 4) % 4];
  }

  function getBoundsOfCells(rawCells) {
    var minX = Infinity;
    var minY = Infinity;
    var maxX = -Infinity;
    var maxY = -Infinity;
    for (var i = 0; i < rawCells.length; i++) {
      if (rawCells[i][0] < minX) minX = rawCells[i][0];
      if (rawCells[i][1] < minY) minY = rawCells[i][1];
      if (rawCells[i][0] > maxX) maxX = rawCells[i][0];
      if (rawCells[i][1] > maxY) maxY = rawCells[i][1];
    }
    return {
      minX: minX,
      minY: minY,
      maxX: maxX,
      maxY: maxY,
      width: maxX - minX + 1,
      height: maxY - minY + 1
    };
  }

  function getPieceWorldCenter(px, py, shapeKey, rot) {
    var raw = getSrsRawCells(shapeKey, rot);
    var b = getBoundsOfCells(raw);
    var U = state.cellSize;
    return {
      x: state.boardX + (px + b.minX + b.width * 0.5) * U,
      y: state.boardY + (py + b.minY - HIDDEN_ROWS + b.height * 0.5) * U
    };
  }

  function canPlaceAt(shapeKey, rot, px, py) {
    var raw = getSrsRawCells(shapeKey, rot);
    for (var i = 0; i < raw.length; i++) {
      var gx = px + raw[i][0];
      var gy = py + raw[i][1];
      if (gx < 0 || gx >= COLS || gy >= TOTAL_ROWS) return false;
      if (gy >= 0 && state.grid[gy] && state.grid[gy][gx] !== null) return false;
    }
    return true;
  }

  function computeGhostY(pc) {
    if (!pc) return 0;
    var gy = pc.py;
    while (canPlaceAt(pc.shapeKey, pc.rot, pc.px, gy + 1)) {
      gy++;
    }
    return gy;
  }

  function isGrounded(pc) {
    if (!pc) return false;
    return !canPlaceAt(pc.shapeKey, pc.rot, pc.px, pc.py + 1);
  }

  function getGravitySec(lv) {
    var n = Math.max(1, lv);
    return Math.max(0.055, Math.pow(0.8 - (n - 1) * 0.007, n - 1));
  }

  // =========================================================================
  // Active Piece Spawning, Movement, SRS Rotation, Hold & Hard Drop
  // =========================================================================

  function createActivePieceEntity(shapeKey, catIndex, prop, forceRot, forcePx, forcePy) {
    var rot = forceRot != null ? ((forceRot % 4) + 4) % 4 : 0;
    var spawnX = forcePx != null ? forcePx : (shapeKey === 'O' ? 4 : 3);
    // Spawn right at top visible row so the falling cat is immediately visible & charming
    var defaultY = shapeKey === 'I' ? (HIDDEN_ROWS - 1) : HIDDEN_ROWS;
    var spawnY = forcePy != null ? forcePy : defaultY;

    if (forcePy == null && !canPlaceAt(shapeKey, rot, spawnX, spawnY)) {
      // Fallback 1 row up into hidden buffer before declaring block-out
      if (canPlaceAt(shapeKey, rot, spawnX, spawnY - 1)) {
        spawnY = spawnY - 1;
      } else {
        return null;
      }
    } else if (forcePy != null && !canPlaceAt(shapeKey, rot, spawnX, spawnY)) {
      return null;
    }

    var raw = getSrsRawCells(shapeKey, rot);
    var rotShape = buildCatShape(raw);
    var cat = getCatByIndex(catIndex);
    var center = getPieceWorldCenter(spawnX, spawnY, shapeKey, rot);

    markCatMet(catIndex);

    return {
      shapeKey: shapeKey,
      catIndex: catIndex,
      cat: cat,
      voice: getVoiceFor(cat, rotShape.size),
      prop: prop || 'none',
      px: spawnX,
      py: spawnY,
      rot: rot,
      rotShape: rotShape,

      // Smooth Disney visual springs
      visX: center.x,
      visY: center.y - state.cellSize * 0.35,
      velX: 0,
      velY: 0,
      spinAngle: 0,
      spinVel: 0,
      bendX: 0,
      bendVelX: 0,
      bendY: 0,
      bendVelY: 0,
      scaleX: 0.90,
      scaleY: 1.12,
      velSX: 0,
      velSY: 0,

      // Living expressions (phase-accumulated)
      breathPhase: Math.random() * TWO_PI,
      breathFreq: 2.1,
      blinkTimer: 1.8 + Math.random() * 2.4,
      blinkAmt: 0,
      earTimer: 2.2 + Math.random() * 3.0,
      earTwitch: 0,
      meowOpen: 0.25,
      purrAmt: 0,
      gazeX: 0,
      gazeY: 0.25
    };
  }

  function spawnNextPiece() {
    ensureBagQueue(7);
    var spec = state.bagQueue.shift();
    ensureBagQueue(7);

    var entity = createActivePieceEntity(spec.shapeKey, spec.catIndex, spec.prop);
    if (!entity) {
      triggerGameOver();
      return false;
    }

    state.active = entity;
    state.holdUsed = false;
    state.gravityAccum = 0;
    state.lockTimer = 0;
    state.lockResets = 0;
    state.lowestY = entity.py;
    return true;
  }

  function spawnCustomPiece(shapeKey, catIndex, prop, rot, px, py) {
    var sk = SRS_ROTATIONS[shapeKey] ? shapeKey : 'I';
    var ci = typeof catIndex === 'number' ? catIndex : pickCatForShape(sk);
    var pr = prop != null ? prop : pickPropFor(sk, ci);
    var entity = createActivePieceEntity(sk, ci, pr, rot, px, py);
    if (!entity) return false;
    state.active = entity;
    state.gameOver = false;
    state.clearing = null;
    state.gravityAccum = 0;
    state.lockTimer = 0;
    state.lockResets = 0;
    state.lowestY = entity.py;
    var c = getPieceWorldCenter(entity.px, entity.py, entity.shapeKey, entity.rot);
    entity.visX = c.x;
    entity.visY = c.y;
    return true;
  }

  function onActiveMovedOrRotated(wasGrounded) {
    var pc = state.active;
    if (!pc) return;
    if (pc.py > state.lowestY) {
      state.lowestY = pc.py;
      state.lockResets = 0;
      state.lockTimer = 0;
    } else if (wasGrounded || isGrounded(pc)) {
      if (state.lockResets < MAX_LOCK_RESETS) {
        state.lockTimer = 0;
        state.lockResets++;
      }
    }
  }

  function moveActive(dx) {
    if (state.paused || state.gameOver || state.clearing || !state.active) return false;
    var pc = state.active;
    var wasG = isGrounded(pc);
    if (!canPlaceAt(pc.shapeKey, pc.rot, pc.px + dx, pc.py)) {
      // Gentle plush wall bump recoil!
      pc.bendVelX -= dx * state.cellSize * 2.2;
      pc.scaleX = 0.94;
      pc.scaleY = 1.05;
      return false;
    }
    pc.px += dx;
    // Rubber-hose horizontal spine kick + playful lean/arch so BOTH vertical & horizontal cats sway organically!
    pc.bendVelX -= dx * state.cellSize * 6.2;
    if (pc.rotShape && pc.rotShape.width > pc.rotShape.height) {
      pc.bendVelY -= Math.abs(dx) * state.cellSize * 2.8;
      pc.spinVel += dx * 2.1;
    } else {
      pc.spinVel += dx * 1.3;
    }
    pc.gazeX = clamp(dx * 0.75, -1, 1);
    onActiveMovedOrRotated(wasG);
    sfxMoveTick();
    return true;
  }

  function softDropStep() {
    if (state.paused || state.gameOver || state.clearing || !state.active) return false;
    var pc = state.active;
    if (!canPlaceAt(pc.shapeKey, pc.rot, pc.px, pc.py + 1)) {
      return false;
    }
    pc.py += 1;
    state.gravityAccum = 0;
    if (pc.py > state.lowestY) {
      state.lowestY = pc.py;
      state.lockResets = 0;
      state.lockTimer = 0;
    }
    addScore(1);
    pc.gazeY = 0.7;
    pc.bendVelY -= state.cellSize * 1.4;
    sfxSoftDropTick();
    return true;
  }

  function rotateActive(dir) {
    if (state.paused || state.gameOver || state.clearing || !state.active) return false;
    var pc = state.active;
    var d = dir < 0 ? -1 : 1;
    var oldRot = pc.rot;
    var newRot = (oldRot + d + 4) % 4;
    var wasG = isGrounded(pc);

    if (pc.shapeKey === 'O') {
      // Cute joyful squish spin even on O-loaf!
      pc.scaleX = 1.10;
      pc.scaleY = 0.90;
      pc.spinAngle -= d * 0.25;
      sfxRotate(pc.voice);
      return true;
    }

    var kickKey = oldRot + '>' + newRot;
    var kicks = (pc.shapeKey === 'I' ? I_KICKS[kickKey] : JLSTZ_KICKS[kickKey]) || [[0, 0]];

    for (var i = 0; i < kicks.length; i++) {
      var kx = kicks[i][0];
      var ky = kicks[i][1];
      if (canPlaceAt(pc.shapeKey, newRot, pc.px + kx, pc.py + ky)) {
        pc.px += kx;
        pc.py += ky;
        pc.rot = newRot;
        pc.rotShape = buildCatShape(getSrsRawCells(pc.shapeKey, newRot));

        // 145ms crisp overshoot spin spring + curved motion arcs!
        pc.spinAngle -= d * HALF_PI;
        pc.scaleX = 0.93;
        pc.scaleY = 1.08;
        pc.meowOpen = Math.max(pc.meowOpen, 0.32);
        pc.bendVelX += d * state.cellSize * 2.8;

        var cPos = getPieceWorldCenter(pc.px, pc.py, pc.shapeKey, pc.rot);
        spawnSpinArcs(cPos.x, cPos.y, Math.max(pc.rotShape.width, pc.rotShape.height) * state.cellSize * 0.48, d);

        onActiveMovedOrRotated(wasG);
        sfxRotate(pc.voice);
        return true;
      }
    }
    return false;
  }

  function holdActive() {
    if (state.paused || state.gameOver || state.clearing || !state.active) return false;
    if (state.holdUsed) return false;

    var cur = state.active;
    var toStore = {
      shapeKey: cur.shapeKey,
      catIndex: cur.catIndex,
      prop: cur.prop
    };

    if (state.holdItem) {
      var swapped = state.holdItem;
      state.holdItem = toStore;
      var nextEntity = createActivePieceEntity(swapped.shapeKey, swapped.catIndex, swapped.prop);
      if (!nextEntity) {
        triggerGameOver();
        return false;
      }
      state.active = nextEntity;
    } else {
      state.holdItem = toStore;
      if (!spawnNextPiece()) return false;
    }

    state.holdUsed = true;
    state.gravityAccum = 0;
    state.lockTimer = 0;
    state.lockResets = 0;
    state.lowestY = state.active.py;
    sfxHoldSwap(state.active.voice);

    // Cute sparkle pop on the HOLD cushion
    var hRect = getHoldRect();
    if (hRect) {
      spawnBurstParticles(hRect.x + hRect.w * 0.5, hRect.y + hRect.h * 0.54, 7, 'sparkle');
    }
    return true;
  }

  function hardDropActive() {
    if (state.paused || state.gameOver || state.clearing || !state.active) return false;
    var pc = state.active;
    var startPy = pc.py;
    var startCenter = getPieceWorldCenter(pc.px, startPy, pc.shapeKey, pc.rot);
    var dropY = computeGhostY(pc);
    var dist = Math.max(0, dropY - startPy);

    pc.py = dropY;
    var endCenter = getPieceWorldCenter(pc.px, dropY, pc.shapeKey, pc.rot);

    if (dist > 0) {
      addScore(dist * 2);
      // Soft vertical smear trail from start Y to landing Y
      var raw = getSrsRawCells(pc.shapeKey, pc.rot);
      var trailCells = [];
      for (var i = 0; i < raw.length; i++) {
        trailCells.push({
          gx: pc.px + raw[i][0],
          startGy: startPy + raw[i][1],
          endGy: dropY + raw[i][1]
        });
      }
      state.dropTrails.push({
        cells: trailCells,
        tint: extractCatMeta(pc.cat, pc.catIndex).swatch,
        life: 0,
        maxLife: 0.24
      });
    }

    // Cozy vertical well bounce (+4.5px damped spring!)
    state.wellBounceVel += Math.min(240, 120 + dist * 9);

    // Lock with juicy pillow squash-and-stretch + paw dust burst + real trill!
    lockActivePiece(true, endCenter.x, endCenter.y);
    return true;
  }

  // =========================================================================
  // Locking, Alive Locked Cats & Zero-Decapitation Re-Loafing Line Clears
  // =========================================================================

  function makeLockedCat(catIndex, prop, absCells, opts) {
    var o = opts || {};
    var minX = Infinity;
    var minY = Infinity;
    for (var i = 0; i < absCells.length; i++) {
      if (absCells[i].gx < minX) minX = absCells[i].gx;
      if (absCells[i].gy < minY) minY = absCells[i].gy;
    }
    var local = [];
    for (var j = 0; j < absCells.length; j++) {
      local.push([absCells[j].gx - minX, absCells[j].gy - minY]);
    }
    var rotShape = buildCatShape(local);
    var cat = getCatByIndex(catIndex);
    var safeProp = (absCells.length <= 1) ? 'none' : (prop || 'none');

    return {
      id: nextLockedId++,
      catIndex: catIndex,
      cat: cat,
      voice: getVoiceFor(cat, rotShape.size),
      prop: safeProp,
      cells: absCells.map(function (c) { return { gx: c.gx, gy: c.gy }; }),
      ox: minX,
      oy: minY,
      rotShape: rotShape,

      // Disney spring physics
      dropOffsetY: o.dropOffsetY || 0,
      dropVelY: 0,
      scaleX: o.scaleX != null ? o.scaleX : 1.0,
      scaleY: o.scaleY != null ? o.scaleY : 1.0,
      velSX: 0,
      velSY: 0,

      // Living idle expressions (phase-accumulated)
      breathPhase: Math.random() * TWO_PI,
      breathFreq: 1.55 + Math.random() * 0.55,
      blinkTimer: 1.6 + Math.random() * 3.8,
      blinkAmt: 0,
      earTimer: 2.2 + Math.random() * 5.0,
      earTwitch: 0,
      purrAmt: o.purrAmt || 0,
      meowOpen: o.meowOpen || 0,
      gazeX: 0,
      gazeY: 0,
      clearing: false
    };
  }

  function lockActivePiece(isHardDrop, impactX, impactY) {
    var pc = state.active;
    if (!pc) return;

    var raw = getSrsRawCells(pc.shapeKey, pc.rot);
    var absCells = [];
    var allAboveVisible = true;
    for (var i = 0; i < raw.length; i++) {
      var gx = pc.px + raw[i][0];
      var gy = pc.py + raw[i][1];
      absCells.push({ gx: gx, gy: gy });
      if (gy >= HIDDEN_ROWS) allAboveVisible = false;
    }

    var locked = makeLockedCat(pc.catIndex, pc.prop, absCells, {
      scaleX: isHardDrop ? 1.18 : 1.10,
      scaleY: isHardDrop ? 0.80 : 0.90,
      meowOpen: isHardDrop ? 0.52 : 0.24,
      purrAmt: isHardDrop ? 0.35 : 0.15
    });

    state.lockedCats.push(locked);
    state.piecesLocked++;
    state.active = null;
    rebuildGridFromLockedCats();

    var cx = impactX != null ? impactX : getLockedCatCenter(locked).x;
    var cy = impactY != null ? impactY : getLockedCatCenter(locked).y;

    if (isHardDrop) {
      sfxHardDrop(pc.voice);
      spawnHardDropDust(locked);
    } else {
      sfxLockSoft(pc.voice);
      spawnSoftLockPuffs(cx, cy + state.cellSize * 0.3);
    }

    // Check full rows
    var fullRows = [];
    for (var y = 0; y < TOTAL_ROWS; y++) {
      var full = true;
      for (var x = 0; x < COLS; x++) {
        if (state.grid[y][x] === null) {
          full = false;
          break;
        }
      }
      if (full) fullRows.push(y);
    }

    if (fullRows.length > 0) {
      beginLineClear(fullRows);
      return;
    }

    // No clear -> reset combo
    state.combo = 0;
    syncDesktopDock();

    if (allAboveVisible) {
      triggerGameOver();
      return;
    }

    spawnNextPiece();
  }

  function addScore(delta) {
    if (delta <= 0) return;
    var prevBest = state.progress.bestScore;
    state.score += delta;
    state.scorePopScale = Math.min(1.28, state.scorePopScale + 0.14);

    if (state.score > state.progress.bestScore) {
      state.progress.bestScore = state.score;
      state.isNewBestThisRun = true;
      if (prevBest > 0 && !state.newBestCelebrated) {
        state.newBestCelebrated = true;
        spawnFloatingBanner(t('newBestBanner'), state.boardX + state.boardW * 0.5, state.boardY + state.boardH * 0.28, '#E9A326', 1.05);
        triggerPetReact('cheer', 1200);
        emitDesktopBubble(
          t('bubbleNewBestTitle'),
          t('bubbleNewBestSub', { score: state.score, met: state.progress.metCats.length }),
          'amber'
        );
      }
      saveProgressSoon();
    }
  }

  function beginLineClear(fullRows) {
    var lineCount = fullRows.length;
    state.combo++;
    if (state.combo > state.runMaxCombo) state.runMaxCombo = state.combo;
    if (state.combo > state.progress.maxCombo) {
      state.progress.maxCombo = state.combo;
      saveProgressSoon();
    }

    var isDifficult = lineCount >= 4;
    var isB2B = isDifficult && state.b2bActive;
    state.b2bActive = isDifficult;

    var baseTable = [0, 100, 300, 500, 800];
    var basePts = (baseTable[Math.min(4, lineCount)] || 800) * state.level;
    if (isB2B) basePts = Math.round(basePts * 1.5);
    var comboPts = state.combo >= 2 ? (50 * state.combo * state.level) : 0;
    var totalPts = basePts + comboPts;

    addScore(totalPts);

    state.clearing = {
      rows: fullRows.slice(),
      timer: 0,
      duration: CLEAR_PAUSE_SEC,
      lineCount: lineCount,
      pts: totalPts
    };

    var rowSet = {};
    var avgRow = 0;
    for (var r = 0; r < fullRows.length; r++) {
      rowSet[fullRows[r]] = true;
      avgRow += fullRows[r];
    }
    avgRow /= fullRows.length;

    // Mark every locked cat touching a cleared row into ecstatic ^ ^ purr mode!
    for (var i = 0; i < state.lockedCats.length; i++) {
      var lc = state.lockedCats[i];
      var touches = false;
      for (var c = 0; c < lc.cells.length; c++) {
        if (rowSet[lc.cells[c].gy]) {
          touches = true;
          break;
        }
      }
      if (touches) {
        lc.clearing = true;
        lc.purrAmt = 1.0;
        lc.meowOpen = 0.62;
        lc.scaleX = 1.12;
        lc.scaleY = 0.90;
        var pos = getLockedCatCenter(lc);
        spawnPurrHearts(pos.x, pos.y - state.cellSize * 0.25, lineCount >= 4 ? 4 : 2);
      }
    }

    // Confetti & sparkles across full rows!
    var bannerY = state.boardY + (avgRow - HIDDEN_ROWS + 0.5) * state.cellSize;
    var bannerX = state.boardX + state.boardW * 0.5;
    for (var ri = 0; ri < fullRows.length; ri++) {
      var ry = state.boardY + (fullRows[ri] - HIDDEN_ROWS + 0.5) * state.cellSize;
      for (var col = 0; col < COLS; col += 2) {
        var rx = state.boardX + (col + 0.5) * state.cellSize;
        spawnBurstParticles(rx, ry, lineCount >= 4 ? 4 : 2, lineCount >= 4 ? 'confetti' : 'sparkle');
      }
    }

    // Floating celebratory banners!
    var clearKey = lineCount >= 4 ? 'clear4' : ('clear' + lineCount);
    var clearColor = lineCount >= 4 ? '#E56B7F' : (lineCount === 3 ? '#E9A326' : (lineCount === 2 ? '#8C6EC9' : '#689F60'));
    spawnFloatingBanner(t(clearKey) + ' +' + totalPts, bannerX, clamp(bannerY - 6, state.boardY + 46, state.boardY + state.boardH - 46), clearColor, lineCount >= 4 ? 1.24 : 1.02);

    if (state.combo >= 2) {
      spawnFloatingBanner(t('comboBadge', { n: state.combo }), bannerX, clamp(bannerY + 26, state.boardY + 76, state.boardY + state.boardH - 24), '#F06A3E', 0.96);
    }
    if (isB2B) {
      spawnFloatingBanner(t('b2bBadge'), bannerX, clamp(bannerY - 38, state.boardY + 24, state.boardY + state.boardH - 76), '#D48E2A', 0.94);
    }

    // Cozy bounce + real cat clear audio + KuroCat desktop reactions!
    state.wellBounceVel += lineCount >= 4 ? 210 : (95 + lineCount * 28);
    sfxLineClear(lineCount, state.combo);

    if (lineCount >= 4) {
      triggerPetReact('cheer', 600);
      emitDesktopBubble(t('bubbleMeowtrisTitle'), t('bubbleMeowtrisSub', { pts: totalPts }), 'rose');
    } else if (lineCount >= 2) {
      triggerPetReact('knead', 800);
    }

    syncDesktopDock();
  }

  function partitionConnectedComponents(cells) {
    var n = cells.length;
    var visited = new Array(n);
    var comps = [];
    for (var i = 0; i < n; i++) {
      if (visited[i]) continue;
      var queue = [i];
      visited[i] = true;
      var comp = [];
      while (queue.length > 0) {
        var cur = queue.shift();
        comp.push(cells[cur]);
        for (var j = 0; j < n; j++) {
          if (visited[j]) continue;
          var d = Math.abs(cells[cur].gx - cells[j].gx) + Math.abs(cells[cur].gy - cells[j].gy);
          if (d === 1) {
            visited[j] = true;
            queue.push(j);
          }
        }
      }
      comps.push(comp);
    }
    return comps;
  }

  function resolveLineClear() {
    if (!state.clearing) return;
    var fullRows = state.clearing.rows;
    var lineCount = state.clearing.lineCount;
    var clearedSet = {};
    for (var r = 0; r < fullRows.length; r++) clearedSet[fullRows[r]] = true;

    function countClearedBelow(gy) {
      var cnt = 0;
      for (var k = 0; k < fullRows.length; k++) {
        if (fullRows[k] > gy) cnt++;
      }
      return cnt;
    }

    // Sparkle dissolve pop at every cleared cell
    for (var ri = 0; ri < fullRows.length; ri++) {
      var cy = state.boardY + (fullRows[ri] - HIDDEN_ROWS + 0.5) * state.cellSize;
      for (var x = 0; x < COLS; x++) {
        var cx = state.boardX + (x + 0.5) * state.cellSize;
        spawnBurstParticles(cx, cy, 2, 'puff');
      }
    }

    // Zero-Decapitation Alive Re-Loafing!
    var nextLocked = [];
    for (var i = 0; i < state.lockedCats.length; i++) {
      var lc = state.lockedCats[i];
      var surviving = [];
      for (var c = 0; c < lc.cells.length; c++) {
        if (!clearedSet[lc.cells[c].gy]) {
          surviving.push({ gx: lc.cells[c].gx, gy: lc.cells[c].gy });
        }
      }

      if (surviving.length === 0) {
        // Completely cleared in happy sparkles!
        continue;
      }

      if (surviving.length === lc.cells.length) {
        // Untouched intact connected cat -> uniform drop by countClearedBelow
        var dropRows = countClearedBelow(surviving[0].gy);
        if (dropRows > 0) {
          for (var s = 0; s < surviving.length; s++) {
            lc.cells[s].gy += dropRows;
          }
          lc.oy += dropRows;
          lc.dropOffsetY -= dropRows * state.cellSize;
          lc.scaleX = 0.94;
          lc.scaleY = 1.07;
        }
        lc.clearing = false;
        nextLocked.push(lc);
      } else {
        // Partially cleared! Split surviving cells into orthogonally connected components
        // and re-loaf EACH component into a complete upright adorable mini-cat of SAME catIndex!
        var comps = partitionConnectedComponents(surviving);
        for (var ci = 0; ci < comps.length; ci++) {
          var comp = comps[ci];
          var compDrop = countClearedBelow(comp[0].gy);
          var shifted = [];
          for (var k = 0; k < comp.length; k++) {
            shifted.push({ gx: comp[k].gx, gy: comp[k].gy + compDrop });
          }
          var reborn = makeLockedCat(lc.catIndex, lc.prop, shifted, {
            dropOffsetY: -compDrop * state.cellSize,
            scaleX: 1.22,
            scaleY: 0.78,
            purrAmt: 0.78,
            meowOpen: 0.36
          });
          var rPos = getLockedCatCenter(reborn);
          spawnBurstParticles(rPos.x, rPos.y + reborn.dropOffsetY, 5, 'sparkle');
          nextLocked.push(reborn);
        }
      }
    }

    state.lockedCats = nextLocked;
    rebuildGridFromLockedCats();
    state.clearing = null;

    // Update lines & level (rug palette shifts every 10 lines!)
    state.lines += lineCount;
    if (state.lines > state.progress.bestLines) {
      state.progress.bestLines = state.lines;
      saveProgressSoon();
    }

    var newLevel = Math.floor(state.lines / 10) + 1;
    if (newLevel > state.level) {
      state.level = newLevel;
      var newThemeIdx = getThemeIndexForLevel(state.level);
      if (newThemeIdx !== state.themeIdx) {
        state.themeIdx = newThemeIdx;
        state.themeFlashAlpha = 0.42;
        bgDirty = true;
      }
      sfxLevelUp();
      spawnFloatingBanner(
        t('levelUpBanner', { lv: state.level, theme: getCurrentThemeName() }),
        state.boardX + state.boardW * 0.5,
        state.boardY + state.boardH * 0.36,
        getCurrentTheme().accent,
        1.14
      );
      updateHudDom();
    }

    syncDesktopDock();
    spawnNextPiece();
  }

  function triggerGameOver() {
    state.gameOver = true;
    state.active = null;
    state.clearing = null;
    state.keysHeld.left = false;
    state.keysHeld.right = false;
    state.keysHeld.down = false;
    state.horizDir = 0;
    sfxGameOver();
    saveProgressNow();
    syncDesktopDock();
    showGameOverOverlay();
  }

  function resetGame() {
    sfxStopPurr(80);
    state.grid = createEmptyGrid();
    state.lockedCats = [];
    state.active = null;
    state.holdItem = null;
    state.holdUsed = false;
    state.bagQueue = [];
    state.firstBagDealt = false;
    state.recentCatIds = [];

    state.score = 0;
    state.displayScore = 0;
    state.scorePopScale = 1;
    state.lines = 0;
    state.level = 1;
    state.combo = 0;
    state.runMaxCombo = 0;
    state.b2bActive = false;
    state.newBestCelebrated = false;
    state.isNewBestThisRun = false;
    state.piecesLocked = 0;

    state.paused = false;
    state.gameOver = false;
    state.clearing = null;
    state.gravityAccum = 0;
    state.lockTimer = 0;
    state.lockResets = 0;
    state.lowestY = -10;
    state.keysHeld = { left: false, right: false, down: false };
    state.horizDir = 0;
    state.dasTimer = 0;
    state.arrTimer = 0;
    state.softDropTimer = 0;

    state.themeIdx = 0;
    state.themeFlashAlpha = 0;
    state.wellBounceY = 0;
    state.wellBounceVel = 0;
    state.particles = [];
    state.spinArcs = [];
    state.dropTrails = [];
    state.banners = [];
    state.petLockedId = -1;
    state.petPurring = false;
    bgDirty = true;

    hidePauseOverlay();
    hideGameOverOverlay();
    ensureBagQueue(7);
    spawnNextPiece();
    updateHudDom();
    syncDesktopDock();
  }

  // =========================================================================
  // Particle & Floating Banner Spawners
  // =========================================================================

  function getLockedCatCenter(lc) {
    var U = state.cellSize;
    return {
      x: state.boardX + (lc.ox + lc.rotShape.width * 0.5) * U,
      y: state.boardY + (lc.oy - HIDDEN_ROWS + lc.rotShape.height * 0.5) * U + lc.dropOffsetY
    };
  }

  function spawnSpinArcs(x, y, radius, dir) {
    for (var i = 0; i < 2; i++) {
      state.spinArcs.push({
        x: x,
        y: y,
        radius: radius + i * 7,
        startAngle: i * Math.PI + (Math.random() * 0.5 - 0.25),
        span: 0.95 + Math.random() * 0.35,
        dir: dir || 1,
        life: 0,
        maxLife: 0.17
      });
    }
  }

  function spawnHardDropDust(lc) {
    var U = state.cellSize;
    var palette = ['#FFFDF8', '#FFE4EC', '#FFEBB2', '#FFD6E0'];
    var maxGy = -1;
    for (var i = 0; i < lc.cells.length; i++) {
      if (lc.cells[i].gy > maxGy) maxGy = lc.cells[i].gy;
    }
    for (var j = 0; j < lc.cells.length; j++) {
      if (lc.cells[j].gy !== maxGy) continue;
      var bx = state.boardX + (lc.cells[j].gx + 0.5) * U;
      var by = state.boardY + (lc.cells[j].gy - HIDDEN_ROWS + 0.95) * U;
      for (var k = 0; k < 3; k++) {
        var ang = Math.PI + (Math.random() - 0.5) * Math.PI * 0.9;
        var spd = 28 + Math.random() * 68;
        state.particles.push({
          kind: k === 0 ? 'heart' : 'puff',
          x: bx + (Math.random() - 0.5) * U * 0.6,
          y: by,
          vx: Math.cos(ang) * spd,
          vy: -Math.abs(Math.sin(ang) * spd) - 12,
          size: k === 0 ? 5.5 : (4 + Math.random() * 4),
          color: palette[(j + k) % palette.length],
          life: 0,
          maxLife: 0.38 + Math.random() * 0.18
        });
      }
    }
  }

  function spawnSoftLockPuffs(cx, cy) {
    for (var i = 0; i < 5; i++) {
      var a = (i / 5) * TWO_PI + Math.random() * 0.4;
      state.particles.push({
        kind: 'puff',
        x: cx + Math.cos(a) * 10,
        y: cy,
        vx: Math.cos(a) * 26,
        vy: -14 - Math.random() * 18,
        size: 3.5 + Math.random() * 2.5,
        color: '#FFF9EF',
        life: 0,
        maxLife: 0.30
      });
    }
  }

  function spawnPurrHearts(x, y, count) {
    var colors = ['#FF7CA3', '#FFB3C6', '#FFD166', '#E56B7F'];
    for (var i = 0; i < (count || 2); i++) {
      state.particles.push({
        kind: i % 3 === 2 ? 'note' : 'heart',
        x: x + (Math.random() - 0.5) * 24,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 26,
        vy: -36 - Math.random() * 34,
        size: 6 + Math.random() * 3.5,
        color: colors[i % colors.length],
        life: 0,
        maxLife: 0.68 + Math.random() * 0.25
      });
    }
  }

  function spawnBurstParticles(x, y, count, kind) {
    var colors = ['#FFF8DF', '#FFD166', '#FF8FAB', '#B8E0B0', '#C9B3F2', '#FFE5B4'];
    for (var i = 0; i < count; i++) {
      var a = Math.random() * TWO_PI;
      var spd = 34 + Math.random() * 96;
      var k = kind === 'confetti' ? (i % 2 === 0 ? 'sparkle' : 'heart') : kind;
      state.particles.push({
        kind: k,
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 10,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 24,
        size: k === 'sparkle' ? (5 + Math.random() * 5) : (4.5 + Math.random() * 4),
        rot: Math.random() * TWO_PI,
        color: colors[i % colors.length],
        life: 0,
        maxLife: 0.45 + Math.random() * 0.30
      });
    }
  }

  function spawnFloatingBanner(text, x, y, color, scale) {
    state.banners.push({
      text: text,
      x: x,
      y: y,
      color: color || '#E56B7F',
      scale: scale || 1,
      life: 0,
      maxLife: 1.05
    });
  }

  // =========================================================================
  // Responsive Layout Engine (560x540, 780x680, 1100x800, Portrait Mobile)
  // =========================================================================

  function initDustMotes() {
    state.dustMotes = [];
    for (var i = 0; i < 20; i++) {
      state.dustMotes.push({
        x: Math.random() * state.viewW,
        y: Math.random() * state.viewH,
        r: 1.2 + Math.random() * 2.0,
        speed: 7 + Math.random() * 11,
        alpha: 0.24 + Math.random() * 0.40,
        phase: Math.random() * TWO_PI,
        twinkleFreq: 0.25 + Math.random() * 0.45
      });
    }
  }

  function getHoldRect() {
    if (state.isPortrait && state.topShelf) return state.topShelf.holdRect;
    if (state.leftWing) return state.leftWing.holdRect;
    return null;
  }

  function computeLayout() {
    var rect = dom.app.getBoundingClientRect();
    var W = Math.max(320, Math.round(rect.width || global.innerWidth || 780));
    var H = Math.max(320, Math.round(rect.height || global.innerHeight || 680));
    state.viewW = W;
    state.viewH = H;
    state.dpr = Math.min(2, global.devicePixelRatio || 1);

    if (mainCanvas) {
      mainCanvas.width = Math.round(W * state.dpr);
      mainCanvas.height = Math.round(H * state.dpr);
    }

    var isCoarse = false;
    try {
      isCoarse = Boolean(global.matchMedia && global.matchMedia('(pointer: coarse)').matches);
    } catch (_e) {}

    state.isPortrait = W < 500 || (W / H < 0.84);
    state.showTouchPad = state.isPortrait || isCoarse;
    if (dom.app) {
      dom.app.classList.toggle('has-touch-pad', state.showTouchPad);
    }

    var compact = W < 640 || H < 560;
    var topSafe = compact ? 48 : 54;
    var bottomSafe = state.showTouchPad ? 62 : (compact ? 12 : 16);

    if (!state.isPortrait) {
      state.topShelf = null;
      var availH = Math.max(240, H - topSafe - bottomSafe);
      var outerPad = compact ? 10 : 18;
      var wingGap = compact ? 10 : 16;
      var minWingW = W < 620 ? 122 : (W < 740 ? 142 : 168);

      var maxUH = Math.floor((availH - 26) / VISIBLE_ROWS);
      var maxUW = Math.floor((W - outerPad * 2 - wingGap * 2 - minWingW * 2 - 26) / COLS);
      var U = clamp(Math.min(maxUH, maxUW), 17, 35);

      var rugPad = clamp(Math.round(U * 0.44), 9, 15);
      state.cellSize = U;
      state.boardW = COLS * U;
      state.boardH = VISIBLE_ROWS * U;

      var rugW = state.boardW + rugPad * 2;
      var rugH = state.boardH + rugPad * 2;
      var rugX = Math.round((W - rugW) * 0.5);
      var rugY = Math.round(topSafe + Math.max(2, (availH - rugH) * 0.5));

      state.rugRect = {
        x: rugX,
        y: rugY,
        w: rugW,
        h: rugH,
        r: clamp(Math.round(U * 0.72), 16, 24)
      };
      state.boardX = rugX + rugPad;
      state.boardY = rugY + rugPad;

      // Side Wing Cards flanking the plush chevron rug cleanly!
      var sideSpace = rugX - outerPad - wingGap;
      var wingW = clamp(Math.floor(sideSpace), minWingW, 214);
      var leftX = rugX - wingGap - wingW;
      var rightX = rugX + rugW + wingGap;
      var gapY = compact ? 8 : 11;

      var holdH = Math.round(clamp(rugH * 0.245, 98, 146));
      var statsH = Math.round(clamp(rugH * 0.445, 184, 260));
      var catH = Math.max(78, rugH - holdH - statsH - gapY * 2);

      state.leftWing = {
        x: leftX,
        y: rugY,
        w: wingW,
        h: rugH,
        holdRect: { x: leftX, y: rugY, w: wingW, h: holdH },
        statsRect: { x: leftX, y: rugY + holdH + gapY, w: wingW, h: statsH },
        catRect: { x: leftX, y: rugY + holdH + statsH + gapY * 2, w: wingW, h: catH }
      };

      var nextH = Math.round(clamp(rugH * 0.675, 272, 412));
      var ctrlH = Math.max(118, rugH - nextH - gapY);

      state.rightWing = {
        x: rightX,
        y: rugY,
        w: wingW,
        h: rugH,
        nextRect: { x: rightX, y: rugY, w: wingW, h: nextH },
        ctrlRect: { x: rightX, y: rugY + nextH + gapY, w: wingW, h: ctrlH }
      };
    } else {
      // Portrait / narrow mobile layout: compact top shelf + full centered well + bottom touch pad
      state.leftWing = null;
      state.rightWing = null;
      var shelfY = topSafe + 2;
      var shelfH = 74;
      var padX = 10;
      var shelfW = W - padX * 2;
      var holdW = Math.round(clamp(shelfW * 0.23, 72, 94));
      var nextW = Math.round(clamp(shelfW * 0.31, 100, 130));
      var midW = Math.max(96, shelfW - holdW - nextW - 12);

      state.topShelf = {
        holdRect: { x: padX, y: shelfY, w: holdW, h: shelfH },
        statsRect: { x: padX + holdW + 6, y: shelfY, w: midW, h: shelfH },
        nextRect: { x: padX + holdW + midW + 12, y: shelfY, w: nextW, h: shelfH }
      };

      var wellTop = shelfY + shelfH + 8;
      var availPH = Math.max(200, H - wellTop - bottomSafe);
      var pU = clamp(Math.floor(Math.min((availPH - 20) / VISIBLE_ROWS, (W - 32) / COLS)), 13, 30);
      var pRugPad = clamp(Math.round(pU * 0.42), 7, 12);

      state.cellSize = pU;
      state.boardW = COLS * pU;
      state.boardH = VISIBLE_ROWS * pU;
      var pRugW = state.boardW + pRugPad * 2;
      var pRugH = state.boardH + pRugPad * 2;
      var pRugX = Math.round((W - pRugW) * 0.5);
      var pRugY = Math.round(wellTop + Math.max(0, (availPH - pRugH) * 0.5));

      state.rugRect = {
        x: pRugX,
        y: pRugY,
        w: pRugW,
        h: pRugH,
        r: clamp(Math.round(pU * 0.65), 14, 20)
      };
      state.boardX = pRugX + pRugPad;
      state.boardY = pRugY + pRugPad;
    }

    // Re-sync active piece visual coordinates cleanly on resize
    if (state.active) {
      var c = getPieceWorldCenter(state.active.px, state.active.py, state.active.shapeKey, state.active.rot);
      state.active.visX = c.x;
      state.active.visY = c.y;
    }

    bgDirty = true;
  }

  // =========================================================================
  // Sunlit Cozy Bedroom Static Backdrop Renderer (Cached on bgCanvas)
  // =========================================================================

  function rebuildStaticBackdrop() {
    bgDirty = false;
    var W = state.viewW;
    var H = state.viewH;
    var dpr = state.dpr;
    bgCanvas.width = Math.round(W * dpr);
    bgCanvas.height = Math.round(H * dpr);

    var ctx = bgCtx;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    drawHardwoodFloor(ctx, W, H);
    drawBedroomCornerProps(ctx, W, H);

    ctx.restore();
  }

  function drawHardwoodFloor(ctx, W, H) {
    var plankPalette = ['#F3AF64', '#E69B56', '#D6854D', '#CE8148', '#E9A25B', '#DA8D51'];
    var basePlankW = clamp(Math.round(W / 16), 42, 66);

    var floorGrad = ctx.createLinearGradient(W, 0, 0, H);
    floorGrad.addColorStop(0, '#F3AF64');
    floorGrad.addColorStop(0.55, '#DC8D51');
    floorGrad.addColorStop(1, '#C97B44');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 0, W, H);

    var x = 0;
    var col = 0;
    while (x < W) {
      var pw = basePlankW + ((col * 17) % 11) - 5;
      var colHex = plankPalette[(col * 5 + 1) % plankPalette.length];

      ctx.save();
      ctx.globalAlpha = 0.56;
      ctx.fillStyle = colHex;
      ctx.fillRect(x, 0, pw, H);

      ctx.globalAlpha = 0.11;
      ctx.strokeStyle = '#8C481E';
      ctx.lineWidth = 1.2;
      for (var g = 0; g < 3; g++) {
        var gx = x + pw * (0.2 + g * 0.28) + ((col + g) % 3 - 1) * 2;
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.bezierCurveTo(
          gx + ((col % 2 === 0 ? 1 : -1) * 4), H * 0.33,
          gx - ((col % 2 === 0 ? 1 : -1) * 3), H * 0.66,
          gx + 1, H
        );
        ctx.stroke();
      }

      var jointY = ((col * 137 + 85) % Math.max(180, Math.round(H * 0.85))) + 20;
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = '#A85E2E';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, jointY);
      ctx.lineTo(x + pw, jointY);
      ctx.stroke();

      ctx.globalAlpha = 0.44;
      ctx.strokeStyle = '#B36734';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, H);
      ctx.stroke();

      ctx.globalAlpha = 0.16;
      ctx.strokeStyle = '#FFF0CC';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 2, 0);
      ctx.lineTo(x + 2, H);
      ctx.stroke();

      ctx.restore();
      x += pw;
      col++;
    }

    var vig = ctx.createRadialGradient(W * 0.55, H * 0.44, Math.min(W, H) * 0.26, W * 0.5, H * 0.5, Math.max(W, H) * 0.78);
    vig.addColorStop(0, 'rgba(255, 244, 194, 0.06)');
    vig.addColorStop(1, 'rgba(104, 48, 22, 0.22)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }

  function drawBedroomCornerProps(ctx, W, H) {
    var scale = clamp(Math.min(W / 860, H / 660), 0.58, 1.16);

    // --- TOP-LEFT: Periwinkle Bed Duvet + Folded Sheet + Pillow ---
    ctx.save();
    ctx.translate(-12 * scale, -14 * scale);
    ctx.scale(scale, scale);

    ctx.fillStyle = 'rgba(92, 42, 26, 0.22)';
    drawRoundedRectPath(ctx, -18, -14, 162, 108, 26);
    ctx.fill();

    var duvetGrad = ctx.createLinearGradient(0, 0, 140, 92);
    duvetGrad.addColorStop(0, '#969ED0');
    duvetGrad.addColorStop(0.55, '#7E86B8');
    duvetGrad.addColorStop(1, '#6870A2');
    drawRoundedRectPath(ctx, -20, -18, 156, 102, 24);
    ctx.fillStyle = duvetGrad;
    ctx.fill();
    ctx.strokeStyle = '#4A2B1C';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255, 252, 255, 0.22)';
    ctx.lineWidth = 1.4;
    for (var q = -40; q < 175; q += 26) {
      ctx.beginPath();
      ctx.moveTo(q, 0);
      ctx.lineTo(q + 88, 88);
      ctx.moveTo(q + 88, 0);
      ctx.lineTo(q, 88);
      ctx.stroke();
    }
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(-10, 24);
    ctx.quadraticCurveTo(60, 32, 134, 15);
    ctx.lineTo(138, -16);
    ctx.lineTo(-10, -16);
    ctx.closePath();
    ctx.fillStyle = '#FDF8F0';
    ctx.fill();
    ctx.strokeStyle = '#4A2B1C';
    ctx.lineWidth = 2;
    ctx.stroke();

    drawRoundedRectPath(ctx, -16, -24, 92, 54, 20);
    ctx.fillStyle = '#FFFDF9';
    ctx.fill();
    ctx.strokeStyle = '#4A2B1C';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // --- TOP-RIGHT: Rust-Orange Fringed Runner + Terracotta Succulent Pot ---
    ctx.save();
    ctx.translate(W - 42 * scale, 36 * scale);
    ctx.scale(scale, scale);

    ctx.fillStyle = 'rgba(92, 42, 26, 0.22)';
    ctx.beginPath();
    ctx.ellipse(-4, 6, 26, 24, 0, 0, TWO_PI);
    ctx.fill();

    ctx.fillStyle = '#C86341';
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, TWO_PI);
    ctx.fill();
    ctx.strokeStyle = '#4A2B1C';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#5D3A28';
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, TWO_PI);
    ctx.fill();

    for (var ring = 0; ring < 2; ring++) {
      var petals = ring === 0 ? 8 : 6;
      var len = ring === 0 ? 18 : 11;
      var col = ring === 0 ? '#4B964E' : '#73BF6C';
      for (var p = 0; p < petals; p++) {
        var ang = (p / petals) * TWO_PI + ring * 0.4;
        ctx.save();
        ctx.rotate(ang);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(len * 0.55, 0, len * 0.55, len * 0.34, 0, 0, TWO_PI);
        ctx.fill();
        ctx.strokeStyle = '#335E34';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();

    // --- BOTTOM-LEFT: Forest-Green Armchair + Golden Pillow + Honey-Wood Ukulele ---
    ctx.save();
    ctx.translate(0, H);
    ctx.scale(scale, scale);

    ctx.fillStyle = 'rgba(92, 42, 26, 0.24)';
    drawRoundedRectPath(ctx, -18, -90, 118, 110, 28);
    ctx.fill();

    var chairGrad = ctx.createLinearGradient(0, -88, 92, 10);
    chairGrad.addColorStop(0, '#508C6A');
    chairGrad.addColorStop(1, '#36654B');
    drawRoundedRectPath(ctx, -20, -94, 114, 114, 28);
    ctx.fillStyle = chairGrad;
    ctx.fill();
    ctx.strokeStyle = '#4A2B1C';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.save();
    ctx.translate(22, -44);
    ctx.rotate(-0.26);
    drawRoundedRectPath(ctx, -30, -24, 60, 48, 15);
    ctx.fillStyle = '#EBB34C';
    ctx.fill();
    ctx.strokeStyle = '#4A2B1C';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Honey-wood Ukulele resting diagonally
    ctx.save();
    ctx.translate(104, -32);
    ctx.rotate(-0.56);

    ctx.fillStyle = 'rgba(92, 42, 26, 0.22)';
    ctx.beginPath();
    ctx.ellipse(-4, 6, 28, 20, 0, 0, TWO_PI);
    ctx.ellipse(20, 6, 18, 15, 0, 0, TWO_PI);
    ctx.fill();

    drawRoundedRectPath(ctx, 24, -5, 50, 10, 4);
    ctx.fillStyle = '#7C4525';
    ctx.fill();
    ctx.strokeStyle = '#4A2B1C';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    drawRoundedRectPath(ctx, 70, -7.5, 17, 15, 4);
    ctx.fillStyle = '#B86A31';
    ctx.fill();
    ctx.stroke();

    var ukeGrad = ctx.createLinearGradient(-26, -20, 32, 20);
    ukeGrad.addColorStop(0, '#E39F5A');
    ukeGrad.addColorStop(0.55, '#C87A3B');
    ukeGrad.addColorStop(1, '#A65F2A');
    ctx.fillStyle = ukeGrad;
    ctx.beginPath();
    ctx.ellipse(-8, 0, 26, 20, 0, 0, TWO_PI);
    ctx.ellipse(15, 0, 18, 15, 0, 0, TWO_PI);
    ctx.fill();
    ctx.strokeStyle = '#4A2B1C';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(-8, 0, 22, 0.45, TWO_PI - 0.45);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(15, 0, 15.5, -Math.PI + 0.55, Math.PI - 0.55);
    ctx.stroke();

    ctx.fillStyle = '#3B2114';
    ctx.beginPath();
    ctx.arc(10, 0, 7, 0, TWO_PI);
    ctx.fill();
    ctx.strokeStyle = '#F6DFBA';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(10, 0, 9, 0, TWO_PI);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 246, 226, 0.72)';
    ctx.lineWidth = 0.8;
    for (var st = -3.2; st <= 3.3; st += 2.15) {
      ctx.beginPath();
      ctx.moveTo(-14, st);
      ctx.lineTo(72, st * 0.75);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();

    // --- BOTTOM-RIGHT: Terracotta Woven Pot Base (Monstera leaves animate above!) ---
    ctx.save();
    ctx.translate(W - 34 * scale, H - 32 * scale);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(92, 42, 26, 0.22)';
    ctx.beginPath();
    ctx.ellipse(-5, 6, 28, 24, 0, 0, TWO_PI);
    ctx.fill();

    ctx.fillStyle = '#D89B6A';
    ctx.beginPath();
    ctx.arc(0, 0, 25, 0, TWO_PI);
    ctx.fill();
    ctx.strokeStyle = '#4A2B1C';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#5B3A29';
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, TWO_PI);
    ctx.fill();
    ctx.restore();
  }

  function drawAnimatedMonstera(ctx) {
    var W = state.viewW;
    var H = state.viewH;
    var scale = clamp(Math.min(W / 860, H / 660), 0.56, 1.10);
    var sway = Math.sin(state.plantPhase) * 0.045;

    ctx.save();
    ctx.translate(W - 34 * scale, H - 32 * scale);
    ctx.scale(scale, scale);

    var leaves = [
      { ang: -2.42, len: 54, wid: 21, col: '#3E8E41', hi: '#52A452', lag: 0.0 },
      { ang: -1.86, len: 59, wid: 22, col: '#489A4B', hi: '#62B256', lag: 0.6 },
      { ang: -1.26, len: 48, wid: 19, col: '#3A863D', hi: '#54A655', lag: 1.3 },
      { ang: -2.92, len: 45, wid: 18, col: '#4E9F50', hi: '#6ABE60', lag: 2.0 }
    ];

    for (var i = 0; i < leaves.length; i++) {
      var lf = leaves[i];
      var a = lf.ang + Math.sin(state.plantPhase + lf.lag) * 0.045 + sway;

      ctx.save();
      ctx.rotate(a);

      ctx.fillStyle = 'rgba(92, 42, 26, 0.16)';
      ctx.beginPath();
      ctx.ellipse(lf.len * 0.56 - 4, 6, lf.len * 0.48, lf.wid * 0.52, 0, 0, TWO_PI);
      ctx.fill();

      ctx.strokeStyle = '#336D35';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(lf.len * 0.35, 0);
      ctx.stroke();

      var leafGrad = ctx.createLinearGradient(lf.len * 0.18, -lf.wid * 0.5, lf.len, lf.wid * 0.5);
      leafGrad.addColorStop(0, lf.hi);
      leafGrad.addColorStop(1, lf.col);
      ctx.fillStyle = leafGrad;
      ctx.beginPath();
      ctx.moveTo(lf.len * 0.22, 0);
      ctx.bezierCurveTo(lf.len * 0.35, -lf.wid * 0.72, lf.len * 0.85, -lf.wid * 0.62, lf.len, 0);
      ctx.bezierCurveTo(lf.len * 0.85, lf.wid * 0.62, lf.len * 0.35, lf.wid * 0.72, lf.len * 0.22, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#2B5B2D';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(218, 245, 198, 0.52)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(lf.len * 0.26, 0);
      ctx.lineTo(lf.len * 0.88, 0);
      ctx.moveTo(lf.len * 0.48, 0);
      ctx.lineTo(lf.len * 0.62, -lf.wid * 0.32);
      ctx.moveTo(lf.len * 0.52, 0);
      ctx.lineTo(lf.len * 0.66, lf.wid * 0.32);
      ctx.stroke();

      ctx.restore();
    }
    ctx.restore();
  }

  // =========================================================================
  // Plush Stitched Woven Chevron Rug Tetris Well Renderer
  // =========================================================================

  function getHighestOccupiedRow() {
    for (var y = 0; y < TOTAL_ROWS; y++) {
      for (var x = 0; x < COLS; x++) {
        if (state.grid[y] && state.grid[y][x] !== null) return y;
      }
    }
    return TOTAL_ROWS;
  }

  function drawTetrisWellRug(ctx) {
    var r = state.rugRect;
    var pal = getCurrentTheme();
    var U = state.cellSize;

    ctx.save();

    // Warm cocoa-brown plush rug drop shadow
    ctx.save();
    ctx.shadowColor = 'rgba(92, 42, 26, 0.28)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetX = -5;
    ctx.shadowOffsetY = 9;
    drawRoundedRectPath(ctx, r.x, r.y, r.w, r.h, r.r);
    ctx.fillStyle = pal.base;
    ctx.fill();
    ctx.restore();

    // Soft woven wool side fringes on left & right edges
    var fringeStep = Math.max(9, Math.round(U * 0.42));
    var fringeLen = clamp(U * 0.24, 4.5, 7);
    ctx.save();
    ctx.globalAlpha = 0.78;
    ctx.strokeStyle = pal.fringe;
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    for (var fy = r.y + r.r * 0.8; fy <= r.y + r.h - r.r * 0.8; fy += fringeStep) {
      ctx.beginPath();
      ctx.moveTo(r.x - 1, fy);
      ctx.lineTo(r.x - fringeLen, fy + 0.5);
      ctx.moveTo(r.x + r.w + 1, fy);
      ctx.lineTo(r.x + r.w + fringeLen, fy + 0.5);
      ctx.stroke();
    }
    ctx.restore();

    // Clip to rounded plush rug mat
    ctx.save();
    drawRoundedRectPath(ctx, r.x, r.y, r.w, r.h, r.r);
    ctx.clip();

    // Subtle sunlit-to-shaded plush pastel base gradient
    var rugGrad = ctx.createLinearGradient(r.x + r.w, r.y, r.x, r.y + r.h);
    rugGrad.addColorStop(0, pal.base);
    rugGrad.addColorStop(0.62, pal.base);
    rugGrad.addColorStop(1, pal.baseShade);
    ctx.fillStyle = rugGrad;
    ctx.fillRect(r.x, r.y, r.w, r.h);

    // Broad calm chevron weave bands across the well mat
    var bandSpacing = Math.max(54, r.w / 3.8);
    var bandWidth = Math.max(16, bandSpacing * 0.36);
    var zigAmp = Math.max(11, bandSpacing * 0.16);
    var zigPeriod = Math.max(56, r.h / 5.2);

    ctx.strokeStyle = pal.chevron;
    ctx.lineWidth = bandWidth;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.40;
    for (var bx = r.x - bandSpacing * 0.4; bx <= r.x + r.w + bandSpacing; bx += bandSpacing) {
      ctx.beginPath();
      var step = 0;
      for (var y = r.y - zigPeriod; y <= r.y + r.h + zigPeriod; y += zigPeriod * 0.5) {
        var xOff = step % 2 === 0 ? -zigAmp : zigAmp;
        if (step === 0) ctx.moveTo(bx + xOff, y);
        else ctx.lineTo(bx + xOff, y);
        step++;
      }
      ctx.stroke();
    }

    // Ultra-subtle tactile yarn micro-grain
    ctx.globalAlpha = 0.04;
    ctx.strokeStyle = '#7A3E2A';
    ctx.lineWidth = 1;
    for (var ty = r.y + 5; ty < r.y + r.h; ty += 6) {
      ctx.beginPath();
      ctx.moveTo(r.x, ty);
      ctx.lineTo(r.x + r.w, ty);
      ctx.stroke();
    }

    // Level-up golden theme shift shimmer
    if (state.themeFlashAlpha > 0.005) {
      ctx.globalAlpha = state.themeFlashAlpha;
      ctx.fillStyle = '#FFF7D6';
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }

    // Soft danger warning pulse near top 4 rows when stack climbs high
    var topOcc = getHighestOccupiedRow();
    if (topOcc <= HIDDEN_ROWS + 4 && !state.gameOver) {
      var dangerGlow = (0.10 + 0.10 * Math.sin(state.dangerPhase)) * clamp((HIDDEN_ROWS + 5 - topOcc) / 4, 0.25, 1);
      var dGrad = ctx.createLinearGradient(0, state.boardY, 0, state.boardY + U * 4.5);
      dGrad.addColorStop(0, 'rgba(232, 68, 92, ' + dangerGlow.toFixed(3) + ')');
      dGrad.addColorStop(1, 'rgba(232, 68, 92, 0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = dGrad;
      ctx.fillRect(state.boardX - 4, state.boardY - 4, state.boardW + 8, U * 4.5);
    }

    // Inner stitched piping seam
    ctx.globalAlpha = 1;
    var inset = 6;
    drawRoundedRectPath(ctx, r.x + inset, r.y + inset, r.w - inset * 2, r.h - inset * 2, Math.max(8, r.r - 5));
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.30)';
    ctx.lineWidth = 1.3;
    ctx.setLineDash([4, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Recessed 10x20 grid well backdrop
    drawRoundedRectPath(ctx, state.boardX - 3, state.boardY - 3, state.boardW + 6, state.boardH + 6, clamp(U * 0.32, 6, 11));
    ctx.fillStyle = pal.slotWell;
    ctx.fill();

    // Subtle rounded-white 10x20 grid cells
    var gap = Math.max(1.8, U * 0.075);
    var slotR = Math.max(3.5, U * 0.16);
    var cellW = U - gap;
    ctx.lineWidth = Math.max(1.0, U * 0.036);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.13)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.56)';
    for (var gy = 0; gy < VISIBLE_ROWS; gy++) {
      for (var gx = 0; gx < COLS; gx++) {
        var cx = state.boardX + gx * U + gap * 0.5;
        var cy = state.boardY + gy * U + gap * 0.5;
        drawRoundedRectPath(ctx, cx, cy, cellW, cellW, slotR);
        ctx.fill();
        ctx.stroke();
      }
    }

    ctx.restore(); // end rug clip

    // Outer stitched piping rim
    drawRoundedRectPath(ctx, r.x, r.y, r.w, r.h, r.r);
    ctx.strokeStyle = pal.piping;
    ctx.lineWidth = 3.0;
    ctx.stroke();

    ctx.restore();
  }

  // =========================================================================
  // Frosted Cream Side Wing Cards (HOLD, STATS, ACTIVE CAT, NEXT 3, CONTROLS)
  // =========================================================================

  function drawCreamCard(ctx, rect, opts) {
    var o = opts || {};
    var rad = o.radius || 18;
    ctx.save();
    ctx.shadowColor = 'rgba(92, 42, 26, 0.18)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetX = -2;
    ctx.shadowOffsetY = 5;
    drawRoundedRectPath(ctx, rect.x, rect.y, rect.w, rect.h, rad);
    ctx.fillStyle = o.bg || 'rgba(255, 250, 242, 0.90)';
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawRoundedRectPath(ctx, rect.x, rect.y, rect.w, rect.h, rad);
    ctx.strokeStyle = o.border || 'rgba(184, 126, 82, 0.34)';
    ctx.lineWidth = o.borderWidth || 1.8;
    ctx.stroke();

    // Subtle cozy inner stitch highlight
    drawRoundedRectPath(ctx, rect.x + 3.5, rect.y + 3.5, rect.w - 7, rect.h - 7, Math.max(8, rad - 3.5));
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  function drawMiniCatPreview(ctx, item, cx, cy, boxW, boxH, opts) {
    if (!item) return;
    var o = opts || {};
    var raw = getSrsRawCells(item.shapeKey, 0);
    var rotShape = buildCatShape(raw);
    var cat = getCatByIndex(item.catIndex);
    var cell = Math.min(boxW / (rotShape.width + 0.85), boxH / (rotShape.height + 0.85));
    cell = clamp(cell, 11, o.maxCell || 28);

    ctx.save();
    if (o.dimmed) ctx.globalAlpha = 0.44;
    ctx.translate(cx, cy);
    drawPolyCat(ctx, {
      cat: cat,
      rotShape: rotShape,
      cellSize: cell,
      prop: item.prop || 'none',
      outlineAlpha: o.outlineAlpha || 0,
      conflictAlpha: 0,
      conflictScroll: 0,
      grabT: 0.5,
      bendX: 0,
      bendY: 0,
      breathPhase: state.previewBreathPhase + (o.phaseOffset || 0),
      blinkAmt: o.blinkAmt || 0,
      earTwitch: 0,
      gazeX: 0,
      gazeY: 0.1,
      meowOpen: 0,
      purrAmt: o.purrAmt || 0,
      shadowLift: 0.14,
      time: state.simTime
    });
    ctx.restore();
  }

  function drawTruncatedText(ctx, text, x, y, maxW, align) {
    var str = String(text || '');
    ctx.textAlign = align || 'left';
    if (ctx.measureText(str).width <= maxW) {
      ctx.fillText(str, x, y);
      return;
    }
    var ell = '…';
    var lo = 0;
    var hi = str.length;
    while (lo < hi) {
      var mid = (lo + hi + 1) >> 1;
      if (ctx.measureText(str.slice(0, mid) + ell).width <= maxW) lo = mid;
      else hi = mid - 1;
    }
    ctx.fillText(str.slice(0, lo) + ell, x, y);
  }

  function drawSideWings(ctx) {
    var pal = getCurrentTheme();

    if (state.isPortrait && state.topShelf) {
      drawPortraitTopShelf(ctx, pal);
      return;
    }

    if (!state.leftWing || !state.rightWing) return;
    var lw = state.leftWing;
    var rw = state.rightWing;
    var compact = lw.w < 152;
    var fontStack = '"SF Pro Rounded", "PingFang SC", "Microsoft YaHei UI", system-ui, sans-serif';

    // -----------------------------------------------------------------------
    // LEFT WING 1: HOLD 猫窝 Cushion Card
    // -----------------------------------------------------------------------
    var hr = lw.holdRect;
    drawCreamCard(ctx, hr, {
      border: state.hoveredHold ? pal.accent : 'rgba(184, 126, 82, 0.34)',
      borderWidth: state.hoveredHold ? 2.4 : 1.8
    });

    ctx.save();
    // Header pill label
    ctx.font = '800 ' + (compact ? 10.5 : 11.5) + 'px ' + fontStack;
    ctx.fillStyle = '#8C5E44';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(t('holdTitle'), hr.x + hr.w * 0.5, hr.y + 9);

    // Warm plush inner cat-cushion bed
    var cushX = hr.x + 11;
    var cushY = hr.y + (compact ? 25 : 28);
    var cushW = hr.w - 22;
    var cushH = hr.h - (compact ? 42 : 48);
    drawRoundedRectPath(ctx, cushX, cushY, cushW, cushH, 14);
    ctx.fillStyle = state.holdUsed ? 'rgba(222, 206, 190, 0.56)' : pal.softTint;
    ctx.fill();
    ctx.strokeStyle = state.holdUsed ? 'rgba(164, 134, 110, 0.35)' : pal.piping;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    if (state.holdItem) {
      drawMiniCatPreview(ctx, state.holdItem, cushX + cushW * 0.5, cushY + cushH * 0.52, cushW - 14, cushH - 12, {
        dimmed: state.holdUsed,
        outlineAlpha: state.hoveredHold && !state.holdUsed ? 0.85 : 0,
        phaseOffset: 0.8,
        blinkAmt: state.previewBlinkAmt,
        maxCell: compact ? 20 : 25
      });
      var hMeta = extractCatMeta(getCatByIndex(state.holdItem.catIndex), state.holdItem.catIndex);
      ctx.font = '700 ' + (compact ? 10 : 10.5) + 'px ' + fontStack;
      ctx.fillStyle = state.holdUsed ? '#9E755C' : '#6A4430';
      ctx.textBaseline = 'bottom';
      drawTruncatedText(ctx, isZh() ? hMeta.nameZh : hMeta.nameEn, hr.x + hr.w * 0.5, hr.y + hr.h - 6, hr.w - 16, 'center');
    } else {
      ctx.font = '700 ' + (compact ? 10 : 11) + 'px ' + fontStack;
      ctx.fillStyle = '#A47D64';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🐾', cushX + cushW * 0.5, cushY + cushH * 0.44);
      ctx.font = '700 ' + (compact ? 9.5 : 10.5) + 'px ' + fontStack;
      ctx.fillText(t('holdEmpty'), cushX + cushW * 0.5, cushY + cushH * 0.76);
    }
    ctx.restore();

    // -----------------------------------------------------------------------
    // LEFT WING 2: Stats Pill Stack (SCORE roll-up, BEST, LINES, LV, COMBO!)
    // -----------------------------------------------------------------------
    var sr = lw.statsRect;
    drawCreamCard(ctx, sr, {});
    ctx.save();
    var pad = compact ? 10 : 13;
    var innerW = sr.w - pad * 2;
    var curY = sr.y + (compact ? 10 : 13);

    // SCORE pill block
    var scoreBoxH = compact ? 44 : 52;
    drawRoundedRectPath(ctx, sr.x + pad, curY, innerW, scoreBoxH, 13);
    ctx.fillStyle = pal.softTint;
    ctx.fill();
    ctx.strokeStyle = 'rgba(229, 107, 127, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.font = '800 ' + (compact ? 9.5 : 10.5) + 'px ' + fontStack;
    ctx.fillStyle = '#8F5E45';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(t('scoreLabel'), sr.x + sr.w * 0.5, curY + 5);

    ctx.save();
    ctx.translate(sr.x + sr.w * 0.5, curY + scoreBoxH - (compact ? 14 : 17));
    ctx.scale(state.scorePopScale, state.scorePopScale);
    ctx.font = '900 ' + (compact ? 18 : 22) + 'px ' + fontStack;
    ctx.fillStyle = pal.accent;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(Math.round(state.displayScore).toLocaleString(), 0, 0);
    ctx.restore();

    curY += scoreBoxH + (compact ? 7 : 9);

    // BEST row pill
    var bestH = compact ? 28 : 32;
    drawRoundedRectPath(ctx, sr.x + pad, curY, innerW, bestH, 11);
    ctx.fillStyle = 'rgba(255, 245, 218, 0.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(233, 163, 38, 0.34)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.font = '800 ' + (compact ? 9.5 : 10.5) + 'px ' + fontStack;
    ctx.fillStyle = '#9D6514';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('★ ' + (isZh() ? '最高' : 'BEST'), sr.x + pad + 8, curY + bestH * 0.5);

    ctx.font = '900 ' + (compact ? 12 : 13.5) + 'px ' + fontStack;
    ctx.fillStyle = '#7A4A08';
    ctx.textAlign = 'right';
    ctx.fillText(state.progress.bestScore.toLocaleString(), sr.x + sr.w - pad - 8, curY + bestH * 0.5);

    curY += bestH + (compact ? 7 : 9);

    // LINES & LV twin mini-pills
    var halfW = (innerW - 7) * 0.5;
    var miniH = compact ? 42 : 48;

    drawRoundedRectPath(ctx, sr.x + pad, curY, halfW, miniH, 12);
    ctx.fillStyle = 'rgba(246, 234, 219, 0.72)';
    ctx.fill();
    ctx.font = '800 ' + (compact ? 9 : 10) + 'px ' + fontStack;
    ctx.fillStyle = '#8F634B';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(isZh() ? '消行' : 'LINES', sr.x + pad + halfW * 0.5, curY + 6);
    ctx.font = '900 ' + (compact ? 15 : 17) + 'px ' + fontStack;
    ctx.fillStyle = '#4A2B1C';
    ctx.textBaseline = 'bottom';
    ctx.fillText(String(state.lines), sr.x + pad + halfW * 0.5, curY + miniH - 6);

    var lvX = sr.x + pad + halfW + 7;
    drawRoundedRectPath(ctx, lvX, curY, halfW, miniH, 12);
    ctx.fillStyle = 'rgba(246, 234, 219, 0.72)';
    ctx.fill();
    ctx.font = '800 ' + (compact ? 9 : 10) + 'px ' + fontStack;
    ctx.fillStyle = '#8F634B';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(isZh() ? '等级' : 'LEVEL', lvX + halfW * 0.5, curY + 6);
    ctx.font = '900 ' + (compact ? 15 : 17) + 'px ' + fontStack;
    ctx.fillStyle = pal.accent;
    ctx.textBaseline = 'bottom';
    ctx.fillText('Lv.' + state.level, lvX + halfW * 0.5, curY + miniH - 6);

    curY += miniH + (compact ? 8 : 10);

    // Level Progress Bar (every 10 lines shifts cozy rug theme!)
    var barH = 7;
    var prog = (state.lines % 10) / 10;
    drawRoundedRectPath(ctx, sr.x + pad, curY, innerW, barH, 4);
    ctx.fillStyle = 'rgba(180, 120, 74, 0.16)';
    ctx.fill();
    if (prog > 0) {
      drawRoundedRectPath(ctx, sr.x + pad, curY, Math.max(barH, innerW * prog), barH, 4);
      ctx.fillStyle = pal.accent;
      ctx.fill();
    }

    // Live COMBO badge (when combo >= 2) or B2B badge or subtle theme line progress text
    var footerY = sr.y + sr.h - (compact ? 13 : 16);
    if (state.combo >= 2) {
      var badgeH = compact ? 22 : 25;
      var badgeY = footerY - badgeH * 0.5;
      drawRoundedRectPath(ctx, sr.x + pad, badgeY, innerW, badgeH, 999);
      ctx.fillStyle = '#FF7B54';
      ctx.fill();
      ctx.font = '900 ' + (compact ? 10.5 : 11.5) + 'px ' + fontStack;
      ctx.fillStyle = '#FFFDF9';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t('comboBadge', { n: state.combo }), sr.x + sr.w * 0.5, badgeY + badgeH * 0.5 + 0.5);
    } else if (state.b2bActive) {
      var bH = compact ? 22 : 24;
      var bY = footerY - bH * 0.5;
      drawRoundedRectPath(ctx, sr.x + pad, bY, innerW, bH, 999);
      ctx.fillStyle = '#E9A326';
      ctx.fill();
      ctx.font = '900 ' + (compact ? 10 : 11) + 'px ' + fontStack;
      ctx.fillStyle = '#FFFDF9';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t('b2bBadge'), sr.x + sr.w * 0.5, bY + bH * 0.5 + 0.5);
    } else {
      ctx.font = '700 ' + (compact ? 9.5 : 10.5) + 'px ' + fontStack;
      ctx.fillStyle = '#9E755C';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      var rem = 10 - (state.lines % 10);
      var msg = isZh() ? ('再消 ' + rem + ' 行换猫毯') : (rem + ' lines to next rug');
      ctx.fillText(msg, sr.x + sr.w * 0.5, footerY);
    }
    ctx.restore();

    // -----------------------------------------------------------------------
    // LEFT WING 3: Active Cat Collector Profile Card (with live medallion!)
    // -----------------------------------------------------------------------
    var cr = lw.catRect;
    drawCreamCard(ctx, cr, {});
    var featuredCat = null;
    var featuredIdx = 0;
    var featuredBadge = t('fallingNow');
    var featuredShapeKey = '';
    var featuredPurr = 0;

    if (state.petPurring && state.petLockedId >= 0) {
      var petLc = findLockedCatById(state.petLockedId);
      if (petLc) {
        featuredCat = petLc.cat;
        featuredIdx = petLc.catIndex;
        featuredBadge = t('pettingNow');
        featuredPurr = 0.92;
      }
    } else if (state.hoveredLockedId >= 0 && (state.paused || state.gameOver || !state.active)) {
      var hovLc = findLockedCatById(state.hoveredLockedId);
      if (hovLc) {
        featuredCat = hovLc.cat;
        featuredIdx = hovLc.catIndex;
        featuredBadge = t('hoverCatNow');
      }
    }
    if (!featuredCat && state.active) {
      featuredCat = state.active.cat;
      featuredIdx = state.active.catIndex;
      featuredShapeKey = state.active.shapeKey;
    } else if (!featuredCat && state.clearing && state.lockedCats.length > 0) {
      var celLc = state.lockedCats[state.lockedCats.length - 1];
      featuredCat = celLc.cat;
      featuredIdx = celLc.catIndex;
      featuredBadge = t('clearingNow');
      featuredPurr = 0.96;
    } else if (!featuredCat && state.bagQueue.length > 0) {
      featuredCat = getCatByIndex(state.bagQueue[0].catIndex);
      featuredIdx = state.bagQueue[0].catIndex;
      featuredShapeKey = state.bagQueue[0].shapeKey;
    }

    if (featuredCat) {
      var meta = extractCatMeta(featuredCat, featuredIdx);
      var catsApi = getCatsApi();
      ctx.save();
      var cPad = compact ? 10 : 12;

      // Top status row with live fur swatch dot
      ctx.beginPath();
      ctx.arc(cr.x + cPad + 5, cr.y + 15, 4.5, 0, TWO_PI);
      ctx.fillStyle = meta.swatch;
      ctx.fill();
      ctx.strokeStyle = 'rgba(74, 43, 28, 0.32)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.font = '800 ' + (compact ? 9.5 : 10.5) + 'px ' + fontStack;
      ctx.fillStyle = pal.accent;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      var shapeLabel = featuredShapeKey && t('shapes')[featuredShapeKey] ? (' · ' + t('shapes')[featuredShapeKey]) : '';
      drawTruncatedText(ctx, featuredBadge + shapeLabel, cr.x + cPad + 14, cr.y + 15, cr.w - cPad * 2 - 14, 'left');

      var authorStr = meta.isOfficial
        ? t('officialTag')
        : (meta.author ? t('byAuthor', { author: meta.author }) : t('plazaTag'));
      var codeText = meta.code || (meta.isOfficial ? 'OFFICIAL' : ('#' + (meta.index + 1)));

      if (cr.h >= 136 && catsApi && typeof catsApi.drawCatAvatar === 'function') {
        // Generous collector profile card: centered live collectible medallion + name + author + code pill!
        var avR = clamp(Math.round((cr.h - 88) * 0.44), 21, 29);
        var avCy = cr.y + 28 + avR;
        try {
          catsApi.drawCatAvatar(ctx, featuredCat, cr.x + cr.w * 0.5, avCy, avR, {
            unlocked: true,
            showRing: true,
            purrAmt: featuredPurr,
            time: state.simTime
          });
        } catch (_e) {}

        var textTop = avCy + avR + 7;
        ctx.font = '900 ' + (compact ? 12.5 : 13.5) + 'px ' + fontStack;
        ctx.fillStyle = '#4A2B1C';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        drawTruncatedText(ctx, isZh() ? meta.nameZh : meta.nameEn, cr.x + cr.w * 0.5, textTop, cr.w - cPad * 2, 'center');

        ctx.font = '700 ' + (compact ? 9.5 : 10.5) + 'px ' + fontStack;
        ctx.fillStyle = '#8C624A';
        drawTruncatedText(ctx, authorStr, cr.x + cr.w * 0.5, textTop + 17, cr.w - cPad * 2, 'center');

        var pillY = cr.y + cr.h - 24;
        var pillW = Math.min(cr.w - cPad * 2, 122);
        var pillX = cr.x + (cr.w - pillW) * 0.5;
        drawRoundedRectPath(ctx, pillX, pillY, pillW, 17, 6);
        ctx.fillStyle = 'rgba(180, 120, 74, 0.13)';
        ctx.fill();
        ctx.font = '700 9.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.fillStyle = '#7B533E';
        ctx.textBaseline = 'middle';
        drawTruncatedText(ctx, codeText, cr.x + cr.w * 0.5, pillY + 9, pillW - 10, 'center');
      } else if (cr.h >= 96 && catsApi && typeof catsApi.drawCatAvatar === 'function') {
        // Compact card (560x540): side-by-side mini avatar + name/author + bottom code pill!
        var smR = 17;
        var smCx = cr.x + cPad + smR;
        var smCy = cr.y + 48;
        try {
          catsApi.drawCatAvatar(ctx, featuredCat, smCx, smCy, smR, {
            unlocked: true,
            showRing: true,
            purrAmt: featuredPurr,
            time: state.simTime
          });
        } catch (_e) {}

        var tx = smCx + smR + 8;
        var maxTw = cr.x + cr.w - cPad - tx;
        ctx.font = '900 12.5px ' + fontStack;
        ctx.fillStyle = '#4A2B1C';
        ctx.textBaseline = 'top';
        drawTruncatedText(ctx, isZh() ? meta.nameZh : meta.nameEn, tx, cr.y + 32, maxTw, 'left');

        ctx.font = '700 10px ' + fontStack;
        ctx.fillStyle = '#8C624A';
        drawTruncatedText(ctx, authorStr, tx, cr.y + 50, maxTw, 'left');

        var cPillY = cr.y + cr.h - 23;
        drawRoundedRectPath(ctx, cr.x + cPad, cPillY, cr.w - cPad * 2, 16, 6);
        ctx.fillStyle = 'rgba(180, 120, 74, 0.13)';
        ctx.fill();
        ctx.font = '700 9px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.fillStyle = '#7B533E';
        ctx.textBaseline = 'middle';
        drawTruncatedText(ctx, codeText, cr.x + cr.w * 0.5, cPillY + 8.5, cr.w - cPad * 2 - 10, 'center');
      } else {
        // Ultra-short fallback
        ctx.font = '900 ' + (compact ? 12.5 : 14) + 'px ' + fontStack;
        ctx.fillStyle = '#4A2B1C';
        ctx.textBaseline = 'top';
        drawTruncatedText(ctx, isZh() ? meta.nameZh : meta.nameEn, cr.x + cPad, cr.y + 26, cr.w - cPad * 2, 'left');
        ctx.font = '700 10px ' + fontStack;
        ctx.fillStyle = '#8C624A';
        drawTruncatedText(ctx, authorStr, cr.x + cPad, cr.y + 44, cr.w - cPad * 2, 'left');
      }
      ctx.restore();
    }

    // -----------------------------------------------------------------------
    // RIGHT WING 1: NEXT 队列 (Next 3 Cats Live Breathing Tower!)
    // -----------------------------------------------------------------------
    var nr = rw.nextRect;
    drawCreamCard(ctx, nr, {});
    ctx.save();
    ctx.font = '800 ' + (compact ? 10.5 : 11.5) + 'px ' + fontStack;
    ctx.fillStyle = '#8C5E44';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(t('nextTitle'), nr.x + nr.w * 0.5, nr.y + 10);

    var slotTop = nr.y + (compact ? 26 : 30);
    var slotPadX = compact ? 10 : 12;
    var slotW = nr.w - slotPadX * 2;
    var slotGap = compact ? 7 : 9;
    var availNextH = nr.h - (slotTop - nr.y) - 10;
    var slotHeights = [
      Math.round((availNextH - slotGap * 2) * 0.37),
      Math.round((availNextH - slotGap * 2) * 0.315),
      Math.max(44, availNextH - slotGap * 2 - Math.round((availNextH - slotGap * 2) * 0.37) - Math.round((availNextH - slotGap * 2) * 0.315))
    ];

    var sy = slotTop;
    for (var ni = 0; ni < 3; ni++) {
      var sh = slotHeights[ni];
      drawRoundedRectPath(ctx, nr.x + slotPadX, sy, slotW, sh, 14);
      ctx.fillStyle = ni === 0 ? pal.softTint : 'rgba(248, 237, 223, 0.72)';
      ctx.fill();
      ctx.strokeStyle = ni === 0 ? pal.piping : 'rgba(184, 126, 82, 0.22)';
      ctx.lineWidth = ni === 0 ? 1.5 : 1.1;
      ctx.stroke();

      var nextItem = state.bagQueue[ni];
      if (nextItem) {
        var nameReserve = compact ? 14 : 16;
        drawMiniCatPreview(
          ctx,
          nextItem,
          nr.x + slotPadX + slotW * 0.5,
          sy + (sh - nameReserve) * 0.52 + 2,
          slotW - 14,
          sh - nameReserve - 8,
          {
            outlineAlpha: ni === 0 ? 0.55 : 0,
            phaseOffset: ni * 1.4 + 0.4,
            blinkAmt: ni === 0 ? state.previewBlinkAmt : 0,
            maxCell: ni === 0 ? (compact ? 21 : 27) : (compact ? 17 : 22)
          }
        );

        var nMeta = extractCatMeta(getCatByIndex(nextItem.catIndex), nextItem.catIndex);
        ctx.font = (ni === 0 ? '800 ' : '700 ') + (compact ? 9.5 : 10.5) + 'px ' + fontStack;
        ctx.fillStyle = ni === 0 ? '#5C3522' : '#8A614A';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        drawTruncatedText(ctx, isZh() ? nMeta.nameZh : nMeta.nameEn, nr.x + nr.w * 0.5, sy + sh - 4, slotW - 10, 'center');
      }

      sy += sh + slotGap;
    }
    ctx.restore();

    // -----------------------------------------------------------------------
    // RIGHT WING 2: Compact Controls Legend Card
    // -----------------------------------------------------------------------
    var kr = rw.ctrlRect;
    drawCreamCard(ctx, kr, {});
    ctx.save();
    ctx.font = '800 ' + (compact ? 10 : 11) + 'px ' + fontStack;
    ctx.fillStyle = '#8C5E44';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(t('controlsTitle'), kr.x + kr.w * 0.5, kr.y + 9);

    var rows = [
      { key: '← →', label: t('ctrlMove') },
      { key: '↑ / Z', label: t('ctrlRotate') },
      { key: 'Space', label: t('ctrlHardDrop') },
      { key: '↓ · C', label: t('ctrlSoftDrop') + ' / ' + t('ctrlHold') }
    ];

    var kPadX = compact ? 10 : 13;
    var rowStartY = kr.y + (compact ? 26 : 30);
    var availRowH = kr.h - (rowStartY - kr.y) - (kr.h >= 156 ? 24 : 8);
    var rowStep = availRowH / rows.length;
    var keyCapW = compact ? 48 : 58;

    for (var rIdx = 0; rIdx < rows.length; rIdx++) {
      var rcy = rowStartY + (rIdx + 0.5) * rowStep;
      var capH = clamp(rowStep - 5, 16, 22);

      drawRoundedRectPath(ctx, kr.x + kPadX, rcy - capH * 0.5, keyCapW, capH, 6);
      ctx.fillStyle = '#FFFDF9';
      ctx.fill();
      ctx.strokeStyle = 'rgba(180, 120, 74, 0.36)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.font = '800 ' + (compact ? 9.5 : 10.5) + 'px ' + fontStack;
      ctx.fillStyle = '#5C3723';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(rows[rIdx].key, kr.x + kPadX + keyCapW * 0.5, rcy + 0.5);

      ctx.font = '700 ' + (compact ? 10 : 11) + 'px ' + fontStack;
      ctx.fillStyle = '#7B533E';
      ctx.textAlign = 'left';
      drawTruncatedText(ctx, rows[rIdx].label, kr.x + kPadX + keyCapW + 8, rcy + 0.5, kr.w - kPadX * 2 - keyCapW - 8, 'left');
    }

    if (kr.h >= 156) {
      ctx.font = '700 9.5px ' + fontStack;
      ctx.fillStyle = '#A47D64';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      drawTruncatedText(ctx, t('ctrlPet'), kr.x + kr.w * 0.5, kr.y + kr.h - 7, kr.w - 16, 'center');
    }
    ctx.restore();
  }

  function drawPortraitTopShelf(ctx, pal) {
    var shelf = state.topShelf;
    var fontStack = '"SF Pro Rounded", "PingFang SC", "Microsoft YaHei UI", system-ui, sans-serif';

    // HOLD mini card
    drawCreamCard(ctx, shelf.holdRect, { radius: 14 });
    ctx.save();
    ctx.font = '800 9px ' + fontStack;
    ctx.fillStyle = '#8C5E44';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('HOLD', shelf.holdRect.x + shelf.holdRect.w * 0.5, shelf.holdRect.y + 6);
    if (state.holdItem) {
      drawMiniCatPreview(ctx, state.holdItem, shelf.holdRect.x + shelf.holdRect.w * 0.5, shelf.holdRect.y + shelf.holdRect.h * 0.60, shelf.holdRect.w - 18, shelf.holdRect.h - 28, {
        dimmed: state.holdUsed,
        maxCell: 13
      });
    }
    ctx.restore();

    // STATS mini card
    var sr = shelf.statsRect;
    drawCreamCard(ctx, sr, { radius: 14 });
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = '800 9px ' + fontStack;
    ctx.fillStyle = '#8C5E44';
    ctx.fillText(state.combo >= 2 ? t('comboBadge', { n: state.combo }) : t('scoreLabel'), sr.x + sr.w * 0.5, sr.y + 7);
    ctx.font = '900 19px ' + fontStack;
    ctx.fillStyle = pal.accent;
    ctx.fillText(Math.round(state.displayScore).toLocaleString(), sr.x + sr.w * 0.5, sr.y + 21);
    ctx.font = '700 10px ' + fontStack;
    ctx.fillStyle = '#7B533E';
    ctx.fillText('Lv.' + state.level + ' · ' + state.lines + (isZh() ? '行' : 'L') + ' · ★' + state.progress.bestScore, sr.x + sr.w * 0.5, sr.y + 51);
    ctx.restore();

    // NEXT 2 mini card
    var nr = shelf.nextRect;
    drawCreamCard(ctx, nr, { radius: 14 });
    ctx.save();
    ctx.font = '800 9px ' + fontStack;
    ctx.fillStyle = '#8C5E44';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('NEXT', nr.x + nr.w * 0.5, nr.y + 6);
    if (state.bagQueue[0]) {
      drawMiniCatPreview(ctx, state.bagQueue[0], nr.x + nr.w * 0.29, nr.y + nr.h * 0.60, nr.w * 0.42, nr.h - 28, { maxCell: 12 });
    }
    if (state.bagQueue[1]) {
      drawMiniCatPreview(ctx, state.bagQueue[1], nr.x + nr.w * 0.72, nr.y + nr.h * 0.60, nr.w * 0.38, nr.h - 30, { maxCell: 11 });
    }
    ctx.restore();
  }

  // =========================================================================
  // Ghost Piece, Hard Drop Smear Trail, Alive Locked Cats & Active Cat
  // =========================================================================

  function drawGhostPiece(ctx) {
    var pc = state.active;
    if (!pc || state.gameOver || state.clearing) return;
    var ghostPy = computeGhostY(pc);
    if (ghostPy <= pc.py) return;

    var raw = getSrsRawCells(pc.shapeKey, pc.rot);
    var U = state.cellSize;
    var gap = Math.max(2, U * 0.08);
    var r = Math.max(5, U * 0.24);
    var pulse = 0.55 + 0.45 * Math.sin(state.ghostPulsePhase);
    var tint = extractCatMeta(pc.cat, pc.catIndex).swatch;

    ctx.save();
    for (var i = 0; i < raw.length; i++) {
      var gx = pc.px + raw[i][0];
      var gy = ghostPy + raw[i][1];
      if (gy < HIDDEN_ROWS) continue;
      var sx = state.boardX + gx * U + gap * 0.5;
      var sy = state.boardY + (gy - HIDDEN_ROWS) * U + gap * 0.5;
      var sw = U - gap;

      drawRoundedRectPath(ctx, sx, sy, sw, sw, r);
      ctx.fillStyle = tint;
      ctx.globalAlpha = 0.14 + pulse * 0.06;
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = 0.28 + pulse * 0.10;
      ctx.fill();

      ctx.globalAlpha = 0.72 + pulse * 0.20;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.0;
      ctx.setLineDash([4, 3.5]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function drawHardDropTrails(ctx) {
    if (state.dropTrails.length === 0) return;
    var U = state.cellSize;
    ctx.save();
    for (var i = 0; i < state.dropTrails.length; i++) {
      var tr = state.dropTrails[i];
      var prog = tr.life / tr.maxLife;
      var alpha = (1 - prog) * 0.44;
      for (var c = 0; c < tr.cells.length; c++) {
        var cell = tr.cells[c];
        var x = state.boardX + cell.gx * U + U * 0.14;
        var y1 = state.boardY + Math.max(0, cell.startGy - HIDDEN_ROWS) * U;
        var y2 = state.boardY + (cell.endGy - HIDDEN_ROWS + 0.85) * U;
        if (y2 <= y1) continue;
        var grad = ctx.createLinearGradient(0, y1, 0, y2);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        grad.addColorStop(0.55, 'rgba(255, 252, 245, ' + (alpha * 0.7).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(255, 255, 255, ' + alpha.toFixed(3) + ')');
        ctx.fillStyle = grad;
        drawRoundedRectPath(ctx, x, y1, U * 0.72, y2 - y1, U * 0.3);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function getContiguousRowBands(rows) {
    if (!rows || rows.length === 0) return [];
    var sorted = rows.slice().sort(function (a, b) { return a - b; });
    var bands = [];
    var start = sorted[0];
    var end = sorted[0];
    for (var i = 1; i < sorted.length; i++) {
      if (sorted[i] === end + 1) {
        end = sorted[i];
      } else {
        bands.push({ start: start, count: end - start + 1 });
        start = sorted[i];
        end = sorted[i];
      }
    }
    bands.push({ start: start, count: end - start + 1 });
    return bands;
  }

  function drawLineClearBackGlow(ctx) {
    if (!state.clearing) return;
    var prog = clamp(state.clearing.timer / state.clearing.duration, 0, 1);
    var U = state.cellSize;
    var bands = getContiguousRowBands(state.clearing.rows);
    var isMeowtris = state.clearing.lineCount >= 4;

    ctx.save();
    for (var i = 0; i < bands.length; i++) {
      var ry = state.boardY + (bands[i].start - HIDDEN_ROWS) * U;
      var rh = bands[i].count * U;
      var g = ctx.createLinearGradient(state.boardX, ry, state.boardX + state.boardW, ry);
      g.addColorStop(0, isMeowtris ? 'rgba(255, 206, 92, 0.72)' : 'rgba(255, 224, 138, 0.56)');
      g.addColorStop(clamp(prog, 0.08, 0.92), 'rgba(255, 252, 240, 0.90)');
      g.addColorStop(1, isMeowtris ? 'rgba(255, 132, 174, 0.72)' : 'rgba(255, 184, 206, 0.54)');

      drawRoundedRectPath(ctx, state.boardX - 3, ry, state.boardW + 6, rh, U * 0.34);
      ctx.fillStyle = g;
      ctx.fill();

      // Golden festive border frame around the clearing band
      ctx.strokeStyle = isMeowtris ? 'rgba(255, 228, 128, 0.92)' : 'rgba(255, 248, 224, 0.80)';
      ctx.lineWidth = isMeowtris ? 2.6 : 1.8;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLineClearFrontShimmer(ctx) {
    if (!state.clearing) return;
    var prog = clamp(state.clearing.timer / state.clearing.duration, 0, 1);
    var U = state.cellSize;
    var bands = getContiguousRowBands(state.clearing.rows);
    var isMeowtris = state.clearing.lineCount >= 4;

    ctx.save();
    for (var i = 0; i < bands.length; i++) {
      var ry = state.boardY + (bands[i].start - HIDDEN_ROWS) * U;
      var rh = bands[i].count * U;
      var sweepX = state.boardX - 24 + prog * (state.boardW + 48);

      ctx.save();
      drawRoundedRectPath(ctx, state.boardX - 2, ry, state.boardW + 4, rh, U * 0.32);
      ctx.clip();

      // Delicate translucent warm aura that keeps every ^ ^ cat face crisp & vivid!
      var aura = ctx.createLinearGradient(state.boardX, ry, state.boardX + state.boardW, ry);
      aura.addColorStop(0, isMeowtris ? 'rgba(255, 218, 118, 0.16)' : 'rgba(255, 236, 176, 0.12)');
      aura.addColorStop(0.5, 'rgba(255, 255, 250, 0.14)');
      aura.addColorStop(1, isMeowtris ? 'rgba(255, 152, 186, 0.16)' : 'rgba(255, 200, 218, 0.12)');
      ctx.fillStyle = aura;
      ctx.fillRect(state.boardX - 2, ry, state.boardW + 4, rh);

      // Soft angled traveling specular sheen ribbon (zero dark row seams!)
      var sheen = ctx.createLinearGradient(sweepX - 30, ry, sweepX + 30, ry);
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0)');
      sheen.addColorStop(0.5, 'rgba(255, 254, 246, ' + ((1 - prog * 0.55) * 0.42).toFixed(3) + ')');
      sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(sweepX - 30, ry, 60, rh);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawLockedCats(ctx) {
    var U = state.cellSize;
    for (var i = 0; i < state.lockedCats.length; i++) {
      var lc = state.lockedCats[i];
      var center = getLockedCatCenter(lc);
      var isHovered = lc.id === state.hoveredLockedId && (state.paused || state.gameOver);
      var isPet = lc.id === state.petLockedId && state.petPurring;

      ctx.save();
      ctx.translate(center.x, center.y);
      ctx.scale(lc.scaleX, lc.scaleY);

      drawPolyCat(ctx, {
        cat: lc.cat,
        rotShape: lc.rotShape,
        cellSize: U,
        prop: lc.prop,
        outlineAlpha: isPet ? 0.92 : (isHovered ? 0.72 : (lc.clearing ? 0.88 : 0)),
        conflictAlpha: 0,
        conflictScroll: 0,
        grabT: 0.5,
        bendX: 0,
        bendY: clamp(lc.dropVelY * 0.012, -U * 0.2, U * 0.2),
        breathPhase: lc.breathPhase,
        blinkAmt: clamp(lc.blinkAmt, 0, 1),
        earTwitch: clamp(lc.earTwitch, 0, 1),
        gazeX: lc.gazeX,
        gazeY: lc.gazeY,
        meowOpen: clamp(lc.meowOpen, 0, 1),
        purrAmt: clamp(lc.purrAmt, 0, 1),
        shadowLift: isPet ? 0.25 : 0.04,
        time: state.simTime
      });
      ctx.restore();
    }
  }

  function drawActiveCat(ctx) {
    var pc = state.active;
    if (!pc || state.gameOver) return;
    var U = state.cellSize;

    // Subtle visual lock-delay settle + gentle outline glow as lock approaches
    var lockFrac = isGrounded(pc) ? clamp(state.lockTimer / LOCK_DELAY_SEC, 0, 1) : 0;
    var settleY = lockFrac * 1.8;
    var spinSquash = 1 - 0.08 * Math.sin(Math.min(Math.PI, Math.abs(pc.spinAngle) * 2));

    ctx.save();
    ctx.translate(pc.visX, pc.visY + settleY);
    ctx.rotate(pc.spinAngle);
    ctx.scale(pc.scaleX * spinSquash, pc.scaleY * spinSquash);

    drawPolyCat(ctx, {
      cat: pc.cat,
      rotShape: pc.rotShape,
      cellSize: U,
      prop: pc.prop,
      outlineAlpha: 0.96 - lockFrac * 0.22,
      conflictAlpha: 0,
      conflictScroll: 0,
      grabT: 0.5,
      bendX: pc.bendX,
      bendY: pc.bendY,
      breathPhase: pc.breathPhase,
      blinkAmt: clamp(pc.blinkAmt, 0, 1),
      earTwitch: clamp(pc.earTwitch, 0, 1),
      gazeX: pc.gazeX,
      gazeY: pc.gazeY,
      meowOpen: clamp(pc.meowOpen, 0, 1),
      purrAmt: clamp(pc.purrAmt, 0, 1),
      shadowLift: lerp(0.68, 0.18, lockFrac),
      time: state.simTime
    });
    ctx.restore();
  }

  function drawKineticOverlays(ctx) {
    // 1. Curved pastel motion-line arcs on SRS rotation
    if (state.spinArcs.length > 0) {
      ctx.save();
      ctx.lineCap = 'round';
      for (var i = 0; i < state.spinArcs.length; i++) {
        var arc = state.spinArcs[i];
        var prog = arc.life / arc.maxLife;
        var alpha = (1 - prog) * 0.78;
        var sweep = arc.startAngle + prog * 1.25 * arc.dir;
        ctx.strokeStyle = 'rgba(255, 253, 246, ' + alpha.toFixed(3) + ')';
        ctx.lineWidth = Math.max(1.6, (1 - prog) * 3.4);
        ctx.beginPath();
        ctx.arc(arc.x, arc.y, arc.radius, sweep, sweep + arc.span * (1 - prog * 0.45));
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. Particles (puffs, 4-point sparkles, pastel hearts, music notes)
    if (state.particles.length > 0) {
      ctx.save();
      for (var p = 0; p < state.particles.length; p++) {
        var pt = state.particles[p];
        var tNorm = pt.life / pt.maxLife;
        var alpha = tNorm < 0.14 ? (tNorm / 0.14) : (1 - (tNorm - 0.14) / 0.86);
        ctx.globalAlpha = clamp(alpha, 0, 1);

        if (pt.kind === 'puff') {
          var rad = pt.size * (0.65 + tNorm * 0.85);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, rad, 0, TWO_PI);
          ctx.fill();
        } else if (pt.kind === 'sparkle') {
          var sz = pt.size * (1 - tNorm * 0.42);
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate((pt.rot || 0) + tNorm * 1.4);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          for (var k = 0; k < 4; k++) {
            var a1 = k * HALF_PI;
            var a2 = a1 + Math.PI * 0.25;
            if (k === 0) ctx.moveTo(Math.cos(a1) * sz, Math.sin(a1) * sz);
            else ctx.lineTo(Math.cos(a1) * sz, Math.sin(a1) * sz);
            ctx.lineTo(Math.cos(a2) * sz * 0.34, Math.sin(a2) * sz * 0.34);
          }
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else if (pt.kind === 'heart') {
          var hs = pt.size * (0.75 + Math.sin(Math.min(Math.PI, tNorm * Math.PI)) * 0.35);
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.moveTo(0, hs * 0.38);
          ctx.bezierCurveTo(-hs * 0.9, -hs * 0.25, -hs * 0.55, -hs * 0.95, 0, -hs * 0.32);
          ctx.bezierCurveTo(hs * 0.55, -hs * 0.95, hs * 0.9, -hs * 0.25, 0, hs * 0.38);
          ctx.fill();
          ctx.restore();
        } else if (pt.kind === 'note') {
          ctx.fillStyle = pt.color;
          ctx.font = '800 ' + Math.round(pt.size * 1.45) + 'px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('♪', pt.x, pt.y);
        }
      }
      ctx.restore();
    }

    // 3. Floating Celebratory Line-Clear / Combo / MEOWTRIS / Level-Up Banners
    if (state.banners.length > 0) {
      var fontStack = '"SF Pro Rounded", "PingFang SC", "Microsoft YaHei UI", system-ui, sans-serif';
      ctx.save();
      for (var b = 0; b < state.banners.length; b++) {
        var bn = state.banners[b];
        var bp = bn.life / bn.maxLife;
        var pop = bp < 0.16 ? (0.55 + (bp / 0.16) * 0.57) : (bp < 0.28 ? (1.12 - ((bp - 0.16) / 0.12) * 0.12) : 1.0);
        var bAlpha = bp > 0.72 ? (1 - (bp - 0.72) / 0.28) : 1;
        var rise = bp * 38;

        ctx.save();
        ctx.translate(bn.x, bn.y - rise);
        ctx.font = '900 17px ' + fontStack;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        var tw = ctx.measureText(bn.text).width;
        var maxPillW = Math.min(state.viewW - 24, state.rugRect ? (state.rugRect.w + 26) : (state.viewW - 24));
        var fitScale = Math.min(1, maxPillW / Math.max(1, (tw + 28) * bn.scale));
        ctx.scale(bn.scale * pop * fitScale, bn.scale * pop * fitScale);
        ctx.globalAlpha = clamp(bAlpha, 0, 1);

        // Pill halo behind text so callouts read cleanly over any cat coat!
        drawRoundedRectPath(ctx, -tw * 0.5 - 13, -15, tw + 26, 30, 999);
        ctx.fillStyle = 'rgba(255, 251, 245, 0.95)';
        ctx.fill();
        ctx.strokeStyle = bn.color;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        ctx.fillStyle = bn.color;
        ctx.fillText(bn.text, 0, 1);
        ctx.restore();
      }
      ctx.restore();
    }
  }

  // =========================================================================
  // Two-Layer 33 deg Golden-Hour Window Sunlight Shafts + Drifting Dust Motes
  // =========================================================================

  function drawSunbeamsAndMotes(ctx) {
    var W = state.viewW;
    var H = state.viewH;
    var shimmer = 0.015 * Math.sin(state.sunShimmerPhase);
    var angleRad = 33 * Math.PI / 180;
    var originX = W * 0.72;
    var originY = -H * 0.14;
    var rayLen = Math.hypot(W, H) * 1.38;
    var paneW = W * 0.31;
    var mullion = Math.max(24, W * 0.038);
    var topLen = rayLen * 0.47;
    var botLen = rayLen * 0.56;
    var startX = -paneW * 1.12;

    var shafts = [
      { x: startX, y: 0, w: paneW, h: topLen, wAlpha: 1.00 },
      { x: startX + paneW + mullion, y: 0, w: paneW * 1.08, h: topLen, wAlpha: 1.05 },
      { x: startX, y: topLen + mullion * 1.08, w: paneW, h: botLen, wAlpha: 0.86 },
      { x: startX + paneW + mullion, y: topLen + mullion * 1.08, w: paneW * 1.08, h: botLen, wAlpha: 0.92 }
    ];

    function appendRoundedRectSubpath(x, y, w, h, r) {
      var rr = Math.min(r, w * 0.5, h * 0.5);
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    }

    function paintShaftsOn(targetCtx, baseAlpha, featherExpand) {
      for (var i = 0; i < shafts.length; i++) {
        var sh = shafts[i];
        var ex = featherExpand || 0;
        var sx = sh.x - ex;
        var sy = sh.y - ex;
        var sw = sh.w + ex * 2;
        var shH = sh.h + ex * 2;
        var a = clamp((baseAlpha + shimmer) * sh.wAlpha, 0, 0.82);
        var grad = targetCtx.createLinearGradient(sx, sy, sx, sy + shH);
        grad.addColorStop(0, 'rgba(255, 245, 190, ' + a.toFixed(3) + ')');
        grad.addColorStop(0.65, 'rgba(255, 242, 182, ' + (a * 0.72).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(255, 236, 168, 0)');
        targetCtx.fillStyle = grad;
        drawRoundedRectPath(targetCtx, sx, sy, sw, shH, 18 + ex * 0.5);
        targetCtx.fill();
      }
    }

    ctx.save();

    // Layer 1: Warm diagonal window-mullion shade bands outside panes
    ctx.save();
    ctx.translate(originX, originY);
    ctx.rotate(angleRad);
    var big = rayLen * 1.4;
    ctx.fillStyle = 'rgba(145, 68, 22, 0.05)';
    ctx.beginPath();
    ctx.rect(-big, -big, big * 2, big * 2);
    for (var s1 = 0; s1 < shafts.length; s1++) {
      appendRoundedRectSubpath(shafts[s1].x - 10, shafts[s1].y - 10, shafts[s1].w + 20, shafts[s1].h + 20, 24);
    }
    ctx.fill('evenodd');
    ctx.restore();

    // Layer 2A: Rich soft-light shafts keeping black coats deep velvety while pinks glow
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.translate(originX, originY);
    ctx.rotate(angleRad);
    paintShaftsOn(ctx, 0.16, 14);
    paintShaftsOn(ctx, 0.36, 0);
    ctx.restore();

    // Layer 2B: Feathered screen shafts gently attenuated over the well center
    if (sunCtx) {
      var sW = Math.max(64, Math.round(W * 0.5));
      var sH = Math.max(64, Math.round(H * 0.5));
      if (sunCanvas.width !== sW || sunCanvas.height !== sH) {
        sunCanvas.width = sW;
        sunCanvas.height = sH;
      }
      sunCtx.save();
      sunCtx.setTransform(1, 0, 0, 1, 0, 0);
      sunCtx.clearRect(0, 0, sW, sH);
      sunCtx.setTransform(sW / W, 0, 0, sH / H, 0, 0);
      sunCtx.globalCompositeOperation = 'source-over';
      sunCtx.translate(originX, originY);
      sunCtx.rotate(angleRad);
      paintShaftsOn(sunCtx, 0.10, 14);
      paintShaftsOn(sunCtx, 0.24, 0);
      sunCtx.restore();

      sunCtx.save();
      sunCtx.setTransform(sW / W, 0, 0, sH / H, 0, 0);
      sunCtx.globalCompositeOperation = 'destination-out';
      var bcx = state.boardX + state.boardW * 0.5;
      var bcy = state.boardY + state.boardH * 0.5;
      // Tall elliptical mask covering the full 10x20 well so dark cats stay velvety rich top-to-bottom!
      sunCtx.translate(bcx, bcy);
      sunCtx.scale(1, Math.max(1.2, state.boardH / Math.max(1, state.boardW)));
      var wellRx = Math.max(48, state.boardW * 0.48);
      var wellOuter = Math.max(110, state.boardW * 0.86);
      var centerMask = sunCtx.createRadialGradient(0, 0, wellRx * 0.45, 0, 0, wellOuter);
      centerMask.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
      centerMask.addColorStop(0.62, 'rgba(0, 0, 0, 0.44)');
      centerMask.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sunCtx.fillStyle = centerMask;
      sunCtx.fillRect(-W, -H, W * 2, H * 2);
      sunCtx.restore();
    }

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    if (sunCtx) {
      ctx.drawImage(sunCanvas, 0, 0, sunCanvas.width, sunCanvas.height, 0, 0, W, H);
    }

    var sunGlow = ctx.createRadialGradient(W * 0.92, -H * 0.05, 10, W * 0.82, H * 0.12, Math.max(W, H) * 0.72);
    sunGlow.addColorStop(0, 'rgba(255, 245, 190, 0.22)');
    sunGlow.addColorStop(0.55, 'rgba(255, 238, 178, 0.07)');
    sunGlow.addColorStop(1, 'rgba(255, 236, 168, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, W, H);

    // Drifting golden dust motes
    for (var m = 0; m < state.dustMotes.length; m++) {
      var mote = state.dustMotes[m];
      var tw = 0.55 + 0.45 * Math.sin(mote.phase);
      ctx.fillStyle = 'rgba(255, 248, 212, ' + (mote.alpha * tw).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.r, 0, TWO_PI);
      ctx.fill();
    }
    ctx.restore();

    ctx.restore();
  }

  // =========================================================================
  // Fixed-Substep 60fps Simulation Loop (Strict Phase Accumulation!)
  // =========================================================================

  function stepSimulation(rawDt) {
    var dt = clamp(rawDt || 0.016, 0.001, MAX_DT);
    state.simTime += dt;

    // 1. Ambient room phases (always alive even when paused or game over!)
    state.plantPhase = (state.plantPhase + dt * 0.82) % TWO_PI;
    state.sunShimmerPhase = (state.sunShimmerPhase + dt * 0.50) % TWO_PI;
    state.dangerPhase = (state.dangerPhase + dt * 4.2) % TWO_PI;
    state.ghostPulsePhase = (state.ghostPulsePhase + dt * 3.1) % TWO_PI;
    state.previewBreathPhase = (state.previewBreathPhase + dt * 1.9) % TWO_PI;

    // Preview cats periodic cute blink
    state.previewBlinkTimer -= dt;
    if (state.previewBlinkTimer <= 0) {
      state.previewBlinkAmt = 1;
      state.previewBlinkTimer = 2.6 + Math.random() * 2.8;
    } else if (state.previewBlinkAmt > 0) {
      state.previewBlinkAmt = Math.max(0, state.previewBlinkAmt - dt * 7.5);
    }

    // Score roll-up counter & pop spring
    if (state.displayScore < state.score) {
      var diff = state.score - state.displayScore;
      state.displayScore += Math.max(diff * Math.min(1, dt * 14), Math.min(diff, 350 * dt));
      if (state.score - state.displayScore < 0.6) state.displayScore = state.score;
    } else if (state.displayScore > state.score) {
      state.displayScore = state.score;
    }
    state.scorePopScale = lerp(state.scorePopScale, 1, Math.min(1, dt * 12));
    state.themeFlashAlpha = Math.max(0, state.themeFlashAlpha - dt * 1.15);

    // Dust motes drift gently diagonally along 33 deg window shafts
    var driftCos = Math.cos(33 * Math.PI / 180 + HALF_PI);
    var driftSin = Math.sin(33 * Math.PI / 180 + HALF_PI);
    for (var m = 0; m < state.dustMotes.length; m++) {
      var mote = state.dustMotes[m];
      mote.phase = (mote.phase + dt * mote.twinkleFreq) % TWO_PI;
      mote.x += driftCos * mote.speed * dt;
      mote.y += driftSin * mote.speed * dt;
      if (mote.x < -12) mote.x = state.viewW + 10;
      if (mote.y > state.viewH + 12) {
        mote.y = -10;
        mote.x = Math.random() * state.viewW;
      }
    }

    // Petting timeout decay
    if (state.petPurring && state.simTime - state.petLastMoveTime > 0.65) {
      state.petPurring = false;
      state.petLockedId = -1;
      sfxStopPurr(260);
    }

    // 2. Gameplay timers (active when not paused & not gameOver)
    if (!state.paused && !state.gameOver) {
      if (state.clearing) {
        state.clearing.timer += dt;
        if (state.clearing.timer >= state.clearing.duration) {
          resolveLineClear();
        }
      } else if (state.active) {
        // Horizontal DAS / ARR
        if (state.horizDir !== 0) {
          state.dasTimer += dt;
          if (state.dasTimer >= DAS_SEC) {
            state.arrTimer += dt;
            while (state.arrTimer >= ARR_SEC) {
              state.arrTimer -= ARR_SEC;
              if (!moveActive(state.horizDir)) break;
            }
          }
        }

        // Soft Drop or Natural Gravity
        if (state.keysHeld.down) {
          state.softDropTimer += dt;
          while (state.softDropTimer >= SOFT_DROP_SEC) {
            state.softDropTimer -= SOFT_DROP_SEC;
            if (!softDropStep()) break;
          }
        } else {
          var grav = getGravitySec(state.level);
          state.gravityAccum += dt;
          while (state.gravityAccum >= grav && state.active && !state.clearing) {
            state.gravityAccum -= grav;
            var pc = state.active;
            if (canPlaceAt(pc.shapeKey, pc.rot, pc.px, pc.py + 1)) {
              pc.py += 1;
              if (pc.py > state.lowestY) {
                state.lowestY = pc.py;
                state.lockResets = 0;
                state.lockTimer = 0;
              }
            } else {
              break;
            }
          }
        }

        // Lock Delay Timer
        if (state.active && !state.clearing) {
          if (isGrounded(state.active)) {
            state.lockTimer += dt;
            if (state.lockTimer >= LOCK_DELAY_SEC) {
              lockActivePiece(false);
            }
          } else {
            state.lockTimer = 0;
          }
        }
      }
    }

    // 3. Fixed-substep spring physics for silky 60fps Disney plush feel
    var rem = dt;
    while (rem > 0) {
      var step = Math.min(rem, SUBSTEP_DT);
      rem -= step;

      // Well bounce spring
      var wb = stepSpring(state.wellBounceY, state.wellBounceVel, 0, 420, 22, step);
      state.wellBounceY = clamp(wb[0], -8, 9);
      state.wellBounceVel = wb[1];

      // Active piece springs
      if (state.active) {
        var ap = state.active;
        var tgt = getPieceWorldCenter(ap.px, ap.py, ap.shapeKey, ap.rot);
        var sx = stepSpring(ap.visX, ap.velX, tgt.x, 560, 36, step);
        ap.visX = sx[0];
        ap.velX = sx[1];

        var sy = stepSpring(ap.visY, ap.velY, tgt.y, 480, 36, step);
        ap.visY = sy[0];
        ap.velY = sy[1];

        // 145ms overshoot spin spring (k=380, c=23)
        var sp = stepSpring(ap.spinAngle, ap.spinVel, 0, 380, 23, step);
        ap.spinAngle = sp[0];
        ap.spinVel = sp[1];

        // Rubber-hose spine spring (k=140, c=12)
        var bx = stepSpring(ap.bendX, ap.bendVelX, 0, 140, 12, step);
        ap.bendX = clamp(bx[0], -state.cellSize * 0.55, state.cellSize * 0.55);
        ap.bendVelX = bx[1];

        var by = stepSpring(ap.bendY, ap.bendVelY, 0, 160, 14, step);
        ap.bendY = clamp(by[0], -state.cellSize * 0.35, state.cellSize * 0.35);
        ap.bendVelY = by[1];

        var scx = stepSpring(ap.scaleX, ap.velSX, 1, 340, 20, step);
        ap.scaleX = scx[0];
        ap.velSX = scx[1];
        var scy = stepSpring(ap.scaleY, ap.velSY, 1, 340, 20, step);
        ap.scaleY = scy[0];
        ap.velSY = scy[1];
      }

      // Locked cats springs (drop gravity + landing squash-and-stretch!)
      for (var i = 0; i < state.lockedCats.length; i++) {
        var lc = state.lockedCats[i];
        if (Math.abs(lc.dropOffsetY) > 0.15 || Math.abs(lc.dropVelY) > 0.5) {
          var prevOff = lc.dropOffsetY;
          var dr = stepSpring(lc.dropOffsetY, lc.dropVelY, 0, 320, 22, step);
          lc.dropOffsetY = dr[0];
          lc.dropVelY = dr[1];
          // Cushioned squish right as it lands across 0
          if (prevOff < -2 && lc.dropOffsetY >= -2) {
            lc.scaleX = 1.13;
            lc.scaleY = 0.86;
          }
        } else {
          lc.dropOffsetY = 0;
          lc.dropVelY = 0;
        }

        var lscx = stepSpring(lc.scaleX, lc.velSX, 1, 340, 19, step);
        lc.scaleX = lscx[0];
        lc.velSX = lscx[1];
        var lscy = stepSpring(lc.scaleY, lc.velSY, 1, 340, 19, step);
        lc.scaleY = lscy[0];
        lc.velSY = lscy[1];
      }
    }

    // 4. Living expressions for active & locked cats (strictly phase-accumulated!)
    if (state.active) {
      var a = state.active;
      a.breathPhase = (a.breathPhase + dt * a.breathFreq) % TWO_PI;
      a.meowOpen = Math.max(0, a.meowOpen - dt * 2.4);
      a.purrAmt = Math.max(0, a.purrAmt - dt * 1.8);
      a.gazeX = lerp(a.gazeX, 0, Math.min(1, dt * 6));
      a.gazeY = lerp(a.gazeY, 0.25, Math.min(1, dt * 5));
      a.blinkTimer -= dt;
      if (a.blinkTimer <= 0) {
        a.blinkAmt = 1;
        a.blinkTimer = 2.2 + Math.random() * 3.0;
      } else if (a.blinkAmt > 0) {
        a.blinkAmt = Math.max(0, a.blinkAmt - dt * 8.0);
      }
      a.earTimer -= dt;
      if (a.earTimer <= 0) {
        a.earTwitch = 1;
        a.earTimer = 2.4 + Math.random() * 3.6;
      } else if (a.earTwitch > 0) {
        a.earTwitch = Math.max(0, a.earTwitch - dt * 6.5);
      }
    }

    for (var li = 0; li < state.lockedCats.length; li++) {
      var cat = state.lockedCats[li];
      cat.breathPhase = (cat.breathPhase + dt * cat.breathFreq) % TWO_PI;
      cat.meowOpen = Math.max(0, cat.meowOpen - dt * 2.2);

      var targetPurr = (cat.clearing || (state.petPurring && state.petLockedId === cat.id)) ? 1.0 : 0;
      cat.purrAmt = lerp(cat.purrAmt, targetPurr, Math.min(1, dt * (targetPurr > 0 ? 12 : 2.6)));

      cat.blinkTimer -= dt;
      if (cat.blinkTimer <= 0) {
        cat.blinkAmt = 1;
        cat.blinkTimer = 2.0 + Math.random() * 4.2;
      } else if (cat.blinkAmt > 0) {
        cat.blinkAmt = Math.max(0, cat.blinkAmt - dt * 7.5);
      }

      cat.earTimer -= dt;
      if (cat.earTimer <= 0) {
        cat.earTwitch = 1;
        cat.earTimer = 2.8 + Math.random() * 5.2;
      } else if (cat.earTwitch > 0) {
        cat.earTwitch = Math.max(0, cat.earTwitch - dt * 6.2);
      }
    }

    // 5. Kinetic particles, arcs, trails & banners
    for (var pi = state.particles.length - 1; pi >= 0; pi--) {
      var pt = state.particles[pi];
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        state.particles.splice(pi, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= Math.pow(0.22, dt);
      pt.vy += (pt.kind === 'heart' || pt.kind === 'note' ? -22 : 95) * dt;
    }

    for (var ai = state.spinArcs.length - 1; ai >= 0; ai--) {
      state.spinArcs[ai].life += dt;
      if (state.spinArcs[ai].life >= state.spinArcs[ai].maxLife) {
        state.spinArcs.splice(ai, 1);
      }
    }

    for (var ti = state.dropTrails.length - 1; ti >= 0; ti--) {
      state.dropTrails[ti].life += dt;
      if (state.dropTrails[ti].life >= state.dropTrails[ti].maxLife) {
        state.dropTrails.splice(ti, 1);
      }
    }

    for (var bi = state.banners.length - 1; bi >= 0; bi--) {
      state.banners[bi].life += dt;
      if (state.banners[bi].life >= state.banners[bi].maxLife) {
        state.banners.splice(bi, 1);
      }
    }
  }

  // =========================================================================
  // Master 60fps Frame Renderer
  // =========================================================================

  function renderFrame() {
    if (!mainCtx) return;
    if (bgDirty) rebuildStaticBackdrop();

    var ctx = mainCtx;
    ctx.save();
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

    // Layer 0: Warm Honey-Oak Hardwood Floor + Cozy Corner Props
    ctx.drawImage(bgCanvas, 0, 0, state.viewW, state.viewH);

    // Layer 1: Gently Swaying Bottom-Right Monstera Leaves
    drawAnimatedMonstera(ctx);

    // Layer 2: Plush Chevron Tetris Well + Cats (with cozy hard-drop well bounce!)
    ctx.save();
    ctx.translate(0, state.wellBounceY);

    drawTetrisWellRug(ctx);

    // Clip falling & stacked cats cleanly to the well (generous top ear headroom!)
    ctx.save();
    drawRoundedRectPath(
      ctx,
      state.rugRect.x - 14,
      state.boardY - state.cellSize * 0.9,
      state.rugRect.w + 28,
      state.boardH + state.cellSize * 1.4,
      state.rugRect.r
    );
    ctx.clip();

    drawGhostPiece(ctx);
    drawHardDropTrails(ctx);
    drawLineClearBackGlow(ctx);
    drawLockedCats(ctx);
    drawLineClearFrontShimmer(ctx);
    drawActiveCat(ctx);

    ctx.restore(); // end well clip

    ctx.restore(); // end wellBounceY

    // Layer 3: 33 deg Golden-Hour Window Sunlight Shafts + Dust Motes (warms room & rug without washing out HUD cards!)
    drawSunbeamsAndMotes(ctx);

    // Layer 4: Crisp Frosted Cream Side Wing HUD Cards (HOLD, STATS, ACTIVE CAT, NEXT 3, CONTROLS)
    drawSideWings(ctx);

    // Layer 5: Spin Motion Arcs, Hearts, Sparkles & Celebratory Banners (crisp above everything!)
    ctx.save();
    ctx.translate(0, state.wellBounceY);
    drawKineticOverlays(ctx);
    ctx.restore();

    ctx.restore();
  }

  function loop(ts) {
    if (!lastFrameTs) lastFrameTs = ts;
    var dt = (ts - lastFrameTs) / 1000;
    lastFrameTs = ts;

    stepSimulation(dt);
    renderFrame();

    rafId = global.requestAnimationFrame(loop);
  }

  // =========================================================================
  // Input Handling (Crisp Keyboard DAS/ARR + Click Hold + Pet Locked Cats)
  // =========================================================================

  function findLockedCatById(id) {
    for (var i = 0; i < state.lockedCats.length; i++) {
      if (state.lockedCats[i].id === id) return state.lockedCats[i];
    }
    return null;
  }

  function hitTestPointInRect(px, py, rect) {
    if (!rect) return false;
    return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
  }

  function hitTestLockedCat(px, py) {
    var gx = Math.floor((px - state.boardX) / state.cellSize);
    var gy = Math.floor((py - state.boardY) / state.cellSize) + HIDDEN_ROWS;
    if (gx < 0 || gx >= COLS || gy < 0 || gy >= TOTAL_ROWS) return -1;
    var cell = state.grid[gy] && state.grid[gy][gx];
    return cell ? cell.lockedCatId : -1;
  }

  function onKeyDown(e) {
    if (state.modalOpen === 'gallery') {
      if (e.code === 'Escape') {
        e.preventDefault();
        closeGalleryModal();
      }
      return;
    }

    var code = e.code;
    sfxUnlock();

    if (code === 'KeyM') {
      e.preventDefault();
      toggleMute();
      return;
    }

    if (code === 'KeyP' || code === 'Escape') {
      if (!state.gameOver) {
        e.preventDefault();
        togglePause();
      }
      return;
    }

    if (state.gameOver) {
      if (code === 'Enter' || code === 'Space') {
        e.preventDefault();
        sfxUiClick();
        resetGame();
      }
      return;
    }

    if (state.paused) {
      if (code === 'Enter' || code === 'Space') {
        e.preventDefault();
        togglePause(false);
      }
      return;
    }

    if (code === 'ArrowLeft' || code === 'KeyA') {
      e.preventDefault();
      if (!state.keysHeld.left) {
        state.keysHeld.left = true;
        state.horizDir = -1;
        state.dasTimer = 0;
        state.arrTimer = 0;
        moveActive(-1);
      }
    } else if (code === 'ArrowRight' || code === 'KeyD') {
      e.preventDefault();
      if (!state.keysHeld.right) {
        state.keysHeld.right = true;
        state.horizDir = 1;
        state.dasTimer = 0;
        state.arrTimer = 0;
        moveActive(1);
      }
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      e.preventDefault();
      if (!state.keysHeld.down) {
        state.keysHeld.down = true;
        state.softDropTimer = 0;
        softDropStep();
      }
    } else if (code === 'ArrowUp' || code === 'KeyX' || code === 'KeyW') {
      e.preventDefault();
      if (!e.repeat) rotateActive(1);
    } else if (code === 'KeyZ' || code === 'ControlLeft' || code === 'ControlRight') {
      e.preventDefault();
      if (!e.repeat) rotateActive(-1);
    } else if (code === 'Space') {
      e.preventDefault();
      if (!e.repeat) hardDropActive();
    } else if (code === 'KeyC' || code === 'ShiftLeft' || code === 'ShiftRight') {
      e.preventDefault();
      if (!e.repeat) holdActive();
    }
  }

  function onKeyUp(e) {
    var code = e.code;
    if (code === 'ArrowLeft' || code === 'KeyA') {
      state.keysHeld.left = false;
      if (state.keysHeld.right) {
        state.horizDir = 1;
        state.dasTimer = 0;
        state.arrTimer = 0;
      } else {
        state.horizDir = 0;
      }
    } else if (code === 'ArrowRight' || code === 'KeyD') {
      state.keysHeld.right = false;
      if (state.keysHeld.left) {
        state.horizDir = -1;
        state.dasTimer = 0;
        state.arrTimer = 0;
      } else {
        state.horizDir = 0;
      }
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      state.keysHeld.down = false;
    }
  }

  function getCanvasCoords(e) {
    var r = mainCanvas.getBoundingClientRect();
    return {
      x: e.clientX - r.left,
      y: e.clientY - r.top
    };
  }

  function onPointerDown(e) {
    sfxUnlock();
    var pt = getCanvasCoords(e);
    state.pointerX = pt.x;
    state.pointerY = pt.y;
    state.pointerDown = true;

    // Click/tap HOLD cushion to swap!
    var hRect = getHoldRect();
    if (hitTestPointInRect(pt.x, pt.y, hRect)) {
      holdActive();
      return;
    }

    // Petting a locked cat while paused or on game over!
    var hitLcId = hitTestLockedCat(pt.x, pt.y);
    if (hitLcId >= 0 && (state.paused || state.gameOver)) {
      var lc = findLockedCatById(hitLcId);
      if (lc) {
        state.petLockedId = hitLcId;
        state.petPurring = true;
        state.petLastMoveTime = state.simTime;
        lc.purrAmt = 1.0;
        lc.scaleX = 1.08;
        lc.scaleY = 0.93;
        sfxPickup(lc.voice);
        sfxStartPurr(0.75, false);
        spawnPurrHearts(pt.x, pt.y - 10, 3);
      }
      return;
    }

    // Touch swipe gestures directly on the well!
    if (e.pointerType === 'touch' && hitTestPointInRect(pt.x, pt.y, state.rugRect) && !state.paused && !state.gameOver) {
      state.touchSwipe = {
        startX: pt.x,
        startY: pt.y,
        lastStepX: pt.x,
        lastStepY: pt.y,
        moved: false,
        startTime: Date.now()
      };
    }
  }

  function onPointerMove(e) {
    var pt = getCanvasCoords(e);
    var dx = pt.x - state.pointerX;
    var dy = pt.y - state.pointerY;
    state.pointerX = pt.x;
    state.pointerY = pt.y;

    var hRect = getHoldRect();
    state.hoveredHold = hitTestPointInRect(pt.x, pt.y, hRect);

    var hitLcId = hitTestLockedCat(pt.x, pt.y);
    state.hoveredLockedId = hitLcId;

    if (mainCanvas) {
      var clickable = state.hoveredHold || (hitLcId >= 0 && (state.paused || state.gameOver));
      mainCanvas.classList.toggle('is-clickable', clickable);
    }

    // Gentle hover/rub petting on locked cats while paused or on game over
    if (hitLcId >= 0 && (state.paused || state.gameOver)) {
      var dist = Math.hypot(dx, dy);
      state.petRubDist += dist;
      if (state.petRubDist > 24 || state.pointerDown) {
        state.petLockedId = hitLcId;
        state.petLastMoveTime = state.simTime;
        if (!state.petPurring) {
          state.petPurring = true;
          sfxStartPurr(0.68, false);
        }
        state.petHeartAccum += dist;
        if (state.petHeartAccum > 38) {
          state.petHeartAccum = 0;
          spawnPurrHearts(pt.x, pt.y - 10, 2);
        }
      }
    }

    // Touch drag swipe handling on well
    if (state.touchSwipe && !state.paused && !state.gameOver) {
      var sw = state.touchSwipe;
      var stepX = Math.max(18, state.cellSize * 0.95);
      while (pt.x - sw.lastStepX >= stepX) {
        sw.lastStepX += stepX;
        sw.moved = true;
        moveActive(1);
      }
      while (sw.lastStepX - pt.x >= stepX) {
        sw.lastStepX -= stepX;
        sw.moved = true;
        moveActive(-1);
      }
      if (pt.y - sw.lastStepY >= Math.max(24, state.cellSize * 1.15)) {
        sw.lastStepY = pt.y;
        sw.moved = true;
        softDropStep();
      }
    }
  }

  function onPointerUp(e) {
    state.pointerDown = false;
    if (state.touchSwipe) {
      var sw = state.touchSwipe;
      var pt = getCanvasCoords(e);
      var elapsed = Date.now() - sw.startTime;
      var totalDy = pt.y - sw.startY;
      var totalDx = Math.abs(pt.x - sw.startX);
      state.touchSwipe = null;

      if (!sw.moved && elapsed < 260 && totalDx < 14 && Math.abs(totalDy) < 14) {
        rotateActive(1);
      } else if (totalDy > 68 && elapsed < 260 && totalDx < 44) {
        hardDropActive();
      }
    }
  }

  function bindTouchPadButton(el) {
    if (!el) return;
    var act = el.getAttribute('data-act');
    var repeatTimer = null;

    function triggerOnce() {
      sfxUnlock();
      if (act === 'left') moveActive(-1);
      else if (act === 'right') moveActive(1);
      else if (act === 'down') softDropStep();
      else if (act === 'rotcw') rotateActive(1);
      else if (act === 'harddrop') hardDropActive();
      else if (act === 'hold') holdActive();
    }

    function stopRepeat() {
      if (repeatTimer) {
        clearInterval(repeatTimer);
        repeatTimer = null;
      }
    }

    el.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      e.stopPropagation();
      triggerOnce();
      if (act === 'left' || act === 'right' || act === 'down') {
        stopRepeat();
        repeatTimer = setInterval(triggerOnce, 95);
      }
    });
    el.addEventListener('pointerup', stopRepeat);
    el.addEventListener('pointercancel', stopRepeat);
    el.addEventListener('pointerleave', stopRepeat);
  }

  // =========================================================================
  // HUD, Pause, Game Over & Interactive 22-Cat Gallery DOM Sync
  // =========================================================================

  function updateHudDom() {
    var pal = getCurrentTheme();
    document.documentElement.style.setProperty('--theme-color', pal.accent);
    if (dom.themeDot) dom.themeDot.style.background = pal.accent;
    if (dom.titleText) dom.titleText.textContent = t('appTitle');
    if (dom.themeChip) dom.themeChip.textContent = getCurrentThemeName();

    if (dom.btnPause) {
      dom.btnPause.title = t('pauseTip');
      dom.btnPause.setAttribute('aria-pressed', state.paused ? 'true' : 'false');
    }
    if (dom.pauseIcon) dom.pauseIcon.textContent = state.paused ? '▶' : '⏸';
    if (dom.lblPause) dom.lblPause.textContent = state.paused ? t('resumeBtn') : t('pauseBtn');
    if (dom.lblRestart) dom.lblRestart.textContent = t('restartBtn');
    if (dom.btnRestart) dom.btnRestart.title = t('restartTip');

    var totalCats = Math.max(22, getRoster().length);
    if (dom.lblGallery) dom.lblGallery.textContent = t('galleryBtn');
    if (dom.galleryCount) dom.galleryCount.textContent = String(totalCats);
    if (dom.btnGallery) dom.btnGallery.title = t('galleryTip', { n: totalCats });

    if (dom.btnMute) {
      dom.btnMute.title = t('muteTip');
      dom.btnMute.setAttribute('aria-pressed', state.progress.muted ? 'true' : 'false');
    }
    if (dom.muteIcon) dom.muteIcon.textContent = state.progress.muted ? '🔇' : '🔊';

    if (dom.pauseTitle) dom.pauseTitle.textContent = t('pauseTitle');
    if (dom.pauseSub) dom.pauseSub.textContent = t('pauseSub');
    if (dom.btnResume) dom.btnResume.textContent = t('pauseResume');
    if (dom.btnPauseRestart) dom.btnPauseRestart.textContent = t('pauseRestart');
  }

  function showPauseOverlay() {
    if (dom.pauseOverlay) dom.pauseOverlay.classList.remove('hidden');
  }

  function hidePauseOverlay() {
    if (dom.pauseOverlay) dom.pauseOverlay.classList.add('hidden');
  }

  function togglePause(forceState) {
    if (state.gameOver) return;
    var next = typeof forceState === 'boolean' ? forceState : !state.paused;
    if (next === state.paused) return;
    state.paused = next;
    state.keysHeld.left = false;
    state.keysHeld.right = false;
    state.keysHeld.down = false;
    state.horizDir = 0;
    sfxUiClick();
    if (state.paused) {
      showPauseOverlay();
    } else {
      hidePauseOverlay();
      sfxStopPurr(120);
      state.petPurring = false;
    }
    updateHudDom();
  }

  function showGameOverOverlay() {
    if (!dom.gameoverOverlay) return;
    dom.goKicker.textContent = t('goKicker');
    dom.goTitle.textContent = t('goTitle');
    dom.goNewBest.textContent = t('goNewBest');
    dom.goNewBest.classList.toggle('hidden', !state.isNewBestThisRun);

    dom.goLblScore.textContent = t('goScore');
    dom.goLblBest.textContent = t('goBest');
    dom.goLblLines.textContent = t('goLines');
    dom.goLblLevel.textContent = t('goLevel');
    dom.goLblCombo.textContent = t('goCombo');
    dom.goLblMet.textContent = t('goMet');

    dom.goValScore.textContent = state.score.toLocaleString();
    dom.goValBest.textContent = state.progress.bestScore.toLocaleString();
    dom.goValLines.textContent = String(state.lines);
    dom.goValLevel.textContent = 'Lv.' + state.level;
    dom.goValCombo.textContent = String(state.runMaxCombo);
    var totalCats = Math.max(22, getRoster().length);
    dom.goValMet.textContent = state.progress.metCats.length + '/' + totalCats;

    dom.btnGoGallery.textContent = t('goGallery');
    dom.btnGoReplay.textContent = t('goReplay');

    // Render celebratory cat medallion on Game Over card
    if (dom.goCatCanvas) {
      var gCtx = dom.goCatCanvas.getContext('2d');
      if (gCtx) {
        gCtx.clearRect(0, 0, 144, 144);
        var catsApi = getCatsApi();
        var topCat = state.lockedCats.length > 0
          ? state.lockedCats[state.lockedCats.length - 1].cat
          : getCatByIndex(0);
        if (catsApi && typeof catsApi.drawCatAvatar === 'function') {
          try {
            catsApi.drawCatAvatar(gCtx, topCat, 72, 72, 62, {
              unlocked: true,
              showRing: true,
              purrAmt: 0.92,
              time: state.simTime
            });
          } catch (_e) {}
        }
      }
    }

    dom.gameoverOverlay.classList.remove('hidden');
  }

  function hideGameOverOverlay() {
    if (dom.gameoverOverlay) dom.gameoverOverlay.classList.add('hidden');
  }

  function toggleMute() {
    state.progress.muted = !state.progress.muted;
    var sfx = getSfx();
    if (sfx && typeof sfx.setMuted === 'function') {
      sfx.setMuted(state.progress.muted);
      if (!state.progress.muted) sfxUiClick();
    }
    updateHudDom();
    saveProgressSoon();
  }

  function openGalleryModal() {
    sfxUnlock();
    sfxUiClick();
    state.pausedBeforeModal = state.paused;
    if (!state.gameOver) {
      state.paused = true;
      hidePauseOverlay();
    }
    state.modalOpen = 'gallery';
    renderGalleryModal();
    if (dom.modalGallery) dom.modalGallery.classList.remove('hidden');
    updateHudDom();
  }

  function closeGalleryModal() {
    state.modalOpen = null;
    if (dom.modalGallery) dom.modalGallery.classList.add('hidden');
    if (!state.gameOver) {
      state.paused = state.pausedBeforeModal;
      if (state.paused) showPauseOverlay();
    }
    updateHudDom();
  }

  function renderGalleryModal() {
    var catsApi = getCatsApi();
    var roster = getRoster();
    var total = roster.length || 22;
    var metList = Array.isArray(state.progress.metCats) ? state.progress.metCats : [0, 1];

    dom.galleryModalTitle.textContent = t('galleryTitle');
    dom.galleryModalSub.textContent = t('gallerySub', { met: metList.length, total: total });
    dom.tabFilterAll.textContent = t('filterAll', { n: total });
    dom.tabFilterOfficial.textContent = t('filterOfficial');
    dom.tabFilterPlaza.textContent = t('filterPlaza');

    var filterBtns = dom.galleryFilters.querySelectorAll('.filter-tab');
    for (var b = 0; b < filterBtns.length; b++) {
      filterBtns[b].classList.toggle('active', filterBtns[b].getAttribute('data-filter') === state.galleryFilter);
    }

    dom.galleryGrid.innerHTML = '';
    var dpr = state.dpr;

    for (var i = 0; i < total; i++) {
      var cat = roster[i] || getCatByIndex(i);
      var meta = extractCatMeta(cat, i);

      if (state.galleryFilter === 'official' && !meta.isOfficial) continue;
      if (state.galleryFilter === 'plaza' && meta.isOfficial) continue;

      var isMet = metList.indexOf(i) !== -1;

      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'cat-card';

      var badge = document.createElement('span');
      badge.className = 'cat-card-badge' + (meta.isOfficial ? ' is-official' : '');
      badge.textContent = meta.isOfficial ? t('officialTag') : t('plazaTag');
      card.appendChild(badge);

      if (isMet) {
        var metEl = document.createElement('span');
        metEl.className = 'cat-card-met';
        metEl.textContent = '✓';
        metEl.title = t('metLabel');
        card.appendChild(metEl);
      }

      var avatarCv = document.createElement('canvas');
      avatarCv.className = 'cat-avatar-canvas';
      avatarCv.width = Math.round(68 * dpr);
      avatarCv.height = Math.round(68 * dpr);
      var aCtx = avatarCv.getContext('2d');
      aCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (catsApi && typeof catsApi.drawCatAvatar === 'function') {
        try {
          catsApi.drawCatAvatar(aCtx, cat, 34, 34, 28, { unlocked: true, showRing: true, purrAmt: 0, time: state.simTime });
        } catch (_e) {}
      } else {
        aCtx.fillStyle = meta.swatch;
        aCtx.beginPath();
        aCtx.arc(34, 34, 24, 0, TWO_PI);
        aCtx.fill();
      }
      card.appendChild(avatarCv);

      var nameEl = document.createElement('div');
      nameEl.className = 'cat-card-name';
      nameEl.textContent = isZh() ? meta.nameZh : meta.nameEn;
      card.appendChild(nameEl);

      var authorEl = document.createElement('div');
      authorEl.className = 'cat-card-author';
      authorEl.textContent = meta.isOfficial
        ? (isZh() ? 'KuroCat 官方萌猫' : 'Official KuroCat')
        : (meta.author ? t('byAuthor', { author: meta.author }) : t('plazaTag'));
      card.appendChild(authorEl);

      var foot = document.createElement('div');
      foot.className = 'cat-card-footer';
      var codeEl = document.createElement('span');
      codeEl.className = 'cat-code-tag';
      codeEl.textContent = meta.code || (meta.isOfficial ? 'OFFICIAL' : ('#' + (i + 1)));
      var meowEl = document.createElement('span');
      meowEl.className = 'cat-meow-tag';
      meowEl.textContent = t('meowBtn');
      foot.appendChild(codeEl);
      foot.appendChild(meowEl);
      card.appendChild(foot);

      (function (catObj, catIdx, cardNode, avCtx) {
        cardNode.addEventListener('click', function () {
          sfxUnlock();
          sfxPickup(getVoiceFor(catObj, catIdx === 0 ? 4 : (catIdx % 4) + 1));
          if (catsApi && typeof catsApi.drawCatAvatar === 'function' && avCtx) {
            try {
              avCtx.clearRect(0, 0, 68, 68);
              catsApi.drawCatAvatar(avCtx, catObj, 34, 34, 28, { unlocked: true, showRing: true, purrAmt: 0.95, time: state.simTime });
            } catch (_e) {}
          }
          cardNode.classList.add('is-meowing');
          setTimeout(function () {
            cardNode.classList.remove('is-meowing');
            if (catsApi && typeof catsApi.drawCatAvatar === 'function' && avCtx) {
              try {
                avCtx.clearRect(0, 0, 68, 68);
                catsApi.drawCatAvatar(avCtx, catObj, 34, 34, 28, { unlocked: true, showRing: true, purrAmt: 0, time: state.simTime });
              } catch (_e) {}
            }
          }, 420);
        });
      })(cat, i, card, aCtx);

      dom.galleryGrid.appendChild(card);
    }
  }

  // =========================================================================
  // QA & Demo Debug Hook (window.__CAT_TETRIS_DEBUG__)
  // =========================================================================

  function triggerMeowtrisSetup(opts) {
    // Sets up a colorful, realistic 4-row-tall cat stack across cols 0..8 (rows 18..21)
    // with TWO overhanging cats spanning row 17 so a single Hard Drop of the vertical
    // Black Long Cat (I) in col 9 triggers BOTH a true 4-line MEOWTRIS (+800) AND
    // live Zero-Decapitation Re-Loafing (1-cell Ragdoll + 2-cell loaf dropping 4 rows)!
    var o = opts || {};
    state.paused = false;
    state.gameOver = false;
    state.clearing = null;
    hidePauseOverlay();
    hideGameOverOverlay();
    if (typeof o.lines === 'number' && o.lines >= 0) {
      state.lines = Math.floor(o.lines);
      state.level = Math.floor(state.lines / 10) + 1;
      state.themeIdx = getThemeIndexForLevel(state.level);
      bgDirty = true;
    }

    var specs = [
      // Row 17 overhang + Row 18 cols 0..2 -> Ragdoll (1) w/ blue fish (re-loafs to 1-cell kitten!)
      { catIndex: 1, prop: 'fish', cells: [[0, 17], [0, 18], [1, 18], [2, 18]] },
      // Col 0 rows 19..21 + (1,21) -> Silver Mist Maine (2)
      { catIndex: 2, prop: 'none', cells: [[0, 19], [0, 20], [0, 21], [1, 21]] },
      // Cols 1..2 rows 19..20 -> Gentleman Tom (3)
      { catIndex: 3, prop: 'none', cells: [[1, 19], [2, 19], [1, 20], [2, 20]] },
      // Row 21 cols 2..5 -> Cyber Mint Xiaoying (5)
      { catIndex: 5, prop: 'none', cells: [[2, 21], [3, 21], [4, 21], [5, 21]] },
      // Row 18 cols 3..5 + (4,19) -> Nile Night Sand (4)
      { catIndex: 4, prop: 'none', cells: [[3, 18], [4, 18], [5, 18], [4, 19]] },
      // (3,19) + Row 20 cols 3..5 -> Lokumi (6)
      { catIndex: 6, prop: 'yarn', cells: [[3, 19], [3, 20], [4, 20], [5, 20]] },
      // S-shape cols 5..7 rows 18..19 -> Cat 7
      { catIndex: 7, prop: 'star', cells: [[5, 19], [6, 19], [6, 18], [7, 18]] },
      // Row 17 overhang (7,17),(8,17) + (8,18),(8,19) -> Cat 8 (re-loafs to 2-cell loaf!)
      { catIndex: 8, prop: 'none', cells: [[7, 17], [8, 17], [8, 18], [8, 19]] },
      // Z-shape cols 6..7 rows 19..21 -> Cat 9
      { catIndex: 9, prop: 'none', cells: [[7, 19], [7, 20], [6, 20], [6, 21]] },
      // Cozy 3-cell corner loaf cols 7..8 rows 20..21 -> Cat 10
      { catIndex: 10, prop: 'cushion', cells: [[8, 20], [8, 21], [7, 21]] }
    ];

    state.lockedCats = [];
    for (var i = 0; i < specs.length; i++) {
      var sp = specs[i];
      var absCells = sp.cells.map(function (c) { return { gx: c[0], gy: c[1] }; });
      markCatMet(sp.catIndex);
      state.lockedCats.push(makeLockedCat(sp.catIndex, sp.prop, absCells));
    }
    rebuildGridFromLockedCats();

    // Spawn vertical 小黑猫 (I, rot=1) directly aligned over col 9 (bx=2 -> px=7 => gx=9)!
    spawnCustomPiece('I', 0, 'none', 1, 7, HIDDEN_ROWS + 1);
    updateHudDom();
    return true;
  }

  function installDebugHook() {
    global.__CAT_TETRIS_DEBUG__ = {
      getState: function () {
        var lockedSummary = [];
        for (var i = 0; i < state.lockedCats.length; i++) {
          var lc = state.lockedCats[i];
          lockedSummary.push({
            id: lc.id,
            catIndex: lc.catIndex,
            catName: catDisplayName(lc.cat, lc.catIndex),
            size: lc.cells.length,
            ox: lc.ox,
            oy: lc.oy,
            width: lc.rotShape.width,
            height: lc.rotShape.height,
            poseType: lc.rotShape.poseType,
            purrAmt: Number(lc.purrAmt.toFixed(2))
          });
        }
        return {
          score: state.score,
          displayScore: Math.round(state.displayScore),
          bestScore: state.progress.bestScore,
          lines: state.lines,
          level: state.level,
          combo: state.combo,
          maxCombo: state.runMaxCombo,
          b2bActive: state.b2bActive,
          paused: state.paused,
          gameOver: state.gameOver,
          clearing: state.clearing ? { rows: state.clearing.rows.slice(), lineCount: state.clearing.lineCount } : null,
          modalOpen: state.modalOpen,
          muted: state.progress.muted,
          metCount: state.progress.metCats.length,
          themeIdx: state.themeIdx,
          holdItem: state.holdItem ? { shapeKey: state.holdItem.shapeKey, catIndex: state.holdItem.catIndex } : null,
          holdUsed: state.holdUsed,
          nextQueue: state.bagQueue.slice(0, 3).map(function (it) {
            return { shapeKey: it.shapeKey, catIndex: it.catIndex, prop: it.prop };
          }),
          active: state.active ? {
            shapeKey: state.active.shapeKey,
            catIndex: state.active.catIndex,
            catName: catDisplayName(state.active.cat, state.active.catIndex),
            prop: state.active.prop,
            px: state.active.px,
            py: state.active.py,
            rot: state.active.rot,
            ghostY: computeGhostY(state.active)
          } : null,
          lockedCount: state.lockedCats.length,
          lockedCats: lockedSummary,
          layout: {
            viewW: state.viewW,
            viewH: state.viewH,
            cellSize: state.cellSize,
            boardX: state.boardX,
            boardY: state.boardY,
            boardW: state.boardW,
            boardH: state.boardH,
            rugRect: state.rugRect,
            isPortrait: state.isPortrait
          }
        };
      },
      resetGame: function () {
        resetGame();
        return true;
      },
      setBagQueue: function (list) {
        if (!Array.isArray(list)) return false;
        var out = [];
        for (var i = 0; i < list.length; i++) {
          var item = list[i];
          if (typeof item === 'string' && SRS_ROTATIONS[item]) {
            var ci = pickCatForShape(item);
            out.push({ shapeKey: item, catIndex: ci, prop: pickPropFor(item, ci) });
          } else if (item && typeof item === 'object' && SRS_ROTATIONS[item.shapeKey || item.shape]) {
            var sk = item.shapeKey || item.shape;
            var idx = typeof item.catIndex === 'number' ? item.catIndex : pickCatForShape(sk);
            out.push({ shapeKey: sk, catIndex: idx, prop: item.prop || pickPropFor(sk, idx) });
          }
        }
        state.bagQueue = out;
        ensureBagQueue(7);
        return true;
      },
      spawnPiece: function (shapeKey, catIndex, prop, rot, px, py) {
        return spawnCustomPiece(shapeKey, catIndex, prop, rot, px, py);
      },
      move: function (dx) {
        return moveActive(dx < 0 ? -1 : 1);
      },
      rotate: function (dir) {
        return rotateActive(dir < 0 ? -1 : 1);
      },
      hardDrop: function () {
        return hardDropActive();
      },
      hold: function () {
        return holdActive();
      },
      toggleGallery: function (open) {
        var want = typeof open === 'boolean' ? open : (state.modalOpen !== 'gallery');
        if (want) openGalleryModal();
        else closeGalleryModal();
        return state.modalOpen === 'gallery';
      },
      togglePause: function (forcePaused) {
        togglePause(forcePaused);
        return state.paused;
      },
      triggerMeowtrisSetup: function (opts) {
        return triggerMeowtrisSetup(opts);
      }
    };
  }

  // =========================================================================
  // Bootstrap & Wiring
  // =========================================================================

  function cacheDom() {
    dom.app = document.getElementById('app');
    dom.canvas = document.getElementById('game-canvas');
    dom.themeDot = document.getElementById('hud-theme-dot');
    dom.titleText = document.getElementById('hud-title-text');
    dom.themeChip = document.getElementById('hud-theme-chip');
    dom.btnPause = document.getElementById('btn-pause');
    dom.pauseIcon = document.getElementById('hud-pause-icon');
    dom.lblPause = document.getElementById('lbl-pause');
    dom.btnRestart = document.getElementById('btn-restart');
    dom.lblRestart = document.getElementById('lbl-restart');
    dom.btnGallery = document.getElementById('btn-gallery');
    dom.lblGallery = document.getElementById('lbl-gallery');
    dom.galleryCount = document.getElementById('hud-gallery-count');
    dom.btnMute = document.getElementById('btn-mute');
    dom.muteIcon = document.getElementById('hud-mute-icon');

    dom.pauseOverlay = document.getElementById('pause-overlay');
    dom.pauseTitle = document.getElementById('pause-title');
    dom.pauseSub = document.getElementById('pause-sub');
    dom.btnResume = document.getElementById('btn-resume');
    dom.btnPauseRestart = document.getElementById('btn-pause-restart');

    dom.gameoverOverlay = document.getElementById('gameover-overlay');
    dom.goCatCanvas = document.getElementById('gameover-cat-canvas');
    dom.goKicker = document.getElementById('gameover-kicker');
    dom.goTitle = document.getElementById('gameover-title');
    dom.goNewBest = document.getElementById('gameover-new-best');
    dom.goLblScore = document.getElementById('go-lbl-score');
    dom.goLblBest = document.getElementById('go-lbl-best');
    dom.goLblLines = document.getElementById('go-lbl-lines');
    dom.goLblLevel = document.getElementById('go-lbl-level');
    dom.goLblCombo = document.getElementById('go-lbl-combo');
    dom.goLblMet = document.getElementById('go-lbl-met');
    dom.goValScore = document.getElementById('go-val-score');
    dom.goValBest = document.getElementById('go-val-best');
    dom.goValLines = document.getElementById('go-val-lines');
    dom.goValLevel = document.getElementById('go-val-level');
    dom.goValCombo = document.getElementById('go-val-combo');
    dom.goValMet = document.getElementById('go-val-met');
    dom.btnGoGallery = document.getElementById('btn-go-gallery');
    dom.btnGoReplay = document.getElementById('btn-go-replay');

    dom.modalGallery = document.getElementById('modal-gallery');
    dom.galleryModalTitle = document.getElementById('gallery-modal-title');
    dom.galleryModalSub = document.getElementById('gallery-modal-sub');
    dom.btnCloseGallery = document.getElementById('btn-close-gallery');
    dom.galleryFilters = document.getElementById('gallery-filters');
    dom.tabFilterAll = document.getElementById('tab-filter-all');
    dom.tabFilterOfficial = document.getElementById('tab-filter-official');
    dom.tabFilterPlaza = document.getElementById('tab-filter-plaza');
    dom.galleryGrid = document.getElementById('gallery-grid');

    mainCanvas = dom.canvas;
    mainCtx = mainCanvas ? mainCanvas.getContext('2d') : null;
  }

  function bindEvents() {
    mainCanvas.addEventListener('pointerdown', onPointerDown);
    mainCanvas.addEventListener('pointermove', onPointerMove);
    mainCanvas.addEventListener('pointerup', onPointerUp);
    mainCanvas.addEventListener('pointercancel', onPointerUp);
    mainCanvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    global.addEventListener('keydown', onKeyDown);
    global.addEventListener('keyup', onKeyUp);
    global.addEventListener('blur', function () {
      state.keysHeld.left = false;
      state.keysHeld.right = false;
      state.keysHeld.down = false;
      state.horizDir = 0;
    });
    global.addEventListener('resize', function () {
      computeLayout();
      renderFrame();
    });
    global.addEventListener('beforeunload', function () {
      saveProgressNow();
      var sfx = getSfx();
      if (sfx && typeof sfx.stopAll === 'function') sfx.stopAll();
    });

    // Top bar actions
    dom.btnPause.addEventListener('click', function () { togglePause(); });
    dom.btnRestart.addEventListener('click', function () {
      sfxUnlock();
      sfxUiClick();
      resetGame();
    });
    dom.btnGallery.addEventListener('click', openGalleryModal);
    dom.btnMute.addEventListener('click', toggleMute);

    // Pause card actions
    dom.btnResume.addEventListener('click', function () { togglePause(false); });
    dom.btnPauseRestart.addEventListener('click', function () {
      sfxUnlock();
      sfxUiClick();
      resetGame();
    });

    // Game Over card actions
    dom.btnGoReplay.addEventListener('click', function () {
      sfxUnlock();
      sfxUiClick();
      resetGame();
    });
    dom.btnGoGallery.addEventListener('click', openGalleryModal);

    // Gallery modal actions
    dom.btnCloseGallery.addEventListener('click', closeGalleryModal);
    dom.modalGallery.addEventListener('click', function (e) {
      if (e.target === dom.modalGallery) closeGalleryModal();
    });
    dom.galleryFilters.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.filter-tab') : null;
      if (!btn) return;
      var filter = btn.getAttribute('data-filter');
      if (!filter) return;
      sfxUiClick();
      state.galleryFilter = filter;
      renderGalleryModal();
    });

    // Responsive Touch Arcade Pad buttons
    var touchBtns = document.querySelectorAll('#touch-pad .touch-btn');
    for (var i = 0; i < touchBtns.length; i++) {
      bindTouchPadButton(touchBtns[i]);
    }
  }

  async function bootstrap() {
    cacheDom();
    state.locale = resolveLocaleFromRaw(navigator.language || 'zh-CN');

    // Safe KuroSkill v2 initialization
    try {
      var api = global.KuroSkill;
      if (api && typeof api.ready === 'function') {
        var readyInfo = await api.ready();
        if (readyInfo && readyInfo.locale) {
          state.locale = resolveLocaleFromRaw(readyInfo.locale);
        }
      }
      if (api && api.pet && typeof api.pet.getMeta === 'function') {
        var meta = await api.pet.getMeta();
        if (meta && meta.locale) {
          state.locale = resolveLocaleFromRaw(meta.locale);
        }
      }
      if (api && api.storage && typeof api.storage.get === 'function') {
        var saved = await api.storage.get('progress');
        if (saved && typeof saved === 'object') {
          if (typeof saved.bestScore === 'number' && saved.bestScore >= 0) {
            state.progress.bestScore = Math.floor(saved.bestScore);
          }
          if (typeof saved.bestLines === 'number' && saved.bestLines >= 0) {
            state.progress.bestLines = Math.floor(saved.bestLines);
          }
          if (typeof saved.maxCombo === 'number' && saved.maxCombo >= 0) {
            state.progress.maxCombo = Math.floor(saved.maxCombo);
          }
          if (Array.isArray(saved.metCats)) {
            state.progress.metCats = saved.metCats.slice();
            markCatMet(0);
            markCatMet(1);
          }
          if (typeof saved.muted === 'boolean') {
            state.progress.muted = saved.muted;
          }
        }
      }
      if (api && typeof api.on === 'function') {
        api.on('locale', function (loc) {
          if (loc) {
            state.locale = resolveLocaleFromRaw(loc);
            updateHudDom();
            if (state.modalOpen === 'gallery') renderGalleryModal();
            syncDesktopDock();
          }
        });
      }
    } catch (_e) {}

    var sfx = getSfx();
    if (sfx) {
      if (typeof sfx.setMuted === 'function') sfx.setMuted(state.progress.muted);
      if (typeof sfx.preload === 'function') {
        try { sfx.preload(); } catch (_e) {}
      }
    }

    bindEvents();
    computeLayout();
    initDustMotes();
    installDebugHook();

    // Auto-start immediately into active Level 1 gameplay with falling Black Long Cat!
    resetGame();
    renderFrame();
    rafId = global.requestAnimationFrame(loop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(typeof window !== 'undefined' ? window : globalThis);
