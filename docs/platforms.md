# Install on every platform

fluo-footprint is a Claude Code mod. It runs inside Claude Code 2.1.287 or later (tested on 2.1.337) and draws its pane in the terminal, the desktop app and VS Code; it does not run in other coding agents. The Claude mobile app does not draw panes.

The [README](../README.md#install) covers the options and the pane. This page covers each platform.

### Try it from a clone (no install)

```sh
git clone https://github.com/fluo-technologies/fluo-footprint.git
claude --plugin-dir fluo-footprint
```

In the desktop app or VS Code, set `CLAUDE_CODE_PLUGIN_DIRS=/absolute/path/to/fluo-footprint` in the environment the app starts from instead. A `--plugin-dir` copy keeps its own data folder, apart from an installed copy.

### Every supported platform

| Platform | Install | What the pane draws |
| --- | --- | --- |
| Terminal (Claude Code CLI) | `claude plugin marketplace add fluo-technologies/fluo-claude-plugins` then `claude plugin install fluo-footprint@fluo-claude-plugins` | Text; a `Raster` sparkline and block-character charts. The pane opens by itself at 144 columns or more; otherwise type `/footprint`. |
| Desktop app | Install from a terminal as above: the app reads the same Claude Code settings. Start a new session, then type `/footprint`. | SVG charts and logos. |
| VS Code extension | Install from a terminal as above, then start a new session and type `/footprint`. | SVG charts and logos. |
| JetBrains IDEs | Claude Code runs in the IDE's terminal: install as for the terminal. | As in the terminal. |

<img src="screenshots/CLI-light.png" width="600" alt="The Totals tab in the terminal, light theme: tabs as bracketed text buttons, session and today figures in a monospaced font, and a [ Compare methods ] button.">

*The pane in the terminal. In the desktop app and VS Code it draws the same tabs with buttons, SVG charts and logos: see the [README](../README.md#what-it-does).*

The plugin makes no network calls on any platform. Links in the About tab open only when you press them.

### Claude chat (claude.ai, desktop and mobile): the explainer skill only

The plugin does not run in Claude chat: chat has no plugin system that runs its code or reports your token use, so there is nothing for it to measure or draw. Its explainer skill does work there. It explains footprint figures and methods, drafts disclosure wording that avoids greenwashing, and suggests ways to use less.

- **As a skill** (paid plans): zip the `skills/footprint-explainer/` folder and upload it as a skill in Claude's settings. It loads when a conversation calls for it.
- **In a Project:** paste [`skills/footprint-explainer/SKILL.md`](../skills/footprint-explainer/SKILL.md) into the Project's instructions. It then applies to every conversation in that Project.

In chat the skill has no figures of its own. Paste your numbers, or upload a CSV written by `/footprint export` in Claude Code. It does not make up typical values.

### Uninstall

```sh
claude plugin uninstall fluo-footprint@fluo-claude-plugins
claude plugin marketplace remove fluo-claude-plugins
```

Uninstalling deletes your footprint history with the plugin's data folder (`~/.claude/plugins/data/`). To keep it, run `claude plugin uninstall --keep-data fluo-footprint@fluo-claude-plugins` instead. The CSVs `/footprint export` writes are in that folder too: copy them out first.
