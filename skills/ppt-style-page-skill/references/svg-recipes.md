# 手写 SVG 图表配方

图表是这套版式的骨架。全部内联手写，**不引入任何图表库、字体或图片**。

## 通用规则

1. **只用模板里的语义色 class**，不写死颜色，换主题自动跟随：

   | class | 用途 |
   | --- | --- |
   | `sv-box` | 浅底容器（层、分组、条形轨道） |
   | `sv-panel` | 白底小节点 |
   | `sv-accent` | 强调底 + 强调描边（核心层、选中项） |
   | `sv-solid` | 实心强调色（条形、点、渐变块） |
   | `sv-line` / `sv-dash` | 实线 / 虚线连接 |
   | `sv-link` | 强调色连线 |
   | `sv-t` `sv-s` `sv-n` `sv-k` | 标题 19 / 说明 14 / 数值 16 / 微标签 12 |

2. **文字必须显式定位**：`x`+`y` 是基线，居中写 `text-anchor="middle"`，垂直居中按 `y = 框顶 + 框高/2 + 字号*0.35` 估算。
3. **文字不越框**：中文按 `字号 × 字数` 估宽，框宽 ≥ 字数 × 字号 + 32；超了就减字，不要缩到 12px 以下。
4. **viewBox 宽度只有两档**：右栏配图用 `720`，整页横图用 `1400`。高度 ≤ 430（右栏）/ 420（整页）。
5. 每个 `<svg>` 必须有 `role="img"` + `<title>` + `<desc>` + `aria-labelledby`，id 全篇唯一。
6. 需要箭头时先定义 marker，**一页最多定义一次**，id 全篇唯一：

```html
<defs>
  <marker id="arw" viewBox="0 0 10 8" refX="9" refY="4" markerWidth="7" markerHeight="6" orient="auto">
    <path d="M0 0l10 4-10 4z" style="fill:var(--muted)"/>
  </marker>
</defs>
<line class="sv-line" x1="0" y1="50" x2="120" y2="50" marker-end="url(#arw)"/>
```

箭头颜色写在 `style` 里（`style="fill:var(--muted)"`），强调箭头用 `var(--accent)`。**CSS 变量不要写在 `fill=` / `stroke=` 表现属性上**，部分浏览器不解析。

---

## A. 横向流程链（3–5 步）

```html
<svg viewBox="0 0 1400 200" role="img" aria-labelledby="flowT flowD">
  <title id="flowT">报价流程</title>
  <desc id="flowD">选品、配柜、报价、签约四步串联</desc>
  <defs>
    <marker id="arw" viewBox="0 0 10 8" refX="9" refY="4" markerWidth="7" markerHeight="6" orient="auto">
      <path d="M0 0l10 4-10 4z" style="fill:var(--muted)"/>
    </marker>
  </defs>
  <!-- 节点：x = i * 352，宽 292，间距 60 -->
  <g>
    <rect class="sv-box" x="0" y="40" width="292" height="112" rx="12"/>
    <text class="sv-k" x="26" y="72">STEP 01</text>
    <text class="sv-t" x="26" y="108">选品</text>
    <text class="sv-s" x="26" y="134">规则库自动匹配</text>
  </g>
  <line class="sv-line" x1="292" y1="96" x2="336" y2="96" marker-end="url(#arw)"/>
  <g>
    <rect class="sv-box" x="352" y="40" width="292" height="112" rx="12"/>
    <text class="sv-k" x="378" y="72">STEP 02</text>
    <text class="sv-t" x="378" y="108">配柜</text>
    <text class="sv-s" x="378" y="134">装载算法给方案</text>
  </g>
  <line class="sv-line" x1="644" y1="96" x2="688" y2="96" marker-end="url(#arw)"/>
  <!-- 依次 704 / 1056 起点；4 个节点时用 x=0,352,704,1056（宽 292） -->
</svg>
```

节点 ≤ 5 个。第 3、4 个可以换 `sv-accent` 标出关键环节（全图只标 1 个）。

## B. 分层架构（整页宽）

```html
<svg viewBox="0 0 1400 470" role="img" aria-labelledby="archT archD">
  <title id="archT">三层能力架构</title>
  <desc id="archD">体验层、能力层、数据层自下而上支撑</desc>
  <!-- 每层：y=0 / 176 / 352，高 118；左侧标题 200 宽，右侧 3 个构件 -->
  <rect class="sv-box" x="0" y="0" width="1400" height="118" rx="14"/>
  <text class="sv-t" x="30" y="52">体验层</text>
  <text class="sv-s" x="30" y="82">客户触点</text>
  <rect class="sv-panel" x="260" y="26" width="200" height="66" rx="10"/>
  <text class="sv-s" x="360" y="65" text-anchor="middle">方案册</text>
  <rect class="sv-panel" x="480" y="26" width="200" height="66" rx="10"/>
  <text class="sv-s" x="580" y="65" text-anchor="middle">报价单</text>
  <rect class="sv-panel" x="700" y="26" width="200" height="66" rx="10"/>
  <text class="sv-s" x="800" y="65" text-anchor="middle">进度看板</text>
  <!-- 强调层整体换 sv-accent -->
  <path class="sv-dash" d="M130 118v58M130 294v58"/>
  <text class="sv-k" x="142" y="152">支撑</text>
  <text class="sv-k" x="142" y="328">支撑</text>
</svg>
```

层内构件右对齐排布时，x 依次 +220；构件宽度固定 200，间距 20。

## C. 中心辐射（六要素）

```html
<svg viewBox="0 0 900 520" role="img" aria-labelledby="hubT hubD">
  <title id="hubT">能力中心</title>
  <desc id="hubD">一个数据底座辐射六个业务场景</desc>
  <circle class="sv-accent" cx="450" cy="260" r="86"/>
  <text class="sv-t" x="450" y="254" text-anchor="middle">数据底座</text>
  <text class="sv-s" x="450" y="282" text-anchor="middle">唯一事实源</text>

  <line class="sv-line" x1="260" y1="100" x2="372" y2="212"/>
  <rect class="sv-panel" x="40" y="68" width="220" height="64" rx="10"/>
  <text class="sv-s" x="150" y="106" text-anchor="middle">选品</text>

  <line class="sv-line" x1="260" y1="260" x2="364" y2="260"/>
  <rect class="sv-panel" x="40" y="228" width="220" height="64" rx="10"/>
  <text class="sv-s" x="150" y="266" text-anchor="middle">配柜</text>

  <line class="sv-line" x1="260" y1="420" x2="372" y2="308"/>
  <rect class="sv-panel" x="40" y="388" width="220" height="64" rx="10"/>
  <text class="sv-s" x="150" y="426" text-anchor="middle">报价</text>

  <!-- 右侧镜像：x=640，连线从 450+86 出发 -->
  <line class="sv-line" x1="536" y1="212" x2="640" y2="100"/>
  <rect class="sv-panel" x="640" y="68" width="220" height="64" rx="10"/>
  <text class="sv-s" x="750" y="106" text-anchor="middle">交付</text>
</svg>
```

左右各 3 个节点，连线从圆心边缘（r+6）出发，视觉上不要穿过圆。

## D. 条形对比（4–6 行）

```html
<svg viewBox="0 0 1400 260" role="img" aria-labelledby="barT barD">
  <title id="barT">收入结构</title>
  <desc id="barD">四条产品线占比</desc>
  <g class="sv-s">
    <text x="0" y="34">模块化户外</text>
    <text x="0" y="94">整装场景包</text>
    <text x="0" y="154">定制工程</text>
    <text x="0" y="214">单件标品</text>
  </g>
  <!-- 轨道 x=160 w=1040 h=26；实心宽度 = 1040 × 占比 -->
  <rect class="sv-box" x="160" y="14" width="1040" height="26" rx="6"/>
  <rect class="sv-solid" x="160" y="14" width="624" height="26" rx="6"/>
  <text class="sv-n" x="800" y="34">60%</text>
  <!-- 其余行 y += 60 -->
</svg>
```

数值标签放在条形右侧 16px 处（比条长出 124 时用 `x = 160 + 宽度 + 16`）。对照数据用 `opacity=".38"` 的同色条压在下层。

## E. 折线趋势

```html
<svg viewBox="0 0 1400 420" role="img" aria-labelledby="lineT lineD">
  <title id="lineT">报价周期变化</title>
  <desc id="lineD">四个季度逐季下降</desc>
  <!-- 绘图区 x 80–1360，y 40–330；4 条横向虚线网格 -->
  <line class="sv-dash" x1="80" y1="40" x2="1360" y2="40"/>
  <line class="sv-dash" x1="80" y1="137" x2="1360" y2="137"/>
  <line class="sv-dash" x1="80" y1="234" x2="1360" y2="234"/>
  <line class="sv-line" x1="80" y1="330" x2="1360" y2="330"/>

  <polyline class="sv-link" points="80,80 426,150 772,238 1120,300" fill="none"/>
  <circle class="sv-solid" cx="80" cy="80" r="6"/>
  <circle class="sv-solid" cx="426" cy="150" r="6"/>
  <circle class="sv-solid" cx="772" cy="238" r="6"/>
  <circle class="sv-solid" cx="1120" cy="300" r="6"/>

  <text class="sv-n" x="80" y="62" text-anchor="middle">5.8</text>
  <text class="sv-s" x="80" y="366" text-anchor="middle">Q1</text>
  <text class="sv-s" x="426" y="366" text-anchor="middle">Q2</text>
  <text class="sv-s" x="772" y="366" text-anchor="middle">Q3</text>
  <text class="sv-s" x="1120" y="366" text-anchor="middle">Q4</text>
</svg>
```

x 轴 4 个点时等距 346；点时有时用 `polyline`+`circle`，不要用曲线。

## F. 象限图

```html
<svg viewBox="0 0 800 560" role="img" aria-labelledby="quadT quadD">
  <title id="quadT">优先级象限</title>
  <desc id="quadD">按影响与成本划分四类举措</desc>
  <rect class="sv-box" x="40" y="20" width="720" height="500" rx="0"/>
  <line class="sv-line" x1="400" y1="20" x2="400" y2="520"/>
  <line class="sv-line" x1="40" y1="270" x2="760" y2="270"/>
  <text class="sv-k" x="60" y="52">高影响 · 低成本</text>
  <text class="sv-k" x="740" y="52" text-anchor="end">高影响 · 高成本</text>
  <text class="sv-k" x="60" y="504">低影响 · 低成本</text>
  <text class="sv-k" x="740" y="504" text-anchor="end">低影响 · 高成本</text>
  <circle class="sv-solid" cx="240" cy="150" r="9"/>
  <text class="sv-s" x="258" y="156">统一底盘</text>
  <circle class="sv-solid" cx="560" cy="380" r="9" opacity=".38"/>
  <text class="sv-s" x="578" y="386">自建仓储</text>
</svg>
```

象限只放 3–5 个点，每点带 4–8 字标签；标签避开中轴线 20px 以上。

## G. 环形进度

```html
<svg viewBox="0 0 240 240" role="img" aria-labelledby="ringT ringD">
  <title id="ringT">完成度</title>
  <desc id="ringD">当前完成 72%</desc>
  <circle cx="120" cy="120" r="88" style="fill:none;stroke:var(--line)" stroke-width="16"/>
  <!-- 周长 = 2πr ≈ 553；dasharray = 553，offset = 553 ×（1 - 0.72） -->
  <circle cx="120" cy="120" r="88" style="fill:none;stroke:var(--accent)" stroke-width="16"
          stroke-linecap="round" stroke-dasharray="553" stroke-dashoffset="155"
          transform="rotate(-90 120 120)"/>
  <text class="sv-t" x="120" y="114" text-anchor="middle" style="font-size:42px">72%</text>
  <text class="sv-s" x="120" y="146" text-anchor="middle">目标达成</text>
</svg>
```

环形图的描边写在 `style` 里：`style="fill:none;stroke:var(--accent)"`。其余填色一律用 `sv-*` class。

---

## 检查表

- [ ] 每个 `<svg>` 有 viewBox、role、title、desc，id 唯一
- [ ] 只用 `sv-*` class 上色，没有 `fill="#xxxxxx"`
- [ ] 最短的说明文字 ≥ 12px，正文标签 ≥ 14px
- [ ] 文字没有出框、没有压线、没有和连线重叠
- [ ] 全页图表 ≤ 2 张，且每张都有 `figcaption`
- [ ] 打印时图表不被切断（`.fig` 已在打印样式中 `break-inside: avoid`，不要自己再套容器）
