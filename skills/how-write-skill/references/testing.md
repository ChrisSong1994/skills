# 本地校验、发布与验证

## 本地校验

写完 `SKILL.md` 后先跑校验脚本，按输出的 error/warning 逐项修正：

```bash
python3 scripts/validate_skill.py <skill 目录>
```

退出码非 0 表示有 error，必须修完再继续。

## 发布到 WizBuild 技能市场

本仓库的 skill 通过 `wizbuild-skill` 的 MCP 工具发布到 **WizBuild 技能市场**。前置：已配置 WizBuild MCP 与个人访问令牌，且 `whoami` 自检通过。

1. **打包**：把 skill 目录打成标准 zip 包（顶层目录 + 其中的 `SKILL.md` 与 `references/`、`scripts/`、`assets/`），不要手工拼 zip 结构。
2. **导入**：调用 `import_skill({ filename, content_base64 })`，把 zip 字节做 base64 后传入。新建不传 `skill_id`；更新需传 `skill_id` + `expected_version`（取自 `get_skill`）。返回里先看 `warnings`（跳过的文件 / 兜底处理）。
3. **复核**：调用 `get_skill(skill_id)`，确认正文、`triggers`、`resources` 完整无缺。
4. **发布**：用户确认后再调用 `publish_skill(skill_id)` 发布到公共技能市场；没有发布权限时返回 `forbidden`。
5. **修改**：`get_skill` 取完整 `definition` 与 `version` → 改 → `update_skill(skill_id, definition, expected_version)`，整份覆盖而非局部补丁。

工具参数与技能定义格式见 `wizbuild-skill` 的 `references/tools.md` 与 `references/skill-definition.md`。

> **平台不执行脚本**：WizBuild 技能市场只托管指引型技能（`guide.systemPrompt`），`scripts/` 里的脚本不会被执行，资源只作为静态附件供阅读 / 下载。脚本是给本地执行用的；在技能定义里只能写「读取该文件作为参考」，不要写「运行 xxx.py」。

## 验证

1. 校验脚本无 error。
2. 发布后用一句符合 `description` 的自然语言请求，确认能被检索 / 匹配到；没触发就优先改 `description`。
3. **边界测试**：用不相关的请求确认不会误触发。
4. **失败路径**：缺少参数、文件不存在、命令失败时，确认 skill 会停下并说明原因，而不是猜测。

修改 `SKILL.md` 或引用文件后，重新校验并重新发布再测一次。

## 提交清单

提交前逐项确认：

- [ ] 目录名与 frontmatter 的 `name` 一致，且符合小写字母 / 数字 / 连字符规则
- [ ] `SKILL.md` 第一行是 `---`，frontmatter 能被正常解析
- [ ] `description` 同时包含「做什么」和「什么时候用」，≤ 1024 字符，关键场景前置
- [ ] 正文不超过 500 行，细节已移到 `references/`
- [ ] `SKILL.md` 中引用的每个文件都真实存在
- [ ] 示例文件（`reference.md`、`example.py`、`example.md`）已替换或删除
- [ ] 脚本可以直接运行，无未声明依赖，`--help` 可用
- [ ] 缺少输入或执行失败时，skill 会停止并说明原因
- [ ] 不包含密钥、token、内网地址等敏感信息
- [ ] 已在 WizBuild 技能市场导入、复核并测试触发

> 上述前六项 + 敏感信息可由 `scripts/validate_skill.py` 自动检查，其余需人工确认。
