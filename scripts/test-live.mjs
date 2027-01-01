#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { backToThinking, FINISH_MS, pictureFor, PRELOAD_MS, settle, Swapper } from '../lib/live-wallpaper.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'busy-agy-live-'));
fs.cpSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'themes'), path.join(root, 'themes'), { recursive: true });
const walls = () => JSON.parse(fs.readFileSync(path.join(root, 'themes', 'busy-agy-dark.json'), 'utf8')).wallpapers;

const before = walls().chatColumn.src;
const coding = pictureFor({ act: 'coding' }, root);
const reading = pictureFor({ act: 'reading' }, root);
assert.notEqual(coding, reading, 'each scene has its own file name');
const s = new Swapper(root);
assert.equal(s.step(coding, 1000), 'load');
assert.equal(walls().chatColumn.src, before, 'old picture stays while the next loads');
assert.equal(walls().chat.src, coding);
assert.equal(s.step(reading, 1100), 'load');
assert.equal(s.step(reading, 1000 + PRELOAD_MS), null);
assert.equal(s.step(reading, 1100 + PRELOAD_MS), 'show');
assert.equal(walls().chatColumn.src, reading);
assert.equal(backToThinking({ act: 'reading', thinkAfter: 500 }, 499).act, 'reading');
assert.equal(settle({ act: 'reading', thinkAfter: 500 }, 500).act, 'thinking', 'thinks again after a tool');
assert.equal(settle({ act: 'done', updatedAt: 0 }, FINISH_MS).act, 'idle');
assert.equal(settle({ act: 'done', updatedAt: 1 }, FINISH_MS).act, 'done');
fs.rmSync(root, { recursive: true, force: true });
console.log('✓ Live wallpaper checks passed');
