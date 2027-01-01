/**
 * Keeps the chat wallpaper in step with Busy Agy.
 *
 * Antigravity remembers a wallpaper by its file name, so rewriting one file never
 * shows up. Each picture gets its own file in assets/live and the themes' `src` is
 * switched. A file the app has not loaded yet blinks, so the next picture is first
 * loaded through an invisible `chat` wallpaper and only then shown.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { renderMascotSvg } from './svg-mascot.mjs';

const THEMES = ['busy-agy-dark.json', 'busy-agy-light.json'];
const KEEP_FILES = 40;
/** How long the app gets to load a picture before it is shown. */
export const PRELOAD_MS = 500;
/** How long "done" and "error" play before he goes back to idling. */
export const FINISH_MS = 10_000;

export function writeFileSafe(file, text) {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, text, 'utf8');
  for (let tries = 0; ; tries += 1) {
    try { fs.renameSync(tmp, file); return; } catch (err) {
      // Windows refuses to replace a file while another program is reading it.
      if (tries >= 10 || !['EPERM', 'EACCES', 'EBUSY'].includes(err.code)) {
        fs.rmSync(tmp, { force: true });
        throw err;
      }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10);
    }
  }
}

const readJson = file => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } };

/** How long a finished tool's animation stays up before he goes back to thinking. */
export const TOOL_HOLD_MS = 1500;

/** After a tool, the agent is thinking again: show that once the tool had its moment. */
export function backToThinking(state, now = Date.now()) {
  if (!state.thinkAfter || now < state.thinkAfter) return state;
  return { ...state, act: 'thinking', detail: 'thinking in zero-G...', toolName: '', thinkAfter: 0, seq: (state.seq || 0) + 0.5 };
}

export function settle(current, now = Date.now()) {
  const state = backToThinking(current, now);
  const over = (state.act === 'done' || state.act === 'error') && now - (state.updatedAt || 0) >= FINISH_MS;
  return over ? { ...state, act: 'idle' } : state;
}

/** Draws a state into its own file and returns the path the themes use. */
export function pictureFor(state, root) {
  const svg = renderMascotSvg(state);
  const name = `${state.act}-${crypto.createHash('sha1').update(svg).digest('hex').slice(0, 10)}.svg`;
  const dir = path.join(root, 'assets', 'live');
  const file = path.join(dir, name);
  if (!fs.existsSync(file)) {
    fs.mkdirSync(dir, { recursive: true });
    writeFileSafe(file, svg);
  }
  return `assets/live/${name}`;
}

/** Points the themes at a picture; `preload` is loaded by the app but not visible. */
export function showPicture(root, src, preload = null) {
  for (const name of THEMES) {
    const file = path.join(root, 'themes', name);
    const theme = readJson(file);
    if (!theme?.wallpapers?.chatColumn) continue;
    const { chat, chatColumn } = theme.wallpapers;
    if (chatColumn.src === src && (chat?.src || null) === preload) continue;
    theme.wallpapers = {
      ...(preload ? { chat: { src: preload, rendering: 'pixelated', opacity: 0.001 } } : {}),
      chatColumn: { ...chatColumn, src },
    };
    writeFileSafe(file, `${JSON.stringify(theme, null, 2)}\n`);
  }
  prune(path.join(root, 'assets', 'live'), [src, preload]);
}

function prune(dir, keep) {
  try {
    const names = fs.readdirSync(dir).filter(n => n.endsWith('.svg') && !keep.includes(`assets/live/${n}`));
    if (names.length <= KEEP_FILES) return;
    names.map(n => [n, fs.statSync(path.join(dir, n)).mtimeMs])
      .sort((a, b) => b[1] - a[1])
      .slice(KEEP_FILES)
      .forEach(([n]) => fs.rmSync(path.join(dir, n), { force: true }));
  } catch { /* cosmetic only */ }
}

export class Swapper {
  constructor(root) {
    this.root = root;
    this.shown = null;
    this.loading = null;
    this.loadedAt = 0;
  }

  /** Call often with the picture wanted now. Returns 'load', 'show' or null. */
  step(want, now = Date.now()) {
    this.shown ??= readJson(path.join(this.root, 'themes', THEMES[0]))?.wallpapers?.chatColumn?.src ?? want;
    if (want === this.shown) return null;
    if (want !== this.loading) {
      this.loading = want;
      this.loadedAt = now;
      showPicture(this.root, this.shown, want);
      return 'load';
    }
    if (now - this.loadedAt < PRELOAD_MS) return null;
    this.shown = want;
    showPicture(this.root, want, want);
    return 'show';
  }
}

const ownerFile = statePath => path.join(path.dirname(statePath), 'wallpaper-owner.json');

/** True while a plugin server is alive and switching pictures, so hooks need not. */
export function hasOwner(statePath, now = Date.now()) {
  const owner = readJson(ownerFile(statePath));
  if (!owner?.pid || !(now - owner.at < 4000)) return false;
  try { process.kill(owner.pid, 0); return owner.pid; } catch { return false; }
}

/** Runs in the plugin server: follows the state file and switches the wallpaper. */
export function startWallpaperClock(root, statePath, readState, everyMs = 50) {
  const swapper = new Swapper(root);
  let claimAt = 0;
  let mine = false;
  let seen = null;
  let state = null;
  let key = '';
  let want = null;
  return setInterval(() => {
    try {
      const now = Date.now();
      if (now >= claimAt) {
        claimAt = now + 1000;
        const owner = hasOwner(statePath, now);
        const had = mine;
        mine = !owner || owner === process.pid;
        if (mine) {
          fs.mkdirSync(path.dirname(statePath), { recursive: true });
          writeFileSafe(ownerFile(statePath), JSON.stringify({ pid: process.pid, at: now }));
        }
        if (mine && !had) { swapper.shown = null; key = ''; }
      }
      if (!mine) return;
      let stamp = 0;
      try { stamp = fs.statSync(statePath).mtimeMs; } catch { /* not written yet */ }
      if (stamp !== seen) { seen = stamp; state = readState(); }
      const s = settle(state, now);
      const next = [s.act, s.hat, s.glintEyes, s.perch, s.subagentCount].join('|');
      if (next !== key) { want = pictureFor(s, root); key = next; }
      swapper.step(want, now);
    } catch { /* cosmetic only: try again next tick */ }
  }, everyMs).unref();
}
