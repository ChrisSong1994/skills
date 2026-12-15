#!/usr/bin/env node
/**
 * 从模板生成一份新的演示页面（只有一个文件，含运行时）。
 *
 *   node scripts/new-deck.mjs ./out/deck.html --title "2027 年度规划" --theme paper
 *
 * 参数：
 *   --title  页面标题（写入 <title>）
 *   --theme  paper | ink | mist | clay，默认 paper
 *   --force  目标已存在时覆盖
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const template = join(here, "..", "assets", "deck.html");

const argv = process.argv.slice(2);
const out = argv.find(a => !a.startsWith("--"));
const flag = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i > -1 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : fallback;
};

if (!out) {
  console.error("用法: node scripts/new-deck.mjs <输出路径.html> [--title 标题] [--theme paper] [--force]");
  process.exit(2);
}
if (!existsSync(template)) {
  console.error(`✗ 模板缺失: ${template}`);
  process.exit(2);
}

const target = resolve(out);
if (existsSync(target) && !argv.includes("--force")) {
  console.error(`✗ 已存在: ${target}（加 --force 覆盖）`);
  process.exit(1);
}

const title = flag("title", "未命名演示文稿");
const theme = flag("theme", "paper");
const okThemes = ["paper", "ink", "mist", "clay"];
if (!okThemes.includes(theme)) {
  console.error(`✗ 未知主题 ${theme}，可选：${okThemes.join(" / ")}`);
  process.exit(2);
}

let html = readFileSync(template, "utf8");
html = html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
html = html.replace(/data-theme="[^"]*"/, `data-theme="${theme}"`);

mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, html, "utf8");

console.log(`✓ 已生成 ${target}`);
console.log(`  主题 ${theme} · 标题「${title}」`);
console.log("  下一步：替换 .stage 里的示例页，按 references/layouts.md 选版式");
