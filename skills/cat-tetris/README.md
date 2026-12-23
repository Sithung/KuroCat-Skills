# 俄罗斯方猫 · Cat Loaf Tetris

`KCS-CAT-TETRIS` · KuroCat 官方精选互动技能 · API v2 · MIT

把 **22 只来自 KuroCat 官方与皮肤广场的软绵绵猫咪** 化作 7 种经典俄罗斯方块，在暖阳猫窝里层层叠起！整行消去时，独创的「**活体分身重塑**」机制会让棋盘上幸存的猫咪片段立刻缩团变成同款皮肤、五官耳朵配饰齐全的迷你活体小猫（绝不留下残缺无头方块），伴随 8 段真实录音室 CC0 猫叫与治愈呼噜声，联动桌面小猫陪你一起冲刺 **MEOWTRIS** 四连消！

> A cozy, squishy soft-body Tetris starring **22 curated KuroCat official breeds and Skin Plaza favorites** falling as all 7 classic tetromino shapes. Whenever a partial row clear splits a locked cat, our dynamic **Alive Re-Loafing** engine transforms every surviving piece into a complete, upright, adorable mini-cat of the exact same skin (never a headless torso!)—paired with 8 real studio CC0 cat vocal & purr samples and live desktop pet reactions.

---

## 操作说明 · Controls

| 操作 · Action | 快捷键 · Keys | 说明 · Description |
| --- | --- | --- |
| **左右移动 · Move** | `←` / `→` 或 `A` / `D` | 支持顺滑 DAS 延迟自动连发与轻量木鱼轻敲触感 / Smooth DAS horizontal glide with crisp woodblock tick |
| **顺时针旋转 · Rotate CW** | `↑` / `W` / `X` | 支持现代 SRS 踢墙旋转与柔软拂毛音效 / Modern SRS wall-kick rotation with silky fur whoosh |
| **逆时针旋转 · Rotate CCW** | `Z` / `Ctrl` | 顺手反向微调猫窝卡位 / Reverse 90° SRS wall-kick rotation |
| **软降 · Soft Drop** | `↓` / `S` | 加速下落并累计软降加分 / Faster cushioned descent with bonus points |
| **硬降 · Hard Drop** | `Space` | 一键软绵绵砸进幽灵落点，触发枕头闷响与真猫「Brrrrp!」 / Instant plush slam onto ghost target with real cat trill |
| **暂存猫窝 · Hold** | `C` / `Shift` | 把当前猫咪暂存进暖绒猫窝换出备用猫 / Swap current cat into the Hold basket once per lock |
| **暂停 / 重开 · Pause / Reset** | `P` / `Esc` · `R` | 随时暂停休息或开启新的一局 / Pause anytime or start a fresh run |

---

## 22 只精选猫咪阵容 · 22 KuroCat & Skin Plaza Cats

本技能完整收录 **2 只 KuroCat 官方看板猫**（经典黄绿眼小黑猫、蓝宝石眼布偶猫）与 **20 只皮肤广场高人气精选猫咪**，科学分配到全部 7 种经典俄罗斯方块池（覆盖 `0..21` 全部 22 只猫咪）：

| 方块形态 · Shape | 领衔与对应猫咪池 · Curated Cat Roster |
| --- | --- |
| **I 长条猫 · Noodle** | **小黑猫 (KuroCat)**、电竞小猫-极夜刃、星夜小菲、青荧机猫·小荧 |
| **Z 折猫 · Zigzag** | **布偶猫 (Ragdoll)**、粉猫、猕猴桃布偶猫 |
| **S 折猫 · Step** | 多巴胺 咪、冰雪公主、卷卷双生 |
| **L 拐猫 · Stretch** | 夜砂 · 尼罗昼夜猫、小橘猫、银雾缅因·团团 |
| **J 拐猫 · Curl** | 优雅Tom叔、miumiu、优雅小脑斧 |
| **T 抱抱猫 · T-Cat** | 青瓷蓝、超萌三花大王 · 淡粉色、蒙德里安猫 |
| **O 团子猫 · Square Loaf** | 洛库咪、蜜桃猫、招财、优雅小脑斧、猕猴桃布偶猫 |

---

## 活体分身重塑消行 · Alive Re-Loafing Line Clears

普通方块游戏消行后只会把方块拦腰截断；而在 **俄罗斯方猫** 中，`cats.js` 内置了动态多联骨牌拓扑重构器 `buildShapeFromCells(cells)`：

- 当某一行满行消除并将一只已锁定的 4 格猫咪切分时，系统会自动把幸存格子按连通块重算最长正交脊柱 `spineOrder`、分支 `branchCells` 与姿势 `poseType`（`loaf` / `noodle` / `curl`）；
- 猫头自动锚定在最上方/最左侧端点，确保剩余的 3 格 `L3`/`I3`、2 格 `I2` 或 1 格 `I1` 碎片**立刻变成一只完整、直立、耳朵与帽子配饰齐全的同款迷你活体小猫**，继续在棋盘上眨眼呼吸！

> When a partial row clear splits any locked 4-cell cat, `buildShapeFromCells(cells)` dynamically recalculates its normalized bounds, orthogonal spine (`spineOrder`), branch cells, and pose (`loaf`, `noodle`, `curl`), placing the upright head naturally near the top so every 3-, 2-, or 1-cell survivor stays a complete, living mini-cat of the same skin—never a headless torso.

---

## 真实 CC0 录音室猫咪音效 · Real CC0 Studio Cat Audio

`sfx.js` 内嵌 **8 段 CC0 公有领域真实录音室猫叫与呼噜 MP3 采样**（零机械合成猫叫、零外部请求），并针对俄罗斯方块节奏深度调校：

- **顺滑微触感**：左右滑动 `playMoveTick`（22ms 轻木鱼，≥32ms 节流不吵耳）与软降 `playSoftDropTick`（20ms 轻柔棉垫）；
- **扎实质感落位**：硬降 `playHardDrop`（暖枕头闷响 + 真实 `trill_happy` 咕噜唤声或 25% 惊喜奶猫短喵）与自然落位 `playLockSoft`；
- **连击升调与四消 MEOWTRIS**：1/2/3/4 消逐级升级为卡林巴和弦、钢片琴琶音与三猫真声大合唱 + 2.2s 温暖双声道呼噜，且每段连击（Combo `0..8`）自动按半音阶梯升调；
- **温柔睡眠结语**：升级奏响柔和风铃滑音，游戏结束播放温暖摇篮曲与 2.5s 哄睡呼噜，告别刺耳失败蜂鸣。

> Embeds 8 studio-clean CC0 real cat & kitten MP3 samples with zero synthetic cat voices: throttled woodblock movement ticks, cushioned hard-drop thumps with real feline trills, combo pitch-shifting line-clear chords, 4-line MEOWTRIS 3-cat chorus with stereo purring, sparkling level-up chimes, and a cozy lullaby game-over cadence.

---

## 权限与隐私 · Permissions & Privacy

本技能仅申请 **3 项最小化白名单权限**，100% 本地离线运行：

| 权限 · Permission | 用途 · Purpose |
| --- | --- |
| `storage.local` | 仅在技能隔离存储中保存本地最高分、最高连击、消行统计与音效开关 |
| `pet.meta` | 读取当前桌宠昵称与界面语言，自动适配 9 语种界面文案 |
| `pet.react` | 达成多消、高连击或四消 MEOWTRIS 时，联动桌面小猫欢呼互动 |

- **零网络请求**：`offlineOnly: true`，宿主沙盒无外网权限，不联网、不追踪；
- **零外部输入窥探**：仅在技能窗口聚焦时响应游戏操控，绝不读取后台按键内容、剪贴板或窗口标题；
- **纯内联安全资源**：无外链脚本/样式/字体，不使用浏览器持久化缓存、Cookie 或动态代码执行，`icon.svg` 为纯静态内联矢量。

---

## 文件结构 · File Structure

```text
cat-tetris/
├── manifest.json   技能元信息、权限与 9 语种本地化文案
├── icon.svg        128×128 矢量应用图标（暖阳金底 + 粉色猫窝 + 落下的黑猫、布偶与小橘猫）
├── index.html      页面骨架，显式引入本地样式与脚本
├── style.css       暖阳手绘猫窝视觉与响应式布局
├── cats.js         22 只官方与皮肤广场猫咪档案、软体渲染器与动态活体分身重塑引擎
├── sfx.js          真实 CC0 录音室猫叫 + 俄罗斯方块节拍音频引擎
├── skill.js        SRS 俄罗斯方块核心引擎、活体分身消行与桌宠联动主控
└── README.md       双语说明文档（本文件）
```

## 本地校验 · Local Validation

```bash
node scripts/build-skills.mjs --check --only=cat-tetris
npm run build
```

## License

MIT © qianyiai (KuroCat-Skills)
