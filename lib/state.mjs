import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeMascotSvg } from './svg-mascot.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT_DIR = path.resolve(__dirname, '..');

export const VALID_ACTS = new Set([
  'idle',
  'thinking',
  'coding',
  'reading',
  'searching',
  'running',
  'waiting',
  'swarm',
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
  updatedAt: Date.now(),
  seq: 0,
};

export function resolveStatePath(dataDirOverride) {
  if (process.env.BUSY_AGY_STATE) {
    return path.resolve(process.env.BUSY_AGY_STATE);
  }
  const baseDir =
    dataDirOverride ||
    process.env.PLUGIN_DATA ||
    path.join(os.homedir(), '.gemini', 'busy-agy');
  return path.join(baseDir, 'state.json');
}

export function readState(dataDirOverride) {
  const filePath = resolveStatePath(dataDirOverride);
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      act: VALID_ACTS.has(parsed.act) ? parsed.act : 'idle',
      hat: VALID_HATS.has(parsed.hat) ? parsed.hat : 'none',
      perch: VALID_PERCHES.has(parsed.perch) ? parsed.perch : 'box',
      subagentCount: clampInt(parsed.subagentCount, 0, 5),
      glintEyes: Boolean(parsed.glintEyes),
    };
  } catch {
    return { ...DEFAULT_STATE, updatedAt: Date.now() };
  }
}

export function writeState(patch, dataDirOverride) {
  const filePath = resolveStatePath(dataDirOverride);
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });

  const prev = readState(dataDirOverride);
  const next = {
    ...prev,
    ...patch,
    act: patch.act !== undefined && VALID_ACTS.has(patch.act) ? patch.act : prev.act,
    hat: patch.hat !== undefined && VALID_HATS.has(patch.hat) ? patch.hat : prev.hat,
    perch: patch.perch !== undefined && VALID_PERCHES.has(patch.perch) ? patch.perch : prev.perch,
    subagentCount:
      patch.subagentCount !== undefined
        ? clampInt(patch.subagentCount, 0, 5)
        : prev.subagentCount,
    glintEyes:
      patch.glintEyes !== undefined ? Boolean(patch.glintEyes) : prev.glintEyes,
    updatedAt: Date.now(),
    seq: (prev.seq || 0) + 1,
  };

  const tmpPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(next, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);

  // Also regenerate the live animated chatColumn wallpaper SVG in the plugin directory.
  if (!process.env.BUSY_AGY_SKIP_SVG) {
    const svgRoot = process.env.BUSY_AGY_SVG_ROOT || process.env.PLUGIN_ROOT || PLUGIN_ROOT_DIR;
    writeMascotSvg(next, svgRoot);
  }
  return next;
}

export function mapToolToAction(toolName = '') {
  const t = String(toolName).toLowerCase();
  if (!t) return { act: 'thinking', detail: 'thinking...' };

  if (/(subagent|swarm|workflow|agent)/.test(t)) {
    return { act: 'swarm', detail: `delegating via ${toolName}`, bumpSubagent: true };
  }
  if (/(edit|write|apply_edits|patch|create|format)/.test(t)) {
    return { act: 'coding', detail: `editing with ${toolName}` };
  }
  if (/(read|view|outline|slices|cat|inspect)/.test(t)) {
    return { act: 'reading', detail: `reading with ${toolName}` };
  }
  if (/(search|grep|find|glob|web|browser|fetch|docs)/.test(t)) {
    return { act: 'searching', detail: `searching via ${toolName}` };
  }
  if (/(command|shell|bash|exec|run_checks|test|build|terminal)/.test(t)) {
    return { act: 'running', detail: `running ${toolName}` };
  }
  return { act: 'coding', detail: `using ${toolName}` };
}

function clampInt(val, min, max) {
  const n = Number.parseInt(val, 10);
  if (Number.isNaN(n)) return min;
  return Math.max(min, Math.min(max, n));
}
