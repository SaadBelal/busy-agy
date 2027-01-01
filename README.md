<div align="center">
  <img src="assets/logo.svg" alt="Busy Agy mascot" width="96" height="96" />
  <h1>Busy Agy</h1>
  <p>
    A small pixel-art <strong>Google Antigravity</strong> mascot perched on top of the chat message box that acts out what Antigravity and its subagents are doing in real time.
  </p>
  <p>
    <img alt="Zero Dependencies" src="https://img.shields.io/badge/dependencies-0-34a853?style=flat-square" />
    <img alt="Node 18+" src="https://img.shields.io/badge/node-%3E%3D18-4285f4?style=flat-square" />
    <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-fbbc05?style=flat-square" />
  </p>
</div>

---

## Credits & Inspiration

Inspired by **[`samyin999/busy-clawd`](https://github.com/samyin999/busy-clawd)** — the original animated pixel-art mascot for Claude Code. Huge credit to **[@samyin999](https://github.com/samyin999)** for the original concept, real-time tool-acting animations, and subagent squad idea!

> *Busy Agy is an independent, community-made plugin built for Google Antigravity and is not officially affiliated with or endorsed by Google.*

---

## Features

### Live Chat-Box Mascot (`chatColumn` Animated SVG Theme)
Driven directly by Antigravity lifecycle hooks (`SessionStart`, `PreInvocation`, `PreToolUse`, `PostToolUse`, `Stop`), Busy Agy animates smoothly above your real chat input box:

| State | Triggered By | What Busy Agy Does |
| :--- | :--- | :--- |
| **Idle** | `SessionStart` | Loops a playful zero-G patrol, hops, look-around, and 360° backflip |
| **Thinking** | `PreInvocation` | Levitates with 4 orbiting Google-spectrum pixel dots |
| **Coding** | `edit_file`, `write_file`, `apply_edits` | Opens a tiny pixel laptop and swaps red diff blocks to green |
| **Reading** | `read_file`, `quick_outline`, `read_slices` | Floats a pixel document card with a live blue scanning beam |
| **Searching** | `batch_search`, `search_web`, `grep` | Sweeps a glowing pixel magnifying glass |
| **Terminal** | `run_command`, `run_checks` | Runs a mini pixel terminal with a blinking green `>_` prompt |
| **Swarm** | `invoke_subagent`, `swarm` | Summons mini hatted 1C-Agys passing a gliding pixel paper airplane |
| **Done** | `Stop` | Happy bounce, `^ ^` eyes, and 4-color pixel confetti |

### Interactive 60fps Stage (MCP App)
Open Busy Agy in the side pane (**"Open Busy Agy"**) or inline (**"Perch Busy Agy in chat"**) for full interactivity:
- **Drag & Toss physics** with soft edge bounces
- **Click to hop** · **Double-click for a 360° zero-G backflip**
- **Cursor eye-tracking & petting** (rub Busy Agy's head for floating pixel hearts)
- **Toys:** Feed Stars (Busy Agy jumps to catch them!), Launch Pixel Rockets, 0G Drift mode, and adjustable subagent squad size (1–5)
- **Wardrobe:** `1C Pure`, `Wizard`, `Pirate`, `Crown`, `Headphones`, `Halo`, `Orbit Ring`, and `Glint Eyes` (synced live with your chat-box wallpaper)

---

## Quick Start

**Requirements:** [Node.js 18+](https://nodejs.org/) (zero npm packages required).

### 1. Install into Antigravity
- **Windows:** Double-click `install.bat` (or run `node scripts/install.mjs`)
- **macOS / Linux:** Run `./install.sh` (or `node scripts/install.mjs`)

### 2. Enable the Live Chat-Box Theme
1. Open Antigravity → **Plugins → Busy Agy → Themes**
2. Click **Apply** on **Busy Agy** *(Dark or Light)*
3. *(If Busy Agy doesn’t appear immediately, refresh or restart Antigravity once.)*

### 3. Try the Interactive Stage
Ask Antigravity:
- *"Open Busy Agy"* — launches the interactive side-panel stage
- *"Perch Busy Agy in chat"* — perches Busy Agy inline inside the chat
- *"Put a wizard hat on Busy Agy"* — changes Busy Agy’s wardrobe live

---

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run install-plugin` | Installs Busy Agy into `~/.gemini/config/plugins/busy-agy` |
| `npm run uninstall-plugin` | Removes Busy Agy from `~/.gemini/config/plugins/busy-agy` |
| `npm run preview` | Starts a local browser preview at `http://127.0.0.1:4319` |
| `npm test` | Runs the full 24-check test suite (manifests, SVG geometry, hooks, MCP server) |

---

## Project Structure

```text
agy-busy/
├── .github/workflows/ci.yml  # GitHub Actions CI
├── assets/
│   ├── logo.svg              # Plugin icon (1C pixel-art Antigravity mascot)
│   └── chat-mascot.svg       # Live animated SVG wallpaper (updated by hooks)
├── lib/
│   ├── state.mjs             # Atomic state store & tool-to-action mapper
│   └── svg-mascot.mjs        # Native SVG + SMIL animation renderer
├── scripts/
│   ├── hook-handler.mjs      # Fast Antigravity lifecycle hook handler
│   ├── install.mjs           # Cross-platform plugin installer/uninstaller
│   ├── preview.mjs           # Standalone local HTTP preview server
│   └── test.mjs              # 24-check automated verification suite
├── server/
│   └── mcp-server.mjs        # Zero-dependency stdio MCP App server
├── skills/busy-agy/SKILL.md  # Antigravity agent skill
├── themes/
│   ├── busy-agy-dark.json    # Dark chatColumn wallpaper theme
│   └── busy-agy-light.json   # Light chatColumn wallpaper theme
├── ui/stage.html             # Self-contained 60fps interactive Canvas MCP App
├── hooks.json                # Antigravity lifecycle hook bindings
├── mcp_config.json           # MCP server registration
├── plugin.json               # Antigravity plugin manifest
├── install.bat / install.sh  # One-click installers
├── CONTRIBUTING.md
└── LICENSE
```

---

## License

[MIT](LICENSE)
