---
name: your-skill-name
description: 用一句话说明这个 skill 做什么，以及什么时候使用。写清能力范围，并包含用户可能提到的关键词和场景，例如「当用户提到 X、需要 Y 时使用」。
license: MIT
metadata:
  version: 0.1.0
  author: your-name
---

# Your Skill Name

用一两句话说明这个 skill 解决的问题和适用对象。

## 何时使用

- 当用户需要……
- 当用户提到……
- 当任务涉及……

以下情况不要使用：

- ……
- ……

## 前置条件

- 依赖的命令 / 环境变量 / 登录状态 / 文件位置
- 没有则删除本节

## 工作流程

1. **确认输入**：明确任务目标、输入文件和必要参数；信息不足时先询问，不要猜测。
2. **执行**：按下面的步骤操作，优先使用 `scripts/` 中的脚本，避免重复实现。
3. **校验结果**：检查输出是否符合预期，失败时说明原因，不要凭退出码宣称成功。

## 示例

### 示例：TODO 场景

输入：

```text
TODO：用户会怎么说
```

步骤：

1. ……
2. ……

输出：

```text
TODO：期望结果
```

## 参考资源

- 详细说明：[references/reference.md](references/reference.md)
- 辅助脚本：[scripts/example.py](scripts/example.py)
- 输出模板：[assets/example.md](assets/example.md)

## 注意事项

- 限制、常见错误与失败处理
- 安全要求（不要输出密钥、不要访问无关目录等）
