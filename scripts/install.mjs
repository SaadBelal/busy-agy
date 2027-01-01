#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DEFAULT_STATE } from '../lib/state.mjs';
import { writeMascotSvg } from '../lib/svg-mascot.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
// Antigravity uses the same folder on Windows, macOS and Linux.
const TARGET_DIR = path.join(os.homedir(), '.gemini', 'config', 'plugins', 'busy-agy');
const DATA_DIR = path.join(os.homedir(), '.gemini', 'busy-agy');

function stop(action, err) {
  console.error(`Could not ${action} Busy Agy: ${err.message}`);
  console.error('Quit Antigravity completely, then run this command again.');
  process.exit(1);
}

const FILES_TO_COPY = [
  'plugin.json',
  'hooks.json',
  'mcp_config.json',
  'package.json',
  'README.md',
  'assets',
  'lib',
  'scripts',
  'server',
  'skills',
  'themes',
  'ui',
];

const isUninstall = process.argv.includes('--uninstall');

if (isUninstall) {
  if (fs.existsSync(TARGET_DIR)) {
    try { fs.rmSync(TARGET_DIR, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch (err) { stop('uninstall', err); }
    console.log(`Uninstalled busy-agy from ${TARGET_DIR}`);
  } else {
    console.log(`busy-agy is not installed at ${TARGET_DIR}`);
  }
  // Only the two files Busy Agy keeps (outfit and current activity), never anything else.
  for (const name of ['state.json', 'wallpaper-owner.json']) fs.rmSync(path.join(DATA_DIR, name), { force: true });
  try { fs.rmdirSync(DATA_DIR); } catch { /* missing, or holds something else */ }
  process.exit(0);
}

try {
  fs.mkdirSync(TARGET_DIR, { recursive: true });
  for (const entry of FILES_TO_COPY) {
    const src = path.join(ROOT_DIR, entry);
    if (!fs.existsSync(src)) continue;
    fs.cpSync(src, path.join(TARGET_DIR, entry), { recursive: true, force: true });
  }
} catch (err) {
  stop('install', err);
}
writeMascotSvg(DEFAULT_STATE, TARGET_DIR);

console.log(`Installed busy-agy plugin to: ${TARGET_DIR}`);
console.log('');
console.log('Next:');
console.log('  1. Quit Antigravity completely and open it again.');
console.log('  2. Go to Settings > Appearance, and under Dark Theme (or Light Theme) set Preset to "Busy Agy".');
