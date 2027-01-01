import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { backToThinking, hasOwner, pictureFor, showPicture, writeFileSafe } from './live-wallpaper.mjs';
import { writeMascotSvg } from './svg-mascot.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT_DIR = path.resolve(__dirname, '..');

export const VALID_ACTS = new Set([
  'idle',
  'thinking',
  'deepthink',
  'coding',
  'writing',
  'reading',
  'searching',
  'browsing',
  'running',
  'testing',
  'debugging',
  'git',
  'installing',
  'deploying',
  'waiting',
  'swarm',
  'compacting',
  'sleeping',
  'coffee',
  'juggling',
  'music',
  'gaming',
  'party',
  'error',
  'done',
]);

export const VALID_HATS = new Set([
  'none',
  'wizard',
  'pirate',
  'crown',
  'headphones',
  'halo',
  'orbit',
]);

export const VALID_PERCHES = new Set([
  'auto',
  'box',
  'above-queue',
  'top-right',
]);

export const DEFAULT_STATE = {
  act: 'idle',
  detail: 'chilling on the message box',
  toolName: '',
  subagentCount: 0,
  hat: 'none',
  glintEyes: false,
  perch: 'box',
  conversationId: '',
  activeConversationId: '',
  chats: {},
  updatedAt: Date.now(),
  seq: 0,
};

export function resolveStatePath(dataDirOverride) {
  if (process.env.BUSY_AGY_STATE) {
    return path.resolve(process.env.BUSY_AGY_STATE);
  }
  const baseDir =
    dataDirOverride ||
    // Fixed on purpose: hooks and the stage server must share one file.
    path.join(os.homedir(), '.gemini', 'busy-agy');
  return path.join(baseDir, 'state.json');
}

function readRawStore(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function summarizeChats(chatsObj = {}) {
  return Object.entries(chatsObj)
    .sort((a, b) => (b[1]?.updatedAt || 0) - (a[1]?.updatedAt || 0))
    .slice(0, 12)
    .map(([id, c]) => ({
      id,
      act: VALID_ACTS.has(c?.act) ? c.act : 'idle',
      detail: c?.detail || '',
      subagentCount: clampInt(c?.subagentCount, 0, 5),
      updatedAt: c?.updatedAt || 0,
    }));
}

export function readState(dataDirOverride, conversationId = '') {
  const filePath = resolveStatePath(dataDirOverride);
  const store = readRawStore(filePath);
  const chats = store.chats && typeof store.chats === 'object' ? store.chats : {};
  const targetId = conversationId || store.activeConversationId || '';
  const chatEntry = targetId && chats[targetId] ? chats[targetId] : store;

  return backToThinking({
    ...DEFAULT_STATE,
    hat: VALID_HATS.has(store.hat) ? store.hat : 'none',
    glintEyes: Boolean(store.glintEyes),
    perch: VALID_PERCHES.has(store.perch) ? store.perch : 'box',
    act: VALID_ACTS.has(chatEntry.act) ? chatEntry.act : 'idle',
    detail: typeof chatEntry.detail === 'string' ? chatEntry.detail : DEFAULT_STATE.detail,
    toolName: typeof chatEntry.toolName === 'string' ? chatEntry.toolName : '',
    subagentCount: clampInt(chatEntry.subagentCount, 0, 5),
    updatedAt: chatEntry.updatedAt || store.updatedAt || Date.now(),
    seq: chatEntry.seq || store.seq || 0,
    conversationId: targetId,
    activeConversationId: store.activeConversationId || targetId,
    chats: summarizeChats(chats),
    thinkAfter: Number(chatEntry.thinkAfter) || 0,
  });
}

export function writeState(patch, dataDirOverride, conversationId = '') {
  const filePath = resolveStatePath(dataDirOverride);
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });

  const store = readRawStore(filePath);
  const chats = store.chats && typeof store.chats === 'object' ? { ...store.chats } : {};
  const targetId = conversationId || patch.conversationId || store.activeConversationId || '';
  const prevChat = (targetId && chats[targetId]) ? chats[targetId] : store;

  const nextAct = patch.act !== undefined && VALID_ACTS.has(patch.act)
    ? patch.act
    : (VALID_ACTS.has(prevChat.act) ? prevChat.act : 'idle');
  const nextHat = patch.hat !== undefined && VALID_HATS.has(patch.hat)
    ? patch.hat
    : (VALID_HATS.has(store.hat) ? store.hat : 'none');
  const nextPerch = patch.perch !== undefined && VALID_PERCHES.has(patch.perch)
    ? patch.perch
    : (VALID_PERCHES.has(store.perch) ? store.perch : 'box');
  const nextGlint = patch.glintEyes !== undefined ? Boolean(patch.glintEyes) : Boolean(store.glintEyes);
  const nextSub = patch.subagentCount !== undefined
    ? clampInt(patch.subagentCount, 0, 5)
    : clampInt(prevChat.subagentCount, 0, 5);
  const nextDetail = patch.detail !== undefined
    ? String(patch.detail)
    : (typeof prevChat.detail === 'string' ? prevChat.detail : DEFAULT_STATE.detail);
  const nextTool = patch.toolName !== undefined
    ? String(patch.toolName)
    : (typeof prevChat.toolName === 'string' ? prevChat.toolName : '');
  const now = Date.now();
  const nextSeq = (store.seq || 0) + 1;
  // Any newer event cancels a planned return to thinking.
  const thinkAfter = Number(patch.thinkAfter) || 0;

  if (targetId) {
    chats[targetId] = {
      act: nextAct,
      detail: nextDetail,
      toolName: nextTool,
      subagentCount: nextSub,
      updatedAt: now,
      seq: nextSeq,
      thinkAfter,
    };
    // Cap stored chats to the 20 most recently updated conversations.
    const keys = Object.keys(chats);
    if (keys.length > 20) {
      keys
        .sort((a, b) => (chats[b]?.updatedAt || 0) - (chats[a]?.updatedAt || 0))
        .slice(20)
        .forEach(k => delete chats[k]);
    }
  }

  const nextStore = {
    act: nextAct,
    detail: nextDetail,
    toolName: nextTool,
    subagentCount: nextSub,
    hat: nextHat,
    glintEyes: nextGlint,
    perch: nextPerch,
    activeConversationId: targetId || store.activeConversationId || '',
    chats,
    updatedAt: now,
    seq: nextSeq,
    thinkAfter,
  };

  writeFileSafe(filePath, JSON.stringify(nextStore, null, 2));

  const result = readState(dataDirOverride, targetId);

  // Also regenerate the live animated chatColumn wallpaper SVG in the plugin directory.
  if (!process.env.BUSY_AGY_SKIP_SVG) {
    const svgRoot = process.env.BUSY_AGY_SVG_ROOT || process.env.PLUGIN_ROOT || PLUGIN_ROOT_DIR;
    writeMascotSvg(result, svgRoot);
    // A running stage server switches pictures smoothly; only step in without one.
    try {
      if (!hasOwner(filePath) && fs.existsSync(path.join(svgRoot, 'themes'))) showPicture(svgRoot, pictureFor(result, svgRoot));
    } catch { /* cosmetic only */ }
  }
  return result;
}

export function mapToolToAction(toolName = '', args = {}) {
  const t = String(toolName).toLowerCase();
  const cmd = String(args?.CommandLine || args?.command || '').toLowerCase();
  if (!t) return { act: 'thinking', detail: 'thinking...' };

  if (/(subagent|swarm|workflow|agent)/.test(t)) {
    return { act: 'swarm', detail: `delegating via ${toolName}`, bumpSubagent: true };
  }
  if (/(compact|summariz)/.test(t)) {
    return { act: 'compacting', detail: `compacting via ${toolName}` };
  }
  if (/(write_file|create_file|new_file)/.test(t)) {
    return { act: 'writing', detail: `creating file with ${toolName}` };
  }
  if (/(edit|write|apply_edits|patch|format)/.test(t)) {
    return { act: 'coding', detail: `editing with ${toolName}` };
  }
  if (/(read|view|outline|slices|cat|inspect)/.test(t)) {
    return { act: 'reading', detail: `reading with ${toolName}` };
  }
  if (/(search_web|browser|fetch|url|http|web)/.test(t)) {
    return { act: 'browsing', detail: `browsing via ${toolName}` };
  }
  if (/(search|grep|find|glob|docs)/.test(t)) {
    return { act: 'searching', detail: `searching via ${toolName}` };
  }
  if (/(test|jest|vitest|pytest|mocha)/.test(t) || /(test|pytest|vitest|jest|mocha|spec)/.test(cmd)) {
    return { act: 'testing', detail: `running tests` };
  }
  if (/(git\s+push|deploy|publish|release)/.test(cmd)) {
    return { act: 'deploying', detail: `deploying / pushing` };
  }
  if (/(^|\s|;)git\s+/.test(cmd)) {
    return { act: 'git', detail: `running git` };
  }
  if (/(npm\s+(i|install)|pnpm\s+(i|add)|yarn\s+add|pip\s+install|cargo\s+add|brew\s+install)/.test(cmd)) {
    return { act: 'installing', detail: `installing packages` };
  }
  if (/(debug|lint|eslint|tsc|typecheck|clippy|mypy)/.test(t) || /(debug|lint|eslint|tsc|typecheck|clippy|mypy)/.test(cmd)) {
    return { act: 'debugging', detail: `debugging / linting` };
  }
  if (/(command|shell|bash|exec|run_checks|build|terminal)/.test(t)) {
    return { act: 'running', detail: `running ${toolName}` };
  }
  return { act: 'coding', detail: `using ${toolName}` };
}

function clampInt(val, min, max) {
  const n = Number.parseInt(val, 10);
  if (Number.isNaN(n)) return min;
  return Math.max(min, Math.min(max, n));
}
