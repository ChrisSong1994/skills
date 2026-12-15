# 版式库（复制即用）

所有版式都基于 `assets/deck.html` 里的 CSS 类，**不要新增颜色值、不要改字号**。1600×900 画布，页内边距 `72 96 60`，正文可用区约 **1408×640**。

## 页面骨架

```html
<section class="slide" data-title="页面名">
  <div class="slide-head">
    <div class="eyebrow" data-anim="up">02 / 产品线重构</div>
    <h2 class="h2" data-anim="up">一句话结论作标题</h2>
  </div>
  <div class="slide-body">
    …正文…
  </div>
  <footer class="foot" data-anim="fade"><span>产品中心 · 2027 规划</span></footer>
  <aside class="notes">讲稿：这一页只讲一个点。</aside>
</section>
```

- `data-title` 只用于总览悬浮提示，可不写。
- `footer.foot` 可选，只放左侧一个标签。**右侧留空**：右下角是控件区，16:9 全屏时会重合；页码也不用写，计数器自动算。
- 正文不需要撑满时保持垂直居中；内容很满时给 `.slide-body` 加 `is-top`，需要上下顶开时用 `is-between`。
- 每页只放一个观点；一页超过 4 个并列块就拆页。

## 1. 封面

```html
<section class="slide" data-transition="fade">
  <div class="slide-body" style="justify-content:center;gap:28px">
    <div class="eyebrow" data-anim="up">Topia · 2027 年度规划</div>
    <h1 class="display" data-anim="up">把复杂留给自己<br>把简单交给客户</h1>
    <p class="lede" data-anim="up">从单件交付走向场景方案：产品、渠道与服务的一体化升级路径。</p>
  </div>
  <div class="cover-meta" data-anim="up">
    <span>产品中心</span><span>2027.01</span><span>内部资料</span>
  </div>
</section>
```

主标题 ≤ 16 字 × 2 行；`display` 是 86px，超过 18 字换 `h1`（64px）。

## 2. 目录

```html
<div class="agenda">
  <div class="agenda-item" data-anim="up">
    <span class="n">01</span>
    <div><h3 class="h3">市场与客户变化</h3><p>一句话说明这一章回答什么</p></div>
  </div>
  <!-- 再复制 3 个；4 个正好填满 2×2 -->
</div>
```

3 个章节时删掉一个，左列会留空——改成单列时给 `.agenda` 加 `style="grid-template-columns:1fr"`。

## 3. 章节分隔

```html
<section class="slide" data-transition="fade">
  <div class="divider">
    <div class="big">02</div>
    <div class="eyebrow" data-anim="up">Part Two</div>
    <h2 class="h1" data-anim="up" style="margin-top:20px">标题<br>可以换行</h2>
    <p class="lede" data-anim="up" style="margin-top:26px">一句过渡语，不超过 30 字。</p>
  </div>
</section>
```

## 4. 左文右图

```html
<div class="split">
  <ul class="bullets" data-anim="left">
    <li><b>体验层</b>：一句话解释，不超过 30 字。</li>
    <li><b>能力层</b>：一句话解释。</li>
    <li><b>数据层</b>：一句话解释。</li>
  </ul>
  <figure class="fig" data-anim="right">
    …见 references/svg-recipes.md…
    <figcaption>图注：一句话说清这张图在证明什么。</figcaption>
  </figure>
</div>
```

左栏 3–4 条，每条 ≤ 32 字；图注必须写，别留空。

## 5. 多栏卡片

```html
<div class="grid g3">
  <div class="card" data-anim="up">
    <div class="top"><span class="num-badge">A</span>
      <span class="ico"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="5" y="9" width="22" height="14" rx="2.5"/><path d="M5 15h22M11 9v14"/></svg></span>
    </div>
    <h3 class="h3">模块化户外</h3>
    <p>不超过 2 行，40 字以内。</p>
  </div>
  <!-- 2–3 个 -->
</div>
```

- 三栏用 `g3`，四栏用 `g4`，两栏用 `g2`。
- 强调其中一张：加 `is-accent`（浅强调底 + 强调描边），**一页最多一张**。
- 不要图标就删掉 `.top` 里的 `.ico`，保留 `num-badge` 让卡片有锚点。
- 图标只用 `stroke="currentColor"` 的几何线条，viewBox 32×32，不引入图标库。

## 6. 数据带

```html
<div class="stats" data-anim="up">
  <div class="stat"><div class="num">62<small>%</small></div><div class="label">方案打包占比</div><div class="note">2026 年为 24%</div></div>
  <!-- 4 个；3 个时把 grid-template-columns 改成 repeat(3,1fr) -->
</div>
```

数字 ≤ 4 字符（含小数），单位进 `<small>`。必须带 `.note` 作为对照口径，否则数字没有说服力。

## 7. 图表页

```html
<figure class="fig" data-anim="up">
  <svg viewBox="0 0 1440 220" role="img" aria-labelledby="figBarT figBarD">
    <title id="figBarT">各产品线收入占比</title>
    <desc id="figBarD">四条产品线的结构变化</desc>
    …
  </svg>
  <figcaption>灰色底条为上年，实心为今年目标。</figcaption>
</figure>
```

图表一律手写 SVG，禁止 ECharts / Chart.js / 任何 CDN。单页图表宽度可用 1408，高度 ≤ 420，否则会挤压标题。

## 8. 时间轴

```html
<div class="timeline">
  <div class="tl-item" data-anim="up">
    <div class="when">Q1</div>
    <h4 class="h4">底盘统一</h4>
    <p>不超过 20 字。</p>
  </div>
  <!-- 固定 4 个；3 个时 .timeline 加 style="grid-template-columns:repeat(3,1fr)" -->
</div>
```

`.timeline` 自带 44px 上留白给节点圆点，**不要再包一层带 padding 的容器**。

## 9. 对比

```html
<div class="grid g2">
  <div class="card" data-anim="left">
    <span class="tag is-line">现状</span>
    <h3 class="h3">按单品卖</h3>
    <ul class="bullets" style="gap:12px">
      <li>客户自己拼方案，决策周期 3 周</li>
      <li>报价靠人工，口径不统一</li>
    </ul>
  </div>
  <div class="card is-accent" data-anim="right">
    <span class="tag">目标</span>
    <h3 class="h3">按空间卖</h3>
    <ul class="bullets" style="gap:12px">
      <li>方案即报价，3 天确认</li>
      <li>一套参数，全球一致</li>
    </ul>
  </div>
</div>
```

左右条目数量必须一致，否则视觉上会歪。

## 10. 金句

```html
<section class="slide" data-bg="soft" data-transition="fade">
  <div class="quote">
    <blockquote data-anim="up">客户买的从来不是一把椅子，<br>而是一个愿意待下去的下午。</blockquote>
    <div class="by" data-anim="fade">2027 产品原则第一条</div>
  </div>
</section>
```

整页只用一句话，`blockquote` 内手动 `<br>` 控制断行，两行最佳。

## 11. 结尾

封面同款结构，主标题换成行动指令（`h2.display` 字号降到 76px），`cover-meta` 换成联系方式或下一步。

## 12. 单页深底（浅色稿里的强调页）

```html
<section class="slide" data-bg="ink" data-transition="fade">
  <div class="slide-body" style="justify-content:center">
    <h2 class="h1" data-anim="up">这一页只想让人记住一句话</h2>
  </div>
</section>
```

`data-bg="ink"` 会在页内翻转整套令牌，卡片、表格、SVG 自动跟随反白。整册最多 1–2 页，通常只给金句或最终结论，别连着用。

## 排版硬规则

| 项 | 约束 |
| --- | --- |
| 标题 | 用结论句，不用「关于……的说明」；≤ 20 字 |
| 正文 | 每页 ≤ 120 字；段落 ≤ 3 行 |
| 列表 | 每页 ≤ 4 条，每条 ≤ 32 字 |
| 数字 | 一页最多 4 个，必须带对照口径 |
| 对齐 | 只左对齐，不居中正文、不两端对齐 |
| 强调 | 一页只用一次强调色（一张 `is-accent` 卡 / 一个数字 / 一条线） |
| 留白 | 内容不满时宁可删内容，不要把字放大或拉开行距 |
| 页码 | 不手写，交给右下角计数器 |

内容超了怎么办：**先删，再拆页，最后才调字号**。字号只在 `display / h1 / h2 / h3 / h4 / body / small` 六档里选。
