# Using dsh-opencode-tui in VS Code

[Documentation index](README.md) · [中文](vscode.md)

dsh-opencode-tui is a terminal program: it writes ANSI into a PTY and reads keys
back from the PTY. So any compatible terminal can host it — including the
**VS Code integrated terminal** (xterm.js). This page covers installing,
launching and using it in the VS Code integrated terminal.

## Install and launch

First install the plugin and the global launchers (prerequisites match
[Getting Started](getting-started.en.md)):

```sh
dsh plugin --profile dsh-tui add @chinazph666/dsh-opencode-tui@latest
npm install -g --legacy-peer-deps @chinazph666/dsh-opencode-tui@latest
```

Open the VS Code integrated terminal (`` Ctrl+` ``) and run the primary command:

```sh
dsh-opencode-tui
```

`dsh-tui` and `dst` remain compatible aliases; `dsh --profile dsh-tui` is
an equivalent launch too. If pnpm's release-age wait skips a release published
within the last 24 hours, install the exact version instead.

Resume the last session:

```sh
dsh-opencode-tui --resume
```

> `-c` / `--continue` are equivalent to `--resume`; `dsh-opencode-tui --resume <id>`
> resumes a specific session.

After launch, sign in via `/auth` or `/provider`, or set `DEEPSEEK_API_KEY`.

dsh-opencode-tui has dedicated compatibility paths for xterm.js
(VS Code / Cursor / code-server):

- truecolor output;
- OSC 8 links (rendered clickable by VS Code);
- OSC 52 clipboard (VS Code asks for permission the first time);
- synchronized output and smooth repaint.

These are handled in `src/ink/` through the `TERM_PROGRAM=vscode` branch.
Streaming Markdown, tool cards, scrolling, double-Esc rewind and the rest
behave the same as in a standalone terminal.

## Make `Ctrl+G` edit the current input in VS Code

The TUI's `Ctrl+G` uses `$VISUAL`/`$EDITOR`. To edit in VS Code, set
`code -w` in the terminal environment (per-platform keys in `settings.json`,
under `terminal.integrated.env.<platform>`):

```jsonc
{
  "terminal.integrated.env.windows": { "VISUAL": "code -w" },
  "terminal.integrated.env.linux":   { "VISUAL": "code -w" },
  "terminal.integrated.env.osx":     { "VISUAL": "code -w" }
}
```

## UI language

`DSH_TUI_LANG` defaults to Chinese; add `"DSH_TUI_LANG": "en"` to the env
above for the English UI.

## Known differences (built-in terminal)

| Capability | Built-in terminal behavior |
| --- | --- |
| Mouse wheel/drag selection | Handled by the integrated terminal; copy on release is the OS-level copy behavior |
| Extended keyboard protocol | Stable VS Code 1.112+ requests extended keys automatically, supporting Shift+Enter newlines and full-screen draft Ctrl+Enter send; native Windows still prefers win32-input-mode |
| OSC 52 clipboard | First use shows a permission prompt (VS Code's own security design) |
| Image protocol | Illustrations/images may stay **permanently blank**: dsh-opencode-tui prefers the Kitty graphics protocol over Sixel, while VS Code's `@xterm/addon-image` answers the Kitty query with an `OK` that has never been verified by real drawing, so erased images are not redrawn. Workaround: enable `terminal.integrated.enableImages` (off by default) in VS Code settings and **reload the window** (the image addon is attached only to the WebGL renderer; it has no effect when `terminal.integrated.gpuAcceleration` is `off` or the old `canvas`); if needed set `DSH_TUI_IMAGE_PROTOCOL=sixel` |

Keep `terminal.integrated.enableKittyKeyboardProtocol: true` in VS Code settings;
Remote-WSL, Remote-SSH and local non-ConPTY paths (where the process sees `TERM_PROGRAM=vscode` with a stable `1.x` `TERM_PROGRAM_VERSION`) negotiate automatically and distinguish modified Enter; plain `ssh` or `wsl.exe` that does not forward environment variables does not forward `TERM_PROGRAM*` by default, so set `DSH_TUI_FORCE_EXTENDED_KEYS=1` manually.
Older versions, Insiders, nested editors (`NVIM` / `VIM_TERMINAL`) or embedded terminals without application version information keep the old behavior: use `Ctrl+J` for a newline (`Alt+Enter` / `Option+Enter` also work, but macOS requires `terminal.integrated.macOptionIsMeta`), and collapse a full-screen draft with `Esc` before pressing `Enter` to send.
When the terminal supports it, `DSH_TUI_FORCE_EXTENDED_KEYS=1` requests extended keys manually; if input misbehaves, set `DSH_TUI_DISABLE_EXTENDED_KEYS=1` to turn it off — the disable option wins.
The version floor conservatively avoids early Kitty keyboard implementation issues ([upstream default enable](https://github.com/microsoft/vscode/pull/294651), [1.112 fix notes](https://code.visualstudio.com/updates/v1_112)).

For full parity with standalone terminal behavior, use a standalone terminal
window (Windows Terminal / kitty / WezTerm / iTerm2 / tmux).

## Acceptance baseline

Per the [contributing guide](contributing.en.md), VS Code is a supported
terminal platform. For any rendering change, run through startup, resize,
scrolling, input, cancel, and clean exit in the VS Code integrated terminal in
both inline and fullscreen modes at narrow terminal widths.
