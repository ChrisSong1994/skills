# SVG 图型配方（手写内联 SVG）

所有图都是手写 SVG，无图表库。统一套一层：

```html
<figure class="chart"><div class="chart-inner">
  <svg viewBox="0 0 1200 340" xmlns="http://www.w3.org/2000/svg" role="img"
       aria-labelledby="figX-title figX-desc">
    <title id="figX-title">一句话说明这张图画了什么</title>
    <desc id="figX-desc">读图顺序 + 关键结论（不是重复标题）</desc>
    <defs>…markers…</defs>
    <rect width="100%" height="100%" fill="#f5f5f5"/>
    …图形…
  </svg>
</div></figure>
```

## 0. 公共：箭头 marker 与文字样式

```html
<defs>
  <marker id="ar-m" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0,8 3,0 6" fill="#4f5d75"/></marker>
  <marker id="ar-f" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0,8 3,0 6" fill="#7a8399"/></marker>
  <marker id="ar-b" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0,8 3,0 6" fill="#a44"/></marker>
  <marker id="ar-a" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0,8 3,0 6" fill="#eb6c36"/></marker>
</defs>
```

| marker           | 用途                                  |
| ---------------- | ----------------------------------- |
| `ar-m` `#4f5d75` | 当前能力的流程箭头（配实线）                      |
| `ar-f` `#7a8399` | 规划/回流箭头（配 `stroke-dasharray="4,3"`） |
| `ar-b` `#a44`    | 禁止、隔离边界（不用于规划态虚线）                    |
| `ar-a` `#eb6c36` | 强调关系（实例化、本次新增的流向）                   |

文字四档，**每个** **`<text>`** **都要写 font-family + text-anchor**：

```html
<!-- 组/层标题 16/600 -->
<text x="140" y="72" fill="#2d3142" font-size="16" font-weight="600"
      font-family="'Geist','PingFang SC','Microsoft YaHei',system-ui,sans-serif">分层名称</text>
<!-- 节点标题 12/600，规划态改 fill="#4f5d75" font-weight="500" -->
<text x="184" y="112" fill="#2d3142" font-size="12" font-weight="600" text-anchor="middle"
      font-family="'Geist','PingFang SC','Microsoft YaHei',system-ui,sans-serif">节点</text>
<!-- 节点副标签 9.5 -->
<text x="184" y="127" fill="#7a8399" font-size="9.5" text-anchor="middle"
      font-family="'Geist','PingFang SC','Microsoft YaHei',system-ui,sans-serif">一句话解释</text>
<!-- 角标/说明 10.5/600 用强调文字色 -->
<text x="50" y="414" fill="#c2511c" font-size="10.5" font-weight="600"
      font-family="'Geist','PingFang SC','Microsoft YaHei',system-ui,sans-serif">↓ 产出一份定义</text>
```

> 颜色必须写字面值（`#2d3142`、`rgba(45,49,66,0.12)` …），**不要**写成 `var(--ink)`：`fill`/`stroke` 是呈现属性，写 `var()` 不生效。深色主题靠 tokens 里 `@media screen` 内的属性选择器统一重映射，写字面值才能被命中（详见第 8 节）。**写法必须与第 8 节表格逐字一致**：小数带前导 0（写 `0.12`，不写 `.12`），逗号后不留空格（`rgba(45,49,66,0.12)`，不写 `rgba(45, 49, 66, .12)`），否则精确档位不命中。

## 1. 分层架构图（viewBox 1200×720）

* 每层：通宽 `<rect x="80" width="1120" height="96" rx="8">`，`fill` 交替 `#f5f5f5` / `#ececec`，`stroke="rgba(45,49,66,0.12)"`。

* 层号：`<rect x="96" y="+16" width="28" height="16" rx="4" fill="transparent" stroke="rgba(45,49,66,0.40)" stroke-width="0.8"/>` + `<text font-size="8" font-family="'Geist Mono',monospace" letter-spacing="0.08em">L1</text>`。

* 右上角一行：「这层回答什么问题」（11px `--muted`，`text-anchor="end"`）；右下角一行：「当前 N · 规划 M」（11px `--soft`）。

* 层内节点高 32、`rx 6`、y 相对层顶 +52；同排 `x = 140, 236, 324…`，宽度按字数 60—132。

* 核心层整层换橙：`fill="rgba(235,108,54,0.08)" stroke="#eb6c36" stroke-width="1.2"`。

* 层序用左侧竖线 + `ar-m` 箭头表示「依赖」方向。

* 底部图例区：`<line y1="608" x2="1200">` 分隔 + `LEGEND` mono 8px + 四组 `24×12` 色块 + 11px 说明（实线当前 / 虚线规划 / 橙底核心层 / 橙虚新增）。

## 2. 横向流程链（viewBox 1200×160\~180）

栅格：`x = 35, 265, 495, 725, 955`，`width 210`，`height 66`，`rx 6`。
节点内两行文字：主标题 y=+28（12/600），副标签 y=+43（9.5/`--soft`）。
箭头：`x1=前框右+0 … x2=后框左-0`，实线 `#4f5d75` + `ar-m`。
闭环/回流：用 `<path d="M 1060,111 L 1060,150 L 370,150 L 370,111">` 虚线 `4,3` + `ar-f`，从末节点底部绕回中间节点底部。

## 3. 中心辐射六要素（viewBox 1200×340）

* 中心：`<rect x="485" y="145" width="230" height="52" rx="6" fill="rgba(235,108,54,0.06)" stroke="#eb6c36" stroke-width="1.2" stroke-dasharray="6,4"/>`，中心标题 12/600 用 `#eb6c36`，副标 9.5 用 `--soft`（如「规划 · 尚未实现」）。

* 外围六个：`330×56`，上排 y=35（x=45/435/825），下排 y=250（同 x）。

* 连线：上排 `line 210,91 → 600,145`；下排 `path M 600,197 L 210,250`；全部虚线 `4,3` + `ar-f`。

* 编号写进标题文本：`① 职责说明书` / `② 技能包`… 6 个要素恰好 6 个，增减要同时改上下排。

## 4. 三栏对照（配置 → 实例 → 执行，viewBox 1200×585）

* 左栏：`<rect x="30" y="34" width="336" height="430" rx="10" stroke-dasharray="6,4" fill="rgba(45,49,66,0.015)">`，栏标题 12.5/600 左对齐，右上角一个 9.5 的短语（「声明式 · 版本化」）。

* 栏内 6 行：`296×44`、`rx 6`、行距 54；每行「主标题 12/600 + 副标签 9.5」左对齐（`text-anchor="start"`，x 比框内边 +12）。

* 中栏：橙色圆角框 `330×290` + 圆形头像 `<circle r="20">` + 名称/身份两行。

* 右栏：执行通道列表（同样式小卡）。

* 底部通宽「治理条」：一条 `1120` 宽的浅底框，写「权限与责任挂在谁身上」。

* 跨栏箭头：橙色虚线 + `ar-a`，中点上方标 9px 的动词（「实例化」）。

## 5. 多岗位接力 / 时间线（viewBox 1200×160）

四个 `260×64` 卡片，`x = 35, 325, 615, 905`；卡片之间 30px 用虚线箭头（`ar-f`）连，表示「上一步产物是下一步输入」；最后一个节点写「人工确认后发布 / 人工把关」，提示人在环上。

## 6. 表格替代原则

能写成「行 × 维度」的对比关系，**一律用** **`.tw`** **表格而不是 SVG**：SVG 只负责「空间关系 / 层级 / 流向 / 构成」。一个章节里表格与图的比例大致 2:1。

## 7. 出图后逐条核对

* [ ] `viewBox` 宽度 = 1200；底图 `rect` 已铺。

* [ ] 所有文字显式 `font-family`；`text-anchor` 与坐标一致（middle 用中心 x，end 用右边界）。

* [ ] 节点文字不越框（12px 中文 ≈ 12px/字，框宽 ≥ 字数×12+30）。

* [ ] 实线只用 `ar-m`，虚线只用 `ar-f`，橙线只用 `ar-a`，禁止边界用 `ar-b`。

* [ ] 「规划」元素都是虚线 + `--muted` 文字，且图内有「规划/未实现」字样。

* [ ] `<title>` / `<desc>` 已写，`aria-labelledby` 的 id 与之一致且全页唯一。

* [ ] 所有 `fill` / `stroke` 都是字面值（`#xxxxxx` 或 `rgba(...)`），没有写成 `var(--…)`。

## 8. 深色主题下的核对项（颜色重映射）

SVG 的颜色是**呈现属性**，tokens 的深色层用 `@media screen` + 属性选择器就地改色，图本身一个字都不用改。所以出图时只要守住「字面值 + 白名单色值」，深色自动成立：

| 图上写法（字面值）           | 深色重映射为                    | 用途                 |
| ------------------- | ------------------------- | ------------------ |
| `fill="#f5f5f5"`    | `#0f1218`                 | 底图 rect（每图必铺）      |
| `fill="#ececec"`    | `#1d222b`                 | 分层图交替层底            |
| `fill="#ffffff"`    | `#171b23`                 | 当前能力节点卡片           |
| `fill="#2d3142"`    | `#e6eaf2`                 | 节点/层标题文字           |
| `fill="#4f5d75"`    | `#b4bece`                 | 规划态文字、实线箭头 marker   |
| `fill="#7a8399"`    | `#8c96a9`                 | 副标签、虚线箭头 marker     |
| `fill="#eb6c36"`    | `#ff8a4c`                 | 强调、核心层             |
| `fill="#c2511c"`    | `#ffa06b`                 | 橙说明文字              |
| `fill="#a44"`       | `#e0736b`                 | 禁止/隔离边界            |
| `fill="rgba(45,49,66,0.015/0.02/0.06)"` | `rgba(230,234,242,.03/.045/.10)` | 规划底、浅底块（保层级差） |
| `stroke="rgba(45,49,66,0.12/0.20/0.25/0.40)"` | `rgba(230,234,242,.18/.24/.32/.48)` | 框线四档 |
| `fill="rgba(235,108,54,0.06/0.08)"` | `rgba(255,138,76,.16)` | 橙底块            |

* [ ] 只用了上表里的色值，没自创中间色（自创色不会被重映射，深色下会留白块/糊字）。

* [ ] 小数带前导 0、逗号后无空格（`rgba(45,49,66,0.12)`），与上表逐字一致；`.12` 或带空格的写法只能命中兜底档。

* [ ] marker 的 `fill` 写在小三角 `<polygon>` 上，不要写成 `stroke`。

* [ ] `stroke-dasharray` 不改（深色只换明度，虚线语义不变）。

* [ ] 深色下逐一目视：底图与卡片有明度差、规划虚线仍可辨、橙块上文字用深色（`--on-accent`）不糊。

* [ ] 浅/深两版并排对比，图例（实线/虚线/橙）语义完全一致。

* [ ] 打印预览仍是浅色（深色层包在 `@media screen`，`@media print` 不继承）。

## 9. 图例（SVG 内 LEGEND）

用了状态色就必须在图内给一行图例，与 sidebar 图例语义一致：`LEGEND` 用 mono 8px `#7a8399`，色块 `24×12`（当前=白底实线框、规划=浅底虚线框、核心层=橙底橙框、新增=橙虚框），说明文字 11px 走 `--soft`/`--muted`。
