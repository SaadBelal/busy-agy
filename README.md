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

## Animations

Busy Agy changes by himself as Antigravity works:

<table>
  <tr>
    <td align="center" width="33%">
      <img src="assets/previews/thinking.gif" alt="Thinking animation" width="260" /><br />
      <strong>Thinking</strong><br />
      <sub>Thought bubble between steps</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/previews/running.gif" alt="Terminal animation" width="260" /><br />
      <strong>Terminal</strong><br />
      <sub>Mini terminal when he runs a command</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/previews/coding.gif" alt="Editing animation" width="260" /><br />
      <strong>Editing</strong><br />
      <sub>Pixel laptop, red → green changes</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="assets/previews/reading.gif" alt="Reading animation" width="260" /><br />
      <strong>Reading</strong><br />
      <sub>File card with a scan beam</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/previews/searching.gif" alt="Searching animation" width="260" /><br />
      <strong>Searching</strong><br />
      <sub>Magnifying glass over your code</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/previews/browsing.gif" alt="Web animation" width="260" /><br />
      <strong>Web</strong><br />
      <sub>Tiny globe for web searches</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="assets/previews/writing.gif" alt="Writing animation" width="260" /><br />
      <strong>Writing</strong><br />
      <sub>Notepad and pencil</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/previews/testing.gif" alt="Testing animation" width="260" /><br />
      <strong>Testing</strong><br />
      <sub>Checklist while tests run</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/previews/swarm.gif" alt="Subagents animation" width="260" /><br />
      <strong>Subagents</strong><br />
      <sub>Mini buddies and a paper airplane</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="assets/previews/waiting.gif" alt="Waiting animation" width="260" /><br />
      <strong>Waiting</strong><br />
      <sub>Background work still running</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/previews/error.gif" alt="Error animation" width="260" /><br />
      <strong>Error</strong><br />
      <sub>Red alarm when something fails</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/previews/done.gif" alt="Done animation" width="260" /><br />
      <strong>Done</strong><br />
      <sub>Happy bounce and confetti</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="assets/previews/idle.gif" alt="Idle animation" width="260" /><br />
      <strong>Idle</strong><br />
      <sub>Patrols, hops and flips</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/previews/wizard.gif" alt="Wizard hat animation" width="260" /><br />
      <strong>Wizard hat</strong><br />
      <sub>One of the outfits</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/previews/headphones.gif" alt="Headphones animation" width="260" /><br />
      <strong>Headphones</strong><br />
      <sub>Another outfit, with music</sub>
    </td>
  </tr>
</table>

---

## Install

**You need:** the [Google Antigravity](https://antigravity.google) desktop app and [Node.js](https://nodejs.org/) 18 or newer. To check Node.js, run `node -v` in a terminal. It should print `v18` or higher.

**1. Download Busy Agy.** On the [latest release](https://github.com/SaadBelal/busy-agy/releases/latest), download **Source code (zip)** and unzip it.

**2. Install it.**

<details open>
<summary><strong>Windows</strong></summary>

Open the unzipped folder and double-click **`install.bat`**.

</details>

<details open>
<summary><strong>macOS</strong></summary>

Open **Terminal**, type `cd ` (with a space), drag the unzipped folder onto the window and press Enter. Then run:

```bash
bash install.sh
```

</details>

<details open>
<summary><strong>Linux</strong></summary>

Open a terminal in the unzipped folder and run:

```bash
bash install.sh
```

</details>

**3. Restart Antigravity.** Quit it completely, then open it again.

**4. Turn on the theme.** In Antigravity, go to **Settings → Appearance**. Under **Dark Theme** (or **Light Theme**), set **Preset** to **Busy Agy**.

**5. Check that it works.** Open a chat that runs on your computer and ask for something small, like *"List the files in this folder"*. Busy Agy sits above the message box and changes as Antigravity works.

> **Remote chats:** the mascot above the message box only follows chats that run on your computer. In a remote chat (the ones with a cloud icon) he doesn't react to what the chat is doing.

### Update

Download the newest release and do steps 1–3 again. Your outfit is kept.

### Uninstall

First switch **Preset** back to another theme in **Settings → Appearance** and quit Antigravity. Then run this in the unzipped folder:

```bash
node scripts/install.mjs --uninstall
```

### If something goes wrong

- **He doesn't show up:** check that **Preset** is set to **Busy Agy**, then quit and reopen Antigravity.
- **He shows up but never changes:** Antigravity may not be able to find Node.js. Run `node -v` in a new terminal, then restart Antigravity. On macOS and Linux, if you installed Node.js with a tool like nvm, install it from [nodejs.org](https://nodejs.org/) or your package manager instead.
- **The installer says it could not install:** quit Antigravity completely and run it again.

### Tested on

| | Installer, hooks and stage server | Seen in the Antigravity app |
| :--- | :--- | :--- |
| **Windows** | Yes, automatically on every change | Yes (Windows 11) |
| **macOS** | Yes, automatically on every change | Not yet |
| **Linux** | Yes, automatically on every change | Not yet |

Everything is installed to `.gemini/config/plugins/busy-agy` in your home folder on all three systems.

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

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run install-plugin` | Installs Busy Agy into `~/.gemini/config/plugins/busy-agy` |
| `npm run uninstall-plugin` | Removes Busy Agy from `~/.gemini/config/plugins/busy-agy` |
| `npm run preview` | Starts a local browser preview at `http://127.0.0.1:4319` |
| `npm test` | Runs the full test suite, including a clean install into a temporary folder (manifests, SVG geometry across all 25 states, hooks, per-chat isolation, MCP server) |

---

## Contributors

This project was designed, built, and tested collaboratively using **[Google Antigravity](https://antigravity.google)** (agentic AI assistant by Google DeepMind):

| Contributor | Role |
| :--- | :--- |
| **[@SaadBelal](https://github.com/SaadBelal)** | Creator, art direction, product design & maintainer |
| **Antigravity (Google DeepMind)** | AI co-author — pixel-art engine, hooks, MCP App stage, animated SVG renderer & test suite |

---

## Disclaimer

> *Busy Agy is an independent, community-made plugin built for Google Antigravity and is not officially affiliated with or endorsed by Google.*

---

## License

[MIT](LICENSE)
