# 主题与配色

一套主题 = `assets/deck.html` 顶部 `:root` 里的十几个变量。换主题只改变量，**不改任何组件样式**。

## 内置主题

| `data-theme` | 观感 | 适用 |
| --- | --- | --- |
| `paper`（默认） | 暖白纸面 + 墨黑字 + 深绿强调 | 汇报、方案、对外提案 |
| `ink` | 近黑底 + 亮绿强调 | 发布会、大屏、暗场演讲 |
| `mist` | 冷白 + 宝蓝强调 | 技术、数据、产品 |
| `clay` | 奶油底 + 陶土橙强调 | 品牌、设计、生活方式 |

切换方式：改 `<html data-theme="paper">`；演示中按 <kbd>T</kbd> 循环。

## Token 表

| 变量 | 作用 | 使用位置 |
| --- | --- | --- |
| `--shell` | 幕布外底色 | `body` |
| `--paper` | 页面底色 | `.slide`、`.thumb` |
| `--panel` | 卡片/图表卡底色 | `.card`、`.fig`、`sv-panel` |
| `--panel-2` | 次级填充 | `data-bg="soft"`、`sv-box` |
| `--ink` | 主文字 | 标题 |
| `--ink-2` | 次文字 | 正文、列表 |
| `--muted` | 弱文字 | 说明、图注、页脚 |
| `--line` | 分隔线与描边 | 表格、卡片边框、轴线 |
| `--accent` | 强调色（**只做图形**：线、点、条、描边） | `.eyebrow::before`、`sv-accent`、进度条 |
| `--accent-ink` | 强调色文字版（比 accent 更深） | 小节号、数值、标签文字 |
| `--accent-soft` | 强调底 | `is-accent`、`tag`、`sv-accent` 填充 |
| `--on-accent` | 强调底上的文字 | 反白按钮 |
| `--radius` | 圆角 | 卡片 18px，小构件 10px |
| `--shadow` | 唯一阴影 | `.card`、`.fig` |

## 关键纪律

1. **一个主题只有一个强调色**。强调色只出现在：小节号、数字、标签、条形、连线、一个高亮块。正文与表体不染色。
2. **文字用 `--accent-ink`，图形用 `--accent`**。`--accent` 直接当文字色在浅底上对比度通常不足（< 4.5:1）。
3. **不要引入渐变、玻璃拟态、多色系**。全篇只有一个阴影来源。
4. **深色主题必须实测**：`sv-box` 与 `--panel` 的差值在深色下更小，层与层容易糊在一起——把 `--panel-2` 调到比 `--panel` 明显一档。

## 新增品牌主题

在 `:root` 后面追加一段，然后在脚本 `THEMES` 数组里加名字（不加也能用，只是 <kbd>T</kbd> 循环不到）：

```css
[data-theme="topia"]{
  --shell:#141210; --paper:#fdf8f3; --panel:#ffffff; --panel-2:#fbeedd;
  --ink:#1f1a15; --ink-2:#4a3f33; --muted:#7d6e5e; --line:rgba(31,26,21,.13);
  --accent:#f18c1b;      /* 品牌色，只做图形 */
  --accent-ink:#96530f;  /* 压深到可读，做文字 */
  --accent-soft:#fdeed9; --on-accent:#2a1a06;
}
```

```js
const THEMES = ['paper', 'ink', 'mist', 'clay', 'topia'];
```

```html
<html lang="zh-CN" data-theme="topia">
```

选 `--accent-ink` 的方法：把品牌色往黑里压到在 `--paper` 上对比度 ≥ 4.5:1（深色主题反过来往白里提，或直接用品牌色）。拿不准就先压 35%，再肉眼校准。

## 字体

默认只用系统字体栈，**不下载字体、不引 CDN**：

```css
--font-sans:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,-apple-system,"Segoe UI",sans-serif;
--font-mono:"SF Mono",ui-monospace,"JetBrains Mono",Menlo,Consolas,monospace;
```

- 有品牌字体且本机已安装，把字体名加到 `--font-sans` **最前面**，不要 `@font-face` 外链。
- 数字统计统一 `font-variant-numeric: tabular-nums`（`.num`、`.mono` 已内置），避免跳动。
- 中文标题不加粗到 700 以上，650 是上限；字号够大时 600 更耐看。

## 自检

- [ ] 正文与背景对比度 ≥ 4.5:1，弱文字 ≥ 3:1
- [ ] 全篇只有一个强调色，且没有用强调色写长段文字
- [ ] 深色主题下卡片描边仍可见（`--line` 不透明度 ≥ .12）
- [ ] SVG 里没有写死颜色
- [ ] 打印（`Cmd/Ctrl + P`）时没有被背景色吃掉的浅色文字
