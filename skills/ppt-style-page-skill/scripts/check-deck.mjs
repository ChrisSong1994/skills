#!/usr/bin/env node
/**
 * 校验生成好的演示页面：结构、外链、SVG、占位文案、文案密度。
 *
 *   node scripts/check-deck.mjs path/to/deck.html
 *
 * 退出码：0 = 通过（可能有警告），1 = 有错误必须修。
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const file = process.argv[2];
if (!file) {
  console.error("用法: node scripts/check-deck.mjs <deck.html>");
  process.exit(2);
}

const path = resolve(file);
let html;
try {
  html = readFileSync(path, "utf8");
} catch (e) {
  console.error(`✗ 读不到文件: ${path}`);
  process.exit(2);
}

const errors = [];
const warns = [];
const notes = [];

/* ---------- 结构 ---------- */
const slides = html.match(/<section\b[^>]*class="[^"]*\bslide\b[^"]*"[^>]*>/gi) || [];
const slideOpen = (html.match(/<section\b/gi) || []).length;
const slideClose = (html.match(/<\/section>/gi) || []).length;

if (!slides.length) errors.push("没有找到 <section class=\"slide\">，页面结构不成立");
if (slideOpen !== slideClose) errors.push(`<section> 开合不匹配：${slideOpen} 开 / ${slideClose} 闭`);

if (!/class="[^"]*\bdeck\b/.test(html)) errors.push('缺少 <div class="deck"> 根容器');
if (!/class="[^"]*\bstage\b/.test(html)) errors.push('缺少 .stage 舞台容器');
if (!/class="[^"]*\bviewport\b/.test(html)) errors.push('缺少 .viewport 视口容器');
if (!/window\.deck\s*=/.test(html)) errors.push("缺少运行时的 window.deck 接口（可能没从模板复制脚本）");
if (!/data-autoplay/.test(html)) warns.push("deck 上没有 data-autoplay，自动播放将使用默认 8 秒");
if (!/<title>[^<]+<\/title>/.test(html)) warns.push("<title> 为空");

const titleMatch = html.match(/<title>([^<]*)<\/title>/);
if (titleMatch && /演示文稿标题|__DECK_TITLE__|Untitled/i.test(titleMatch[1])) {
  errors.push(`<title> 还是模板占位：「${titleMatch[1]}」`);
}

/* ---------- 外链与依赖 ---------- */
const external = [
  ...(html.match(/\ssrc=["']https?:\/\/[^"']+/gi) || []),
  ...(html.match(/<link\b[^>]*>/gi) || []),
  ...(html.match(/@import[^;]+/gi) || []),
  ...(html.match(/\sfetch\(["']https?/gi) || []),
];
if (external.length) {
  errors.push(`存在外部依赖（会离线打不开）：${external.slice(0, 3).join(" , ")}`);
}
if (/cdn\.|unpkg|jsdelivr|googleapis|typekit/i.test(html)) {
  errors.push("检测到 CDN / 在线字体引用，必须删除");
}

/* ---------- SVG ---------- */
const svgBlocks = html.match(/<svg[\s\S]*?<\/svg>/gi) || [];
const svgs = svgBlocks.map(b => b.slice(0, b.indexOf(">") + 1));
let svgNoViewBox = 0;
let svgNoA11y = 0;
svgBlocks.forEach((block, i) => {
  const tag = svgs[i];
  // 纯图标（只有 <use> 引用 symbol）不需要 viewBox 与无障碍描述
  const isIcon = /<use\b/i.test(block) && !/<(path|rect|circle|ellipse|line|polyline|polygon|text)\b/i.test(block);
  if (isIcon || /aria-hidden="true"/i.test(tag)) return;
  if (!/viewBox=/i.test(tag)) svgNoViewBox++;
  if (!/aria-hidden="true"/i.test(tag) && !/role="img"/i.test(tag)) svgNoA11y++;
});
if (svgNoViewBox) errors.push(`${svgNoViewBox} 个 <svg> 缺少 viewBox，会被拉伸变形`);
if (svgNoA11y) warns.push(`${svgNoA11y} 个 <svg> 既没有 role="img" 也没有 aria-hidden="true"`);

const hardColors = [];
for (const block of svgBlocks) {
  const m = block.match(/(?:fill|stroke)=["'](#[0-9a-f]{3,8}|rgb\(|hsl\()/gi);
  if (m) hardColors.push(...m.map(x => x.replace(/=.*/, "")));
}
if (hardColors.length) {
  warns.push(`SVG 里有 ${hardColors.length} 处写死颜色，换主题不会跟随（改用 sv-* class）`);
}

/* ---------- 占位文案 ---------- */
const placeholders = ["示例文本", "占位", "待补充", "TODO", "lorem ipsum", "xxxx", "点击编辑", "标题在这里"];
const hit = placeholders.filter(p => html.toLowerCase().includes(p.toLowerCase()));
if (hit.length) warns.push(`疑似占位文案：${hit.join("、")}`);

/* ---------- 重复 id ---------- */
const ids = (html.match(/\sid="([^"]+)"/g) || []).map(s => s.slice(4, -1));
const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
if (dup.length) errors.push(`id 重复（SVG marker/title 会互相覆盖）：${[...new Set(dup)].slice(0, 5).join(", ")}`);

/* ---------- 每页密度 ---------- */
const sections = html.match(/<section\b[\s\S]*?<\/section>/gi) || [];
let dense = 0;
sections.forEach((sec, i) => {
  const text = sec
    .replace(/<aside class="notes"[\s\S]*?<\/aside>/gi, "")
    .replace(/<svg[\s\S]*?<\/svg>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, "")
    .trim();
  if (text.length > 190) {
    dense++;
    warns.push(`第 ${i + 1} 页正文约 ${text.length} 字，超过 190 字，建议拆页或删减`);
  }
});

/* ---------- 附加统计 ---------- */
const anims = (html.match(/data-anim=/g) || []).length;
const notesCount = (html.match(/<aside class="notes"/g) || []).length;
const inlineHandlers = (html.match(/\son(click|mouseover|load)=/gi) || []).length;
if (inlineHandlers) warns.push(`有 ${inlineHandlers} 处内联事件处理器，交互统一交给运行时`);

notes.push(`页数 ${slides.length} · 入场元素 ${anims} · SVG ${svgBlocks.length} · 备注 ${notesCount} 页`);

/* ---------- 输出 ---------- */
const rel = path.replace(process.cwd() + "/", "");
console.log(`\n检查 ${rel}`);
console.log("─".repeat(52));
notes.forEach(n => console.log(`· ${n}`));
if (dense === 0) console.log("✓ 文案密度正常");
if (svgs.length) console.log(`✓ ${svgs.length} 个 SVG 结构${svgNoViewBox ? "" : "完整"}`);
warns.forEach(w => console.log(`! ${w}`));
errors.forEach(e => console.log(`✗ ${e}`));
console.log("─".repeat(52));

if (errors.length) {
  console.log(`${errors.length} 个错误，${warns.length} 个警告\n`);
  process.exit(1);
}
console.log(warns.length ? `通过，${warns.length} 个警告\n` : "通过\n");
