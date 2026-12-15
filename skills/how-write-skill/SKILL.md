---
name: how-write-skill
description: 编写、修改和校验 Skill：从仓库模板初始化 skill 目录，撰写合规的 SKILL.md（frontmatter、name/description、正文结构），按渐进式披露拆分 references/scripts/assets，并用校验脚本与发布流程完成测试与上架。当用户说要新建/写一个 skill、创建或改写 SKILL.md、修改某个 skill 的描述或结构、把一套重复流程沉淀成技能、检查 skill 是否符合规范，或问 skill 怎么写、目录怎么组织、description 怎么填时使用。
license: MIT
metadata:
  version: 0.1.0
  author: chris
  category: meta
---

# How Write Skill：编写 Skill 的 Skill

指导在本仓库内新建、改写和校验 skill。一句话原则：**skill 是一个目录，`SKILL.md` 只放主流程，细节按需拆进 `references/`，确定性逻辑写成 `scripts/`。**

本 skill 的规范来源是仓库根目录的 `README.md`，骨架来源是 `template/`。两者冲突时以 `README.md` 为准。

## 何时使用

- 用户说「新建一个 skill / 写个 skill / 把这个流程做成技能」。
- 需要创建、改写 `SKILL.md`，或调整某个现有 skill 的 `description`、正文结构、目录划分。
- 需要判断一段内容该放 `SKILL.md` 还是 `references/`，或该不该写成脚本。
- 审查、校验一个 skill 是否合规（frontmatter、命名、行数、引用文件、敏感信息）。
- 用户问 skill 的目录结构、frontmatter 字段、渐进式披露、测试方法怎么写。

**不要使用**：

- 只是调用某个已有 skill 去完成任务——直接用那个 skill，不要绕道本 skill。
- WizBuild 平台的 MCP 工具参数、技能定义 JSON 结构、发布报错排查——用 `wizbuild-skill`；本 skill 只负责编写与结构规范。
- 与 skill 无关的普通编程、写作任务。

## 前置条件

- 工作目录为仓库根，能看到 `README.md`、`template/`、`skills/`。
- Python 3.8+（校验脚本仅用标准库，无需安装依赖）。

## 工作流程

1. **确认边界**：先用一句话说清这个 skill「做什么 + 什么时候用 + 什么时候不要用」。以下任一不清楚就先问用户，不要猜：
   - 触发场景：用户会说什么话、在什么情况下需要它？
   - 边界：哪些相邻需求**不**归它管（避免和已有 skill 职责重叠）？
   - 是否需要附带脚本或参考文档（有确定性重复操作就该有脚本）？
2. **初始化目录**：在仓库根执行

   ```bash
   cp -r template skills/<name>
   ```

   `<name>` 只用小写字母、数字和连字符（如 `pdf-processing`），且与 frontmatter 的 `name` 一致。先检查 `skills/<name>` 是否已存在，存在则停下询问，不要覆盖。
3. **写 frontmatter**：`name`、`description` 是必须的。`description` 同时回答「做什么」和「什么时候用」，关键场景前置。字段与写法细则见 [references/frontmatter.md](references/frontmatter.md)。
4. **写正文**：按「概述 → 何时使用 → 前置条件 → 工作流程 → 示例 → 参考资源 → 注意事项」组织，祈使句、可执行步骤，正文控制在 500 行内。结构与写作原则见 [references/structure.md](references/structure.md)。
5. **处理附带文件**：
   - 删除不适用的目录；**必须**替换或删除模板示例文件 `references/reference.md`、`scripts/example.py`、`assets/example.md`。
   - 把长资料移入 `references/`，并在 `SKILL.md` 里写明「什么情况读哪个文件」。
   - 把确定性、重复性操作写成 `scripts/` 下的脚本（约定见 structure 文档）。
6. **校验**：在仓库根运行校验脚本，按输出的 error/warning 逐项修正：

   ```bash
   python3 skills/how-write-skill/scripts/validate_skill.py skills/<name>
   ```

   若本 skill 是以别的方式挂载的，用本 skill 目录下的 `scripts/validate_skill.py`。退出码非 0 表示有 error，必须修完。
7. **校验、发布与测试**：校验脚本通过后，按 [references/testing.md](references/testing.md) 打包，并通过 WizBuild MCP 的 `import_skill` → `get_skill` 复核 → `publish_skill` 发布到 **WizBuild 技能市场**，再验证触发、边界与失败路径。

## 示例

输入：

```text
把我们每周对账的流程做成一个 skill
```

步骤：

1. 问清触发场景（「每周对账」）、边界（是否含开票/付款），确认需要一段读 CSV 的脚本。
2. `cp -r template skills/weekly-reconciliation`。
3. 写 frontmatter：`name: weekly-reconciliation`；`description: 从银行流水 CSV 中匹配对应收/应付并生成对账差异表……当用户说对账、核账、流水匹配、差异表时使用。`
4. 正文写清输入（CSV 路径与列约定）、步骤、失败处理；把列映射规则放进 `references/columns.md`。
5. 把匹配逻辑写成 `scripts/reconcile.py`（`--input` / `--month`，输出 JSON）。
6. 运行 `validate_skill.py skills/weekly-reconciliation`，修到无 error。
7. 打包后经 `import_skill` 导入 WizBuild 技能市场，`get_skill` 复核后 `publish_skill`，再用一句自然语言触发验证。

预期目录：

```text
skills/weekly-reconciliation/
├── SKILL.md
├── references/
│   └── columns.md
└── scripts/
    └── reconcile.py
```

## 参考资源

- frontmatter 字段、`name` / `description` 写法：[references/frontmatter.md](references/frontmatter.md)
- 目录结构、正文结构、渐进式披露、`references`/`scripts`/`assets` 约定：[references/structure.md](references/structure.md)
- 本地校验、WizBuild 技能市场发布、验证与提交清单：[references/testing.md](references/testing.md)
- 校验脚本：[scripts/validate_skill.py](scripts/validate_skill.py)（`--json`、`--strict`、`--reserved`，详见 `--help`）

## 注意事项

- **第一行必须是 `---`**：frontmatter 不从头开始就不会被识别。
- **`description` 决定触发**：只说「处理文档」没人能判断何时用；必须写清做什么 + 何时用，并覆盖同义词。
- **一个 skill 只做一件事**：名字过宽（如 `tools`）会让触发范围失控；职责重叠时在「不要使用」里划清边界。
- **引用即存在**：`SKILL.md` 里链接到的每个文件都必须真实存在；模板示例文件不能留着当占位。
- **不写敏感信息**：不要出现密钥、token、内网地址、绝对路径。
- **失败要停下**：输入缺失、文件不存在、命令失败时说明原因，不要凭猜测继续或宣称成功。
- 校验脚本通过只代表「结构合规」，触发效果仍需按 testing 文档实测。
- **平台只读不执行**：WizBuild 技能市场不运行 `scripts/` 里的脚本，资源仅作静态附件；技能定义里不要写「运行 xxx.py」。
