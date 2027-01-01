#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DEFAULT_STATE } from '../lib/state.mjs';
import { writeMascotSvg } from '../lib/svg-mascot.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const TARGET_DIR = path.join(os.homedir(), '.gemini', 'config', 'plugins', 'busy-agy');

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
    fs.rmSync(TARGET_DIR, { recursive: true, force: true });
    console.log(`Uninstalled busy-agy from ${TARGET_DIR}`);
  } else {
    console.log(`busy-agy is not installed at ${TARGET_DIR}`);
  }
  process.exit(0);
}

fs.mkdirSync(TARGET_DIR, { recursive: true });
for (const entry of FILES_TO_COPY) {
  const src = path.join(ROOT_DIR, entry);
  const dst = path.join(TARGET_DIR, entry);
  if (!fs.existsSync(src)) continue;
  fs.cpSync(src, dst, { recursive: true, force: true });
}

writeMascotSvg(DEFAULT_STATE, ROOT_DIR);
writeMascotSvg(DEFAULT_STATE, TARGET_DIR);

console.log(`Installed busy-agy plugin to: ${TARGET_DIR}`);
console.log('Apply the "Busy Agy" theme under Plugins -> Busy Agy -> Themes to perch it right above your real chat box!');
