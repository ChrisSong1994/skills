#!/usr/bin/env python3
"""示例辅助脚本：演示 skill 中脚本的编写约定。

约定：
1. 优先使用标准库，避免安装依赖；
2. 参数通过命令行显式传入，支持 --help；
3. 结果以简洁、可解析的格式输出到 stdout；
4. 出错时写入 stderr，并以非 0 退出码结束。

用法：
    python3 scripts/example.py --input path/to/file --format json
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="统计文本文件的行数与字符数")
    parser.add_argument("--input", required=True, type=Path, help="待处理的文件路径")
    parser.add_argument(
        "--format",
        choices=("json", "text"),
        default="json",
        help="输出格式（默认 json）",
    )
    return parser


def main() -> int:
    args = build_parser().parse_args()

    if not args.input.is_file():
        print(f"error: input not found: {args.input}", file=sys.stderr)
        return 1

    text = args.input.read_text(encoding="utf-8")
    result = {
        "path": str(args.input),
        "lines": len(text.splitlines()),
        "characters": len(text),
    }

    if args.format == "json":
        print(json.dumps(result, ensure_ascii=False))
    else:
        print(f"{result['path']}: {result['lines']} lines, {result['characters']} characters")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
