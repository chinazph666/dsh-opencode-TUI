# 在 VS Code 中使用 dsh-opencode-tui

[文档索引](README.md) · [English](vscode.en.md)

dsh-opencode-tui 是终端程序：它把 ANSI 写进 PTY，再从 PTY 读按键。
所以任何兼容终端都能运行它，包括 **VS Code 集成终端**（xterm.js）。
本页介绍在 VS Code 集成终端中安装、启动与使用它。

## 安装与启动

首次使用先安装插件与全局启动器（前提与[快速开始](getting-started.md)一致）：

```sh
dsh plugin --profile dsh-tui add @chinazph666/dsh-opencode-tui@latest
npm install -g --legacy-peer-deps @chinazph666/dsh-opencode-tui@latest
```

打开 VS Code 集成终端（`` Ctrl+` ``），运行主命令：

```sh
dsh-opencode-tui
```

`dsh-tui` 与 `dst` 仍是兼容别名；也可以用 `dsh --profile dsh-tui` 等价启动。
刚发布 24 小时内若受 pnpm release-age 影响未选到最新版本，请改用精确版本号安装。

恢复上次会话：

```sh
dsh-opencode-tui --resume
```

> `-c` / `--continue` 与 `--resume` 等价；`dsh-opencode-tui --resume <id>` 恢复指定会话。

启动后可通过 `/auth` 或 `/provider` 登录，或设置 `DEEPSEEK_API_KEY`。

dsh-opencode-tui 对 xterm.js（VS Code / Cursor / code-server）有专门的兼容路径：

- truecolor 配色；
- OSC 8 链接（由 VS Code 直接渲染为可点击）；
- OSC 52 剪贴板（首次使用 VS Code 会弹授权提示）；
- 同步输出、平滑刷屏。

这些在 `src/ink/` 中按 `TERM_PROGRAM=vscode` 探测分支处理。
流式 Markdown、工具卡、滚动、双击 Esc 时间回溯等行为
与独立终端一致。

## 让 `Ctrl+G` 用 VS Code 编辑当前输入

TUI 的 `Ctrl+G` 走 `$VISUAL`/`$EDITOR`。想让它在 VS Code 里编辑，
把 `code -w` 写进终端环境（`settings.json` 中按平台设置，键名
`terminal.integrated.env.<platform>`）：

```jsonc
{
  "terminal.integrated.env.windows": { "VISUAL": "code -w" },
  "terminal.integrated.env.linux":   { "VISUAL": "code -w" },
  "terminal.integrated.env.osx":     { "VISUAL": "code -w" }
}
```

## 界面语言

`DSH_TUI_LANG` 默认中文；要英文界面，在上述 env 里加
`"DSH_TUI_LANG": "en"`。

## 已知差异（内置终端）

| 能力 | 内置终端表现 |
| --- | --- |
| 鼠标滚轮/拖选 | 由集成终端处理；“松开即复制”表现为 OS 级复制行为 |
| 扩展键盘协议 | 稳定版 VS Code 1.112+ 自动请求扩展键，支持 Shift+Enter 换行及草稿全屏 Ctrl+Enter 发送；原生 Windows 仍优先使用 win32-input-mode |
| OSC 52 剪贴板 | 首次使用弹出权限提示（VS Code 自身的安全设计） |
| 图像协议 | 立绘/图片可能**永久空白**：dsh-opencode-tui 让 Kitty 图形协议优先于 Sixel，而 VS Code 的 `@xterm/addon-image` 对 Kitty 查询回一个从未经真实绘制验证的 `OK`，图片被擦掉后不再重绘。解决：在 VS Code 设置里打开 `terminal.integrated.enableImages`（默认关闭）并**重载窗口**（图像 addon 只挂在 WebGL 渲染器上，`terminal.integrated.gpuAcceleration` 为 `off` 或旧 `canvas` 时开了也不生效）；必要时设 `DSH_TUI_IMAGE_PROTOCOL=sixel` |

保留 VS Code 设置 `terminal.integrated.enableKittyKeyboardProtocol: true`；Remote-WSL、Remote-SSH 与本地非 ConPTY 路径（进程能看到 `TERM_PROGRAM=vscode` 与稳定 `1.x` 的 `TERM_PROGRAM_VERSION`）会自动发起协商，区分带修饰键的 Enter；普通 `ssh` 或未透传环境变量的 `wsl.exe` 默认不转发 `TERM_PROGRAM*`，需手动设 `DSH_TUI_FORCE_EXTENDED_KEYS=1`。
旧版、Insiders、嵌套编辑器（`NVIM` / `VIM_TERMINAL`）或没有应用版本信息的嵌入终端维持原行为：可用 `Ctrl+J` 换行（`Alt+Enter` / `Option+Enter` 也可，但 macOS 上需开启 `terminal.integrated.macOptionIsMeta`），草稿全屏先按 `Esc` 收起再按 `Enter` 发送。
确认终端支持后可设 `DSH_TUI_FORCE_EXTENDED_KEYS=1` 手动请求扩展键；若出现输入异常，设 `DSH_TUI_DISABLE_EXTENDED_KEYS=1` 关闭，关闭选项优先。
版本下限保守避开了早期 Kitty 键盘实现的问题（[上游默认启用](https://github.com/microsoft/vscode/pull/294651)、[1.112 修复说明](https://code.visualstudio.com/updates/v1_112)）。

需要完全对齐独立终端行为时，请使用独立终端窗口
（Windows Terminal / kitty / WezTerm / iTerm2 / tmux）。

## 验收基线

按[贡献指南](contributing.md)的约定，VS Code 属于受支持的终端平台。
任何渲染改动请在 inline / fullscreen 两种模式、窄终端宽度下，
在 VS Code 集成终端内走一遍：启动、resize、滚动、输入、取消、
干净退出。
