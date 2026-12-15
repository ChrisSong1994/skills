#!/usr/bin/env python3
"""校验一个 skill 目录是否符合本仓库的 SKILL.md 规范。

用法：
    python3 validate_skill.py skills/my-skill
    python3 validate_skill.py skills/my-skill --json
    python3 validate_skill.py skills/my-skill --strict   # warning 也视为失败
    python3 validate_skill.py skills/my-skill --reserved word1,word2  # 指定平台保留词

检查项：
  1. 目录、SKILL.md 是否存在；
  2. frontmatter 是否从第一行 --- 开始、能否解析出 name / description；
  3. name 是否与目录名一致、符合 [a-z0-9-]+、无保留词、长度合规；
  4. description 非空、<=1024 字符、不含 XML 标签；
  5. 正文行数是否 <=500（超出为 warning）；
  6. SKILL.md 中引用的相对文件是否存在；
  7. 是否残留模板示例文件；
  8. 是否疑似包含密钥 / token / 内网地址。

退出码：有 error（或 --strict 下的 warning）时为 1，否则为 0。
仅使用标准库，无需安装依赖。
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

DEFAULT_RESERVED_NAMES: tuple[str, ...] = ()
TEMPLATE_EXAMPLES = (
    "references/reference.md",
    "scripts/example.py",
    "assets/example.md",
)
NAME_RE = re.compile(r"^[a-z0-9-]+$")
LINK_RE = re.compile(r"\[[^\]]*\]\(([^)]+)\)")
XML_TAG_RE = re.compile(r"<[A-Za-z/!]")
PRIVATE_IP_RE = re.compile(
    r"\b(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}"
    r"|192\.168\.\d{1,3}\.\d{1,3}"
    r"|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})\b"
)
SECRET_RES = (
    re.compile(r"\bsk-[A-Za-z0-9]{10,}"),
    re.compile(r"Bearer\s+[A-Za-z0-9_\-.]{10,}"),
    re.compile(
        r"(?i)(password|passwd|api[_-]?key|secret|access[_-]?token)\s*[:=]\s*\S{6,}"
    ),
)


class Report:
    def __init__(self) -> None:
        self.errors: list[str] = []
        self.warnings: list[str] = []

    def error(self, msg: str) -> None:
        self.errors.append(msg)

    def warn(self, msg: str) -> None:
        self.warnings.append(msg)


def parse_frontmatter(text: str) -> dict[str, str] | None:
    """极简 frontmatter 解析：只取顶层 key: value，够用于 name/description。"""
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        return None
    end = None
    for i in range(1, len(lines)):
        if lines[i].strip() == "---":
            end = i
            break
    if end is None:
        return None
    data: dict[str, str] = {}
    for line in lines[1:end]:
        if not line or line[0] in " \t#":
            continue
        if ":" not in line:
            continue
        key, _, value = line.partition(":")
        value = value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
            value = value[1:-1]
        data[key.strip()] = value
    return data


def check(skill_dir: Path, reserved: tuple[str, ...] = DEFAULT_RESERVED_NAMES) -> Report:
    report = Report()
    skill_file = skill_dir / "SKILL.md"

    if not skill_dir.is_dir():
        report.error(f"目录不存在: {skill_dir}")
        return report
    if not skill_file.is_file():
        report.error(f"缺少 SKILL.md: {skill_file}")
        return report

    text = skill_file.read_text(encoding="utf-8")
    fm = parse_frontmatter(text)

    # --- frontmatter ---
    if fm is None:
        report.error("SKILL.md 必须以第一行的 --- 开始，并以第二个 --- 结束 frontmatter")
    else:
        name = fm.get("name", "")
        desc = fm.get("description", "")

        if not name:
            report.warn(f"frontmatter 缺少 name，将回退为目录名 '{skill_dir.name}'")
            name = skill_dir.name
        if name != skill_dir.name:
            report.error(f"name '{name}' 与目录名 '{skill_dir.name}' 不一致")
        if not NAME_RE.match(name):
            report.error(f"name '{name}' 只能包含小写字母、数字和连字符")
        if len(name) > 64:
            report.error(f"name 超长: {len(name)} > 64")
        if reserved and any(w in name.lower() for w in reserved):
            report.error(f"name '{name}' 含保留词（{', '.join(reserved)}）")

        if not desc:
            report.error("frontmatter 缺少 description（这是触发 skill 的唯一依据）")
        else:
            if len(desc) > 1024:
                report.error(f"description 超长: {len(desc)} > 1024")
            if XML_TAG_RE.search(desc):
                report.error("description 不能包含 XML 标签")

    # --- 正文行数 ---
    body_start = text.find("\n---", 3)
    body = text[body_start + 4:] if body_start != -1 else text
    body_lines = len(body.splitlines())
    if body_lines > 500:
        report.warn(f"正文约 {body_lines} 行，超过建议的 500 行，考虑拆分到 references/")

    # --- 引用文件是否存在 ---
    for raw in LINK_RE.findall(text):
        target = raw.split("#", 1)[0].strip()
        if not target or "://" in target or target.startswith(("mailto:", "#")):
            continue
        if target.startswith("/") or target.startswith("~"):
            report.warn(f"引用了绝对路径链接: {raw}（建议改为相对路径）")
            continue
        if not (skill_dir / target).exists():
            report.error(f"SKILL.md 引用的文件不存在: {raw}")

    # --- 模板示例文件残留 ---
    for example in TEMPLATE_EXAMPLES:
        if (skill_dir / example).is_file():
            report.warn(f"模板示例文件未替换或删除: {example}")

    # --- 敏感信息扫描 ---
    for path in sorted(skill_dir.rglob("*")):
        if not path.is_file() or path.suffix in {".png", ".jpg", ".jpeg", ".gif", ".pdf"}:
            continue
        try:
            content = path.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue
        rel = path.relative_to(skill_dir)
        if PRIVATE_IP_RE.search(content):
            report.warn(f"{rel}: 疑似内网地址")
        if any(p.search(content) for p in SECRET_RES):
            report.warn(f"{rel}: 疑似密钥 / token / 口令，请确认不是真实凭据")

    return report


def main() -> int:
    parser = argparse.ArgumentParser(description="校验 skill 目录是否符合规范")
    parser.add_argument("skill_dir", type=Path, help="skill 目录，如 skills/my-skill")
    parser.add_argument("--json", action="store_true", help="以 JSON 输出结果")
    parser.add_argument("--strict", action="store_true", help="warning 也视为失败")
    parser.add_argument(
        "--reserved",
        default="",
        help="逗号分隔的平台保留词，命中即报错（默认空）",
    )
    args = parser.parse_args()

    reserved = tuple(w.strip() for w in args.reserved.split(",") if w.strip())
    report = check(args.skill_dir, reserved)
    ok = not report.errors and not (args.strict and report.warnings)

    if args.json:
        print(
            json.dumps(
                {
                    "skill": str(args.skill_dir),
                    "ok": ok,
                    "errors": report.errors,
                    "warnings": report.warnings,
                },
                ensure_ascii=False,
            )
        )
    else:
        for e in report.errors:
            print(f"  ERROR   {e}", file=sys.stderr)
        for w in report.warnings:
            print(f"  WARNING {w}")
        if not report.errors and not report.warnings:
            print(f"校验: {args.skill_dir}\n  通过，无问题")
        print(
            f"结果: {len(report.errors)} error, {len(report.warnings)} warning -> "
            f"{'OK' if ok else 'FAILED'}",
            file=sys.stderr if not ok else sys.stdout,
        )

    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
