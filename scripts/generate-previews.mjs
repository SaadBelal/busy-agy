#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderMascotSvg } from '../lib/svg-mascot.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT_DIR, 'assets', 'previews');
fs.mkdirSync(OUT_DIR, { recursive: true });

// Wrap our exact live mascot SVG inside a tight-cropped dark Antigravity
// message-box card so GitHub README renders crisp animated previews!
function buildPreviewCard(state, label, promptText, viewBox) {
  const raw = renderMascotSvg({ ...state, perch: 'box' });
  const styleMatch = raw.match(/<style>[\s\S]*?<\/style>/);
  const styleBlock = styleMatch ? styleMatch[0] : '';
  const bodyMatch = raw.match(/<g transform="translate\(-840[^>]*>\s*([\s\S]*?)\s*<\/g>\s*<\/svg>\s*<\/svg>/);
  const mascotGroup = bodyMatch ? bodyMatch[1] : '';

  const [vx, vy, vw, vh] = viewBox;
  const boxX = vx + 12;
  const boxY = 760;
  const boxW = vw - 24;
  const boxH = 54;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}" width="${vw * 2}" height="${vh * 2}" shape-rendering="crispEdges">
  ${styleBlock}
  <!-- Dark Antigravity IDE backdrop -->
  <rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" rx="12" fill="#0f1014"/>
  <!-- State pill label -->
  <rect x="${vx + 12}" y="${vy + 10}" width="78" height="18" rx="9" fill="#1b1c22" stroke="#2c2f3a" stroke-width="1"/>
  <text x="${vx + 51}" y="${vy + 22}" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="10" fill="#9aa2b1">${label}</text>
  <!-- Live animated 1C Busy Agy mascot -->
  ${mascotGroup}
  <!-- Mock Antigravity message box -->
  <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="12" fill="#17181e" stroke="#2b2e39" stroke-width="1"/>
  <text x="${boxX + 12}" y="${boxY + 21}" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="10.5" fill="#7c8496">${promptText}</text>
  <line x1="${boxX + 10}" y1="${boxY + 31}" x2="${boxX + boxW - 10}" y2="${boxY + 31}" stroke="#262934" stroke-width="1"/>
  <circle cx="${boxX + 18}" cy="${boxY + 42}" r="3" fill="#4a90fa"/>
  <text x="${boxX + 26}" y="${boxY + 45}" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="9.5" fill="#d7dce6">Antigravity</text>
  <rect x="${boxX + boxW - 26}" y="${boxY + 35}" width="16" height="14" rx="4" fill="#4a90fa"/>
  <text x="${boxX + boxW - 18}" y="${boxY + 45}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10" font-weight="700" fill="#ffffff">↑</text>
</svg>
`;
}

const PREVIEWS = [
  {
    file: 'hero.svg',
    state: { act: 'idle', hat: 'none' },
    label: 'LIVE · 1C',
    prompt: 'Ask anything, @ to mention, / for workflows',
    viewBox: [510, 682, 320, 144],
  },
  {
    file: 'idle.svg',
    state: { act: 'idle', hat: 'none' },
    label: 'IDLE LOOP',
    prompt: 'Patrol · hop · 360° flip',
    viewBox: [640, 682, 180, 144],
  },
  {
    file: 'coding.svg',
    state: { act: 'coding', hat: 'none' },
    label: 'CODING',
    prompt: 'Swapping red -> green diffs',
    viewBox: [640, 682, 180, 144],
  },
  {
    file: 'reading.svg',
    state: { act: 'reading', hat: 'none' },
    label: 'READING',
    prompt: 'Scanning workspace files',
    viewBox: [640, 682, 180, 144],
  },
  {
    file: 'running.svg',
    state: { act: 'running', hat: 'none' },
    label: 'TERMINAL',
    prompt: 'Running npm test...',
    viewBox: [640, 682, 180, 144],
  },
  {
    file: 'swarm.svg',
    state: { act: 'swarm', hat: 'none', subagentCount: 3 },
    label: 'SWARM (3)',
    prompt: 'Subagents + paper airplane',
    viewBox: [596, 682, 224, 144],
  },
  {
    file: 'done.svg',
    state: { act: 'done', hat: 'none' },
    label: 'DONE!',
    prompt: 'All checks passed!',
    viewBox: [640, 682, 180, 144],
  },
];

for (const item of PREVIEWS) {
  const svg = buildPreviewCard(item.state, item.label, item.prompt, item.viewBox);
  fs.writeFileSync(path.join(OUT_DIR, item.file), svg, 'utf8');
}

console.log(`Generated ${PREVIEWS.length} animated README previews in assets/previews/`);
