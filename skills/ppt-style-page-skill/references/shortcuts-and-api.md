# 快捷键与运行时接口

## 键盘

| 操作 | 按键 |
| --- | --- |
| 下一页 | <kbd>→</kbd> <kbd>↓</kbd> <kbd>Space</kbd> <kbd>PgDn</kbd> |
| 上一页 | <kbd>←</kbd> <kbd>↑</kbd> <kbd>PgUp</kbd> <kbd>Backspace</kbd> |
| 首页 / 末页 | <kbd>Home</kbd> / <kbd>End</kbd> |
| 跳页 | 直接按数字，再 <kbd>Enter</kbd>（如 `1` `2` `Enter` → 第 12 页） |
| 自动播放 / 暂停 | <kbd>A</kbd> |
| 总览 | <kbd>O</kbd> |
| 备注 | <kbd>N</kbd> |
| 全屏 | <kbd>F</kbd> |
| 切换主题 | <kbd>T</kbd> |
| 黑屏（讲东西时用） | <kbd>B</kbd> |
| 快捷键帮助 | <kbd>?</kbd> |
| 关闭浮层 / 退出黑屏 / 关备注 | <kbd>Esc</kbd> |

鼠标：左下角控件条（悬停显示）；触屏左右滑动翻页；控件条 3.2 秒无操作自动淡出，动一下鼠标即回。

## 页面级属性

写在 `<div class="deck">` 上：

| 属性 | 默认 | 说明 |
| --- | --- | --- |
| `data-autoplay` | `8000` | 自动播放每页毫秒数，最小 1500 |
| `data-loop` | `false` | `true` 时播到末页回到首页 |
| `data-wheel` | `false` | `true` 时滚轮也翻页（触控板用户建议关） |

写在 `<section class="slide">` 上：

| 属性 | 默认 | 说明 |
| --- | --- | --- |
| `data-transition` | 滑动 | `fade` / `zoom` / `none` |
| `data-bg` | 纸面 | `soft`（次级底）/ `ink`（深底反白） |
| `data-title` | — | 总览里的提示文字 |
| `data-anim` | 无 | 元素级入场：`up` / `fade` / `left` / `right` / `zoom` / `rise` |
| `data-delay` | `0` | 额外延迟毫秒，覆盖自动错峰 |

入场动画默认按元素顺序每 85ms 递进（起始 110ms），一页 4–6 个元素最舒服，超过 8 个会拖沓。

## 讲者备注

```html
<aside class="notes">这一页只讲一个数字：62%。说完停两秒。</aside>
```

默认不渲染，按 <kbd>N</kbd> 在底部弹出当前页备注；备注只写给自己看，不计入页面。

## JS 接口

```js
deck.go(5);          // 跳到第 5 页（1 起）
deck.next();         // 下一页
deck.prev();         // 上一页
deck.current;        // 当前页号（1 起）
deck.total;          // 总页数
deck.autoplay(true); // 开关自动播放
deck.theme('ink');   // 直接切主题
deck.overview();     // 打开总览
deck.print();        // 调起打印
```

## 链接与分享

- `index.html#6` 直接打开第 6 页，翻页时地址栏同步更新。
- 单文件、零依赖，双击即可打开，也能直接放静态托管。
- 导出 PDF：<kbd>Cmd/Ctrl</kbd> + <kbd>P</kbd> → 存为 PDF。样式已按 16:9 每页一张切好，**不要**勾选「页眉页脚」。

## 增删页面

- 直接在 `.stage` 里增删 `<section class="slide">`，右下角计数器、进度条、总览、跳页范围自动重算。
- 不要手写页码；不要把 `.slide` 包进额外的容器 div（绝对定位依赖 `.stage` 直接子元素）。
- 删页后记得检查 `data-title` 与目录页是否还对得上。
