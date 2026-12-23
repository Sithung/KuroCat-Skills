/**
 * 雪境双猫 · 雪人保卫战（Snowfield Snowman Guard）
 * KuroCat Skills API v3.1 · visit.coop 双猫联机 · 纯本地沙箱零外网
 * Author: 小曲（风格：雪境）· License: MIT
 *
 * 架构要点
 *  1. 弹道全部使用解析式（x = x0 + vx·τ，y = y0 + vy·τ + ½gτ²），不累积积分误差，
 *     双端只需同步「投掷向量」即可得到同一朵抛物线；命中判定由投掷方权威裁定。
 *  2. 每方阵地并排三只雪人，各 100% 耐久：满力一球砸掉 30%，轻抛只有 14%，
 *     被打的那只单独扣耐久，三只全砸到 0% 才赢下本局。
 *  3. 陌生人房间只发结构化数字与短枚举：{t:'th'|'hit'|'p'|'rs'|'hi'|'ex'}，
 *     零自由文本；气泡仅走官方 presetId。
 */
(function () {
  'use strict';

  var SDK = typeof window.KuroSkill !== 'undefined' ? window.KuroSkill : null;

  /* ============================ 世界常量 ============================ */

  var VIEW_W = 1000;
  // 每方阵地并排三个雪人：[x, 体型系数]；左右镜像，中间的雪人最大
  var SNOWMEN = {
    L: [
      { x: 100, k: 0.9 },
      { x: 178, k: 1 },
      { x: 254, k: 0.82 },
    ],
    R: [
      { x: 900, k: 0.9 },
      { x: 822, k: 1 },
      { x: 746, k: 0.82 },
    ],
  };
  var SNOW_N = 3;
  var PAW_X = { L: 338, R: 662 };
  var GRAV = 800;
  var SPEED_MIN = 430;
  var SPEED_MAX = 880;
  var BALL_R = 8;
  var CHARGE_MS = 1150;
  var COOLDOWN_MS = 760;
  // 雪人耐久按百分比结算：满力一球最多砸掉 30%，轻抛只有 14%
  var HP_MAX = 100;
  var DMG_MIN = 14;
  var DMG_MAX = 30;
  var WIN_ROUNDS = 2;
  var STORE_KEY = 'snowman_guard_profile';

  // 雪人三球：[半径, 球心距地面高度]
  var SNOW_PARTS = [
    [34, 34],
    [26, 84],
    [20, 124],
  ];

  var PRESET_FALLBACK = [
    { id: 'hi', emoji: '👋', shortLabel: '打个招呼' },
    { id: 'focus', emoji: '🎯', shortLabel: '一起专注' },
    { id: 'cute', emoji: '🐾', shortLabel: '卖个萌' },
    { id: 'coffee', emoji: '☕', shortLabel: '歇一会儿' },
    { id: 'piano', emoji: '🎹', shortLabel: '弹一段' },
    { id: 'bye', emoji: '👋', shortLabel: '先走一步' },
  ];

  /* ============================ 小工具 ============================ */

  function el(id) {
    return document.getElementById(id);
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function r2(v) {
    return Math.round(v * 100) / 100;
  }
  function r1(v) {
    return Math.round(v * 10) / 10;
  }
  function nowMs() {
    return typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
  }
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function roundRect(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  /* ============================ 视图 / 画布 ============================ */

  var V = { scale: 1, visH: 560, ground: 440, dpr: 1 };

  var canvas = el('sg-canvas');
  var ctx = canvas ? canvas.getContext('2d') : null;
  var stageEl = el('sg-stage');

  function layout() {
    if (!canvas || !stageEl) return;
    var w = Math.max(280, stageEl.clientWidth || 320);
    var h = Math.max(160, stageEl.clientHeight || 240);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    V.dpr = dpr;
    V.scale = canvas.width / VIEW_W;
    V.visH = canvas.height / V.scale;
    // 地平线固定落在视口 78% 处（下方留出雪地与名字牌空间），并把天空撑满
    var g = Math.min(V.visH * 0.78, V.visH - 90);
    V.ground = Math.max(330, g);
  }

  function pointerLogical(ev) {
    var rect = canvas.getBoundingClientRect();
    var x = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * VIEW_W;
    var y = ((ev.clientY - rect.top) / Math.max(1, rect.height)) * V.visH;
    return { x: x, y: y };
  }

  /* ============================ 游戏状态 ============================ */

  var S = {
    mode: 'solo', // 'solo' | 'live'
    waiting: false,
    waitingInvite: false,
    room: null,
    mySide: 'L',
    peerSide: 'R',
    self: { name: '你', avatar: '', paw: '', breed: '' },
    peer: { name: '雪境 AI', avatar: '', paw: '', breed: '' },
    scores: { L: 0, R: 0 },
    roundOver: false,
    matchOver: false,
    winner: null,
    roundStart: 0,
    charging: false,
    chargeStart: 0,
    power: 0,
    coolUntil: 0,
    hp: { L: freshHp(HP_MAX), R: freshHp(HP_MAX) },
    hitAt: { L: freshHp(0), R: freshHp(0) },
    hitDmg: { L: freshHp(0), R: freshHp(0) },
    pointer: { x: 500, y: 220, inside: false },
    aim: { x: 0.7, y: -0.7 },
    balls: [],
    particles: [],
    flakes: [],
    bubbles: { L: null, R: null },
    peerAim: null,
    muted: false,
    stats: { wins: 0, losses: 0, matches: 0 },
    ballSeq: 1,
    flick: { L: 0, R: 0 },
    peerThrowAt: 0,
    lastSendAt: 0,
  };

  var AI = { nextThrow: 0 };

  /* ============================ 音效（离线 WebAudio 合成） ============================ */

  var audio = { ctx: null, noise: null };

  function ensureAudio() {
    try {
      if (!audio.ctx) {
        var Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return null;
        audio.ctx = new Ctor();
      }
      if (audio.ctx.state === 'suspended') {
        void audio.ctx.resume();
      }
      return audio.ctx;
    } catch (_e) {
      return null;
    }
  }

  function noiseBuffer(ac) {
    if (audio.noise) return audio.noise;
    var len = Math.floor(ac.sampleRate * 0.6);
    var buf = ac.createBuffer(1, len, ac.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    audio.noise = buf;
    return buf;
  }

  function tone(ac, type, f0, f1, dur, gain, delay) {
    var t0 = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator();
    var g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t0);
    if (f1 && f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + Math.min(0.03, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noiseHit(ac, freq, q, dur, gain, delay, type) {
    var t0 = ac.currentTime + (delay || 0);
    var src = ac.createBufferSource();
    src.buffer = noiseBuffer(ac);
    var bp = ac.createBiquadFilter();
    bp.type = type || 'bandpass';
    bp.frequency.setValueAtTime(freq, t0);
    bp.Q.value = q;
    var g = ac.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(bp).connect(g).connect(ac.destination);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  function sfx(kind) {
    if (S.muted) return;
    var ac = ensureAudio();
    if (!ac) return;
    try {
      if (kind === 'whoosh') noiseHit(ac, 760, 0.9, 0.24, 0.1);
      else if (kind === 'crunch') {
        noiseHit(ac, 1500, 1.2, 0.12, 0.16);
        tone(ac, 'triangle', 220, 120, 0.12, 0.07);
      } else if (kind === 'place') {
        tone(ac, 'sine', 150, 78, 0.16, 0.16);
        noiseHit(ac, 480, 0.7, 0.1, 0.07);
      } else if (kind === 'poof') {
        noiseHit(ac, 420, 0.5, 0.42, 0.2, 0, 'lowpass');
        tone(ac, 'sine', 320, 90, 0.4, 0.1);
      } else if (kind === 'win') {
        tone(ac, 'triangle', 523.25, 523.25, 0.16, 0.12, 0);
        tone(ac, 'triangle', 659.25, 659.25, 0.16, 0.12, 0.13);
        tone(ac, 'triangle', 783.99, 783.99, 0.22, 0.12, 0.26);
        tone(ac, 'triangle', 1046.5, 1046.5, 0.34, 0.1, 0.4);
      } else if (kind === 'lose') {
        tone(ac, 'sine', 392, 392, 0.2, 0.1, 0);
        tone(ac, 'sine', 311.13, 311.13, 0.3, 0.1, 0.16);
      } else if (kind === 'tick') {
        tone(ac, 'square', 880, 880, 0.05, 0.05);
      }
    } catch (_e) {
      /* 忽略音频异常 */
    }
  }

  /* ============================ 图片资源 ============================ */

  var imgCache = {};

  function getImg(url) {
    if (!url || typeof url !== 'string' || url.indexOf('data:image/') !== 0) return null;
    var item = imgCache[url];
    if (!item) {
      var img = new Image();
      img.decoding = 'async';
      img.src = url;
      item = { img: img, ok: false };
      img.onload = function () {
        item.ok = true;
      };
      imgCache[url] = item;
    }
    return item.ok && item.img.naturalWidth > 0 ? item.img : null;
  }

  /* ============================ 网格 / 几何 ============================ */

  function snowParts(side, idx) {
    var out = [];
    var cx = SNOWMEN[side][idx].x;
    for (var i = 0; i < SNOW_PARTS.length; i++) {
      out.push({ x: cx, y: V.ground - SNOW_PARTS[i][1], r: SNOW_PARTS[i][0] });
    }
    return out;
  }

  // 实际体型：基础体型 × 耐久缩水（被砸塌的雪人不参与碰撞）
  function snowK(side, idx) {
    return SNOWMEN[side][idx].k * (0.84 + 0.16 * clamp(S.hp[side][idx] / HP_MAX, 0, 1));
  }

  function snowHitParts(side, idx) {
    var k = snowK(side, idx);
    var cx = SNOWMEN[side][idx].x;
    var out = [];
    for (var i = 0; i < SNOW_PARTS.length; i++) {
      out.push({ x: cx, y: V.ground - SNOW_PARTS[i][1] * k, r: SNOW_PARTS[i][0] * k });
    }
    return out;
  }

  function freshHp(value) {
    var arr = [];
    for (var i = 0; i < SNOW_N; i++) arr.push(value);
    return arr;
  }

  function aliveCount(side) {
    var n = 0;
    for (var i = 0; i < SNOW_N; i++) {
      if (S.hp[side][i] > 0) n++;
    }
    return n;
  }

  /* ============================ 弹道 / 投掷 ============================ */

  function ballPos(b, tau) {
    return { x: b.x0 + b.vx * tau, y: b.y0 + b.vy * tau + 0.5 * GRAV * tau * tau };
  }

  function aimVector() {
    var paw = { x: PAW_X[S.mySide], y: V.ground - 30 };
    var dx = S.pointer.x - paw.x;
    var dy = S.pointer.y - paw.y;
    var sign = S.mySide === 'L' ? 1 : -1;
    if (dx * sign < 40) dx = sign * 40;
    if (dy > -50) dy = -50;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    return { x: dx / len, y: dy / len };
  }

  // 蓄力越满，砸掉对方雪人的耐久百分比越高
  function dmgOf(power) {
    return Math.round(DMG_MIN + (DMG_MAX - DMG_MIN) * clamp(power, 0, 1));
  }

  function spawnBall(side, x, y, vx, vy, dmg) {
    var b = {
      id: S.ballSeq++,
      owner: side,
      x0: x,
      y0: y,
      vx: vx,
      vy: vy,
      dmg: dmg || DMG_MIN,
      t0: nowMs(),
      px: x,
      py: y,
    };
    S.balls.push(b);
    S.flick[side] = nowMs();
    return b;
  }

  // 单人练手时 AI 由本机驱动，其雪球同样具备权威判定；联机时仅本方雪球权威
  function isAuthority(b) {
    return S.mode === 'solo' || b.owner === S.mySide;
  }

  function throwSelf(power) {
    var t = nowMs();
    if (S.roundOver || t < S.coolUntil) return;
    var dir = aimVector();
    var speed = SPEED_MIN + (SPEED_MAX - SPEED_MIN) * clamp(power, 0.08, 1);
    var vx = dir.x * speed;
    var vy = dir.y * speed;
    var x0 = PAW_X[S.mySide];
    var y0 = V.ground - 30;
    spawnBall(S.mySide, x0, y0, vx, vy, dmgOf(power));
    S.coolUntil = t + COOLDOWN_MS;
    S.charging = false;
    S.chargeStart = 0;
    S.power = 0;
    sfx('whoosh');
    if (S.mode === 'live') {
      sendNet({ t: 'th', i: S.ballSeq - 1, x: r1(x0), y: r1(y0), vx: r1(vx), vy: r1(vy) });
    }
    syncPowerUi();
  }

  /* ============================ 粒子 / 飘雪 ============================ */

  function puffAt(x, y, count, color) {
    for (var i = 0; i < count; i++) {
      var a = Math.random() * Math.PI * 2;
      var sp = 30 + Math.random() * 130;
      S.particles.push({
        x: x,
        y: y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 40,
        life: 0,
        max: 0.45 + Math.random() * 0.45,
        r: 2 + Math.random() * 3.4,
        color: color || '#ffffff',
      });
    }
  }

  function resetFlakes() {
    S.flakes = [];
    for (var i = 0; i < 70; i++) {
      S.flakes.push({
        x: Math.random() * VIEW_W,
        y: Math.random() * 620,
        r: 0.9 + Math.random() * 2.1,
        sp: 16 + Math.random() * 34,
        drift: 8 + Math.random() * 20,
        ph: Math.random() * Math.PI * 2,
        a: 0.18 + Math.random() * 0.5,
      });
    }
  }

  /* ============================ 联机协议 ============================ */

  function sendNet(payload) {
    if (S.mode !== 'live' || !S.room) return;
    if (!SDK || !SDK.visit || typeof SDK.visit.send !== 'function') return;
    var t = nowMs();
    if (t - S.lastSendAt < 50) return;
    S.lastSendAt = t;
    try {
      Promise.resolve(SDK.visit.send(payload)).catch(function () {});
    } catch (_e) {
      /* 忽略节流与断线异常 */
    }
  }

  function handleNet(payload) {
    if (!payload || typeof payload !== 'object') return;
    var t = payload.t;
    if (t === 'th') {
      var x = Number(payload.x);
      var y = Number(payload.y);
      var vx = Number(payload.vx);
      var vy = Number(payload.vy);
      if (!isFinite(x) || !isFinite(y) || !isFinite(vx) || !isFinite(vy)) return;
      spawnBall(S.peerSide, x, y, vx, vy);
      S.peerThrowAt = nowMs();
      sfx('whoosh');
    } else if (t === 'hit') {
      // 对方权威结算：同步「哪一只雪人 + 它剩余的绝对百分比」（幂等，只降不升）
      var idx = Number(payload.i);
      var h = Number(payload.h);
      if (!isFinite(idx) || !isFinite(h)) return;
      idx = clamp(Math.round(idx), 0, SNOW_N - 1);
      var left = clamp(Math.round(h), 0, HP_MAX);
      var mine = S.hp[S.mySide][idx];
      if (left < mine) applyDamage(S.mySide, idx, mine - left, true);
    } else if (t === 'p') {
      var a = Number(payload.a);
      var p = Number(payload.p);
      if (!isFinite(a) || !isFinite(p)) return;
      S.peerAim = { a: clamp(a, -3.15, 3.15), p: clamp(p, 0, 1), at: nowMs() };
    } else if (t === 'rs') {
      remoteNextRound(Number(payload.m) === 1);
    } else if (t === 'hi') {
      if (S.mode !== 'live' && S.room) enterLive(S.room);
    } else if (t === 'ex') {
      leaveLive('对方先回雪屋了');
    }
  }

  /* ============================ 回合流程 ============================ */

  function resetRound() {
    S.balls.length = 0;
    S.particles.length = 0;
    S.roundOver = false;
    S.winner = null;
    S.charging = false;
    S.chargeStart = 0;
    S.power = 0;
    S.coolUntil = 0;
    S.hp.L = freshHp(HP_MAX);
    S.hp.R = freshHp(HP_MAX);
    S.hitAt.L = freshHp(0);
    S.hitAt.R = freshHp(0);
    S.hitDmg.L = freshHp(0);
    S.hitDmg.R = freshHp(0);
    S.roundStart = nowMs();
    S.peerAim = null;
    S.bubbles.L = null;
    S.bubbles.R = null;
    AI.nextThrow = nowMs() + 2100;
    hideBanner();
    syncPowerUi();
    syncScoreUi();
  }

  // 打到某一只雪人：按本次雪球的百分比扣它自己的耐久，三只全砸空即本局结束
  function applyDamage(side, idx, amount, fromPeer) {
    if (S.roundOver) return;
    if (idx < 0 || idx >= SNOW_N) return;
    var before = S.hp[side][idx];
    if (before <= 0) return;
    var left = clamp(before - Math.max(0, Math.round(amount)), 0, HP_MAX);
    if (left === before) return;
    S.hp[side][idx] = left;
    S.hitAt[side][idx] = nowMs();
    S.hitDmg[side][idx] = before - left;
    var cx = SNOWMEN[side][idx].x;
    var kk = SNOWMEN[side][idx].k;
    var n = 10 + Math.round((before - left) * 1.1);
    puffAt(cx, V.ground - 96 * kk, n, '#ffffff');
    puffAt(cx, V.ground - 40 * kk, Math.round(n * 0.6), '#dbeafe');
    sfx(fromPeer ? 'crunch' : 'poof');
    if (left <= 0) {
      var rest = aliveCount(side);
      if (rest > 0) {
        if (side === S.mySide) toast('你有一个雪人被砸塌了 · 还剩 ' + rest + ' 个', 1900, true);
        else toast('砸塌对方一个雪人 · 还剩 ' + rest + ' 个', 1700);
      } else {
        endRound(side === 'L' ? 'R' : 'L');
      }
    }
  }

  function endRound(winner) {
    if (S.roundOver) return;
    S.roundOver = true;
    S.winner = winner;
    S.charging = false;
    S.chargeStart = 0;
    S.power = 0;
    S.scores[winner] = (S.scores[winner] || 0) + 1;
    var myWin = winner === S.mySide;
    sfx(myWin ? 'win' : 'lose');
    petReact(myWin ? 'cheer' : 'curious');
    petSfx(myWin ? 'chime' : 'notice');
    if (S.scores[winner] >= WIN_ROUNDS) {
      S.matchOver = true;
      if (myWin) {
        S.stats.wins += 1;
        S.stats.matches += 1;
      } else {
        S.stats.losses += 1;
        S.stats.matches += 1;
      }
      saveStats();
      if (myWin) {
        bubbleShow('🏆', '雪境守护者！', '连下两城，对方三个雪人全倒了', 'amber');
      }
    }
    syncScoreUi();
    showBanner(myWin);
  }

  function nextRound(silent) {
    var wasMatch = S.matchOver;
    if (wasMatch) {
      S.scores.L = 0;
      S.scores.R = 0;
      S.matchOver = false;
    }
    resetRound();
    if (!silent && S.mode === 'live') sendNet({ t: 'rs', m: wasMatch ? 1 : 0 });
  }

  function remoteNextRound(resetMatch) {
    if (resetMatch) {
      S.scores.L = 0;
      S.scores.R = 0;
    }
    S.matchOver = false;
    resetRound();
    toast('对方已重新开一局', 1500);
  }

  /* ============================ 雪球推进与判定 ============================ */

  function testHit(b, x, y) {
    var enemy = b.owner === 'L' ? 'R' : 'L';
    for (var s = 0; s < SNOW_N; s++) {
      if (S.hp[enemy][s] <= 0) continue;
      var parts = snowHitParts(enemy, s);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        var dx = x - p.x;
        var dy = y - p.y;
        var rr = p.r + BALL_R;
        if (dx * dx + dy * dy <= rr * rr) return { kind: 'snow', i: s };
      }
    }
    if (y >= V.ground - BALL_R * 0.5) return { kind: 'ground' };
    return null;
  }

  function resolveHit(b, hit) {
    var enemy = b.owner === 'L' ? 'R' : 'L';
    if (hit.kind === 'snow') {
      var cx = SNOWMEN[enemy][hit.i].x;
      var kk = SNOWMEN[enemy][hit.i].k;
      puffAt(cx, V.ground - 90 * kk, 10, '#ffffff');
      if (isAuthority(b)) {
        applyDamage(enemy, hit.i, b.dmg, false);
        if (b.owner === S.mySide && S.mode === 'live') {
          sendNet({ t: 'hit', i: hit.i, h: S.hp[enemy][hit.i] });
        }
      } else {
        // 对手打来的球在本机只先抖一下，耐久以对方权威包为准
        S.hitAt[enemy][hit.i] = nowMs();
        sfx('crunch');
      }
    } else if (hit.kind === 'ground') {
      puffAt(b.px, V.ground - 4, 9, '#f8fbff');
    }
  }

  function stepBalls() {
    var t = nowMs();
    for (var i = S.balls.length - 1; i >= 0; i--) {
      var b = S.balls[i];
      var tau = (t - b.t0) / 1000;
      var pos = ballPos(b, tau);
      var hit = null;
      for (var s = 1; s <= 3 && !hit; s++) {
        var k = s / 3;
        hit = testHit(b, b.px + (pos.x - b.px) * k, b.py + (pos.y - b.py) * k);
      }
      if (hit) {
        b.px = pos.x;
        b.py = pos.y;
        resolveHit(b, hit);
        S.balls.splice(i, 1);
        continue;
      }
      b.px = pos.x;
      b.py = pos.y;
      if (pos.y > V.visH + 40 || pos.x < -90 || pos.x > VIEW_W + 90 || tau > 9) {
        S.balls.splice(i, 1);
      }
    }
  }

  /* ============================ AI 陪练 ============================ */

  function aiAimAt(targetX, targetY) {
    var x0 = PAW_X.R;
    var y0 = V.ground - 30;
    var dx = Math.abs(targetX - x0);
    var dy = targetY - y0;
    var angle = (48 + Math.random() * 16) * (Math.PI / 180);
    var denom = dy + dx * Math.tan(angle);
    if (denom <= 1) return null;
    var v = Math.sqrt((0.5 * GRAV * dx * dx) / (Math.cos(angle) * Math.cos(angle) * denom));
    if (!isFinite(v)) return null;
    v *= 1 + (Math.random() - 0.5) * 0.14;
    if (Math.random() < 0.24) v *= 0.8 + Math.random() * 0.42; // 偶发手滑，给玩家留机会
    angle += (Math.random() - 0.5) * 0.1;
    return { vx: -Math.cos(angle) * v, vy: -Math.sin(angle) * v };
  }

  function aiThrow() {
    // 在玩家还活着的雪人里随机挑一只下手
    var pool = [];
    for (var i = 0; i < SNOW_N; i++) {
      if (S.hp[S.mySide][i] > 0) pool.push(i);
    }
    if (!pool.length) return;
    var pick = pool[Math.floor(Math.random() * pool.length)];
    var def = SNOWMEN[S.mySide][pick];
    var targetX = def.x + (Math.random() - 0.5) * 34;
    var targetY = V.ground - 76 * def.k + (Math.random() - 0.5) * 56;
    var sol = aiAimAt(targetX, targetY);
    if (!sol) return;
    spawnBall(S.peerSide, PAW_X.R, V.ground - 30, sol.vx, sol.vy, dmgOf(0.45 + Math.random() * 0.45));
    S.peerThrowAt = nowMs();
    sfx('whoosh');
  }

  function stepAi(t) {
    if (S.mode === 'live' || S.roundOver) return;
    if (t < S.roundStart + 2600) return;
    if (t > AI.nextThrow) {
      AI.nextThrow = t + 2600 + Math.random() * 1900;
      aiThrow();
    }
  }

  /* ============================ 绘制：天空 / 环境 ============================ */

  var tSky = 0;

  function drawSky() {
    var g = ctx.createLinearGradient(0, -40, 0, V.ground + 10);
    g.addColorStop(0, '#04101d');
    g.addColorStop(0.42, '#0a2740');
    g.addColorStop(0.76, '#14506f');
    g.addColorStop(1, '#2b7f9e');
    ctx.fillStyle = g;
    ctx.fillRect(0, -40, VIEW_W, V.ground + 40);
  }

  function drawStars() {
    ctx.save();
    for (var i = 0; i < 46; i++) {
      var x = ((i * 137.5) % VIEW_W) + 0;
      var y = ((i * 71.3) % Math.max(120, V.ground * 0.72)) + 6;
      var a = 0.18 + (Math.sin(tSky * 0.0011 + i) + 1) * 0.16;
      ctx.globalAlpha = a;
      ctx.fillStyle = i % 5 === 0 ? '#a5f3fc' : '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, i % 7 === 0 ? 1.5 : 1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawMoon() {
    var mx = VIEW_W - 132;
    var my = Math.max(58, V.ground * 0.16);
    var halo = ctx.createRadialGradient(mx, my, 4, mx, my, 96);
    halo.addColorStop(0, 'rgba(226,246,255,0.45)');
    halo.addColorStop(0.45, 'rgba(160,220,250,0.12)');
    halo.addColorStop(1, 'rgba(160,220,250,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(mx, my, 96, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2fbff';
    ctx.beginPath();
    ctx.arc(mx, my, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(190,225,245,0.35)';
    ctx.beginPath();
    ctx.arc(mx - 6, my - 5, 4.2, 0, Math.PI * 2);
    ctx.arc(mx + 7, my + 4, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawAurora() {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var band = 0; band < 3; band++) {
      var top = 40 + band * 34;
      var amp = 26 + band * 12;
      var grad = ctx.createLinearGradient(0, top - amp, 0, top + 92);
      var hue = band === 0 ? '56,189,248' : band === 1 ? '125,211,252' : '167,243,208';
      grad.addColorStop(0, 'rgba(' + hue + ',0)');
      grad.addColorStop(0.45, 'rgba(' + hue + ',0.14)');
      grad.addColorStop(1, 'rgba(' + hue + ',0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-20, top);
      for (var x = -20; x <= VIEW_W + 20; x += 26) {
        var y = top + Math.sin(x * 0.006 + tSky * 0.00035 + band * 1.7) * amp;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(VIEW_W + 20, top + 96);
      ctx.lineTo(-20, top + 96);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawMountains() {
    var base = V.ground + 2;
    // 远山两层剪影
    ctx.save();
    ctx.fillStyle = 'rgba(19,58,84,0.55)';
    ctx.beginPath();
    ctx.moveTo(-20, base);
    for (var i = 0; i <= 12; i++) {
      var x = -20 + (i * (VIEW_W + 40)) / 12;
      var peak = base - (58 + Math.abs(Math.sin(i * 1.9)) * 84);
      ctx.lineTo(x, peak);
      ctx.lineTo(x + (VIEW_W + 40) / 24, base - 26);
    }
    ctx.lineTo(VIEW_W + 20, base);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(28,80,110,0.62)';
    ctx.beginPath();
    ctx.moveTo(-20, base);
    for (var j = 0; j <= 9; j++) {
      var x2 = -20 + (j * (VIEW_W + 40)) / 9;
      var peak2 = base - (34 + Math.abs(Math.cos(j * 2.3)) * 52);
      ctx.lineTo(x2, peak2);
      ctx.lineTo(x2 + (VIEW_W + 40) / 18, base - 16);
    }
    ctx.lineTo(VIEW_W + 20, base);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 地平线暖光
    var glow = ctx.createRadialGradient(VIEW_W * 0.5, base, 20, VIEW_W * 0.5, base, 420);
    glow.addColorStop(0, 'rgba(150,225,255,0.22)');
    glow.addColorStop(1, 'rgba(150,225,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(VIEW_W * 0.5, base, 470, 120, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPines() {    var base = V.ground;
    ctx.save();
    for (var i = 0; i < 11; i++) {
      var x = 34 + i * 96 + ((i * 37) % 23);
      var h = 54 + ((i * 53) % 46);
      var w = 17 + ((i * 29) % 12);
      var shade = 0.5 + ((i * 13) % 10) / 26;
      ctx.fillStyle = 'rgba(7,31,48,' + shade.toFixed(2) + ')';
      for (var lay = 0; lay < 3; lay++) {
        var ly = base - h + lay * h * 0.3;
        var lw = w * (0.55 + lay * 0.24);
        ctx.beginPath();
        ctx.moveTo(x, ly);
        ctx.lineTo(x - lw, ly + h * 0.42);
        ctx.lineTo(x + lw, ly + h * 0.42);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(240,250,255,0.14)';
      ctx.beginPath();
      ctx.moveTo(x, base - h);
      ctx.lineTo(x - w * 0.2, base - h + h * 0.13);
      ctx.lineTo(x + w * 0.2, base - h + h * 0.13);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawGround() {
    var g = ctx.createLinearGradient(0, V.ground - 6, 0, V.visH + 60);
    g.addColorStop(0, '#f4fbff');
    g.addColorStop(0.35, '#dcefff');
    g.addColorStop(1, '#a9cfe8');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-10, V.ground + 6);
    for (var x = -10; x <= VIEW_W + 10; x += 40) {
      ctx.quadraticCurveTo(x + 20, V.ground - 5, x + 40, V.ground + 5);
    }
    ctx.lineTo(VIEW_W + 10, V.visH + 60);
    ctx.lineTo(-10, V.visH + 60);
    ctx.closePath();
    ctx.fill();

    // 雪地高光与雪堆
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, V.ground + 7);
    for (var x2 = -10; x2 <= VIEW_W + 10; x2 += 40) {
      ctx.quadraticCurveTo(x2 + 20, V.ground - 4, x2 + 40, V.ground + 6.5);
    }
    ctx.stroke();
    ctx.restore();

    for (var i = 0; i < 7; i++) {
      var cx = 60 + i * 150;
      var cy = V.ground + 34 + ((i * 17) % 22);
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 54 + (i % 3) * 12, 9 + (i % 2) * 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 近景雪堤
    var fy = Math.max(V.ground + 90, V.visH - 40);
    ctx.beginPath();
    ctx.moveTo(-10, V.visH + 40);
    ctx.lineTo(-10, fy + 12);
    for (var k = 0; k <= 8; k++) {
      var fx = -10 + (k * (VIEW_W + 20)) / 8;
      ctx.quadraticCurveTo(fx + 42, fy - 13 - ((k * 13) % 11), fx + 104, fy + 7);
    }
    ctx.lineTo(VIEW_W + 10, V.visH + 40);
    ctx.closePath();
    var fgd = ctx.createLinearGradient(0, fy - 22, 0, V.visH + 30);
    fgd.addColorStop(0, 'rgba(233,246,255,1)');
    fgd.addColorStop(1, 'rgba(163,203,228,1)');
    ctx.fillStyle = fgd;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  /* ============================ 绘制：阵地 ============================ */

  function drawCamp(side) {
    var isLeft = side === 'L';
    var inner = isLeft ? 352 : 648;
    var outer = isLeft ? 30 : 970;
    var tint = sideTint(side);
    var x0 = Math.min(inner, outer);
    var x1 = Math.max(inner, outer);
    var top = V.ground - 5;

    // 压实的雪台
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x0, V.ground + 9);
    ctx.quadraticCurveTo(x0 + 20, top, x0 + 66, top + 1);
    ctx.lineTo(x1 - 66, top + 1);
    ctx.quadraticCurveTo(x1 - 20, top, x1, V.ground + 9);
    ctx.closePath();
    var g = ctx.createLinearGradient(0, top, 0, V.ground + 9);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(1, 'rgba(186,219,238,0.92)');
    ctx.fillStyle = g;
    ctx.fill();

    // 阵地内缘色带
    ctx.strokeStyle = tint;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0 + 54, top + 3.4);
    ctx.lineTo(x1 - 54, top + 3.4);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.restore();

    // 内边界雪坎
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.ellipse(inner + (isLeft ? -10 : 10), V.ground + 4, 30, 11, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(186,219,238,0.55)';
    ctx.beginPath();
    ctx.ellipse(inner + (isLeft ? -10 : 10), V.ground + 5, 30, 9, 0, 0, Math.PI);
    ctx.fill();

    // 阵地旗
    var fx = isLeft ? 52 : 948;
    var dirF = isLeft ? 1 : -1;
    ctx.save();
    ctx.strokeStyle = 'rgba(126,166,190,0.95)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fx, V.ground + 2);
    ctx.lineTo(fx, V.ground - 104);
    ctx.stroke();
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.moveTo(fx + dirF * 2, V.ground - 100);
    ctx.lineTo(fx + dirF * 38, V.ground - 90);
    ctx.lineTo(fx + dirF * 2, V.ground - 78);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.arc(fx, V.ground - 106, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* ============================ 绘制：雪人与耐久 ============================ */

  function sideTint(side) {
    return side === S.mySide ? '#38bdf8' : '#fb7185';
  }

  // 被砸空的雪人：地上一堆雪 + 断枝 + 散落的雪球
  function drawSnowRubble(cx) {
    ctx.save();
    ctx.fillStyle = '#eef7fd';
    ctx.beginPath();
    ctx.moveTo(cx - 38, V.ground + 1);
    ctx.quadraticCurveTo(cx - 30, V.ground - 24, cx - 12, V.ground - 19);
    ctx.quadraticCurveTo(cx + 2, V.ground - 31, cx + 18, V.ground - 15);
    ctx.quadraticCurveTo(cx + 34, V.ground - 17, cx + 38, V.ground + 1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(186,220,239,0.9)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 24, V.ground - 12, 5.5, 0, Math.PI * 2);
    ctx.arc(cx + 26, V.ground - 9, 4.2, 0, Math.PI * 2);
    ctx.arc(cx + 9, V.ground - 22, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,62,42,0.8)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 30, V.ground - 2);
    ctx.lineTo(cx - 8, V.ground - 14);
    ctx.moveTo(cx + 30, V.ground - 1);
    ctx.lineTo(cx + 12, V.ground - 16);
    ctx.stroke();
    ctx.restore();
  }

  function drawSnowman(side, idx) {
    var def = SNOWMEN[side][idx];
    var parts = snowParts(side, idx);
    var cx = def.x;
    var tint = sideTint(side);
    var isMe = side === S.mySide;
    var hpK = clamp(S.hp[side][idx] / HP_MAX, 0, 1);

    // 受击抖动
    var sinceHit = nowMs() - (S.hitAt[side][idx] || 0);
    if (sinceHit >= 0 && sinceHit < 320) {
      cx += Math.sin(sinceHit / 18) * (1 - sinceHit / 320) * 6;
    }

    // 影子
    ctx.fillStyle = 'rgba(58,120,158,0.22)';
    ctx.beginPath();
    ctx.ellipse(cx, V.ground + 3, 44 * def.k, 9 * def.k, 0, 0, Math.PI * 2);
    ctx.fill();

    // 砸空了：只剩一堆雪
    if (hpK <= 0) {
      drawSnowRubble(cx);
      return;
    }

    // 耐久越低越"塌"，体型系数让三只雪人高低错落
    var shrink = def.k * (0.84 + 0.16 * hpK);
    ctx.save();
    ctx.translate(cx, V.ground);
    ctx.scale(shrink, shrink);
    ctx.translate(-cx, -V.ground);

    // 树枝手臂
    ctx.strokeStyle = 'rgba(90,62,42,0.85)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 16, V.ground - 78);
    ctx.lineTo(cx + 44, V.ground - 96);
    ctx.moveTo(cx + 40, V.ground - 92);
    ctx.lineTo(cx + 44, V.ground - 104);
    ctx.moveTo(cx + 22, V.ground - 82);
    ctx.lineTo(cx + 48, V.ground - 78);
    ctx.moveTo(cx - 16, V.ground - 76);
    ctx.lineTo(cx - 42, V.ground - 92);
    ctx.moveTo(cx - 38, V.ground - 88);
    ctx.lineTo(cx - 44, V.ground - 100);
    ctx.stroke();

    // 三个雪球
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var g = ctx.createRadialGradient(p.x - p.r * 0.34, p.y - p.r * 0.4, p.r * 0.16, p.x, p.y, p.r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.62, '#f2f9ff');
      g.addColorStop(1, '#cfe4f3');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // 裂痕：耐久越低越明显
    if (hpK < 0.72) {
      var crackA = clamp((0.72 - hpK) / 0.72, 0, 1);
      var base = V.ground - 34;
      ctx.save();
      ctx.globalAlpha = 0.3 + crackA * 0.55;
      ctx.strokeStyle = 'rgba(126,176,206,0.95)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx - 4, base - 30);
      ctx.lineTo(cx + 2, base - 16);
      ctx.lineTo(cx - 6, base - 2);
      ctx.moveTo(cx + 2, base - 16);
      ctx.lineTo(cx + 14, base - 6);
      if (hpK < 0.45) {
        ctx.moveTo(cx + 12, base - 24);
        ctx.lineTo(cx + 22, base - 30);
        ctx.lineTo(cx + 30, base - 20);
        ctx.moveTo(cx - 22, base - 22);
        ctx.lineTo(cx - 14, base - 34);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 围巾
    ctx.fillStyle = tint;
    roundRect(ctx, cx - 21, V.ground - 108, 42, 8, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 14, V.ground - 102);
    ctx.lineTo(cx + 26, V.ground - 84);
    ctx.lineTo(cx + 16, V.ground - 82);
    ctx.lineTo(cx + 8, V.ground - 101);
    ctx.closePath();
    ctx.fill();

    // 头部：猫耳 + 真实头像
    var head = parts[2];
    ctx.fillStyle = '#f7fcff';
    ctx.strokeStyle = 'rgba(200,226,242,0.9)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(head.x - 17, head.y - 10);
    ctx.lineTo(head.x - 15, head.y - 26);
    ctx.lineTo(head.x - 3, head.y - 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(head.x + 17, head.y - 10);
    ctx.lineTo(head.x + 15, head.y - 26);
    ctx.lineTo(head.x + 3, head.y - 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    var avatarUrl = isMe ? S.self.avatar : S.peer.avatar;
    var img = getImg(avatarUrl);
    var rFace = 15.5;
    ctx.save();
    ctx.beginPath();
    ctx.arc(head.x, head.y - 1, rFace, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#0d2b45';
    ctx.fillRect(head.x - rFace, head.y - 1 - rFace, rFace * 2, rFace * 2);
    if (img) {
      var k = Math.max((rFace * 2) / img.width, (rFace * 2) / img.height);
      var iw = img.width * k;
      var ih = img.height * k;
      ctx.drawImage(img, head.x - iw / 2, head.y - 1 - ih / 2, iw, ih);
    } else {
      // 兜底：极简猫脸
      ctx.fillStyle = '#f8fbff';
      ctx.beginPath();
      ctx.arc(head.x, head.y - 1, rFace, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(head.x - 5, head.y - 3, 2, 0, Math.PI * 2);
      ctx.arc(head.x + 5, head.y - 3, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.moveTo(head.x, head.y + 2);
      ctx.lineTo(head.x + 3.4, head.y + 3.4);
      ctx.lineTo(head.x, head.y + 4.6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(head.x, head.y - 1, rFace, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(140,195,225,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(head.x, head.y - 1, rFace + 1.6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

  }

  // 阵营名牌与结算光环保留在一处，跟着整片阵地居中
  function campCenter(side) {
    return (SNOWMEN[side][0].x + SNOWMEN[side][SNOW_N - 1].x) / 2;
  }

  function drawCampTag(side) {
    var cx = campCenter(side);
    var isMe = side === S.mySide;
    var tint = sideTint(side);

    if (S.roundOver && S.winner === side) {
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = tint;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.ellipse(cx, V.ground - 60, 96, 74, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    var label = (isMe ? S.self.name : S.peer.name) || (isMe ? '你' : '对手');
    if (label.length > 8) label = label.slice(0, 8);
    ctx.font = '600 12px "PingFang SC","Microsoft YaHei",sans-serif';
    var tw = ctx.measureText(label).width;
    var bx = cx - tw / 2 - 8;
    var by = V.ground + 12;
    ctx.fillStyle = isMe ? 'rgba(8,47,73,0.82)' : 'rgba(60,20,34,0.8)';
    roundRect(ctx, bx, by, tw + 16, 19, 9);
    ctx.fill();
    ctx.strokeStyle = isMe ? 'rgba(125,211,252,0.7)' : 'rgba(251,113,133,0.7)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#eaf7ff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, by + 10);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  // 每只雪人头顶一条耐久百分比条；三只全砸到 0% 就赢下本局
  function drawHpBar(side, idx) {
    var cx = SNOWMEN[side][idx].x;
    var hp = clamp(S.hp[side][idx], 0, HP_MAX);
    var k = hp / HP_MAX;
    var tint = sideTint(side);
    var w = 62;
    var h = 8;
    var x = cx - w / 2;
    var y = V.ground - 172;
    var since = nowMs() - (S.hitAt[side][idx] || 0);

    ctx.save();
    ctx.fillStyle = 'rgba(6,28,44,0.62)';
    roundRect(ctx, x - 2.5, y - 2.5, w + 5, h + 5, 7);
    ctx.fill();
    ctx.fillStyle = 'rgba(148,190,214,0.26)';
    roundRect(ctx, x, y, w, h, 4);
    ctx.fill();
    var fillW = Math.max(hp > 0 ? 5 : 0, w * k);
    if (fillW > 0) {
      var g = ctx.createLinearGradient(x, y, x + w, y);
      g.addColorStop(0, tint);
      g.addColorStop(1, side === S.mySide ? '#bae6fd' : '#fecdd3');
      ctx.fillStyle = g;
      roundRect(ctx, x, y, fillW, h, 4);
      ctx.fill();
    }
    if (since >= 0 && since < 260 && fillW > 0) {
      ctx.globalAlpha = 0.72 * (1 - since / 260);
      ctx.fillStyle = '#ffffff';
      roundRect(ctx, x, y, fillW, h, 4);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = 'rgba(226,244,255,0.5)';
    ctx.lineWidth = 1;
    roundRect(ctx, x, y, w, h, 4);
    ctx.stroke();

    ctx.font = '700 11px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = hp <= 0 ? 'rgba(254,205,211,0.75)' : k <= 0.3 ? '#fecdd3' : '#eaf7ff';
    ctx.fillText(hp > 0 ? Math.round(hp) + '%' : '·', cx, y - 5);

    var dmg = S.hitDmg[side][idx] || 0;
    if (dmg > 0 && since >= 0 && since < 900) {
      var p = since / 900;
      ctx.globalAlpha = 1 - p;
      ctx.font = '700 15px "PingFang SC","Microsoft YaHei",sans-serif';
      ctx.fillStyle = side === S.mySide ? '#fecdd3' : '#ffd8a8';
      ctx.fillText('-' + Math.round(dmg) + '%', cx, y - 20 - p * 26);
      ctx.globalAlpha = 1;
    }
    ctx.textAlign = 'left';
    ctx.restore();
  }

  /* ============================ 绘制：猫爪与雪球 ============================ */

  function drawPaw(side) {
    var isMe = side === S.mySide;
    var px = PAW_X[side];
    var py = V.ground - 30;
    var dir = isMe ? aimVector() : { x: side === 'L' ? 1 : -1, y: -0.8 };
    var img = getImg(isMe ? S.self.paw : S.peer.paw);
    var power = isMe ? S.power : S.peerAim ? S.peerAim.p : 0;
    var flickT = (nowMs() - (S.flick[side] || 0)) / 260;

    var rot = (dir.x >= 0 ? -0.18 : 0.18) * (0.5 + power);
    if (flickT >= 0 && flickT < 1) rot += (dir.x >= 0 ? 1 : -1) * (1 - flickT) * 0.55;

    ctx.save();
    ctx.translate(px, py);
    if (side === 'R') ctx.scale(-1, 1);
    ctx.rotate(rot);

    if (img) {
      var w = 56;
      var h = 74;
      ctx.save();
      ctx.globalAlpha = 0.98;
      ctx.drawImage(img, -w / 2, -h + 12, w, h);
      ctx.restore();
    } else {
      // 兜底矢量猫爪
      ctx.fillStyle = sideTint(side);
      ctx.globalAlpha = 0.9;
      roundRect(ctx, -13, -34, 26, 40, 12);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-9, -40, 5.4, 0, Math.PI * 2);
      ctx.arc(0, -43, 5.4, 0, Math.PI * 2);
      ctx.arc(9, -40, 5.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // 手中的雪球
    if ((isMe && (S.charging || S.power > 0.02)) || (!isMe && S.peerAim && nowMs() - S.peerAim.at < 700)) {
      var rr = 7 + power * 3;
      var g2 = ctx.createRadialGradient(-2, -46, 1, 0, -44, rr);
      g2.addColorStop(0, '#ffffff');
      g2.addColorStop(1, '#cfe6f6');
      ctx.fillStyle = g2;
      ctx.beginPath();
      ctx.arc(0, -44, rr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBalls() {
    var t = nowMs();
    for (var i = 0; i < S.balls.length; i++) {
      var b = S.balls[i];
      var p = ballPos(b, (t - b.t0) / 1000);
      // 拖尾
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.strokeStyle = b.owner === S.mySide ? '#ffffff' : '#ffd9e1';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (var k = 1; k <= 4; k++) {
        var tp = ballPos(b, (t - b.t0) / 1000 - k * 0.026);
        if (k === 1) ctx.moveTo(tp.x, tp.y);
        else ctx.lineTo(tp.x, tp.y);
      }
      ctx.stroke();
      ctx.restore();

      var g = ctx.createRadialGradient(p.x - 2.6, p.y - 2.8, 1.4, p.x, p.y, BALL_R);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.7, '#f2f9ff');
      g.addColorStop(1, '#c3ddef');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, BALL_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  /* ============================ 绘制：瞄准弹道 ============================ */

  function drawAimGuide() {
    if (S.roundOver) return;
    if (!S.charging) return;
    var power = S.power;
    var dir = aimVector();
    var speed = SPEED_MIN + (SPEED_MAX - SPEED_MIN) * power;
    var b = { x0: PAW_X[S.mySide], y0: V.ground - 30, vx: dir.x * speed, vy: dir.y * speed };
    var hitAt = null;
    ctx.save();
    for (var step = 0; step < 46; step++) {
      var tau = step * 0.028;
      var p = ballPos(b, tau);
      if (p.y > V.ground - 2 || p.x < -20 || p.x > VIEW_W + 20) {
        hitAt = p;
        break;
      }
      var h = testHit({ owner: S.mySide }, p.x, p.y);
      if (h) {
        hitAt = p;
        break;
      }
      ctx.globalAlpha = 0.62 * (1 - step / 52);
      ctx.fillStyle = '#eafcff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, step % 2 === 0 ? 2.4 : 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (hitAt) {
      var kind = hitAt.y > V.ground - 6 ? 'rgba(226,246,255,0.9)' : 'rgba(255,214,222,0.95)';
      ctx.strokeStyle = kind;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hitAt.x, Math.min(hitAt.y, V.ground - 4), 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(hitAt.x, Math.min(hitAt.y, V.ground - 4), 2.4, 0, Math.PI * 2);
      ctx.fillStyle = kind;
      ctx.fill();
    }
    ctx.restore();
    if (!last && !hitAt) return;
  }

  function drawPeerAim() {
    if (S.mode !== 'live' || !S.peerAim) return;
    if (nowMs() - S.peerAim.at > 700) return;
    var dir = { x: Math.cos(S.peerAim.a), y: Math.sin(S.peerAim.a) };
    var x0 = PAW_X[S.peerSide];
    var y0 = V.ground - 30;
    ctx.save();
    ctx.globalAlpha = 0.42;
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0 + dir.x * (60 + S.peerAim.p * 90), y0 + dir.y * (60 + S.peerAim.p * 90));
    ctx.stroke();
    ctx.restore();
  }

  /* ============================ 绘制：气泡 / 粒子 / 飘雪 ============================ */

  function drawBubbles() {
    var sides = ['L', 'R'];
    for (var i = 0; i < sides.length; i++) {
      var side = sides[i];
      var b = S.bubbles[side];
      if (!b) continue;
      var age = nowMs() - b.at;
      if (age > 3000) {
        S.bubbles[side] = null;
        continue;
      }
      var alpha = age < 2600 ? 1 : Math.max(0, 1 - (age - 2600) / 400);
      var cx = campCenter(side);
      var baseY = V.ground - 196 - Math.min(18, age * 0.02);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '12px "PingFang SC","Microsoft YaHei",sans-serif';
      var maxW = 190;
      var words = String(b.text).split('');
      var lines = [];
      var line = '';
      for (var w = 0; w < words.length; w++) {
        var test = line + words[w];
        if (ctx.measureText(test).width > maxW && line) {
          lines.push(line);
          line = words[w];
        } else {
          line = test;
        }
      }
      if (line) lines.push(line);
      if (lines.length > 3) lines = lines.slice(0, 3);
      var wid = 0;
      for (var L = 0; L < lines.length; L++) wid = Math.max(wid, ctx.measureText(lines[L]).width);
      var bw = wid + 22;
      var bh = lines.length * 17 + 14;
      var bx = clamp(cx - bw / 2, 6, VIEW_W - bw - 6);
      var by = baseY - bh;
      ctx.fillStyle = 'rgba(240,250,255,0.96)';
      roundRect(ctx, bx, by, bw, bh, 10);
      ctx.fill();
      ctx.fillStyle = 'rgba(236,250,255,0.96)';
      ctx.beginPath();
      ctx.moveTo(cx - 6, by + bh - 1);
      ctx.lineTo(cx + 6, by + bh - 1);
      ctx.lineTo(cx, by + bh + 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0b2437';
      ctx.textAlign = 'left';
      for (var T = 0; T < lines.length; T++) {
        ctx.fillText(lines[T], bx + 11, by + 20 + T * 17);
      }
      ctx.restore();
    }
  }

  function drawParticles(dt) {
    for (var i = S.particles.length - 1; i >= 0; i--) {
      var p = S.particles[i];
      p.life += dt;
      if (p.life >= p.max) {
        S.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      p.vx *= 0.985;
      var k = 1 - p.life / p.max;
      ctx.globalAlpha = k * 0.9;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.5 + k * 0.7), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawFlakes(dt) {
    for (var i = 0; i < S.flakes.length; i++) {
      var f = S.flakes[i];
      f.y += f.sp * dt;
      f.ph += dt * 0.9;
      f.x += Math.sin(f.ph) * f.drift * dt;
      if (f.y > V.visH + 8) {
        f.y = -8;
        f.x = Math.random() * VIEW_W;
      }
      if (f.x < -8) f.x = VIEW_W + 6;
      if (f.x > VIEW_W + 8) f.x = -6;
      ctx.globalAlpha = f.a;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /* ============================ 主循环 ============================ */

  var lastTs = 0;

  function update(dt, t) {
    // 蓄力
    if (S.charging) {
      var phase = ((t - S.chargeStart) % (CHARGE_MS * 2)) / CHARGE_MS;
      S.power = phase <= 1 ? phase : 2 - phase;
      S.power = clamp(S.power, 0.08, 1);
      syncPowerUi();
      if (S.mode === 'live' && t - (S.lastPeerAimAt || 0) > 200) {
        S.lastPeerAimAt = t;
        var d = aimVector();
        sendNet({ t: 'p', a: r2(Math.atan2(d.y, d.x)), p: r2(S.power) });
      }
    } else if (S.power !== 0) {
      S.power = 0;
      syncPowerUi();
    }
    if (S.peerAim && t - S.peerAim.at > 700) S.peerAim = null;
    stepAi(t);
    stepBalls();
  }

  function render(t, dt) {
    if (!ctx) return;
    tSky = t;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#04101d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.setTransform(V.scale, 0, 0, V.scale, 0, 0);
    drawSky();
    drawStars();
    drawAurora();
    drawMoon();
    drawMountains();
    drawPines();
    drawGround();
    drawCamp('L');
    drawCamp('R');

    for (var si = 0; si < SNOW_N; si++) drawSnowman('L', si);
    for (var sj = 0; sj < SNOW_N; sj++) drawSnowman('R', sj);
    for (var sk = 0; sk < SNOW_N; sk++) drawHpBar('L', sk);
    for (var sm = 0; sm < SNOW_N; sm++) drawHpBar('R', sm);
    drawCampTag('L');
    drawCampTag('R');
    drawPeerAim();
    drawBalls();
    drawPaw('L');
    drawPaw('R');
    drawAimGuide();
    drawParticles(dt);
    drawFlakes(dt);
    drawBubbles();

    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  function frame(ts) {
    window.requestAnimationFrame(frame);
    var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    S.lastFrameAt = performance.now();
    update(dt, ts);
    render(ts, dt);
  }

  /* ============================ 界面同步 ============================ */

  function toast(text, ms, warn) {
    var t = el('sg-toast');
    if (!t) return;
    t.textContent = text;
    t.classList.remove('hide');
    t.classList.toggle('warn', Boolean(warn));
    if (t._timer) clearTimeout(t._timer);
    t._timer = setTimeout(
      function () {
        t.classList.add('hide');
      },
      ms || 2000,
    );
  }

  function syncScoreUi() {
    var m = S.scores[S.mySide] || 0;
    var p = S.scores[S.peerSide] || 0;
    var elScore = el('sg-score');
    if (elScore) elScore.textContent = '你 ' + m + ' : ' + p + ' 对手';
  }

  function syncBarUi() {
    var live = el('sg-live');
    if (!live) return;
    live.classList.remove('solo', 'live', 'wait');
    if (S.mode === 'live') {
      live.classList.add('live');
      live.textContent = '● 联机中 · ' + (S.peer.name || '好友');
    } else if (S.room) {
      live.classList.add('wait');
      live.textContent = '⏳ 等待 ' + (S.peer.name || '好友') + ' 加入';
    } else {
      live.classList.add('solo');
      live.textContent = '🐾 单人练手';
    }
    var btnInvite = el('sg-btn-invite');
    if (btnInvite) {
      btnInvite.disabled = !S.room || S.mode === 'live';
      if (S.mode === 'live') {
        btnInvite.textContent = '🎿 已联机';
        btnInvite.title = '已与好友同场';
      } else if (S.waitingInvite) {
        btnInvite.textContent = '⏳ 取消邀请';
        btnInvite.title = '点击取消本次邀请';
        btnInvite.classList.add('waiting');
      } else {
        btnInvite.textContent = '🎿 邀请';
        btnInvite.title = S.room ? '邀请当前串门好友一起打雪仗' : '请先进入串门房间再邀请好友';
        btnInvite.classList.remove('waiting');
      }
    }
    var btnSolo = el('sg-btn-solo');
    if (btnSolo) btnSolo.classList.toggle('hide', !(S.mode === 'live' || S.room));
    var btnMute = el('sg-btn-mute');
    if (btnMute) {
      btnMute.textContent = S.muted ? '🔇' : '🔊';
      btnMute.title = S.muted ? '音效已静音（点击开启）' : '点击静音';
    }
    var btnFriend = el('sg-btn-friend');
    if (btnFriend) {
      var fs = S.room && S.room.friendState;
      btnFriend.classList.toggle('hide', !(S.room && (fs === 'none' || fs === 'received')));
      if (fs === 'received') {
        btnFriend.textContent = '🤝 同意好友';
        btnFriend.title = '对方想加你为好友，一起解锁自由聊天';
      } else {
        btnFriend.textContent = '🤝 加好友';
        btnFriend.title = '向对方发起好友申请';
      }
    }
    syncScoreUi();
  }

  function syncPowerUi() {
    var fill = el('sg-power-fill');
    var val = el('sg-power-val');
    var hint = el('sg-power-hint');
    var power = S.charging ? S.power : 0;
    var pct = Math.round(power * 100);
    if (fill) fill.style.width = pct + '%';
    if (val) val.textContent = pct + '%';
    if (hint) {
      var t = nowMs();
      if (t < S.coolUntil) hint.textContent = '冷却中…';
      else if (S.charging) hint.textContent = '松开投掷';
      else hint.textContent = '按住蓄力';
    }
    var dmgFill = el('sg-dmg-fill');
    var dmgVal = el('sg-dmg-val');
    var dmg = dmgOf(power);
    if (dmgFill) {
      var k = (dmg - DMG_MIN) / (DMG_MAX - DMG_MIN);
      dmgFill.style.width = (S.charging ? Math.round(k * 100) : 0) + '%';
    }
    if (dmgVal) dmgVal.textContent = S.charging ? dmg + '%' : DMG_MIN + '–' + DMG_MAX + '%';
  }

  function showBanner(myWin) {
    var wrap = el('sg-banner');
    var title = el('sg-banner-title');
    var sub = el('sg-banner-sub');
    var btn = el('sg-banner-btn');
    if (!wrap || !title || !sub || !btn) return;
    var mine = S.scores[S.mySide] || 0;
    var theirs = S.scores[S.peerSide] || 0;
    if (S.matchOver) {
      title.textContent = myWin ? '🏆 雪境守护者！' : '🥶 雪人全被砸塌了…';
      sub.textContent = '整场 你 ' + mine + ' : ' + theirs + ' 对手';
      btn.textContent = '再战一场';
    } else {
      title.textContent = myWin ? '❄️ 对方三个雪人全倒了！' : '💥 你的雪人全被砸塌';
      sub.textContent = '本场 你 ' + mine + ' : ' + theirs + ' 对手 · 先胜两局者赢下整场';
      btn.textContent = '再来一局';
    }
    var soloBtn = el('sg-banner-solo');
    if (soloBtn) soloBtn.classList.toggle('hide', S.mode !== 'live');
    wrap.classList.remove('hide');
  }

  function hideBanner() {
    var wrap = el('sg-banner');
    if (wrap) wrap.classList.add('hide');
  }

  /* ============================ 宿主动作 ============================ */

  function petReact(action) {
    if (!SDK || !SDK.pet || typeof SDK.pet.react !== 'function') return;
    try {
      Promise.resolve(SDK.pet.react(action, { durationMs: 2600 })).catch(function () {});
    } catch (_e) {
      /* 忽略 */
    }
  }

  function petSfx(name) {
    if (!SDK || !SDK.pet || typeof SDK.pet.playSfx !== 'function') return;
    try {
      Promise.resolve(SDK.pet.playSfx(name)).catch(function () {});
    } catch (_e) {
      /* 忽略 */
    }
  }

  function bubbleShow(icon, title, sub, accent) {
    if (!SDK || !SDK.bubble || typeof SDK.bubble.show !== 'function') return;
    try {
      Promise.resolve(
        SDK.bubble.show({ icon: icon, title: title, sub: sub, accent: accent || 'sky', ttlMs: 4200 }),
      ).catch(function () {});
    } catch (_e) {
      /* 忽略 */
    }
  }

  /* ============================ 持久化 ============================ */

  function saveStats() {
    if (!SDK || !SDK.storage || typeof SDK.storage.set !== 'function') return;
    try {
      Promise.resolve(
        SDK.storage.set(STORE_KEY, {
          wins: S.stats.wins,
          losses: S.stats.losses,
          matches: S.stats.matches,
          muted: S.muted,
        }),
      ).catch(function () {});
    } catch (_e) {
      /* 忽略 */
    }
  }

  function loadStats() {
    if (!SDK || !SDK.storage || typeof SDK.storage.get !== 'function') return Promise.resolve();
    return Promise.resolve(SDK.storage.get(STORE_KEY))
      .then(function (saved) {
        if (!saved || typeof saved !== 'object') return;
        if (typeof saved.wins === 'number' && isFinite(saved.wins)) S.stats.wins = saved.wins;
        if (typeof saved.losses === 'number' && isFinite(saved.losses)) S.stats.losses = saved.losses;
        if (typeof saved.matches === 'number' && isFinite(saved.matches)) S.stats.matches = saved.matches;
        if (typeof saved.muted === 'boolean') S.muted = saved.muted;
        syncBarUi();
      })
      .catch(function () {});
  }

  /* ============================ 房间 / 模式 ============================ */

  function applySprites() {
    if (S.room) {
      if (S.room.self) {
        if (S.room.self.avatarDataUrl) S.self.avatar = S.room.self.avatarDataUrl;
        if (S.room.self.pawDataUrl) S.self.paw = S.room.self.pawDataUrl;
        if (S.room.self.nick) S.self.name = S.room.self.nick;
      }
      if (S.room.peer) {
        S.peer.avatar = S.room.peer.avatarDataUrl || '';
        S.peer.paw = S.room.peer.pawDataUrl || '';
        S.peer.name = S.room.peer.nick || '好友';
      }
    }
  }

  function enterLive(room) {
    if (!room) return;
    S.room = room;
    S.mode = 'live';
    S.waiting = false;
    S.waitingInvite = false;
    S.mySide = room.role === 'guest' ? 'R' : 'L';
    S.peerSide = S.mySide === 'L' ? 'R' : 'L';
    S.self.name = (room.self && room.self.nick) || S.self.name;
    S.peer.name = (room.peer && room.peer.nick) || '好友';
    applySprites();
    var banner = el('sg-invite');
    if (banner) banner.classList.add('hide');
    S.scores.L = 0;
    S.scores.R = 0;
    resetRound();
    syncBarUi();
    syncEmoteUi();
    toast('联机开局！把对方三个雪人全砸塌就赢下本局', 2400);
    sendNet({ t: 'hi' });
    petReact('wave');
  }

  function leaveLive(reason) {
    if (S.mode !== 'live') return;
    S.mode = 'solo';
    S.mySide = 'L';
    S.peerSide = 'R';
    S.peer.name = '雪境 AI';
    S.peer.avatar = '';
    S.peer.paw = '';
    S.scores.L = 0;
    S.scores.R = 0;
    S.waitingInvite = false;
    resetRound();
    syncBarUi();
    syncEmoteUi();
    toast(reason || '已回到单人练手', 2200);
  }

  function toSolo() {
    if (S.room && SDK && SDK.visit) {
      sendNet({ t: 'ex' });
      try {
        Promise.resolve(SDK.visit.exit('solo')).catch(function () {});
      } catch (_e) {
        /* 忽略 */
      }
    }
    S.mode = 'solo';
    S.room = null;
    S.waitingInvite = false;
    S.mySide = 'L';
    S.peerSide = 'R';
    S.peer.name = '雪境 AI';
    S.peer.avatar = '';
    S.peer.paw = '';
    S.scores.L = 0;
    S.scores.R = 0;
    resetRound();
    syncBarUi();
    syncEmoteUi();
    toast('已切回单人练手', 1600);
  }

  /* ============================ 气泡 ============================ */

  var presets = [];

  function syncEmoteUi() {
    var list = el('sg-emote-list');
    if (list) {
      list.innerHTML = '';
      var items = presets.length ? presets : PRESET_FALLBACK;
      items.forEach(function (p) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'sg-emote-item';
        b.textContent = (p.emoji || '🐾') + ' ' + (p.shortLabel || p.id);
        b.addEventListener('click', function () {
          sendEmote(p);
        });
        list.appendChild(b);
      });
    }
    var unlocked = Boolean(S.room && S.room.freeChatUnlocked);
    var custom = el('sg-emote-custom');
    var lock = el('sg-emote-lock');
    if (custom) custom.classList.toggle('hide', !unlocked);
    if (lock) lock.classList.toggle('hide', unlocked);
  }

  function sendEmote(p) {
    var text = p.text || p.shortLabel || p.id;
    if (S.mode === 'live') {
      try {
        Promise.resolve(SDK.visit.sendBubble({ presetId: p.id })).catch(function () {});
      } catch (_e) {
        /* 忽略 */
      }
    }
    S.bubbles[S.mode === 'live' ? S.mySide : 'L'] = { text: text, at: nowMs() };
    hideEmotes();
  }

  function toggleEmotes() {
    var box = el('sg-emotes');
    if (!box) return;
    var willOpen = box.classList.contains('hide');
    box.classList.toggle('hide', !willOpen);
    if (willOpen) syncEmoteUi();
  }

  function hideEmotes() {
    var box = el('sg-emotes');
    if (box) box.classList.add('hide');
  }

  /* ============================ 输入交互 ============================ */

  function beginCharge() {
    if (S.roundOver) return;
    var t = nowMs();
    if (t < S.coolUntil) return;
    ensureAudio();
    S.charging = true;
    S.chargeStart = t;
    S.power = 0.08;
    if (stageEl) stageEl.classList.add('charging');
    syncPowerUi();
  }

  function releaseCharge() {
    if (!S.charging) return;
    var p = S.power;
    S.charging = false;
    if (stageEl) stageEl.classList.remove('charging');
    throwSelf(p);
  }

  function onPointerDown(ev) {
    if (!canvas) return;
    ev.preventDefault();
    var p = pointerLogical(ev);
    S.pointer.x = p.x;
    S.pointer.y = p.y;
    S.pointer.inside = true;
    if (S.roundOver) return;
    ensureAudio();
    beginCharge();
  }

  function onPointerMove(ev) {
    if (!canvas) return;
    var p = pointerLogical(ev);
    S.pointer.x = p.x;
    S.pointer.y = p.y;
    S.pointer.inside = true;
  }

  function onPointerUp() {
    if (S.charging) releaseCharge();
  }

  /* ============================ 事件绑定 ============================ */

  function bindUi() {
    if (canvas) {
      canvas.addEventListener('pointerdown', onPointerDown);
      canvas.addEventListener('pointermove', onPointerMove);
      canvas.addEventListener('pointerleave', function () {
        S.pointer.inside = false;
      });
      canvas.addEventListener('pointerup', onPointerUp);
      canvas.addEventListener('pointercancel', onPointerUp);
    }
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('resize', function () {
      layout();
      resetFlakes();
    });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) {
        layout();
        render(nowMs(), 0.016);
      }
    });

    var btnMute = el('sg-btn-mute');
    if (btnMute)
      btnMute.addEventListener('click', function () {
        S.muted = !S.muted;
        saveStats();
        syncBarUi();
        if (!S.muted) sfx('tick');
      });

    var btnInvite = el('sg-btn-invite');
    if (btnInvite)
      btnInvite.addEventListener('click', function () {
        if (!S.room || !SDK || !SDK.visit) {
          toast('先进入串门房间再邀请好友哦', 2200, true);
          return;
        }
        if (S.waitingInvite) {
          S.waitingInvite = false;
          syncBarUi();
          try {
            Promise.resolve(SDK.visit.cancelInvite()).catch(function () {});
          } catch (_e) {
            /* 忽略 */
          }
          toast('已取消邀请', 1600);
          return;
        }
        S.waitingInvite = true;
        syncBarUi();
        try {
          Promise.resolve(SDK.visit.invite({ g: 'snow' }))
            .then(function () {
              toast('🎿 已发出雪仗邀请，等好友进雪屋…', 2600);
            })
            .catch(function (err) {
              S.waitingInvite = false;
              syncBarUi();
              toast('邀请失败：' + (err && err.message ? err.message : '未知原因'), 2600, true);
            });
        } catch (_e) {
          S.waitingInvite = false;
          syncBarUi();
        }
      });

    var btnSolo = el('sg-btn-solo');
    if (btnSolo) btnSolo.addEventListener('click', toSolo);

    var btnEmote = el('sg-btn-emote');
    if (btnEmote) btnEmote.addEventListener('click', toggleEmotes);

    var btnFriend = el('sg-btn-friend');
    if (btnFriend)
      btnFriend.addEventListener('click', function () {
        if (!S.room || !SDK || !SDK.visit) return;
        var fs = S.room.friendState;
        try {
          if (fs === 'received') {
            Promise.resolve(SDK.visit.acceptFriend())
              .then(function () {
                toast('已互为好友，解锁自由猫语', 2200);
              })
              .catch(function () {});
          } else {
            Promise.resolve(SDK.visit.requestFriend())
              .then(function () {
                toast('好友申请已送出', 2000);
              })
              .catch(function () {});
          }
        } catch (_e) {
          /* 忽略 */
        }
      });

    var bannerBtn = el('sg-banner-btn');
    if (bannerBtn)
      bannerBtn.addEventListener('click', function () {
        nextRound(false);
        hideBanner();
      });
    var bannerSolo = el('sg-banner-solo');
    if (bannerSolo) bannerSolo.addEventListener('click', toSolo);

    var acceptBtn = el('sg-invite-accept');
    if (acceptBtn)
      acceptBtn.addEventListener('click', function () {
        var box = el('sg-invite');
        if (box) box.classList.add('hide');
        if (!SDK || !SDK.visit || !S.room) return;
        try {
          Promise.resolve(SDK.visit.acceptInvite())
            .then(function () {
              enterLive(S.room);
            })
            .catch(function () {
              toast('加入失败，请稍后再试', 2200, true);
            });
        } catch (_e) {
          /* 忽略 */
        }
      });
    var declineBtn = el('sg-invite-decline');
    if (declineBtn)
      declineBtn.addEventListener('click', function () {
        var box = el('sg-invite');
        if (box) box.classList.add('hide');
        if (SDK && SDK.visit) {
          try {
            Promise.resolve(SDK.visit.declineInvite()).catch(function () {});
          } catch (_e) {
            /* 忽略 */
          }
        }
      });

    var emoteSend = el('sg-emote-send');
    var emoteInput = el('sg-emote-input');
    function submitCustom() {
      if (!emoteInput) return;
      var text = String(emoteInput.value || '').trim();
      if (!text) return;
      if (!S.room || !S.room.freeChatUnlocked) {
        toast('陌生人房间只能发预设猫语', 2000, true);
        return;
      }
      try {
        Promise.resolve(SDK.visit.sendBubble({ text: text })).catch(function () {});
      } catch (_e) {
        /* 忽略 */
      }
      S.bubbles[S.mySide] = { text: text, at: nowMs() };
      emoteInput.value = '';
      hideEmotes();
    }
    if (emoteSend) emoteSend.addEventListener('click', submitCustom);
    if (emoteInput)
      emoteInput.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          submitCustom();
        }
        ev.stopPropagation();
      });

    window.addEventListener('keydown', function (ev) {
      if (ev.target && ev.target.tagName === 'INPUT') return;
      if (ev.code === 'Space') {
        ev.preventDefault();
        if (!ev.repeat) beginCharge();
      } else if (ev.key === 'Escape') {
        hideEmotes();
      }
    });
    window.addEventListener('keyup', function (ev) {
      if (ev.code === 'Space') {
        ev.preventDefault();
        releaseCharge();
      }
    });
  }

  /* ============================ 舞台初始化 ============================ */

  function start() {
    layout();
    resetFlakes();
    resetRound();
    syncBarUi();
    syncEmoteUi();
    syncPowerUi();
    // 先同步画一帧，保证窗口一出现就有画面（rAF 被节流时也不会白屏）
    render(nowMs(), 0.016);
    window.requestAnimationFrame(frame);
    // 兜底心跳：宿主或后台偶发节流 rAF 时，仍以低频继续推进画面
    window.setInterval(function () {
      var t = performance.now();
      if (!S.lastFrameAt || t - S.lastFrameAt > 320) {
        S.lastFrameAt = t;
        layout();
        update(0.05, t);
        render(t, 0.05);
      }
    }, 200);
    window.setTimeout(function () {
      layout();
      resetFlakes();
      render(nowMs(), 0.016);
    }, 120);
  }

  /* ============================ 与宿主对接 ============================ */

  var unbinds = [];

  function registerHostEvents() {
    if (!SDK) return;
    if (typeof SDK.on === 'function') {
      try {
        unbinds.push(
          SDK.on('pet-changed', function (meta) {
            if (!meta || typeof meta !== 'object') return;
            if (typeof meta.avatarDataUrl === 'string' && meta.avatarDataUrl.indexOf('data:image/') === 0) {
              S.self.avatar = meta.avatarDataUrl;
            }
            if (typeof meta.pawDataUrl === 'string' && meta.pawDataUrl.indexOf('data:image/') === 0) {
              S.self.paw = meta.pawDataUrl;
            }
            if (typeof meta.name === 'string' && meta.name.trim()) S.self.name = meta.name.trim();
          }),
        );
      } catch (_e) {
        /* 忽略 */
      }
    }
    if (!SDK.visit || typeof SDK.visit.on !== 'function') return;

    unbinds.push(
      SDK.visit.on('roomChanged', function (room) {
        handleRoom(room || null);
      }),
    );

    unbinds.push(
      SDK.visit.on('invite', function () {
        var box = el('sg-invite');
        var txt = el('sg-invite-txt');
        if (txt) txt.textContent = '🎿 ' + (S.peer.name || '好友') + ' 邀请你来一场雪球大战！';
        if (box) box.classList.remove('hide');
        sfx('tick');
      }),
    );

    unbinds.push(
      SDK.visit.on('inviteReply', function (ev) {
        S.waitingInvite = false;
        if (ev && ev.accept && S.room) {
          enterLive(S.room);
        } else {
          syncBarUi();
          toast('对方暂时婉拒了雪仗邀请', 2200, true);
        }
      }),
    );

    unbinds.push(
      SDK.visit.on('inviteCancel', function () {
        var box = el('sg-invite');
        if (box) box.classList.add('hide');
        toast('对方取消了邀请', 1800);
      }),
    );

    unbinds.push(
      SDK.visit.on('msg', function (payload) {
        if (!S.room) return;
        if (S.mode !== 'live' && payload && (payload.t === 'th' || payload.t === 'hi' || payload.t === 'bp')) {
          enterLive(S.room);
        }
        handleNet(payload);
      }),
    );

    unbinds.push(
      SDK.visit.on('exit', function () {
        leaveLive('对方离开了雪屋，已切回单人');
      }),
    );

    unbinds.push(
      SDK.visit.on('error', function () {
        S.waitingInvite = false;
        syncBarUi();
        toast('联机同步出小状况，已自动兜底', 2200, true);
      }),
    );
  }

  function handleRoom(nextRoom) {
    var prevId = S.room ? S.room.roomId : '';
    S.room = nextRoom;
    if (!S.room) {
      S.waitingInvite = false;
      var box = el('sg-invite');
      if (box) box.classList.add('hide');
      if (S.mode === 'live') leaveLive('好友离开了串门房间');
      else {
        S.self.name = S.self.name || '你';
        syncBarUi();
      }
      return;
    }
    applySprites();
    if (S.room.autoJoined) {
      enterLive(S.room);
      return;
    }
    if (S.room.inviting) {
      S.waitingInvite = true;
    }
    if (S.mode === 'live' && prevId && prevId !== S.room.roomId) {
      enterLive(S.room);
      return;
    }
    if (S.mode === 'live') applySprites();
    syncBarUi();
    syncEmoteUi();
  }

  function loadPresets() {
    if (!SDK || !SDK.visit || typeof SDK.visit.getPresets !== 'function') return Promise.resolve();
    return Promise.resolve(SDK.visit.getPresets())
      .then(function (list) {
        if (Array.isArray(list) && list.length) {
          presets = list.filter(function (p) {
            return p && typeof p.id === 'string';
          });
          syncEmoteUi();
        }
      })
      .catch(function () {});
  }

  var bootStarted = false;

  function boot() {
    if (bootStarted) return;
    bootStarted = true;
    bindUi();
    start();

    if (!SDK) {
      syncBarUi();
      return;
    }

    registerHostEvents();

    Promise.resolve()
      .then(function () {
        return SDK.ready ? SDK.ready() : null;
      })
      .catch(function () {
        return null;
      })
      .then(function (init) {
        var meta = (init && init.petMeta) || null;
        if (meta) {
          if (typeof meta.avatarDataUrl === 'string' && meta.avatarDataUrl.indexOf('data:image/') === 0) {
            S.self.avatar = meta.avatarDataUrl;
          }
          if (typeof meta.pawDataUrl === 'string' && meta.pawDataUrl.indexOf('data:image/') === 0) {
            S.self.paw = meta.pawDataUrl;
          }
          if (typeof meta.name === 'string' && meta.name.trim()) S.self.name = meta.name.trim();
        }
        var room = (init && init.room) || null;
        if (!room && SDK.visit && typeof SDK.visit.getRoom === 'function') {
          return Promise.resolve(SDK.visit.getRoom())
            .catch(function () {
              return null;
            })
            .then(function (r) {
              room = r || null;
              return room;
            });
        }
        return room;
      })
      .then(function (room) {
        return loadStats().then(function () {
          return room;
        });
      })
      .then(function (room) {
        S.room = room || null;
        if (S.room) {
          applySprites();
          if (S.room.autoJoined) {
            enterLive(S.room);
          } else {
            if (S.room.inviting) S.waitingInvite = true;
            S.mode = 'solo';
            S.mySide = 'L';
            S.peerSide = 'R';
            syncBarUi();
            syncEmoteUi();
            toast('好友在房间啦，点「邀请」开一局雪仗', 2800);
          }
        } else {
          syncBarUi();
        }
        return loadPresets();
      })
      .catch(function () {
        syncBarUi();
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
