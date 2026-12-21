<p align="center">
  <a href="README.md">English</a> · <strong>简体中文</strong> · <a href="docs/README.md">文档索引</a> · <a href="https://github.com/chinazph666/dsh-opencode-TUI/releases">Releases</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/hero-zh-dark.webp">
    <img src="docs/assets/readme/hero-zh-light.webp" alt="dsh-opencode-tui：为 DeepSeek Harness 提供 OpenCode 风格的终端交互体验" width="100%">
  </picture>
</p>

# dsh-opencode-tui

`dsh-opencode-tui` 是基于 [dsh-TUI](https://github.com/ccch1mneyyy/dsh-TUI) 的个人 fork，目标是为 **DeepSeek Harness (DSH)** 提供 **OpenCode 风格的 TUI 交互体验**：在终端里完成对话、会话管理、模型与内核切换、审批、设置和插件管理，同时保持与 DSH profile 插件机制兼容。

- 包名：`@chinazph666/dsh-opencode-tui`
- 主命令：`dsh-opencode-tui`（兼容别名：`dsh-tui`、`dst`）
- Profile：`dsh-tui`
- 数据目录与环境变量：`~/.dsh-tui`、`DSH_TUI_*`（与上游保持一致）

## 从 npm 安装

将插件安装到 `dsh-tui` profile，并安装全局启动器：

```sh
dsh plugin --profile dsh-tui add @chinazph666/dsh-opencode-tui@latest
npm install -g --legacy-peer-deps @chinazph666/dsh-opencode-tui
```

启动 `dsh-opencode-tui`（未安装全局启动器时可用 `dsh --profile dsh-tui`）。启动后可通过 `/auth`、`/provider` 登录，或设置 `DEEPSEEK_API_KEY`。

> 如果在发布后 24 小时内受 pnpm release-age 等待机制影响未选到最新版本，请改用精确版本：`dsh plugin --profile dsh-tui add @chinazph666/dsh-opencode-tui@<版本号>`。

## 从源码构建与安装

前置条件：Node.js `^24.22.3 || >=26.13.1`、pnpm ≥ 10、已安装官方 `dsh` CLI。

```sh
git clone --recurse-submodules https://github.com/chinazph666/dsh-opencode-TUI.git
cd dsh-opencode-TUI
pnpm install --frozen-lockfile
pnpm build
npm pack --ignore-scripts --pack-destination dist
TARBALL="$(pwd)/$(ls dist/*.tgz | tail -1)"

# 安装到 profile（profile 名保持 dsh-tui）
dsh plugin --profile dsh-tui add "$TARBALL"

# 安装全局启动器（提供 dsh-opencode-tui / dsh-tui / dst）
npm install -g --legacy-peer-deps "$TARBALL"
```

启动：

```sh
dsh-opencode-tui        # 主命令
# 兼容别名：dsh-tui / dst
# 等价手工方式：dsh --profile dsh-tui
```

启动后可通过 `/auth`、`/provider` 登录账号，或配置 `DEEPSEEK_API_KEY`。

> **Windows 安全提示**：Windows 默认 profile 策略为 `danger-full-access` 且免审批，操作敏感凭证或不可信仓库前请先收紧权限。详见 [权限与安全边界](docs/architecture.md#权限与安全边界)。

## 功能特性

### OpenCode 风格命令与交互

输入框与命令交互对标 OpenCode TUI：

- `Ctrl+P` 打开可搜索的 `Commands` 命令面板；`/` 打开斜杠命令补全，`Esc` 只隐藏浮窗并保留输入。
- 未知斜杠命令给出明确提示且不会发送给模型。
- `@` 补全工作区文件、Agent 与技能；`!<command>` 在本地执行 shell 命令，不进入模型上下文。
- 括号粘贴多行文本显示 OpenCode 风格 `[Pasted ~N lines]` 摘要。
- 支持 OpenCode 命令集合：`/sessions`（`/continue`、`/projects`）、`/new`、`/clear`、`/open`、`/fork`、`/compact`、`/undo`、`/redo`、`/rename [title]`、`/timeline`、`/find`、`/copy [N]`、`/export`、`/btw [question]`、`/goal`、`/models`、`/agents`、`/variants`、`/connect`、`/settings`、`/status`、`/usage`、`/themes`、`/help`、`/reload`、`/debug`、`/plugins`、`/mcps`、`/skills`、`/editor`、`/cd`、`/worktrees`、`/terminal`、`/diff`、`/stats`、`/pair`、`/highlights`、`/permission`、`/restart`、`/update`、`/exit`。
- `/agents` 打开 OpenCode 风格的 `Select agent` 预设选择器；DSH 原有子代理名册保留为 `/subagents`。
- `/sessions` 读取持久化会话列表并标记当前会话；`/clear` 后保留 OpenCode 首页 Suggested prompts。
- `/editor` 调用 `$VISUAL/$EDITOR` 并将编辑结果回填草稿；`/update` 执行前先弹出确认面板。

### 分屏工作台、分栏 Diff 与 Agent Teams

流式思考、双栏代码对比、`Ctrl+B` 可调宽侧栏（9 个内置面板，开启 DSH timeline 插件后另有任务时间线）、时间轴跳转、分段上下文条与实时 TPS 仪表，全部原生渲染在终端里。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/f-workspace-zh-dark.webp">
    <img src="docs/assets/readme/f-workspace-zh-light.webp" alt="dsh-opencode-tui 分屏工作台：像素鲸鱼、流式思考、分栏 Diff、Agent Team 侧栏与状态栏" width="100%">
  </picture>
</p>

### 一套终端界面，驱动三大编程内核

`/kernel` 可在 **DSH**、**Claude** 与 **Codex** 之间切换；`dsh-opencode-tui migrate` 可只读导入其他代理的历史会话。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/f-kernels-zh-dark.webp">
    <img src="docs/assets/readme/f-kernels-zh-light.webp" alt="dsh-opencode-tui 三大内核实机渲染：DeepSeek 雾蓝、Claude 陶土橙、Codex 薰衣草紫与启动落地页" width="100%">
  </picture>
</p>

### 两族六套主题：雾蓝与樱

`/theme` 打开带实时预览的选择器。两族各有浅色、深色和 16 色 ANSI 回退，`auto` 跟随终端背景；在 `~/.dsh-tui/themes/` 放 JSON 文件即可自定义。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/f-themes-zh-dark.webp">
    <img src="docs/assets/readme/f-themes-zh-light.webp" alt="dsh-opencode-tui 樱族主题示意：pink-day 与 pink-night" width="100%">
  </picture>
</p>

<p align="center">
  <sub>详见：<a href="docs/claude-backend.md">Claude 后端</a> · <a href="docs/codex-backend.md">Codex 原生后端</a> · <a href="docs/migrate.md">会话迁移</a> · <a href="docs/agent-teams-design.md">Agent Teams</a> · <a href="docs/themes.md">主题系统</a></sub>
</p>

## 常用入口

| 入口 | 作用 |
| --- | --- |
| `dsh-opencode-tui` · `dst` · `dsh-tui` | 启动 TUI（兼容别名与主命令等价） |
| `dst -p "任务"` · `dsh-opencode-tui cli <命令>` | 无界面自动化 CLI（[自动化 CLI](docs/cli.md)） |
| `dsh-opencode-tui update` · `doctor` · `safe` | 一键对齐版本 · 环境体检 · 只读诊断与救援 profile |
| `dsh-opencode-tui migrate [agent]` | 只读导入 Claude Code / Codex / OMP / zcode / Grok Build 对话 |
| `/model` `/kernel` `/sessions` `/team` `/settings` | 模型与推理强度 · 切内核 · 会话列表 · Agent Teams · 设置 |
| `Ctrl+P` · `/` · `@` · `!` | 命令面板 · 斜杠补全 · 文件/Agent 提及 · 本地 shell 模式 |
| `Ctrl+B` · `Ctrl+O` · `Ctrl+R` · `Esc×2` · `?` | 侧栏面板 · 展开详情 · 项目历史搜索 · 时间回溯 · 全部快捷键 |

完整命令、Mermaid / LaTeX / Kitty 与 Sixel 图像渲染（无图形协议时对话缩略图自动回退为彩色半块字符）、通知与鼠标交互见 [交互与命令](docs/interaction.md) · [使用说明](docs/user-guide.md)。

## 插件生态

在 TUI 内直接安装与管理扩展（开发见 [插件速览](docs/plugins.md) 与 [准入与开发指南](tui-profile/docs/plugin-admission-and-development.md)）：

```sh
/plugin install /path/to/repo
/plugin install https://github.com/exam/ple.git
/plugin install @scope/package@1.2.3
```

## 文档导航

| 主题 | 文档 |
| --- | --- |
| 上手与环境 | [安装与快速开始](docs/getting-started.md) · [VS Code](docs/vscode.md) · [会话迁移](docs/migrate.md) |
| 使用与定制 | [使用说明](docs/user-guide.md) · [交互与命令](docs/interaction.md) · [配置参考](docs/configuration.md) · [主题系统](docs/themes.md) |
| 多内核与 CLI | [Claude 后端](docs/claude-backend.md) · [Codex 后端](docs/codex-backend.md) · [自动化 CLI](docs/cli.md) |
| 架构与参与 | [架构与限制](docs/architecture.md) · [贡献指南](docs/contributing.md) · [路线图](docs/roadmap.md) · [全量文档索引](docs/README.md) |

## 来源与许可

- 本项目 fork 自 [ccch1mneyyy/dsh-TUI](https://github.com/ccch1mneyyy/dsh-TUI)，感谢上游作者与贡献者。
- 像素鲸鱼 22 帧手绘原图与闲置动画移植自 [@lhh010](https://github.com/lhh010) 的 [dsh-ui-whale](https://github.com/lhh010/dsh-ui-whale)（BSD-3-Clause）。
- 本项目使用 [MIT License](LICENSE)，第三方组件许可见 [THIRD_PARTY_LICENSES](THIRD_PARTY_LICENSES)。
