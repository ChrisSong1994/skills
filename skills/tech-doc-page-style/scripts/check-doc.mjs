#!/usr/bin/env node
/**
 * check-doc.mjs — 校验按 tech-doc-page-style 规范生成的单页 HTML 文档。
 *
 *   node <skill>/scripts/check-doc.mjs path/to/doc.html
 *
 * 检查项：
 *   1. HTML 完整性：DOCTYPE、charset、标签闭合、main/sidebar/hero/foot 到位；
 *   2. 导航：h2#chN 与 nav a[data-nav] 一一对应、章号连续、重复 id；
 *   3. 单文件：无外链 / CDN / 外链字体 / 图片；
 *   4. 样式：tokens 已内联、深色层与 SVG 重映射齐全、深色包在 @media screen、打印恒浅色；
 *   5. 主题：首屏预置脚本在 <style> 之前、开关 aria 与 localStorage 键；
 *   6. SVG：viewBox 1200、底图 rect、title/desc、font-family、字号档位、色值白名单、marker 引用；
 *   7. 表格：必须包 .tw、thead 存在、列数一致；图表/表格比例。
 *
 * 退出码：0 = 通过（可能有 ! 警告），1 = 有 ✗ 必须修，2 = 用法或读取失败。
 * 仅使用 Node 标准库，无依赖。
 */
import { readFileSync } from "node:fs";
import { resolve, relative } from "node:path";

const args = process.argv.slice(2);
if (!args.length) {
  console.error("用法: node scripts/check-doc.mjs <doc.html>");
  process.exit(2);
}
if (args.includes("-h") || args.includes("--help")) {
  console.log(`用法: node scripts/check-doc.mjs <doc.html>

校验按 tech-doc-page-style 生成的单页 HTML：
  ✗ 必须修（HTML 不闭合、外链、章节映射错位、主题层缺失、SVG 结构问题）
  ! 建议核对（字号超出档位、色值不在白名单、占位文案、图表比例）

退出码：0 通过 / 1 有错误 / 2 用法或读取失败`);
  process.exit(0);
}

const path = resolve(args[0]);
let html;
try {
  html = readFileSync(path, "utf8");
} catch {
  console.error(`✗ 读不到文件: ${path}`);
  process.exit(2);
}

const errors = [];
const warns = [];
const notes = [];
const err = (m) => errors.push(m);
const warn = (m) => warns.push(m);

/* ---------- 行号 ---------- */
const lineStarts = [0];
for (let i = 0; i < html.length; i++) if (html[i] === "\n") lineStarts.push(i + 1);
const lineOf = (idx) => {
  let lo = 0;
  let hi = lineStarts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (lineStarts[mid] <= idx) lo = mid;
    else hi = mid - 1;
  }
  return lo + 1;
};

/* ---------- 掩掉注释 / script / style，保留标签与行号 ---------- */
const visible = html
  .replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, " "))
  .replace(
    /(<(script|style|textarea)\b[^>]*>)([\s\S]*?)(<\/\2\s*>)/gi,
    (m, open, tag, body, close) => open + body.replace(/[^\n]/g, " ") + close,
  );

/* ---------- 1. HTML 骨架 ---------- */
if (!/^\s*<!DOCTYPE\s+html>/i.test(html)) err("缺少 <!DOCTYPE html>（会进入怪异模式）");
if (!/<meta\s+charset\s*=\s*["']?utf-8["']?/i.test(html)) err('缺少 <meta charset="UTF-8">，中文可能乱码');
if (!/<meta\s+name=["']viewport["']/i.test(html)) warn("缺少 viewport meta，移动端缩放会异常");
if (!/<html\b[^>]*\blang=/i.test(html)) warn('<html> 缺少 lang 属性');
if (!/<html\b[^>]*\bdata-theme=/i.test(html)) warn('<html> 初始没有 data-theme="light|dark"，首屏预置会多闪一次');
if (!/<title>[^<]+<\/title>/i.test(html)) err("<title> 为空");

const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
if (titleMatch && /文档标题|文档主标题|__|Untitled|TODO/i.test(titleMatch[1])) {
  err(`<title> 还是模板占位：「${titleMatch[1]}」`);
}

const need = [
  [/class="[^"]*\bsidebar\b/, '<aside class="sidebar"> 固定章节栏'],
  [/class="[^"]*\bmain\b/, '<main class="main"> 正文容器'],
  [/class="[^"]*\bhero\b/, ".hero 首屏"],
  [/class="[^"]*\bfoot\b/, ".foot 页脚"],
];
for (const [re, label] of need) if (!re.test(visible)) err(`缺少 ${label}`);

const sidebarBlock = visible.match(/<aside\b[^>]*class="[^"]*\bsidebar\b[^>]*>[\s\S]*?<\/aside>/i);
if (sidebarBlock) {
  for (const [re, label] of [
    [/class="[^"]*\bbrand\b/, ".brand"],
    [/class="[^"]*\bbtitle\b/, ".btitle"],
    [/class="[^"]*\bbsub\b/, ".bsub"],
    [/class="[^"]*\btheme-toggle\b/, ".theme-toggle"],
    [/<nav\b[^>]*>/, "<nav> 章节导航"],
    [/class="[^"]*\blegend\b/, ".legend 图例"],
  ]) {
    if (!re.test(sidebarBlock[0])) err(`sidebar 缺少 ${label}`);
  }
  if (!/class="[^"]*\blegend\b/.test(sidebarBlock[0]) && /<svg[\s\S]*?stroke-dasharray=/i.test(visible)) {
    warn("图里用了规划虚线，但 sidebar 没有图例");
  }
}

/* ---------- 2. 标签闭合 ---------- */
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
const OPTIONAL = new Set(["p", "li", "dt", "dd", "td", "th", "tr", "thead", "tbody", "tfoot", "option", "colgroup"]);
const BLOCK = new Set([
  "address", "article", "aside", "blockquote", "div", "dl", "fieldset", "figure", "footer", "form",
  "h1", "h2", "h3", "h4", "h5", "h6", "header", "hr", "main", "nav", "ol", "p", "pre", "section", "table", "ul",
]);
const tagRe = /<(\/?)([A-Za-z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
const stack = [];
let tagErrs = 0;
const addTagErr = (msg) => {
  if (tagErrs < 6) err(msg);
  tagErrs++;
};
let tm;
while ((tm = tagRe.exec(visible))) {
  const closing = tm[1] === "/";
  const raw = tm[2];
  const name = raw.toLowerCase();
  const attrs = tm[3] || "";
  const selfClosing = /\/\s*$/.test(attrs);

  if (closing) {
    if (VOID.has(name)) {
      addTagErr(`第 ${lineOf(tm.index)} 行：</${raw}> 是空元素，不应出现闭合标签`);
      continue;
    }
    let k = -1;
    for (let i = stack.length - 1; i >= 0; i--) {
      if (stack[i].name === name) {
        k = i;
        break;
      }
    }
    if (k === -1) {
      addTagErr(`第 ${lineOf(tm.index)} 行：多出一个 </${raw}>（没有对应的开始标签）`);
      continue;
    }
    const popped = stack.splice(k);
    for (const el of popped.slice(1)) {
      if (!OPTIONAL.has(el.name)) {
        addTagErr(`第 ${lineOf(el.idx)} 行 <${el.name}> 在 </${raw}> 之前没有闭合`);
      }
    }
    continue;
  }

  if (selfClosing || VOID.has(name)) continue;

  while (stack.length && stack[stack.length - 1].name === "p" && BLOCK.has(name)) stack.pop();
  if (OPTIONAL.has(name)) {
    while (stack.length && stack[stack.length - 1].name === name) stack.pop();
    if (name === "th" && stack.length && stack[stack.length - 1].name === "td") stack.pop();
    if (name === "td" && stack.length && stack[stack.length - 1].name === "th") stack.pop();
    if (name === "tr") {
      while (stack.length && ["td", "th"].includes(stack[stack.length - 1].name)) stack.pop();
      while (stack.length && stack[stack.length - 1].name === "tr") stack.pop();
    }
    if (["thead", "tbody", "tfoot"].includes(name)) {
      while (stack.length && ["thead", "tbody", "tfoot", "tr", "td", "th"].includes(stack[stack.length - 1].name)) {
        stack.pop();
      }
    }
  }
  stack.push({ name, idx: tm.index });
}
for (const el of stack) {
  if (OPTIONAL.has(el.name)) continue;
  addTagErr(`第 ${lineOf(el.idx)} 行 <${el.name}> 到文件结束都没闭合`);
}
if (tagErrs > 6) err(`标签闭合错误超过 6 处（共 ${tagErrs} 处），已只列前 6 条`);
const tagsOk = tagErrs === 0;

/* ---------- 3. 外链与依赖 ---------- */
const external = [
  ...(html.match(/\s(?:src|href)=["']https?:\/\/[^"']+/gi) || []),
  ...(html.match(/<link\b[^>]*>/gi) || []),
  ...(html.match(/@import[^;]+/gi) || []),
  ...(html.match(/url\(\s*["']?https?:\/\//gi) || []),
  ...(html.match(/fetch\(\s*["']https?:\/\//gi) || []),
];
if (external.length) err(`存在外部依赖（离线打不开）：${external.slice(0, 3).join(" , ")}`);
if (/cdn\.|unpkg|jsdelivr|googleapis|typekit/i.test(html)) err("检测到 CDN / 在线字体引用，必须删除");
if (/<img\b/i.test(visible)) warn("出现 <img>：本规范要求图片只用手写 SVG，请确认不是外链图片");
if (/<(iframe|video|audio)\b/i.test(visible)) warn("出现 <iframe>/<video>/<audio>，单文件离线产物不需要");
if (/linear-gradient|radial-gradient/i.test(html)) warn("检测到渐变，规则禁止渐变");
if (/backdrop-filter|blur\(/i.test(html)) warn("检测到毛玻璃效果，规则禁止");

/* ---------- 4. 样式与主题层 ---------- */
const styleBlocks = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]);
if (!styleBlocks.length) err("没有内联 <style>（tokens.css 必须整段内联）");
const css = styleBlocks.join("\n");
if (/references\/tokens\.css/.test(css)) err("样式仍是模板占位，references/tokens.css 没有内联进 <style>");

/* 分析用的 CSS：去掉注释，避免注释里的选择器/关键字被误判 */
const cssClean = css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
const findBlock = (text, selector) => {
  const i = text.search(selector);
  if (i === -1) return null;
  const open = text.indexOf("{", i);
  if (open === -1) return null;
  let depth = 0;
  for (let k = open; k < text.length; k++) {
    if (text[k] === "{") depth++;
    else if (text[k] === "}") {
      depth--;
      if (depth === 0) return { start: i, end: k };
    }
  }
  return { start: i, end: text.length };
};
const blankRange = (text, range) =>
  range ? text.slice(0, range.start) + " ".repeat(range.end - range.start + 1) + text.slice(range.end + 1) : text;
const blankAll = (text, selector) => {
  let out = text;
  for (let guard = 0; guard < 200; guard++) {
    const r = findBlock(out, selector);
    if (!r) break;
    out = blankRange(out, r);
  }
  return out;
};

const REQUIRED_VARS = [
  "--paper", "--panel", "--ink", "--muted", "--soft", "--accent", "--accent-ink", "--on-accent",
  "--line", "--line-soft", "--accent-line", "--th-bg", "--code-bg", "--hl-bg",
  "--accent-tint", "--accent-tint-2", "--plan-bg", "--plan-bg-2",
  "--stroke-20", "--stroke-25", "--stroke-40", "--card-shadow", "--chip-shadow",
];
const missingVars = REQUIRED_VARS.filter((v) => !new RegExp(`(^|[;{\\s])${v}\\s*:`).test(cssClean));
if (missingVars.length) err(`样式缺少 token：${missingVars.join(", ")}（tokens.css 不完整）`);

const screenRange = findBlock(cssClean, /@media\s+screen\s*\{/);
const printRange = findBlock(cssClean, /@media\s+print\s*\{/);

if (!screenRange) err("缺少 @media screen 深色主题层");
const darkHits = [...cssClean.matchAll(/:root\[data-theme="dark"\]([^{]*)\{/g)].map((m) => ({
  index: m.index,
  tail: m[1].trim(),
}));
const darkSelectors = darkHits.map((h) => h.index);
if (!darkSelectors.length) err('缺少 :root[data-theme="dark"] 深色变量层');
else if (!darkHits.some((h) => h.tail === "")) err('缺少 :root[data-theme="dark"]{…} 整块深色变量层');
if (screenRange) {
  for (const h of darkHits) {
    if (h.index < screenRange.start || h.index > screenRange.end) {
      if (h.tail === "") err('深色变量层 :root[data-theme="dark"]{…} 写在 @media screen 之外（打印会变深色）');
    }
  }
}
if (printRange) {
  const inPrint = darkSelectors.filter((i) => i > printRange.start && i < printRange.end);
  if (inPrint.length) err("深色规则出现在 @media print 内，打印会变深色");
}

const DARK_REMAP = [
  '.chart [fill="#f5f5f5"]',
  '.chart [fill="#ffffff"]',
  '.chart [fill="#2d3142"]',
  '.chart [fill="#4f5d75"]',
  '.chart [fill="#7a8399"]',
  '.chart [fill="#eb6c36"]',
  '.chart [fill="#c2511c"]',
  '.chart [fill^="rgba(45,49,66"]',
  '.chart marker [fill="#4f5d75"]',
  '.chart marker [fill="#7a8399"]',
  '.chart marker [fill="#eb6c36"]',
];
const missingRemap = DARK_REMAP.filter((s) => !cssClean.includes(s));
if (missingRemap.length) {
  err(`深色 SVG 重映射缺 ${missingRemap.length} 项（如 ${missingRemap[0]}），tokens.css 可能被改过`);
}
if (!printRange) err("缺少 @media print 打印规则");
else {
  const printCss = cssClean.slice(printRange.start, printRange.end);
  if (!/\.sidebar\s*\{[^}]*display\s*:\s*none/.test(printCss)) err("打印规则没有隐藏 .sidebar");
  if (!/@page/.test(printCss)) warn("打印规则没有 @page 页边距");
}
if (!/print-color-adjust|color-adjust/.test(cssClean)) warn("缺少 print-color-adjust:exact，打印会丢底色");
if (!/@media\s*\(\s*max-width\s*:\s*900px\s*\)/.test(cssClean)) warn("缺少 ≤900px 响应式规则");

/* 组件样式里的字面颜色：只看组件规则（先剥掉所有 @-rule 与 :root 变量块） */
const atRules = /@(media|supports|page|font-face|keyframes|layer)[^{]*\{/g;
let components = blankAll(cssClean, /@(media|supports|page|font-face|keyframes|layer)[^{]*\{/);
components = blankAll(components, /:root\b[^{]*\{/);
const literalColors = [];
for (const decl of components.split(";")) {
  const m = decl.match(/^\s*([a-z-]+)\s*:\s*([\s\S]+)$/i);
  if (!m) continue;
  if (!/color|background|border|fill|stroke|shadow|outline/i.test(m[1])) continue;
  const hits = m[2].match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi);
  if (hits) literalColors.push(...hits);
}
// 唯一允许的字面色：#a44 用于「禁止/隔离边界」，tokens 深色层会重映射
const allowedCssLiterals = new Set(["#a44", "#aa4444"]);
const badLiterals = [...new Set(literalColors)].filter((c) => !allowedCssLiterals.has(c.toLowerCase()));
if (badLiterals.length) warn(`组件样式写了字面颜色（深色会露白）：${badLiterals.slice(0, 4).join(", ")}`);

/* 首屏预置脚本必须在 <style> 之前 */
const styleIdx = html.search(/<style\b/i);
const headScript = html.match(/<script\b[^>]*>[\s\S]*?<\/script>/gi) || [];
const preset = headScript.find((s) => /data-theme/.test(s) && /localStorage|prefers-color-scheme/.test(s));
if (!preset) err("缺少首屏预置脚本（data-theme 必须在 CSS 之前定好，否则闪白）");
else {
  const presetIdx = html.indexOf(preset);
  if (styleIdx !== -1 && presetIdx > styleIdx) err("首屏预置脚本在 <style> 之后，会先白后黑");
}
if (!/prefers-color-scheme/.test(html)) warn("主题没有跟随 prefers-color-scheme");

/* 主题开关 */
const toggle = visible.match(/<button\b[^>]*class="[^"]*\btheme-toggle\b[^>]*>/i);
if (toggle) {
  if (!/\baria-pressed=/i.test(toggle[0])) warn("主题开关缺少 aria-pressed");
  if (!/\baria-label=/i.test(toggle[0])) warn("主题开关缺少 aria-label");
  if (!/setAttribute\(\s*['"]aria-pressed['"]/i.test(html)) warn("主题开关没有动态同步 aria-pressed");
} else if (!sidebarBlock) {
  err("缺少 .theme-toggle 主题开关按钮");
}
if (/class="[^"]*\btheme-toggle\b/.test(visible) && /<nav\b/.test(visible) && sidebarBlock) {
  const t = sidebarBlock[0].search(/class="[^"]*\btheme-toggle\b/);
  const n = sidebarBlock[0].search(/<nav\b/);
  if (t !== -1 && n !== -1 && t > n) warn("主题开关不在 nav 之前（规范要求 bsub 之后、nav 之前）");
}
if (!/wiz-doc-theme/.test(html)) warn('主题持久化没有使用固定键 wiz-doc-theme');
if (!/ArrowRight/.test(html) || !/ArrowLeft/.test(html)) warn("缺少左右方向键翻章脚本");
if (!/IntersectionObserver/.test(html)) warn("缺少滚动高亮（IntersectionObserver）脚本");

/* ---------- 5. 章节与导航 ---------- */
const h2s = [...visible.matchAll(/<h2\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi)];
const h2Ids = h2s.map((m) => (m[1].match(/\bid="([^"]+)"/) || [])[1]).filter(Boolean);
const navLinks = [...visible.matchAll(/<a\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi)]
  .filter((m) => /\bdata-nav=/.test(m[1]))
  .map((m) => (m[1].match(/\bdata-nav="([^"]+)"/) || [])[1])
  .filter(Boolean);

if (!h2Ids.length) err("没有带 id 的 <h2>，章节结构不成立");
if (h2Ids.length && navLinks.length) {
  const missingNav = h2Ids.filter((id) => !navLinks.includes(id));
  const extraNav = navLinks.filter((id) => !h2Ids.includes(id));
  if (missingNav.length) err(`h2 有 id 但导航没有对应项：${missingNav.join(", ")}`);
  if (extraNav.length) err(`导航项指向不存在的 h2 id：${extraNav.join(", ")}`);
  if (h2Ids.join(",") !== navLinks.join(",")) warn("导航顺序与正文章节顺序不一致");
}
const badIds = h2Ids.filter((id) => !/^ch\d+$/.test(id));
if (badIds.length) warn(`h2 id 不是 chN 形式：${badIds.join(", ")}`);
const ordinals = h2Ids.map((id) => Number(id.replace(/\D/g, ""))).filter((n) => Number.isFinite(n));
const seqOk = ordinals.every((n, i) => n === i + 1);
if (ordinals.length && !seqOk) warn(`章节编号不连续：${h2Ids.join(", ")}`);
if (h2s.length && h2s.length < 6) warn(`只有 ${h2s.length} 个一级章，规范建议 6—9 章`);
if (h2s.length > 9) warn(`有 ${h2s.length} 个一级章，规范建议 6—9 章`);
if (sidebarBlock && sidebarBlock[1]) {
  for (const m of sidebarBlock[1].matchAll(/<a\b([^>]*)>/gi)) {
    if (!/\bdata-nav=/.test(m[1])) warn(`侧栏链接缺少 data-nav：${m[1].trim().slice(0, 60)}`);
  }
}

/* id 唯一 */
const ids = [...visible.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
const dup = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
if (dup.length) err(`id 重复（SVG marker/title 会互相覆盖）：${dup.slice(0, 5).join(", ")}`);

/* ---------- 6. SVG ---------- */
const svgRe = /<svg\b(?:[^>"']|"[^"]*"|'[^']*')*?>[\s\S]*?<\/svg>/gi;
const svgMatches = [...visible.matchAll(svgRe)];
const HEX_OK = new Set(["#f5f5f5", "#ffffff", "#fff", "#ececec", "#fafafa", "#2d3142", "#4f5d75", "#7a8399", "#8a92a5", "#eb6c36", "#c2511c", "#a44", "#aa4444"]);
const GRAY_ALPHA = [0.015, 0.02, 0.06, 0.12, 0.2, 0.25, 0.4];
const ACCENT_ALPHA = [0.06, 0.08, 0.13];
const FONT_SIZES = new Set([8, 9, 9.5, 10, 10.5, 11, 12, 12.5, 13, 16]);

function colorOk(v) {
  const val = v.trim();
  if (/^(transparent|none|currentcolor|inherit)$/i.test(val)) return true;
  if (/^#[0-9a-f]{3,8}$/i.test(val)) return HEX_OK.has(val.toLowerCase());
  const m = val.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/i);
  if (!m) return false;
  const a = m[4] === undefined ? 1 : Number(m[4]);
  if (m[1] === "45" && m[2] === "49" && m[3] === "66") return GRAY_ALPHA.includes(a);
  if (m[1] === "235" && m[2] === "108" && m[3] === "54") return ACCENT_ALPHA.includes(a);
  return false;
}

let svgProblems = 0;
svgMatches.forEach((m, i) => {
  const line = lineOf(m.index);
  const block = m[0];
  const head = block.slice(0, block.indexOf(">") + 1);
  const n = i + 1;
  const issue = (msg) => {
    err(`图 ${n}（第 ${line} 行）：${msg}`);
    svgProblems++;
  };

  const vb = head.match(/viewBox="([^"]+)"/i);
  if (!vb) issue("缺少 viewBox");
  else {
    const parts = vb[1].trim().split(/[\s,]+/).map(Number);
    if (parts.length !== 4 || parts.some((x) => !Number.isFinite(x))) issue(`viewBox 不合法：「${vb[1]}」`);
    else {
      if (parts[2] !== 1200) issue(`viewBox 宽为 ${parts[2]}，规范要求恒为 1200`);
      if (parts[3] < 150 || parts[3] > 720) warn(`图 ${n}：viewBox 高 ${parts[3]}，规范为 150—720`);
    }
  }

  const idsInSvg = new Set([...block.matchAll(/\bid="([^"]+)"/g)].map((x) => x[1]));
  if (!/<title\b[^>]*id=/i.test(block)) issue("缺少带 id 的 <title>");
  if (!/<desc\b/i.test(block)) issue("缺少 <desc>");
  if (!/role="img"/i.test(head)) issue('缺少 role="img"');
  const labelled = head.match(/aria-labelledby="([^"]+)"/);
  if (!labelled) issue("缺少 aria-labelledby");
  else {
    const refs = labelled[1].trim().split(/\s+/);
    const missing = refs.filter((r) => !idsInSvg.has(r));
    if (missing.length) issue(`aria-labelledby 指向不存在的 id：${missing.join(", ")}`);
  }

  const rects = [...block.matchAll(/<rect\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi)].map((x) => x[1]);
  const hasBg = rects.some((a) => /width="100%"/.test(a) && /height="100%"/.test(a) && /fill="#f5f5f5"/i.test(a));
  if (!hasBg) issue('缺少底图 <rect width="100%" height="100%" fill="#f5f5f5">');

  let noFont = 0;
  let badSize = new Set();
  for (const t of block.matchAll(/<text\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi)) {
    const attrs = t[1];
    if (!/font-family=/.test(attrs)) noFont++;
    const fs = attrs.match(/font-size="([\d.]+)"/);
    if (fs && !FONT_SIZES.has(Number(fs[1]))) badSize.add(fs[1]);
  }
  if (noFont) issue(`${noFont} 个 <text> 没写 font-family`);
  if (badSize.size) warn(`图 ${n}：字号超出五档（${[...badSize].join(", ")}），规范为 8/9.5/10.5/11/12/16 等固定档`);

  const badColors = new Set();
  const varAttrs = [];
  const rawAttrs = [];
  for (const a of block.matchAll(/\b(fill|stroke)="([^"]+)"/gi)) {
    const val = a[2];
    if (/^var\(/.test(val)) varAttrs.push(`${a[1]}="${val}"`);
    if (val.startsWith("url(")) continue;
    if (/rgba\(/i.test(val) && (/,\s+/.test(val) || /,\s*\.\d/.test(val))) rawAttrs.push(val);
    if (!colorOk(val)) badColors.add(val);
  }
  if (varAttrs.length) issue(`SVG 属性里写了 var()（不生效）：${varAttrs.slice(0, 2).join(", ")}`);
  if (badColors.size) warn(`图 ${n}：色值不在深色重映射白名单：${[...badColors].slice(0, 4).join(", ")}`);
  if (rawAttrs.length) warn(`图 ${n}：rgba 写法不规范（要前导 0、逗号后无空格）：${rawAttrs.slice(0, 2).join(", ")}`);

  for (const u of block.matchAll(/url\(#([\w-]+)\)/g)) {
    if (!idsInSvg.has(u[1])) issue(`引用了不存在的 marker：#${u[1]}`);
  }
  if (/stroke-dasharray/.test(block) && !/规划|未实现|未来/.test(block)) {
    warn(`图 ${n}：有虚线但没有「规划/未实现」字样，状态语义不明确`);
  }
});

/* 图表容器 */
const figures = [...visible.matchAll(/<figure\b[^>]*class="[^"]*\bchart\b/gi)];
if (svgMatches.length && !figures.length) warn("有 <svg> 但没有 figure.chart 容器");
svgMatches.forEach((m) => {
  const before = visible.slice(Math.max(0, m.index - 200), m.index);
  if (!/<figure\b[^>]*class="[^"]*\bchart\b/i.test(before)) {
    warn(`第 ${lineOf(m.index)} 行的 <svg> 不在 figure.chart 里（样式与深色重映射只作用于 .chart）`);
  }
});
if (figures.length && (figures.length < 6 || figures.length > 13)) {
  warn(`共 ${figures.length} 张图，规范建议 6—13 张`);
}

/* ---------- 7. 表格 ---------- */
const tables = [...visible.matchAll(/<table\b[\s\S]*?<\/table>/gi)];
let tableProblems = 0;
tables.forEach((m, i) => {
  const n = i + 1;
  const line = lineOf(m.index);
  const before = visible.slice(Math.max(0, m.index - 160), m.index);
  if (!/class="[^"]*\btw\b/.test(before)) {
    err(`表格 ${n}（第 ${line} 行）没有包在 .tw 里，会没有卡片边框与横向滚动`);
    tableProblems++;
  }
  const head = m[0].match(/<thead\b[\s\S]*?<\/thead>/i);
  if (!head) err(`表格 ${n}（第 ${line} 行）缺少 <thead>`);
  else {
    const cols = (head[0].match(/<th\b/gi) || []).length;
    const body = m[0].match(/<tbody\b[\s\S]*?<\/tbody>/i);
    const section = body ? body[0] : m[0];
    for (const tr of section.matchAll(/<tr\b[\s\S]*?<\/tr>/gi)) {
      const cells = (tr[0].match(/<t[dh]\b/gi) || []).length;
      if (cells && cells !== cols && !/colspan=/i.test(tr[0])) {
        warn(`表格 ${n}（第 ${line} 行）：一行 ${cells} 列，表头 ${cols} 列，列数不一致`);
        break;
      }
    }
  }
});

/* ---------- 8. 占位文案 ---------- */
const placeholders = ["文档标题", "文档主标题", "一句话解释", "原则一", "能力一", "能力二", "示例文本", "占位", "待补充", "TODO", "lorem ipsum"];
const hit = placeholders.filter((p) => html.toLowerCase().includes(p.toLowerCase()));
if (hit.length) warn(`疑似占位文案：${hit.join("、")}`);

/* ---------- 统计与输出 ---------- */
notes.push(`章节 ${h2s.length} · 表格 ${tables.length} · 图表 ${figures.length} · SVG ${svgMatches.length}`);
if (tables.length && figures.length > tables.length) {
  warn(`图表 ${figures.length} 张、表格 ${tables.length} 张，规范要求表图约 2:1（表应多于图）`);
}

const rel = path.startsWith(process.cwd() + "/") ? relative(process.cwd(), path) : path;
console.log(`\n检查 ${rel}`);
console.log("─".repeat(52));
notes.forEach((n) => console.log(`· ${n}`));
if (tagsOk) console.log("✓ HTML 标签闭合完整");
if (!svgProblems && svgMatches.length) console.log(`✓ ${svgMatches.length} 个 SVG 结构完整`);
if (!tableProblems && tables.length) console.log(`✓ ${tables.length} 张表格均已包 .tw`);
if (!missingVars.length && screenRange && !missingRemap.length) console.log("✓ tokens 内联，深色层与 SVG 重映射齐全");
warns.forEach((w) => console.log(`! ${w}`));
errors.forEach((e) => console.log(`✗ ${e}`));
console.log("─".repeat(52));

if (errors.length) {
  console.log(`${errors.length} 个错误，${warns.length} 个警告\n`);
  process.exit(1);
}
console.log(warns.length ? `通过，${warns.length} 个警告\n` : "通过\n");