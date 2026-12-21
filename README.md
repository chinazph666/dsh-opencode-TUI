<p align="center">
  <strong>English</strong> · <a href="README_ZH.md">简体中文</a> · <a href="docs/README.md">Docs</a> · <a href="https://github.com/chinazph666/dsh-opencode-TUI/releases">Releases</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/hero-en-dark.webp">
    <img src="docs/assets/readme/hero-en-light.webp" alt="dsh-opencode-tui: an OpenCode-style terminal UI for DeepSeek Harness" width="100%">
  </picture>
</p>

# dsh-opencode-tui

`dsh-opencode-tui` is a personal fork of [dsh-TUI](https://github.com/ccch1mneyyy/dsh-TUI) that aims to provide an **OpenCode-style TUI interaction experience for DeepSeek Harness (DSH)**: chat, session management, model and kernel switching, approvals, settings, and plugin management in the terminal, while staying compatible with the DSH profile plugin mechanism.

- Package: `@chinazph666/dsh-opencode-tui`
- Primary command: `dsh-opencode-tui` (compatible aliases: `dsh-tui`, `dst`)
- Profile: `dsh-tui`
- Data directory and environment prefix: `~/.dsh-tui`, `DSH_TUI_*` (unchanged from upstream)

## Install from npm

Install the plugin into the `dsh-tui` profile, then install the global launchers:

```sh
dsh plugin --profile dsh-tui add @chinazph666/dsh-opencode-tui@latest
npm install -g --legacy-peer-deps @chinazph666/dsh-opencode-tui
```

Launch with `dsh-opencode-tui` (or `dsh --profile dsh-tui` without the global launchers). After launch, sign in via `/auth` or `/provider`, or set `DEEPSEEK_API_KEY`.

> If pnpm's release-age wait skips a release published within the last 24 hours, name the exact version: `dsh plugin --profile dsh-tui add @chinazph666/dsh-opencode-tui@<version>`.

## Build and Install from Source

Prerequisites: Node.js `^24.22.3 || >=26.13.1`, pnpm ≥ 10, and the official `dsh` CLI.

```sh
git clone --recurse-submodules https://github.com/chinazph666/dsh-opencode-TUI.git
cd dsh-opencode-TUI
pnpm install --frozen-lockfile
pnpm build
npm pack --ignore-scripts --pack-destination dist
TARBALL="$(pwd)/$(ls dist/*.tgz | tail -1)"

# Install into the profile (the profile name remains dsh-tui)
dsh plugin --profile dsh-tui add "$TARBALL"

# Install the global launchers (dsh-opencode-tui / dsh-tui / dst)
npm install -g --legacy-peer-deps "$TARBALL"
```

Launch:

```sh
dsh-opencode-tui        # primary command
# compatible aliases: dsh-tui / dst
# equivalent manual launch: dsh --profile dsh-tui
```

After launch, sign in via `/auth` or `/provider`, or set `DEEPSEEK_API_KEY`.

> **Windows security note**: the default Windows profile runs with `danger-full-access` and `never` approval. Tighten it before launching near sensitive credentials or untrusted repos — see [Permissions and security boundary](docs/architecture.en.md#permissions-and-security-boundary).

## Features

### OpenCode-Style Command Shell

The prompt and command surface follow the OpenCode TUI interaction model:

- `Ctrl+P` opens the `Commands` palette (searchable); `/` opens slash completion, and `Esc` hides the popup while keeping your input.
- Unknown slash commands show an explicit error and are never sent to the model.
- `@` mentions complete workspace files, agents, and skills; `!<command>` runs a local shell command without entering model context.
- Bracketed multi-line paste shows an OpenCode-style `[Pasted ~N lines]` summary.
- OpenCode command set includes `/sessions` (`/continue`, `/projects`), `/new`, `/clear`, `/open`, `/fork`, `/compact`, `/undo`, `/redo`, `/rename [title]`, `/timeline`, `/find`, `/copy [N]`, `/export`, `/btw [question]`, `/goal`, `/models`, `/agents`, `/variants`, `/connect`, `/settings`, `/status`, `/usage`, `/themes`, `/help`, `/reload`, `/debug`, `/plugins`, `/mcps`, `/skills`, `/editor`, `/cd`, `/worktrees`, `/terminal`, `/diff`, `/stats`, `/pair`, `/highlights`, `/permission`, `/restart`, `/update`, and `/exit`.
- `/agents` opens the OpenCode `Select agent` preset picker; the DSH subagent roster remains available as `/subagents`.
- `/sessions` reads persisted sessions and marks the current one; `/clear` keeps the OpenCode home prompt suggestions.
- `/editor` launches `$VISUAL/$EDITOR` and restores the edited draft; `/update` asks for confirmation before applying updates.

### Split Workspace, Side-by-Side Diffs & Agent Teams

Streaming thinking, split diff cards, a resizable `Ctrl+B` side panel (9 built-in panels, plus a task timeline with the DSH timeline plugin), clickable timeline rail, segmented context bar, and live TPS gauge — rendered natively in your terminal.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/f-workspace-en-dark.webp">
    <img src="docs/assets/readme/f-workspace-en-light.webp" alt="dsh-opencode-tui split workspace: pixel whale header, streaming thinking, split diff card, Agent Team side panel, and status bar" width="100%">
  </picture>
</p>

### One Terminal UI, Three Coding Kernels

Switch between **DSH**, **Claude**, and **Codex** with `/kernel`; `dsh-opencode-tui migrate` imports existing histories from other agents read-only.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/f-kernels-en-dark.webp">
    <img src="docs/assets/readme/f-kernels-en-light.webp" alt="dsh-opencode-tui renders across three kernels: DeepSeek Mist Blue, Claude Terracotta, Codex Lavender, and Launchpad" width="100%">
  </picture>
</p>

### Two Theme Families: Mist Blue & Sakura Pink

`/theme` opens a picker with a live preview. Each family ships a light, a dark, and a 16-color ANSI theme; `auto` follows your terminal background, and JSON files under `~/.dsh-tui/themes/` add your own.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/f-themes-en-dark.webp">
    <img src="docs/assets/readme/f-themes-en-light.webp" alt="The dsh-opencode-tui Sakura Pink family: pink-day and pink-night" width="100%">
  </picture>
</p>

<p align="center">
  <sub>Guides: <a href="docs/claude-backend.en.md">Claude backend</a> · <a href="docs/codex-backend.en.md">Codex backend</a> · <a href="docs/migrate.en.md">Session migration</a> · <a href="docs/agent-teams-design.md">Agent Teams</a> · <a href="docs/themes.en.md">Themes</a></sub>
</p>

## Quick Reference

| Entry | Purpose |
| --- | --- |
| `dsh-opencode-tui` · `dst` · `dsh-tui` | Launch TUI (aliases are equivalent to the primary command) |
| `dst -p "task"` · `dsh-opencode-tui cli <command>` | Headless automation CLI ([Automation CLI](docs/cli.en.md)) |
| `dsh-opencode-tui update` · `doctor` · `safe` | One-shot aligned upgrade · environment checks · read-only diagnostics & rescue profile |
| `dsh-opencode-tui migrate [agent]` | Read-only import from Claude Code, Codex, OMP, zcode, or Grok Build |
| `/model` `/kernel` `/sessions` `/team` `/settings` | Model & effort · switch kernel · session list · Agent Teams · settings |
| `Ctrl+P` · `/` · `@` · `!` | Command palette · slash completion · file/agent mentions · local shell mode |
| `Ctrl+B` · `Ctrl+O` · `Ctrl+R` · `Esc×2` · `?` | Side panel · toggle details · project history search · rewind · all shortcuts |

Full commands, Mermaid / LaTeX / Kitty & Sixel images (with colored half-block transcript thumbnails when graphics are unavailable), notifications, and mouse controls: [Interaction and commands](docs/interaction.en.md) · [User guide](docs/user-guide.en.md).

## Plugin Ecosystem

Install and manage extensions directly inside the TUI (guides at [Plugin overview](docs/plugins.en.md) and [Admission & development](tui-profile/docs/plugin-admission-and-development.md)):

```sh
/plugin install /path/to/repo
/plugin install https://github.com/exam/ple.git
/plugin install @scope/package@1.2.3
```

## Documentation

| Topic | Guides |
| --- | --- |
| Get started | [Getting started](docs/getting-started.en.md) · [VS Code](docs/vscode.en.md) · [Session migration](docs/migrate.en.md) |
| Use & customize | [User guide](docs/user-guide.en.md) · [Keys and commands](docs/interaction.en.md) · [Configuration](docs/configuration.en.md) · [Themes](docs/themes.en.md) |
| Backends & CLI | [Claude backend](docs/claude-backend.en.md) · [Codex backend](docs/codex-backend.en.md) · [Automation CLI](docs/cli.en.md) |
| Internals & contribute | [Architecture](docs/architecture.en.md) · [Contributing](docs/contributing.en.md) · [Roadmap](docs/roadmap.en.md) · [All docs (bilingual)](docs/README.md) |

## Origin and License

- Forked from [ccch1mneyyy/dsh-TUI](https://github.com/ccch1mneyyy/dsh-TUI); thanks to the upstream author and contributors.
- The pixel whale's 22 hand-drawn frames and idle behaviors are ported from [dsh-ui-whale](https://github.com/lhh010/dsh-ui-whale) by [@lhh010](https://github.com/lhh010) (BSD-3-Clause).
- This project is distributed under the [MIT License](LICENSE); see [THIRD_PARTY_LICENSES](THIRD_PARTY_LICENSES) for third-party components.
