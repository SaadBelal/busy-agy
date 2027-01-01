<div align="center">
  <img src="assets/logo.svg" alt="Busy Agy mascot" width="92" height="92" />
  <h1>Busy Agy</h1>
  <p>
    A small pixel-art <strong>Google Antigravity</strong> mascot perched on top of the chat message box that acts out what Antigravity and its subagents are doing in real time.
  </p>
  <p>
    <img alt="Built with Antigravity" src="https://img.shields.io/badge/built%20with-Google%20Antigravity-4285f4?style=flat-square" />
    <img alt="Zero Dependencies" src="https://img.shields.io/badge/dependencies-0-34a853?style=flat-square" />
    <img alt="Node 18+" src="https://img.shields.io/badge/node-%3E%3D18-60a5fa?style=flat-square" />
    <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-fbbc05?style=flat-square" />
  </p>
  <br />
  <img src="assets/previews/hero.svg" alt="Busy Agy perched on the Antigravity message box" width="600" />
</div>

---

## Live Animation Previews

Busy Agy reacts automatically to Antigravity lifecycle hooks (`SessionStart`, `PreInvocation`, `PreToolUse`, `PostToolUse`, `Stop`):

<table>
  <tr>
    <td align="center" width="33%">
      <img src="assets/previews/idle.svg" alt="Idle patrol and flip loop" width="260" /><br />
      <strong>Idle Loop</strong><br />
      <sub>Zero-G patrol, hops &amp; 360° flip</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/previews/coding.svg" alt="Coding animation" width="260" /><br />
      <strong>Coding</strong><br />
      <sub>Pixel laptop + red → green diffs</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/previews/reading.svg" alt="Reading animation" width="260" /><br />
      <strong>Reading</strong><br />
      <sub>Floating file card + blue scan beam</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="assets/previews/running.svg" alt="Terminal animation" width="260" /><br />
      <strong>Terminal</strong><br />
      <sub>Mini pixel terminal with <code>&gt;_</code> prompt</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/previews/swarm.svg" alt="Subagent swarm animation" width="260" /><br />
      <strong>Swarm</strong><br />
      <sub>Mini hatted buddies + paper airplane</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/previews/done.svg" alt="Done celebration animation" width="260" /><br />
      <strong>Done</strong><br />
      <sub>Happy <code>^ ^</code> bounce + 4-color confetti</sub>
    </td>
  </tr>
</table>

---

## Features

- **25 Live Animations:** `idle`, `thinking`, `deepthink`, `coding`, `writing`, `reading`, `searching`, `browsing`, `running`, `testing`, `debugging`, `git`, `installing`, `deploying`, `waiting`, `swarm`, `compacting`, `sleeping`, `coffee`, `juggling`, `music`, `gaming`, `party`, `error`, and `done`.
- **Live Chat-Box Mascot (`chatColumn` Animated SVG Theme):** Renders directly above your real Antigravity message box using native SVG SMIL (`<animate>` / `<animateTransform>`) motion for both mascot and props at a relaxed, cozy pace — with per-chat `conversationId` state isolation.
- **Interactive 60fps Stage (MCP App):** Ask **"Open Busy Agy"** or **"Perch Busy Agy in chat"** for full interactivity:
  - **Hero-first Stage + Mini Mode** with live hook ticker, floating pixel speech bubbles, and 150ms real-time sync
  - **Drag & Toss physics** with ground contact shadow, landing squash-and-stretch, and soft edge bounces
  - **Click to hop** · **Double-click for a 360° zero-G backflip** · **Cursor eye-tracking & head-rub petting** (pixel hearts!)
  - **Toys:** Feed Stars, Bouncy Ball, Launch Pixel Rockets, 0G Drift mode, speed toggle (`65%` / `100%`), and adjustable subagent squad size (1–5)
  - **Wardrobe:** `1C Pure`, `Wizard`, `Pirate`, `Crown`, `Headphones`, `Halo`, `Orbit Ring`, and `Glint Eyes` (synced live with your chat-box wallpaper)
- **Zero Dependencies:** Pure Node.js 18+ and self-contained HTML/SVG — no `npm install` needed.

---

## Quick Start

**Requirements:** [Node.js 18+](https://nodejs.org/).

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
| `npm test` | Runs the full 44-check test suite (manifests, SVG geometry across all 25 states, hooks, per-chat isolation, MCP server) |

---

## Contributors

This project was designed, built, and tested collaboratively using **[Google Antigravity](https://antigravity.google)** (agentic AI assistant by Google DeepMind):

| Contributor | Role |
| :--- | :--- |
| **[@SaadBelal](https://github.com/SaadBelal)** | Creator, art direction, product design & maintainer |
| **Antigravity (Google DeepMind)** | AI co-author — pixel-art engine, hooks, MCP App stage, animated SVG renderer & test suite |

---

## Credits & Inspiration

Inspired by **[`samyin999/busy-clawd`](https://github.com/samyin999/busy-clawd)** — the original animated pixel-art mascot for Claude Code. Huge credit to **[@samyin999](https://github.com/samyin999)** for the original concept, real-time tool-acting animations, and subagent squad idea!

> *Busy Agy is an independent, community-made plugin built for Google Antigravity and is not officially affiliated with or endorsed by Google.*

---

## License

[MIT](LICENSE)
