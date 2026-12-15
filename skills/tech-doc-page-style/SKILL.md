---
name: tech-doc-page-style
description: "技术/产品文档长页的视觉与图表规范：左侧固定章节栏 + 珊瑚橙单一强调色 + 面板卡片表格 + 手写内联 SVG 架构图，含完整 CSS 变量、五种图型配方、浅/深双主题与自检清单。当用户要做产品规划/技术方案/架构说明/能力白皮书类长页面，或要求「按 WizBuild 文档风格」「参考这个技术文档页面」产出 HTML 文档，或提到深色模式/主题切换/夜间模式时使用。"
license: MIT
metadata:
  version: 0.2.0
  category: content-creation
---

# 技术文档长页视觉规范

按「技术文档页面风格」产出单页 HTML 长文档：纸面 #f5f5f5、正文 #2d3142、单一珊瑚橙 #eb6c36；左侧 252px 固定章节栏，正文用面板卡片承载表格与图，图表手写内联 SVG。状态编码：实线=当前，虚线=规划。产物默认自带浅/深双主题切换：首屏不闪白、深色只覆盖变量、打印恒浅色。

## 何时使用
- 产品规划、技术方案、架构说明、能力白皮书、实施方案类长文档页面。
- 用户给参考页说「按这个风格做」，或要求一页多图风格统一。
- 用户提「深色模式/主题切换/夜间模式」→ 直接用本技能内置能力，不要另造配色。
- 不适用：数据看板、PPT、Markdown、只要一小段 CSS。

## 前置条件
- 单个 .html，样式内联；不引外链 CSS/JS/字体/CDN；图表手写 SVG，禁 ECharts/Chart.js/D3；字体仅 Geist / PingFang SC / Microsoft YaHei / system-ui，等宽 Geist Mono，不下载字体。
- 双主题默认开启：颜色全走变量，深色只覆盖变量层，不复制第二套组件样式，开关默认可见，打印恒浅色。

## 参考资源（按阶段读取，不要一次全读）
- `references/tokens.css`：完整样式表，整段内联进 `<style>`，只改文案不改 token；已含「深色主题层」，深色变量与 SVG 重映射全部包在 `@media screen` 内。
- `references/svg-recipes.md`：五种图型的标记、坐标栅格、文字样式与出图核对表，画图前只读对应章节。
- `templates/doc-title.html`：骨架示例；替换 brand/btitle/nav/legend/hero 与正文，保留 head 预置脚本、主题开关、滚动高亮与按键脚本。
- `scripts/check-doc.mjs`：交付前校验生成的 HTML（标签闭合、章节映射、外链、tokens/深色层、SVG 结构、表格包裹、占位文案），只读不写。

## 设计基石

### 1. 色彩
根变量只用 --paper/--panel/--ink/--muted/--soft/--accent/--accent-ink/--on-accent/--line；橙字 #c2511c，无第二色相。派生：橙底 .06/.08/.13、规划底 .015/.02、描边 .20/.25/.40。禁 #a44 虚线配 #fff7f7。组件内禁写字面颜色，一律语义变量：--panel/--th-bg/--line/--line-soft/--accent-line/--code-bg/--hl-bg/--accent-tint/--plan-bg/--stroke-20·25·40/--card-shadow，否则深色必露白。

### 2. 字体阶梯
正文 15/1.8；H1 clamp(30px,4vw,46px)/600/-.02em；lede 16 --muted、宽 ≤820；H2 26/600、上距 64、下边框 1px、带两位章号 chip；H3 19/600 上距 38；H4 15/600 --muted；th 12/600 --muted、td 13.5；mono 10—12、字距 .08—.18em、大写。SVG 每个 text 显式写 font-family。

### 3. 布局骨架
sidebar 固定左侧、宽 252、面板底、右 1px --line、padding 28 18，含 brand/btitle/bsub/主题开关/nav/legend；nav a padding 8 10、radius 6、13px --muted，hover 橙底 .07，active 橙实底配 --on-accent。main 左距 252、padding 0 6vw 90。hero 后接 blockquote 状态块，收尾 .foot。h2 id=chN 与 nav a 的 data-nav 一一对应。

### 4. 状态语义（成对出现）
当前：实线 #2d3142、面板底、--ink 600；规划：虚线 4,3、底 .02、描边 .2—.25、--muted 500、旁标「规划」；核心层：橙底 .08 + 橙描边 1.2；新增：.hl/.new-tag/.new-block/橙表头。禁 #a44 虚线 + #fff7f7。用了状态色就必须有图例（sidebar + SVG 内 LEGEND），语义一致；换主题只换明度不换语义。

### 5. 交互与渲染
只保留四件：滚动高亮（IntersectionObserver）、左右键翻章、smooth 滚动、主题切换。全篇 print-color-adjust:exact；打印隐藏 sidebar（含开关）、去边距、图表表格 break-inside:avoid、body 11pt、@page 14mm；≤900px sidebar 转静态横排（开关跟随出现）、main 左距归零。

## 主题与深色模式（默认必做）
固定实现：变量分层 + 一处开关 + 首屏预置 + 打印隔离，组件样式只写一遍。
- 变量分层：浅色写 :root（基础 token + 语义派生 --line-soft/--th-bg/--code-bg/--hl-bg/--accent-tint(-2)/--plan-bg(-2)/--stroke-20·25·40/--accent-line/--card-shadow/--chip-shadow/--on-accent）；深色只写 :root[data-theme="dark"]：底 #0f1218、卡片 #171b23、抬升面与表头 #1d222b、文字 #e6eaf2/#b4bece/#8c96a9、橙提亮 #ff8a4c、橙字 #ffa06b、--on-accent 反转 #0f1218。
- 非反色：禁把白卡直接改黑、禁纯黑纯白字；橙底必须用 --on-accent 深字（浅橙底配白字会糊）。
- SVG：fill/stroke 是属性，写 var() 无效也不要改图；坐标文案字号不动，只在 @media screen 内用属性选择器重映射：底图 rect、卡片 rect、四级文字、橙与深橙、marker（defs 内 polygon 的 fill）、虚线描边。半透明先兜底 [fill^="rgba(45,49,66"]，再精修 .015/.02/.06 与描边 .20/.25/.40 保层级（tokens 同时兼容 `0.xx` 与 `.xx` 两种写法，但正文一律写 `0.xx`）；dasharray 不变。
- 开关：位于 sidebar 内、bsub 之后 nav 之前，≤900px 随横排可见；胶囊 .theme-toggle = 圆点（深色实心橙）+ 模式文字 + THEME 小标；hover 与 :focus-visible 橙描边，键盘可达，带 aria-pressed 与动态 aria-label。
- 真源与持久化：<html data-theme="light|dark"> 为唯一真源；点击写 localStorage（键 wiz-doc-theme）；未手选时跟随 prefers-color-scheme（addEventListener，旧浏览器 addListener 兜底）。
- 首屏不闪白：head 内、CSS 之前放阻塞脚本，顺序「localStorage → 系统 → light」先写 data-theme 再渲染。
- 打印隔离：深色变量与 SVG 重映射整段包在 @media screen；body 的 background/color 加 .2s 过渡。

## 工作流程
1. 定章节：6—9 个一级章，两位编号 01…09，先目录后正文。
2. 搭骨架：读模板替换 sidebar/hero，CSS 取 tokens 原样内联，确认预置脚本与开关在位。
3. 写正文：每节 = 一句结论 blockquote + 一张 .tw 表 + 可选 figure.chart + 强调列表，先结论后论证。
4. 画图：按 svg-recipes 选型只改坐标文案；每图 role=img + title + desc + aria-labelledby；颜色按 svg-recipes 第 8 节白名单逐字写（含前导 0、逗号后不留空格），以便被深色重映射命中。
5. 标状态：规划全虚线、新增全橙、两侧图例一致；图例色块用 .lg-a/.lg-b/.lg-c 类。
6. 主题自检：浅/深各过一遍（无白块、无糊字、图表同步换色、无闪白）。
7. 机器校验：`node <skill>/scripts/check-doc.mjs <文档.html>`，`✗` 必须修（HTML 不闭合、外链、章节映射错位、深色层缺失、SVG 结构问题），`!` 逐条核对（字号、色值白名单、占位文案、表图比例）。
8. 写入 artifacts/，由用户在预览面板发布。

## 图表规范
- viewBox 恒 1200 宽、高 150—720；外边距 30—80；5 卡栅格 x=35/265/495/725/955、w210、间距 20；小节点 rx6 高 32—66，组容器 rx8—10 高 96。
- 每组先铺底 rect（100%×100%，fill #f5f5f5）；marker：ar-m #4f5d75、ar-f #7a8399 虚线 4,3、强调 ar-a #eb6c36，统一 8×6、refX7、refY3。
- 文字四档：16 层/组标题 600；12 节点标题 600（规划 500 --muted）；9.5 副标 --soft；8—11 标/图例；橙说明 10.5/600/#c2511c。
- 五图型：分层架构、横向流程链、中心辐射六要素、三栏对照、多岗位接力时间线；坐标查 svg-recipes，正文不重复。
- 「行×维度」一律用 .tw 表；一章表图约 2:1。
- figure.chart 用 --panel、1px --line、radius 12、padding 16、--card-shadow；svg 宽 100%、min-width 900、max-height 74vh；节点不越框（12px 中文约 12px/字，框宽 ≥ 字数×12+30）。

## 正文写作口径
章 01—09，节 1.1/1.2；标题不出现编号外序号词。每小节首段给结论，术语首现用 strong，一句话口径进 blockquote。表格前两列为主键与定义，末列写「明确不负责/关键约束/用户价值」。图下紧跟 .tw 表或 ul，图内概念正文先定义。增量用三段式 .hl → .new-block → 图内橙组。不写技术实现细节与内部字段名；主题只需一句「支持浅色/深色切换」，不写类名与变量名。

## 自检清单
- token 无第二色相，含 --accent-ink/--on-accent；橙字 #c2511c（深色 #ffa06b）。
- 每个 SVG text 有 font-family；data-nav 与 h2 id 对应。
- 规划虚线 + --muted + 旁标，新增橙，两侧图例一致；每图 1200 宽、role/title/desc、底图 rect；字号只用五档。
- 主题：组件无字面颜色；深色只覆盖变量；重映射覆盖底图/卡片/文字/橙/marker/虚线；head 预置在 CSS 前；开关带 aria 与键盘可达、写 localStorage、未手选跟随系统；深色与重映射在 @media screen 内，打印浅色。
- 无外链；打印与 ≤900px 生效；表图约 2:1。
- `node scripts/check-doc.mjs <文档.html>` 无 `✗`。

## 禁止项
不加渐变、玻璃拟态、堆叠阴影（唯一阴影是图表卡，深色用暗阴影）。不用 emoji 代状态。橙色只出现在章号、marker、左边框、标签、核心层、新增块；正文与表体不染色。全篇图 6—13 张，宁可减节点也不降到 9 号以下。禁：深色做简单反色、深色里留纯白卡片或纯黑字、为深色复制第二套组件样式、把深色规则写进 @media print、JS 读取后再切换导致闪白、用 CSS 变量给 SVG 属性上色。

## 答复要求
最终答复：先给章节大纲与每节结论句、表与图分配（图型与状态标注），再说明产物结构要点（sidebar/开关/hero/正文/图例/foot）与自检结果；主题只说明「变量分层 / SVG 重映射 / 首屏预置 / 开关与持久化 / 打印隔离」五项已落地，不复述色值与坐标。

## 适用位置

- 规划（PLAN）
- 最终答复（RESPOND）

## 输入提示

请提供文档主题、6—9 个章节大纲或参考页面；说明需绘制的架构/流程图数量与「当前 vs 规划」状态划分。双主题默认开启，除非用户明确只要浅色。

## 触发词

- 按 WizBuild 文档风格
- 参考这个技术文档页面
- 做技术方案长页面
- 做架构说明页面
- 产品规划白皮书页面
- 深色模式 / 主题切换 / 夜间模式
