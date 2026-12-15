# Skills

本仓库用于编写、维护通用 Skills：根目录提供编写规范与新建模板，`skills/` 存放实际维护的 skill。

一个 skill 就是一个目录：必需一份 `SKILL.md`，可选附带参考文档、可执行脚本和资源文件。它是一份与具体模型无关的能力包：运行时平时只加载每个 skill 的名称和描述，命中用户请求后才读取正文和附加文件，因此 skill 能在几乎不占用上下文的情况下扩展 Agent 的能力。

## 仓库结构

```
.
├── README.md                  # 本文件：Skill 编写规范
├── LICENSE                    # MIT
├── package.json               # 仅含打包脚本，不是可发布的库
├── scripts/
│   └── pack-skills.mjs        # 把 skills/<name> 打成 skills/<name>.zip
├── template/                  # 新建 skill 的模板（仓库根目录，不在 skills/ 下）
│   ├── SKILL.md               # 必需：入口与主流程
│   ├── references/
│   │   └── reference.md       # 按需加载的详细资料
│   ├── scripts/
│   │   └── example.py         # 可直接执行的辅助脚本
│   └── assets/
│       └── example.md         # 输出模板 / 样例数据
└── skills/                    # 实际维护的 skill
    ├── how-write-skill/       # 编写/校验 skill 的 skill（含校验脚本）
    │   ├── SKILL.md
    │   ├── references/        # frontmatter、结构、测试与发布
    │   └── scripts/
    │       └── validate_skill.py
    ├── qoderwork-ppt/         # 生成可编辑 .pptx 的演示文稿 skill
    │   ├── SKILL.md
    │   ├── README.md          # 安装与使用说明
    │   ├── 本地运行指南.md     # 依赖、流水线、排错
    │   ├── rules/             # 内容与模板匹配规则
    │   ├── templates/         # 14 个 HTML 模板 + manifest
    │   └── scripts/           # 校验 / 填充 / 转 PPTX
    ├── ppt-style-page-skill/  # PPT 风格演示网页
    │   ├── SKILL.md
    │   ├── references/
    │   ├── scripts/
    │   └── assets/
    └── tech-doc-page-style/   # 技术文档长页视觉规范
        ├── SKILL.md
        ├── references/
        ├── scripts/
        │   └── check-doc.mjs  # 交付前校验生成的 HTML
        └── templates/
```

## Skill 目录

`skills/` 下当前维护的 skill：

| Skill | 用途 | 触发场景 | 附带文件 |
| --- | --- | --- | --- |
| [`how-write-skill`](skills/how-write-skill/) | 编写、修改和校验 Skill：从 `template/` 初始化目录、撰写合规 `SKILL.md`、按渐进式披露拆分 `references`/`scripts`/`assets`，并用校验脚本与发布流程完成测试与上架 | 新建/改写 skill、写或改 SKILL.md、设计 description、沉淀重复流程为技能、检查 skill 是否合规 | `references/`（frontmatter、结构、测试与 WizBuild 技能市场发布）、`scripts/validate_skill.py` |
| [`qoderwork-ppt`](skills/qoderwork-ppt/) | 生成 QoderWork 风格演示文稿：按主题自动从 14 个模板匹配版式、填充内容、渲染 HTML 并无损导出可编辑 `.pptx`，支持 Lucide 图标、AI 配图与断点续跑 | 要做 PPT / 演示文稿、汇报材料、产品/技术方案演示，且需要可编辑的 .pptx 文件 | `rules/`（内容与模板匹配、示例 JSON）、`templates/`（14 个 HTML 模板 + manifest）、`scripts/`（校验 / 填充 / 转 PPTX）、`README.md`、`本地运行指南.md` |
| [`ppt-style-page-skill`](skills/ppt-style-page-skill/) | 生成可直接播放的 PPT 风格单文件网页：16:9 定尺画布、键盘翻页、自动播放、逐元素入场动画、总览缩略图、讲者备注、手写内联 SVG 图表、四套内置主题与自定义主题 | 网页版 PPT / HTML 幻灯片 / 能翻页的演示页面、自动播放的汇报页、要带快捷键与动画的演示 | `references/`（layouts、svg-recipes、theming、shortcuts-and-api）、`scripts/`（new-deck、check-deck）、`assets/deck.html` |
| [`tech-doc-page-style`](skills/tech-doc-page-style/) | 技术/产品文档长页的视觉与图表规范：左侧固定章节栏 + 珊瑚橙单一强调色 + 面板卡片表格 + 手写内联 SVG 架构图 + 浅/深双主题，含完整 CSS token、五种图型配方与自检清单 | 产品规划/技术方案/架构说明/能力白皮书类长页面，或要求「按 WizBuild 文档风格」「参考这个技术文档页面」产出 HTML 文档，或要深色模式/主题切换 | `references/`（tokens.css、svg-recipes.md）、`templates/doc-title.html`、`scripts/check-doc.mjs` |

此外：

- `template/`（仓库根目录）：新建 skill 的模板，不参与运行。
- `scripts/pack-skills.mjs`：把所有（或指定的）skill 打成 `skills/<name>.zip`，用 `pnpm pack` 或 `node scripts/pack-skills.mjs [name…]` 调用。

## 如何使用

两种使用方式：**在自己的 Agent 里装上用**，或**只在本仓库里跑脚本 / 打包分发**。

### 方式一：装到 Claude Code / Cursor 里用（推荐）

1. 把要用的 skill 软链到运行时的 skill 目录（见「测试 → 挂载到本地运行环境」），例如：

   ```bash
   mkdir -p "$HOME/.claude/skills"
   ln -s "$(pwd)/skills/tech-doc-page-style" "$HOME/.claude/skills/tech-doc-page-style"
   ```

2. 重开会话后，用自然语言直接描述需求即可自动触发，例如「按 WizBuild 文档风格做一页技术方案」「做一份网页版 PPT，能翻页自动播放」「生成一份关于 X 的 PPTX」。也可以显式输入 `/<skill-name>`（如 `/tech-doc-page-style`）强制调用。
3. 每个 skill 的触发词、工作流程、依赖写在各自 `SKILL.md` 里，按需阅读。

三个可直接使用的 skill 侧重点不同，按需求挑：

| 想要 | 用哪个 |
| --- | --- |
| 可编辑的 `.pptx` 文件（发给别人 / 继续改） | `qoderwork-ppt` |
| 网页版 PPT：单文件 HTML、翻页 / 自动播放 / 动画 | `ppt-style-page-skill` |
| 可滚动的技术 / 产品文档长页，带左侧章节栏与架构图 | `tech-doc-page-style` |

### 方式二：只在本仓库里使用

- **校验某个 skill**（改完 `SKILL.md` 后必跑）：

  ```bash
  python3 skills/how-write-skill/scripts/validate_skill.py skills/<name>
  ```

- **校验按规范生成的文档页**（`tech-doc-page-style` 产物，交付前必跑）：

  ```bash
  node skills/tech-doc-page-style/scripts/check-doc.mjs ./out/doc.html
  ```

  `✗` 必须修，`!` 逐条核对；退出码 0 通过 / 1 有错误 / 2 用法或读取失败。

- **打包分发**（生成 `skills/<name>.zip`，可直接导入 WizBuild 技能市场等平台）：

  ```bash
  pnpm pack                       # 或：node scripts/pack-skills.mjs
  node scripts/pack-skills.mjs tech-doc-page-style   # 只打包指定 skill
  ```

- **`qoderwork-ppt` 需要先装依赖才能跑流水线**，见该目录的 `本地运行指南.md`：

  ```bash
  cd skills/qoderwork-ppt && pnpm install && npx puppeteer browsers install chrome
  ```

## 快速开始（新建一个 skill）

```bash
cp -r template skills/my-skill
```

然后：

1. 把目录名 `my-skill` 改成 skill 名称：只用小写字母、数字和连字符。
2. 编辑 `skills/my-skill/SKILL.md`：
   - `name` 与目录名保持一致；
   - `description` 写清「做什么 + 什么时候用」；
   - 按实际内容改写正文，删除不适用的章节。
3. 替换或删除 `references/reference.md`、`scripts/example.py`、`assets/example.md` 这三个示例文件；用不到的目录可以整个删掉。
4. 本地测试（见「测试」一节）。
5. 提交到 `skills/` 下。

## 目录结构详解

### `SKILL.md`（必需）

skill 的入口。运行时触发 skill 后首先读取这个文件，因此它应当包含完成任务所需的**主流程**，而不是全部细节。

```markdown
---
name: my-skill
description: 做什么，以及什么时候使用。
---

# My Skill

## 何时使用

## 工作流程

## 示例

## 参考资源
```

要求：

- 文件必须叫 `SKILL.md`（全大写）。
- YAML frontmatter 必须从**文件第一行**的 `---` 开始，否则不会被识别。
- 正文建议控制在 **500 行 / 5000 tokens** 以内，细节移到 `references/`。

### `references/`（可选）

存放按需加载的详细资料：API 说明、数据结构、长示例、边界情况、排错手册等。只有 `SKILL.md` 明确引用时才会被读取，未用到的文件不消耗 token。

建议按主题拆分，例如 `api.md`、`schema.md`、`examples.md`，并在 `SKILL.md` 里写清「什么情况下读哪个文件」。

### `scripts/`（可选）

存放可直接执行的脚本。运行时通过 bash 执行脚本，脚本源码不会进入上下文，只有输出会，因此适合放确定性、重复性高的操作。

约定：

- 优先使用标准库或已声明的依赖，不要在 skill 里全局安装包；
- 支持 `--help`，参数显式传入，不要依赖交互式输入；
- 输出简洁、可解析（优先 JSON），错误写入 stderr 并以非 0 退出码结束；
- 脚本内不硬编码密钥、账号或绝对路径。

### `assets/`（可选）

存放输出模板、图片、字体、配置片段、样例数据等静态资源。

## Frontmatter 字段

| 字段            | 必需 | 说明                                                                                                                                                              |
| --------------- | ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`          | 是   | skill 名称，同时决定 `/` 菜单中的命令名。最长 64 字符，只能包含小写字母、数字和连字符，不能含 XML 标签，不能使用运行时或厂商保留词与品牌名。省略时取目录名。      |
| `description`   | 是   | 做什么 + 什么时候用。非空，最长 1024 字符，不能含 XML 标签。这是运行时判断是否触发的唯一依据。                                                                    |
| `license`       | 否   | 许可证标识，如 `MIT`。                                                                                                                                            |
| `allowed-tools` | 否   | skill 生效期间预先授权的工具，如 `Read, Grep, Glob`。                                                                                                             |
| `metadata`      | 否   | 自由格式的键值，如 `version`、`author`、`category`。运行时不解析其内容。                                                                                          |
| `compatibility` | 否   | 兼容性说明，最长 500 字符。                                                                                                                                       |

> **跨平台注意**：不同运行平台对 frontmatter 字段的支持范围不同，上传或分发时可能只接受 `name`、`description`、`license`、`compatibility`、`metadata`、`allowed-tools` 六个字段，多出的专有字段会导致上传失败。因此本仓库模板只使用规范字段。

### `name` 的写法

- 与目录名一致，方便定位和引用。
- 用连字符分词，例如 `pdf-processing`、`dingtalk-doc`。
- 一个 skill 只做一件事；名称过宽（如 `tools`）会让触发范围失控。

### `description` 的写法

`description` 决定 skill 会不会被调用，是最重要的字段。必须同时回答两个问题：

1. **做什么**：能力范围、输入输出。
2. **什么时候用**：用户可能说的词、场景、文件类型。

```yaml
# 不好：无法判断何时触发
description: 处理文档

# 好：说清能力与触发场景
description: 从 PDF 中提取文字和表格、填写表单、合并文档。当用户提到 PDF、表单、文档提取，或需要读取 .pdf 文件时使用。
```

建议：

- 使用第三人称陈述，不要写「我可以帮你……」；
- 把最典型的场景放在最前面；
- 覆盖同义词和常见说法（如「报价单 / quotation / quote」）；
- 不要把整个流程塞进描述，描述只负责「让运行时选中它」；
- 许多运行时会截断过长的 `description`（含 `when_to_use`），关键用途要前置。

## 正文写法

`SKILL.md` 正文是给模型执行的指令，不是给人看的宣传页。建议结构：

1. **概述**：一两句话说明目标和适用范围。
2. **何时使用 / 不适用**：明确边界，减少误触发。
3. **前置条件**：依赖的命令、环境变量、认证状态。
4. **工作流程**：编号步骤，写清每步的输入、动作、校验方式。
5. **示例**：给一个完整的输入 → 步骤 → 输出。
6. **参考资源**：指向 `references/`、`scripts/`、`assets/` 中的文件。
7. **注意事项**：限制、失败处理、安全约束。

写作原则：

- 用祈使句和确定性的动词（「读取」「校验」「写入」），避免模糊表述；
- 每个步骤都要可执行，不要只写目标不写方法；
- 同一个知识点只写一处，细节放 `references/`；
- 需要确定性结果的操作写成脚本，不要在正文里让模型即兴写代码；
- 明确失败时的行为：停止、重试、还是询问用户。

## 渐进式披露

Skill 的内容分三层加载，编写时应主动利用这一点：

| 层级 | 内容                                 | 加载时机          | 上下文成本                   |
| ---- | ------------------------------------ | ----------------- | ---------------------------- |
| 1    | `name` + `description`               | 始终（启动时）    | 约 100 tokens / skill        |
| 2    | `SKILL.md` 正文                      | skill 被触发时    | 建议 5000 tokens 以内        |
| 3    | `references/`、`assets/`、`scripts/` | 被引用时 / 执行时 | 未访问则为 0；脚本只产生输出 |

因此：

- 高频、必需的信息放 `SKILL.md`；
- 低频、详细的资料放 `references/`，并在正文中给出明确的读取条件；
- 大段固定逻辑放 `scripts/`；
- 不要在 `SKILL.md` 里复制粘贴完整 API 文档。

## 测试

### 挂载到本地运行环境

本仓库的 `skills/` 目录不会被自动发现，需要把单个 skill 链接到运行环境的 skill 查找目录。

**Claude Code（个人级，所有项目可用）**：

```bash
SKILLS_DIR="$HOME/.claude/skills"          # Claude Code 的个人 skill 目录
mkdir -p "$SKILLS_DIR"
ln -s "$(pwd)/skills/qoderwork-ppt" "$SKILLS_DIR/qoderwork-ppt"
```

**Claude Code（项目级，仅当前项目可用）**：在目标项目根目录建 `.claude/skills/`，把 skill 目录复制或软链过去，例如 `ln -s <本仓库>/skills/tech-doc-page-style .claude/skills/tech-doc-page-style`。

**其他运行时**：把 `SKILLS_DIR` 换成该运行时的 skill 查找目录即可（如 Cursor 的 `~/.cursor/skills`）。软链指向本仓库目录，改 SKILL.md 后无需重新复制。

### 验证

1. 重新打开会话，或使用运行时的 reload 命令让新 skill 生效。
2. **显式调用**：输入 `/my-skill`，确认正文能被正确读取、流程可以走通。
3. **自动触发**：用一句符合 `description` 的自然语言请求，确认运行时能主动加载它；如果没触发，优先改 `description`。
4. **边界测试**：用不相关的请求确认不会误触发。
5. **失败路径**：缺少参数、文件不存在、命令失败时，确认 skill 会停下并说明原因，而不是猜测。

修改 `SKILL.md` 或引用文件后，重新加载再测一次。

## 检查清单

提交前逐项确认：

- [ ] 目录名与 frontmatter 的 `name` 一致，且符合小写字母 / 数字 / 连字符规则
- [ ] `SKILL.md` 第一行是 `---`，frontmatter 能被正常解析
- [ ] `description` 同时包含「做什么」和「什么时候用」，不超过 1024 字符，关键场景前置
- [ ] 正文不超过 500 行，细节已移到 `references/`
- [ ] `SKILL.md` 中引用的每个文件都真实存在
- [ ] 示例文件（`reference.md`、`example.py`、`example.md`）已替换或删除
- [ ] 脚本可以直接运行，无未声明的依赖，`--help` 可用
- [ ] 缺少输入或执行失败时，skill 会停止并说明原因
- [ ] 不包含密钥、token、内网地址等敏感信息
- [ ] 已在本地运行环境中测试显式调用与自动触发

## 参考

编写本规范时参考了 Agent Skills 通用约定（`SKILL.md` + 渐进式披露 + 目录化资源）。自家运行时若有额外字段或加载规则，以该运行时的文档为准。
- [Agent Skills 概览](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- [Skill 编写最佳实践](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- [在 Claude Code 中使用 Skills](https://code.claude.com/docs/en/skills)
